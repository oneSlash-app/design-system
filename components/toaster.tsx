'use client';
import React, { useEffect, useLayoutEffect, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import Alert from './alert';
import { drag, ownsSwipe } from '../internal/drag';
import { flip } from '../internal/flip';
import { mover } from '../internal/mover';
import { addToast, removeToast, visibleToasts, pauseReducer, isPaused, announcementText, liveRegionFor, type ToastItem } from '../internal/toaster';

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type ToastInput = {
  type?: 'success' | 'warning' | 'error' | 'info' | 'default';
  message: string;
  secondMessage?: string;
  /** Milliseconds before the toast closes itself; `null` keeps it until closed. Default 5000, and `null` for errors. A value that is not finite or is above 2^31-1 (what `setTimeout` can hold) counts as `null`. */
  duration?: number | null;
};

// Matches Alert's exit transition
const EXIT_MS = 150;
// The announcer writes one toast per tick, so a screen reader hears each one in a burst
const ANNOUNCE_EVERY_MS = 150;
// An announced text leaves its region, so a reader browsing the page later does not find it
const ANNOUNCE_CLEAR_MS = 5000;

/** A toast let go past this much of its width, or thrown this fast in px per second, leaves */
const AWAY_AT = 0.42;
const THROWN = 550;
/** The slowest it leaves, in px per second */
const LEAVE = 900;

// One store per bundle, shared by every importer
type Store = { toasts: ToastItem[]; mounts: symbol[] };
let store: Store = { toasts: [], mounts: [] };
const serverStore: Store = { toasts: [], mounts: [] };
const listeners = new Set<() => void>();
let nextId = 0;

const setStore = (next: Store) => {
  store = next;
  listeners.forEach((l) => l());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Shows a toast and returns its id. Call it from client code (event handlers and effects), not from a Server Component or a server action. */
export function toast(input: string | ToastInput): string {
  const id = `toast-${++nextId}`;
  // During a server render there is no Toaster to show it, and the store would outlive the request
  if (typeof window === 'undefined') return id;
  setStore({ ...store, toasts: addToast(store.toasts, input, id) });
  return id;
}

export function dismissToast(id: string): void {
  const toasts = removeToast(store.toasts, id);
  if (toasts !== store.toasts) setStore({ ...store, toasts });
}

function Toast({ item }: { item: ToastItem }) {
  const [open, setOpen] = useState(true);
  const [pause, dispatch] = useReducer(pauseReducer, { hovered: false, focused: false });
  const paused = isPaused(pause);
  const remainingMs = useRef(item.duration);

  useEffect(() => {
    if (!open || paused || remainingMs.current === null) return;
    const startedAt = Date.now();
    const timer = setTimeout(() => setOpen(false), remainingMs.current);
    return () => {
      clearTimeout(timer);
      if (remainingMs.current !== null) remainingMs.current -= Date.now() - startedAt;
    };
  }, [open, paused]);

  // Let the alert fade out, then take the toast out of the store
  useEffect(() => {
    if (open) return;
    const timer = setTimeout(() => dismissToast(item.id), EXIT_MS);
    return () => clearTimeout(timer);
  }, [open, item.id]);

  // A finger or a pen swipes it away to either side. A mouse has the Close button.
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const x = mover((at) => { el.style.translate = at === 0 ? '' : `${at}px`; });
    let from = 0;
    const stop = drag(el, {
      axis: 'x',
      canStart: (e) => e.pointerType !== 'mouse' && !ownsSwipe(e.target, el),
      onStart: () => {
        x.stop();
        from = x.at;
        dispatch('hold');
      },
      onMove: (delta) => x.put(from + delta),
      onEnd: (_, velocity, cancelled) => {
        dispatch('letGo');
        const way = Math.sign(x.at) || 1;
        const leaves = !cancelled && (Math.abs(x.at) > el.offsetWidth * AWAY_AT || velocity * way > THROWN);
        if (!leaves) return x.go(0, 'settle', { velocity });
        const { left, right } = el.getBoundingClientRect();
        const out = way > 0 ? x.at + window.innerWidth - left : x.at - right;
        x.go(out, 'sheet', { velocity: way * Math.max(LEAVE, velocity * way), past: true, onEnd: () => dismissToast(item.id) });
      },
    });
    return () => {
      stop();
      x.stop();
    };
  }, [item.id]);

  return (
    <div
      ref={ref}
      className="pointer-events-auto touch-pan-y touch-pinch-zoom"
      onMouseEnter={() => dispatch('pointerEnter')}
      onMouseLeave={() => dispatch('pointerLeave')}
      onFocus={() => dispatch('focus')}
      // Focus moving to another element inside the same toast has not left it
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) dispatch('blur'); }}
    >
      <Alert
        variant="inline"
        showCloseButton
        autoDismiss={false}
        open={open}
        type={item.type}
        message={item.message}
        secondMessage={item.secondMessage}
        // The Toaster's live regions announce it; a role here would make it heard twice
        announce={false}
        onClose={() => dismissToast(item.id)}
      />
    </div>
  );
}

