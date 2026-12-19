// How the rows of an ItemList move: one dragged by its handle while the others make room, one swiped to the side, and every
// row sliding to its new place when the order changes. Everything is written to the elements, so a drag renders nothing.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { drag, ownsSwipe } from './drag';
import { flip } from './flip';
import { mover, type Mover } from './mover';
import { prefersReducedMotion } from './reducedMotion';

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** Marks on a row's parts: its handle, the face that a swipe moves, and what shows behind the face */
export const GRIP = 'data-ods-grip';
export const FACE = 'data-ods-face';
export const UNDER = 'data-ods-under';

// Written out whole so the app's Tailwind finds them
const LIFTED = ['z-10', 'rounded-control', 'bg-background-elevated', 'shadow-overlay'];
const LIFT = 0.035;
/** A row keeps this much of the hand's speed when it lands, and this is the most it takes, in px per second */
const KEEP = 0.6;
const FASTEST = 1600;
/** How long the parent has to take a change before the rows go back, in ms */
const ANSWER = 100;
/** This near the edge of what scrolls, in px, a held row scrolls it, by this many px a frame at most */
const NEAR = 48;
const SCROLL = 12;
/** A row let go past this much of its width, or thrown this fast in px per second, is acted on */
const AWAY_AT = 0.42;
const THROWN = 550;
/** The slowest a row leaves, in px per second */
const LEAVE = 900;
/** How long a row that was acted on is remembered, in ms: time to confirm, and no more */
export const REMEMBER = 60000;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function scrollerOf(el: HTMLElement): HTMLElement {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  }
  return (document.scrollingElement as HTMLElement) ?? document.documentElement;
}

const drawFace = (row: HTMLElement, x: number) => {
  const face = row.querySelector<HTMLElement>(`:scope > [${FACE}]`);
  const under = row.querySelector<HTMLElement>(`:scope > [${UNDER}]`);
  if (!face || !under) return;
  // The row leaves under the edge of the list, so it never makes anything scroll sideways
  row.style.overflow = x === 0 ? '' : 'hidden';
  face.style.transform = x === 0 ? '' : `translateX(${x}px)`;
  under.style.visibility = x === 0 ? '' : 'visible';
  under.style.clipPath = x === 0 ? '' : x > 0 ? `inset(0 calc(100% - ${x}px) 0 0)` : `inset(0 0 0 calc(100% - ${-x}px))`;
};

interface Held {
  id: string;
  ids: string[];
  from: number;
  to: number;
  tops: number[];
  heights: number[];
  /** How far the others step aside */
  pitch: number;
  y0: number;
  delta: number;
  pointer: number;
  scroller: HTMLElement;
  scroll0: number;
  frame: number;
}

interface RowMotion {
  ids: string[];
  /** The row at `id` was dropped at place `to` */
  onMove?: (id: string, to: number) => void;
  /** The row was swiped away */
  onAway?: (id: string) => void;
}

