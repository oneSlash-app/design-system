'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { mover } from '../internal/mover';

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface OpenFromProps {
  /** The item that is open, or null or undefined for the list */
  openId: string | null | undefined;
  /** The list. Wrap each item in an `OpenItem`, or mark it with `data-open-id`, its id. */
  list: React.ReactNode;
  /** The open item's page. It can be empty while the list shows. */
  page: React.ReactNode;
}

/** How much the list steps back and dims behind the page */
const BACK = 0.04;
const DIM = 0.16;

interface Box {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

// What scrolls around the part: a panel, or the window
function scrollerOf(el: HTMLElement): Element {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  }
  return document.scrollingElement ?? document.documentElement;
}

function visibleBox(scroller: Element): Box {
  const all = { top: 0, left: 0, right: document.documentElement.clientWidth, bottom: window.innerHeight };
  if (scroller === document.scrollingElement) return all;
  const box = scroller.getBoundingClientRect();
  return { top: Math.max(0, box.top), left: Math.max(0, box.left), right: Math.min(all.right, box.right), bottom: Math.min(all.bottom, box.bottom) };
}

// How far a header that stays at the top, such as `SiteHeader` or the phone bar of `AppShell`, covers what scrolls
function coveredTop(box: HTMLElement, { top, left, right, bottom }: Box): number {
  let covered = 0;
  for (const hit of document.elementsFromPoint((left + right) / 2, top + 1)) {
    for (let el: Element | null = hit; el && !el.contains(box) && !box.contains(el); el = el.parentElement) {
      if (!/sticky|fixed/.test(getComputedStyle(el).position)) continue;
      const rect = el.getBoundingClientRect();
      // Not a cover over the whole window
      if (rect.height < (bottom - top) / 2) covered = Math.max(covered, rect.bottom - top);
    }
  }
  return covered;
}

// The color behind the part. A page with no fill of its own would show the list through it while it opens.
function fillBehind(el: HTMLElement): string {
  for (let p: HTMLElement | null = el; p; p = p.parentElement) {
    const { backgroundColor } = getComputedStyle(p);
    if (backgroundColor !== 'transparent' && backgroundColor !== 'rgba(0, 0, 0, 0)') return backgroundColor;
  }
  return 'Canvas';
}

// Over the other one, at the place in the window where it was before the other one took its room
function pin(el: HTMLElement, top: number) {
  Object.assign(el.style, { position: 'absolute', left: '0', right: '0', top: '0' });
  el.style.top = `${top - el.getBoundingClientRect().top}px`;
}

const clear = (el: HTMLElement) => {
  const { style } = el;
  style.position = style.left = style.right = style.top = style.transform = style.transformOrigin = '';
  style.opacity = style.clipPath = style.zIndex = style.backgroundColor = '';
};

const jump = (scroller: Element, top: number) => scroller.scrollTo({ top, behavior: 'instant' as ScrollBehavior });

/**
 * A list whose items open into a page in the same screen. The page grows out of its item and closes back into it. The list
 * stays mounted, hidden, so its state is kept, and closing puts the scroll and the focus back. It scrolls with whatever is
 * around it.
 */