type Announcement = { text: string; region: 'polite' | 'assertive' };

// Mount once near the app root. A second Toaster renders nothing.
export default function Toaster() {
  const { toasts, mounts } = useSyncExternalStore(subscribe, () => store, () => serverStore);
  const [me] = useState(() => Symbol('Toaster'));
  const first = mounts[0] === me;
  // The live regions are in the page before any text goes in, since a region that arrives filled is often not read
  const polite = useRef<HTMLDivElement>(null);
  const assertive = useRef<HTMLDivElement>(null);
  const seen = useRef(new Set<string>());
  const queue = useRef<Announcement[]>([]);
  // The tick runs only while toasts wait to be announced, so a page with no toast starts no timer
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const frame = useRef<number | null>(null);
  const clearTimers = useRef<Partial<Record<Announcement['region'], ReturnType<typeof setTimeout>>>>({});

  useEffect(() => {
    setStore({ ...store, mounts: [...store.mounts, me] });
    return () => setStore({ ...store, mounts: store.mounts.filter((m) => m !== me) });
  }, [me]);

  // Each tick: empty the next toast's region, then write its text on the next frame, so the same text twice is heard twice
  const tick = () => {
    if (frame.current !== null) return;
    const next = queue.current[0];
    if (!next) {
      clearInterval(tickRef.current!);
      tickRef.current = null;
      return;
    }
    const el = (next.region === 'assertive' ? assertive : polite).current;
    if (!el) return;
    queue.current.shift();
    el.textContent = '';
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      el.textContent = next.text;
      clearTimeout(clearTimers.current[next.region]);
      clearTimers.current[next.region] = setTimeout(() => { el.textContent = ''; }, ANNOUNCE_CLEAR_MS);
    });
  };

  // Each new toast is queued once, oldest first; a dismissed toast does not change the queue
  useEffect(() => {
    const fresh = toasts.filter((t) => !seen.current.has(t.id)).reverse();
    seen.current = new Set(toasts.map((t) => t.id));
    // Another Toaster announces
    if (mounts.length > 0 && !first) {
      queue.current = [];
      return;
    }
    queue.current.push(...fresh.map((t) => ({ text: announcementText(t), region: liveRegionFor(t.type) })));
    if (first && queue.current.length > 0 && tickRef.current === null) tickRef.current = setInterval(tick, ANNOUNCE_EVERY_MS);
  }, [toasts, mounts, first]);

  // Stop everything when this Toaster stops announcing or unmounts
  useEffect(() => {
    if (!first) return;
    return () => {
      if (tickRef.current !== null) clearInterval(tickRef.current);
      tickRef.current = null;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      Object.values(clearTimers.current).forEach(clearTimeout);
      clearTimers.current = {};
    };
  }, [first]);

  const shown = visibleToasts(toasts);
  // When a toast comes or goes, the others slide to their new places
  const column = useRef<HTMLDivElement>(null);
  const [slide] = useState(() => flip((_, el, y) => { el.style.transform = y === 0 ? '' : `translateY(${y}px)`; }));
  useIsomorphicLayoutEffect(() => {
    slide.place(column.current ? shown.map((item, i) => [item.id, column.current!.children[i] as HTMLElement]) : []);
  });
  useEffect(() => () => slide.stop(), [slide]);

  if (!first) return null;

  return (
    <>
      <div ref={polite} className="sr-only" role="status" aria-live="polite" aria-atomic="true" />
      <div ref={assertive} className="sr-only" role="alert" aria-live="assertive" aria-atomic="true" />
      {shown.length > 0 && (
        // Above modals; the column lets clicks through beside and between the toasts
        <div className="fixed top-4 inset-x-0 z-[var(--os-z-tooltip)] flex justify-center px-4 pointer-events-none">
          <div ref={column} className="flex flex-col gap-2 w-full max-w-md">
            {shown.map((item) => <Toast key={item.id} item={item} />)}
          </div>
        </div>
      )}
    </>
  );
}