export function useRowMotion({ ids, onMove, onAway }: RowMotion) {
  const els = useRef(new Map<string, HTMLElement>());
  const latest = useRef({ ids, onMove, onAway });
  latest.current = { ids, onMove, onAway };
  const held = useRef<Held | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  // The row that is, or was last, lifted, and how far
  const lift = useRef<{ id: string; m: Mover } | null>(null);
  // Rows that were acted on: if the app takes one out, it leaves this way
  const acted = useRef(new Map<string, { way: number; velocity: number; left: number; width: number; time: number }>());
  const swipes = useRef(new Map<string, Mover>());
  const ghosts = useRef(new Set<Mover>());
  const [slide] = useState(() =>
    flip((id, el, y) => {
      const up = lift.current?.id === id ? lift.current.m.at : 0;
      el.style.transform = y === 0 && up === 0 ? '' : `translateY(${y}px) scale(${1 + LIFT * up})`;
    }),
  );
  const y = (id: string) => slide.rows.get(id)?.y;

  const home = () => slide.rows.forEach((row) => { if (row.y.at !== 0 || row.y.moving) row.y.go(0, 'settle'); });
  const raise = (id: string) => {
    const before = lift.current;
    if (before) {
      before.m.stop();
      before.m.put(0);
      els.current.get(before.id)?.classList.remove(...LIFTED);
    }
    const draw = () => {
      const row = y(id);
      const el = els.current.get(id);
      if (row && el) el.style.transform = row.at === 0 && m.at === 0 ? '' : `translateY(${row.at}px) scale(${1 + LIFT * m.at})`;
    };
    const m = mover(draw);
    lift.current = { id, m };
    els.current.get(id)?.classList.add(...LIFTED);
    m.go(1, 'settle', { precision: 0.005 });
  };
  const lower = () => {
    const now = lift.current;
    now?.m.go(0, 'settle', {
      precision: 0.005,
      onEnd: () => {
        els.current.get(now.id)?.classList.remove(...LIFTED);
        if (lift.current === now) lift.current = null;
      },
    });
  };
  const letGo = () => {
    const h = held.current;
    held.current = null;
    if (h) cancelAnimationFrame(h.frame);
    window.removeEventListener('keydown', onEscape, true);
    lower();
    return h;
  };
  const onEscape = useRef((e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !held.current) return;
    e.preventDefault();
    e.stopPropagation();
    stopHold.current();
  }).current;
  const stopHold = useRef(() => {});
  stopHold.current = () => {
    if (letGo()) home();
  };

  // Where the held row is, and the place it would take: past the middle of a row, it takes that row's place
  const follow = () => {
    const h = held.current;
    if (!h) return;
    const { tops, heights, from } = h;
    const last = tops.length - 1;
    const at = clamp(
      h.y0 + h.delta + h.scroller.scrollTop - h.scroll0,
      tops[0] - tops[from] - 8,
      tops[last] + heights[last] - heights[from] - tops[from] + 8,
    );
    y(h.id)?.put(at);
    const top = tops[from] + at;
    let to = from;
    for (let i = from + 1; i <= last && top + heights[from] > tops[i] + heights[i] / 2; i++) to = i;
    for (let i = from - 1; i >= 0 && top < tops[i] + heights[i] / 2; i--) to = i;
    if (to === h.to) return;
    h.to = to;
    h.ids.forEach((id, i) => {
      if (i === from) return;
      y(id)?.go(i > from && i <= to ? -h.pitch : i < from && i >= to ? h.pitch : 0, 'settle');
    });
  };
  const scrollNear = () => {
    const h = held.current;
    if (!h) return;
    const page = h.scroller === document.scrollingElement;
    const box = h.scroller.getBoundingClientRect();
    const top = page ? 0 : Math.max(0, box.top);
    const bottom = page ? window.innerHeight : Math.min(window.innerHeight, box.bottom);
    const into = h.pointer < top + NEAR ? h.pointer - top - NEAR : h.pointer > bottom - NEAR ? h.pointer - bottom + NEAR : 0;
    if (into !== 0) {
      const before = h.scroller.scrollTop;
      h.scroller.scrollTop += clamp(into / NEAR, -1, 1) * SCROLL;
      if (h.scroller.scrollTop !== before) follow();
    }
    h.frame = requestAnimationFrame(scrollNear);
  };

  const dragByHandle = (id: string, grip: HTMLElement) =>
    drag(grip, {
      axis: 'y',
      canStart: () => !!latest.current.onMove,
      onStart: () => {
        const order = latest.current.ids;
        const from = order.indexOf(id);
        const rows = order.map((i) => slide.rows.get(i));
        if (from < 0 || rows.some((row) => !row || row.top === null)) return;
        clearTimeout(timer.current);
        const tops = rows.map((row) => row!.top!);
        const heights = rows.map((row) => row!.el.offsetHeight);
        y(id)?.stop();
        const scroller = scrollerOf(grip);
        held.current = {
          id,
          ids: order,
          from,
          to: from,
          tops,
          heights,
          pitch: from < order.length - 1 ? tops[from + 1] - tops[from] : tops[from] + heights[from] - tops[from - 1] - heights[from - 1],
          y0: y(id)?.at ?? 0,
          delta: 0,
          pointer: window.innerHeight / 2,
          scroller,
          scroll0: scroller.scrollTop,
          frame: 0,
        };
        raise(id);
        window.addEventListener('keydown', onEscape, true);
        held.current.frame = requestAnimationFrame(scrollNear);
      },
      onMove: (delta, _, at) => {
        if (held.current?.id !== id) return;
        held.current.delta = delta;
        held.current.pointer = at;
        follow();
      },
      onEnd: (_, velocity, cancelled) => {
        if (held.current?.id !== id) return;
        const { from, to } = letGo()!;
        const row = y(id);
        if (row) row.speed = clamp(velocity, -FASTEST, FASTEST) * KEEP;
        if (cancelled || to === from) {
          row?.go(0, 'settle');
          home();
          return;
        }
        timer.current = setTimeout(() => {
          if (row) row.speed = 0;
          home();
        }, ANSWER);
        latest.current.onMove?.(id, to);
      },
    });

  const note = (id: string, way: number, velocity: number) => {
    const el = els.current.get(id);
    if (el) acted.current.set(id, { way, velocity: way * Math.max(LEAVE, way * velocity), left: el.offsetLeft, width: el.offsetWidth, time: Date.now() });
  };
  const swipeAway = (id: string, el: HTMLElement) => {
    const x = mover((at) => drawFace(el, at));
    swipes.current.set(id, x);
    let from = 0;
    let wait: ReturnType<typeof setTimeout>;
    const stop = drag(el, {
      axis: 'x',
      canStart: (e) => !!latest.current.onAway && e.pointerType !== 'mouse' && !(e.target as Element).closest(`[${GRIP}]`) && !ownsSwipe(e.target, el),
      onStart: () => {
        clearTimeout(wait);
        x.stop();
        from = x.at;
      },
      onMove: (delta) => x.put(from + delta),
      onEnd: (_, velocity, cancelled) => {
        const way = Math.sign(x.at) || 1;
        if (cancelled || !(Math.abs(x.at) > el.offsetWidth * AWAY_AT || velocity * way > THROWN)) {
          x.go(0, 'settle', { velocity });
          return;
        }
        note(id, way, velocity);
        wait = setTimeout(() => x.go(0, 'settle', { velocity: 0 }), ANSWER);
        latest.current.onAway?.(id);
      },
    });
    return () => {
      stop();
      clearTimeout(wait);
      x.stop();
      swipes.current.delete(id);
    };
  };

  // A row the app took out after its action leaves as a copy: the real one is already gone from the page
  const leave = (id: string, el: HTMLElement, top: number, parent: HTMLElement) => {
    const how = acted.current.get(id)!;
    const copy = el.cloneNode(true) as HTMLElement;
    [copy, ...Array.from(copy.querySelectorAll('[id]'))].forEach((e) => e.removeAttribute('id'));
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('inert', '');
    copy.classList.remove('relative');
    Object.assign(copy.style, { position: 'absolute', top: `${top}px`, left: `${how.left}px`, width: `${how.width}px`, transform: '' });
    parent.appendChild(copy);
    const x = mover((at) => drawFace(copy, at));
    ghosts.current.add(x);
    x.at = swipes.current.get(id)?.at ?? 0;
    x.go(how.way * how.width, 'sheet', {
      velocity: how.velocity,
      past: true,
      onEnd: () => {
        copy.remove();
        ghosts.current.delete(x);
      },
    });
  };

  const on = !!(onMove || onAway);
  // The last row gone has no other to tell where the list is
  const list = useRef<HTMLElement | null>(null);
  useIsomorphicLayoutEffect(() => {
    // A list that shrinks to one row has no handles any more, but a held row has still to be let go
    if (!on && slide.rows.size === 0) return;
    const entries = ids.flatMap((id): [string, HTMLElement][] => {
      const el = els.current.get(id);
      return el ? [[id, el]] : [];
    });
    const h = held.current;
    const changedWhileHeld = h && (h.ids.length !== ids.length || h.ids.some((id, i) => id !== ids[i]));
    if (changedWhileHeld) letGo();
    const { changed, gone } = slide.place(entries);
    // The app answered a drop
    if (changed) clearTimeout(timer.current);
    if (changedWhileHeld) home();
    if (entries[0]) list.current = entries[0][1].parentElement;
    const parent = list.current;
    gone.forEach(({ id, el, top, y: was }) => {
      const how = acted.current.get(id);
      if (parent?.isConnected && top !== null && how && Date.now() - how.time < REMEMBER && !prefersReducedMotion()) leave(id, el, top + was.at, parent);
      acted.current.delete(id);
    });
  });

  // One drag for each handle and each row, kept while the element is, so a render never ends a drag
  const refs = useRef(new Map<string, (el: HTMLElement | null) => void>());
  const stops = useRef(new Map<HTMLElement, () => void>());
  const grips = useRef(new WeakMap<HTMLElement, HTMLElement>());
  useEffect(() => {
    const seen = new Set<HTMLElement>();
    const keep = (el: HTMLElement | null, start: (el: HTMLElement) => () => void) => {
      if (!el) return;
      seen.add(el);
      if (!stops.current.has(el)) stops.current.set(el, start(el));
    };
    els.current.forEach((el, id) => {
      if (onMove) {
        // Look for the handle only in a row that has none known, or whose handle was replaced
        let grip = grips.current.get(el) ?? null;
        if (!grip || !el.contains(grip)) {
          grip = el.querySelector<HTMLElement>(`[${GRIP}]`);
          if (grip) grips.current.set(el, grip);
          else grips.current.delete(el);
        }
        keep(grip, (handle) => dragByHandle(id, handle));
      }
      if (onAway) keep(el, (row) => swipeAway(id, row));
    });
    stops.current.forEach((stop, el) => {
      if (seen.has(el)) return;
      stop();
      stops.current.delete(el);
    });
  });
  useEffect(
    () => () => {
      stops.current.forEach((stop) => stop());
      stops.current.clear();
      if (held.current) cancelAnimationFrame(held.current.frame);
      held.current = null;
      window.removeEventListener('keydown', onEscape, true);
      clearTimeout(timer.current);
      lift.current?.m.stop();
      ghosts.current.forEach((x) => x.stop());
      slide.stop();
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return {
    /** The same function for a row id on every render, so React does not detach and attach each row's ref each time */
    rowRef: (id: string) => {
      const known = refs.current.get(id);
      if (known) return known;
      const ref = (el: HTMLElement | null) => {
        if (el) {
          els.current.set(id, el);
          return;
        }
        if (refs.current.get(id) !== ref) return;
        els.current.delete(id);
        refs.current.delete(id);
      };
      refs.current.set(id, ref);
      return ref;
    },
    /** The row's button was pressed: if the app takes the row out, it leaves to the end side */
    press: (id: string) => note(id, 1, LEAVE),
  };
}