export default function OpenFrom({ openId, list, page }: OpenFromProps) {
  const open = openId ?? null;
  const root = useRef<HTMLDivElement>(null);
  const listEl = useRef<HTMLDivElement>(null);
  const pageEl = useRef<HTMLDivElement>(null);
  const [startedOpen] = useState(open !== null);
  // The page stays, as it was last, until it has closed
  const [leaving, setLeaving] = useState(false);
  const lastPage = useRef(page);
  if (open !== null) lastPage.current = page;
  const [last, setLast] = useState(open);
  if (last !== open) {
    setLast(open);
    setLeaving(open === null);
  }

  const shown = useRef(open);
  const back = useRef<{ scroller: Element; top: number } | null>(null);
  const drawAt = useRef<(p: number) => void>(() => {});
  const [p] = useState(() => {
    const m = mover((at) => drawAt.current(at));
    m.at = open === null ? 0 : 1;
    return m;
  });

  useIsomorphicLayoutEffect(() => {
    const was = shown.current;
    shown.current = open;
    const [box, under, over] = [root.current, listEl.current, pageEl.current];
    if (was === open || !box || !under || !over) return;

    const focusPage = () => {
      const heading = over.querySelector<HTMLElement>('h1, h2, h3, h4, h5, h6') ?? over;
      if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    };
    const toTop = (scroller: Element) => {
      const seen = visibleBox(scroller);
      const past = seen.top + coveredTop(box, seen) - box.getBoundingClientRect().top;
      if (past > 0) jump(scroller, scroller.scrollTop - past);
    };
    // From one page to another there is no item to grow from
    if (was !== null && open !== null) {
      toTop(scrollerOf(box));
      focusPage();
      return;
    }

    const opening = open !== null;
    const { speed } = p;
    p.stop();
    const id = open ?? was!;
    const item = () => Array.from(under.querySelectorAll<HTMLElement>('[data-open-id]')).find((el) => el.dataset.openId === id);

    // Where the one that leaves is in the window, before the other takes its room
    const leaver = opening ? under : over;
    leaver.style.transform = '';
    const leaverTop = leaver.getBoundingClientRect().top;
    if (opening && !back.current) {
      const around = scrollerOf(box);
      back.current = { scroller: around, top: around.scrollTop };
    }
    const scroller = back.current?.scroller ?? scrollerOf(box);
    clear(under);
    clear(over);
    under.hidden = false;
    Object.assign(box.style, { position: 'relative', overflow: 'hidden' });
    // `clip` leaves a sticky header in the page where it is. A browser without it keeps `hidden`.
    box.style.overflow = 'clip';
    box.style.minHeight = `${visibleBox(scroller).bottom - visibleBox(scroller).top}px`;
    under.toggleAttribute('inert', opening);
    over.toggleAttribute('inert', !opening);
    pin(leaver, leaverTop);
    const seen = visibleBox(scroller);
    const visible = (rect?: DOMRect) => !!rect && rect.width > 0 && rect.bottom > seen.top && rect.top < seen.bottom;
    if (opening) toTop(scroller);
    else if (back.current) jump(scroller, back.current.top);
    // It was opened by its address, so there is no place to go back to
    else if (!visible(item()?.getBoundingClientRect())) item()?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
    pin(leaver, leaverTop);

    const from = item()?.getBoundingClientRect();
    const onScreen = visible(from);
    const full = over.getBoundingClientRect();
    over.style.zIndex = '1';
    over.style.backgroundColor = fillBehind(box);
    under.style.transformOrigin = `50% ${(seen.top + seen.bottom) / 2 - under.getBoundingClientRect().top}px`;
    drawAt.current = (at) => {
      const q = Math.min(1, Math.max(0, at));
      const z = 1 - q;
      if (from && onScreen) {
        // Only what can be seen of the page grows, so a long page is not at its full width long before its full height
        const bottom = Math.min(full.bottom, seen.bottom);
        over.style.clipPath = `inset(${Math.max(0, from.top - full.top) * z}px ${Math.max(0, full.right - from.right) * z}px ${full.bottom - bottom + Math.max(0, bottom - from.bottom) * z}px ${Math.max(0, from.left - full.left) * z}px round ${12 * z}px)`;
        over.style.opacity = String(Math.min(1, q * 5));
        under.style.transform = `scale(${1 - BACK * q})`;
      } else over.style.opacity = String(q);
      under.style.opacity = String(1 - DIM * q);
    };
    drawAt.current(p.at);

    if (opening) focusPage();
    else {
      const to = item();
      if (to) {
        const target = to.matches('a[href], button, [tabindex]') ? to : to.querySelector<HTMLElement>('a[href], button, [tabindex]') ?? to;
        if (target === to && !to.matches('a[href], button, [tabindex]')) to.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    }

    p.go(opening ? 1 : 0, 'zoom', {
      velocity: speed,
      precision: 0.002,
      onEnd: () => {
        clear(under);
        clear(over);
        box.style.position = box.style.overflow = box.style.minHeight = '';
        under.removeAttribute('inert');
        over.removeAttribute('inert');
        under.hidden = opening;
        if (!opening) {
          back.current = null;
          setLeaving(false);
        }
      },
    });
  }, [open, p]);

  useEffect(() => () => p.stop(), [p]);

  return (
    <div ref={root}>
      <div ref={listEl} hidden={startedOpen}>{list}</div>
      {(open !== null || leaving) && <div ref={pageEl}>{open !== null ? page : lastPage.current}</div>}
    </div>
  );
}

export interface OpenItemProps {
  id: string;
  /** Called when the item's first link is pressed. A press that asks for a new tab, and any other link in the item, go to their own address. */
  onOpen: (id: string) => void;
  children: React.ReactNode;
}

/** Marks an item of the list, such as a `Card` with an `href`, and opens it here instead of following its link. */
export function OpenItem({ id, onOpen, children }: OpenItemProps) {
  return (
    <div
      data-open-id={id}
      // Before the link's own handler, which may be a router's
      onClickCapture={(e) => {
        const link = e.currentTarget.querySelector<HTMLAnchorElement>('a[href]');
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !link?.contains(e.target as Node)) return;
        if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return;
        e.preventDefault();
        onOpen(id);
      }}
    >
      {children}
    </div>
  );
}

export { OpenFrom };
