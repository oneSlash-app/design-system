'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useSlidingIndicator } from './slidingIndicator';
import { focusRing } from './sharedStyles';
import { hashId, isAtBottom, pickCurrent } from '../internal/scrollSpy';

export interface OnThisPageItem {
  /** The id of the heading on the page; the link goes to `#id` */
  id: string;
  label: string;
  /** 3 is indented under the 2 above it. Default 2. */
  level?: 2 | 3;
}

interface OnThisPageProps {
  /** The page's headings, in page order. Fewer than two render nothing. */
  items: OnThisPageItem[];
  /** Names the nav. Default 'On this page'. */
  'aria-label'?: string;
  /** The id of the element that scrolls, when it is not the window */
  root?: string;
  /**
   * How far below the top of the scroll area a heading counts as reached, in px. Default 40, plus the height of a
   * `SiteHeader` above the page (`--os-header-offset`) when the window scrolls. A click scrolls the heading to just
   * under that header, or to its `scroll-margin-top` when that is more.
   */
  offset?: number;
  /**
   * What a click does to the browser history. 'push', the default, adds an entry for the `#hash`, so Back returns
   * to where the reader was. 'replace' changes the address only, for a page that Back should leave.
   */
  history?: 'push' | 'replace';
  /**
   * After a click, keep the heading in place while the page changes height, as images above it load. It lets go
   * after 3 seconds, or when the reader scrolls, presses a key or presses the pointer.
   */
  keepInView?: boolean;
}

// A click or a #hash pins its item as current while the page scrolls there, so the items in between don't flash past
const PIN_LIMIT = 1000;
// With keepInView, how long after a click the heading is held in place
const KEEP_LIMIT = 3000;
const headerOffset = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--os-header-offset')) || 0;

// Where a jump puts a heading, from the top of the scroll area: under the header (`gap`), or lower when the
// heading's own scroll-margin-top asks for it, as a #hash link would
const landing = (heading: Element, gap: number) =>
  Math.max(gap, parseFloat(getComputedStyle(heading).scrollMarginTop) || 0);

const INPUT_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

/**
 * Links to a long page's headings, with the one the reader is at marked. The current heading is the last one
 * above `offset`; the last item at the end of the scroll; the one in the `#hash` on load. A click keeps its item
 * current until the scroll ends. Reduced motion jumps instead of scrolling. `history="replace"` leaves no entry
 * for Back, and `keepInView` holds the heading while the page above it loads.
 */
export default function OnThisPage({
  items,
  'aria-label': ariaLabel = 'On this page',
  root,
  offset,
  history: historyMode = 'push',
  keepInView = false,
}: OnThisPageProps) {
  const ids = items.map((item) => item.id);
  const key = ids.join('\n');
  const [current, setCurrent] = useState<string | null>(items[0]?.id ?? null);
  const { containerRef, indicator } = useSlidingIndicator(`${key}|${current}`);
  const pin = useRef<{ id: string; until: 'input' | 'scrollend' } | null>(null);
  const pinTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // The effect below puts its recompute here, for the click handler
  const refresh = useRef<() => void>(() => {});
  // Ends the hold a click with keepInView started
  const letGo = useRef<() => void>(() => {});
  useEffect(() => () => letGo.current(), []);

  const setPin = (id: string, until: 'input' | 'scrollend') => {
    clearTimeout(pinTimer.current);
    pin.current = { id, until };
    setCurrent(id);
    // Where scrollend exists it ends the pin; the timer is for a browser without it
    if (until === 'scrollend' && !('onscrollend' in window)) {
      pinTimer.current = setTimeout(() => {
        pin.current = null;
        refresh.current();
      }, PIN_LIMIT);
    }
  };

  useEffect(() => {
    if (ids.length < 2) return;
    const rootEl = root ? document.getElementById(root) : null;
    const target: Window | HTMLElement = rootEl ?? window;
    let frame = 0;

    const compute = () => {
      frame = 0;
      if (pin.current) return;
      const base = rootEl ? rootEl.getBoundingClientRect().top : 0;
      const gap = rootEl ? 0 : headerOffset();
      const tops = ids.map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        // By default a heading with a deeper scroll margin counts as reached that much lower, so it is current
        // where a jump leaves it. A caller's `offset` is taken as it is.
        return el.getBoundingClientRect().top - base - (offset === undefined ? landing(el, gap) - gap : 0);
      });
      const metrics = rootEl
        ? { scrollTop: rootEl.scrollTop, clientHeight: rootEl.clientHeight, scrollHeight: rootEl.scrollHeight }
        : {
            scrollTop: window.scrollY,
            clientHeight: window.innerHeight,
            scrollHeight: document.documentElement.scrollHeight,
          };
      const i = pickCurrent(tops, offset ?? 40 + gap, isAtBottom(metrics));
      if (i >= 0) setCurrent(ids[i]);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };
    refresh.current = compute;

    const release = (only?: 'input' | 'scrollend') => {
      if (!pin.current || (only && pin.current.until !== only)) return;
      clearTimeout(pinTimer.current);
      pin.current = null;
      schedule();
    };
    const onInput = () => release();
    const onScrollEnd = () => release('scrollend');
    const onHashChange = () => {
      const id = hashId(window.location.hash, ids);
      if (id) setPin(id, 'scrollend');
    };

    // Opened with a #hash: that item is current until the reader scrolls
    const initial = hashId(window.location.hash, ids);
    if (initial) setPin(initial, 'input');
    else compute();

    target.addEventListener('scroll', schedule, { passive: true });
    target.addEventListener('scrollend', onScrollEnd);
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', onHashChange);
    INPUT_EVENTS.forEach((type) => target.addEventListener(type, onInput, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(pinTimer.current);
      pin.current = null;
      refresh.current = () => {};
      target.removeEventListener('scroll', schedule);
      target.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', onHashChange);
      INPUT_EVENTS.forEach((type) => target.removeEventListener(type, onInput));
    };
  }, [key, root, offset]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scrolls to the heading again each time the page changes height. Until the click's own scroll ends it keeps
  // that scroll's behavior, so the glide carries on to where the heading is now; after that it jumps.
  const keep = (id: string, heading: HTMLElement, rootEl: HTMLElement | null, behavior: ScrollBehavior) => {
    if (typeof ResizeObserver === 'undefined') return;
    const target: Window | HTMLElement = rootEl ?? window;
    let arrived = false;
    const onScrollEnd = () => {
      arrived = true;
    };
    const arrival = setTimeout(onScrollEnd, PIN_LIMIT);
    const align = () => {
      if (!heading.isConnected) return stop();
      const base = rootEl ? rootEl.getBoundingClientRect().top : 0;
      const delta = heading.getBoundingClientRect().top - base - landing(heading, rootEl ? 0 : headerOffset());
      const top = rootEl ? rootEl.scrollTop : window.scrollY;
      const room = rootEl
        ? rootEl.scrollHeight - rootEl.clientHeight - top
        : document.documentElement.scrollHeight - window.innerHeight - top;
      if (Math.abs(delta > 0 ? Math.min(delta, room) : Math.max(delta, -top)) < 1) return;
      setPin(id, 'scrollend');
      (rootEl ?? window).scrollBy({ top: delta, behavior: arrived ? ('instant' as ScrollBehavior) : behavior });
    };
    const observer = new ResizeObserver(align);
    // A scrolling element keeps its own size as its content grows, so its children are watched
    (rootEl ? Array.from(rootEl.children) : [document.body]).forEach((el) => observer.observe(el));
    const limit = setTimeout(() => stop(), KEEP_LIMIT);
    const onInput = () => stop();
    function stop() {
      clearTimeout(arrival);
      clearTimeout(limit);
      observer.disconnect();
      target.removeEventListener('scrollend', onScrollEnd);
      INPUT_EVENTS.forEach((type) => window.removeEventListener(type, onInput));
    }
    target.addEventListener('scrollend', onScrollEnd);
    INPUT_EVENTS.forEach((type) => window.addEventListener(type, onInput, { passive: true }));
    letGo.current = stop;
  };

  const onLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const heading = document.getElementById(id);
    if (!heading) return;
    e.preventDefault();
    const rootEl = root ? document.getElementById(root) : null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The heading ends just under a header above the page; 'instant' ignores a page's own `scroll-behavior: smooth`
    const behavior = reduced ? ('instant' as ScrollBehavior) : 'smooth';
    const gap = rootEl ? 0 : headerOffset();
    const delta =
      heading.getBoundingClientRect().top - (rootEl ? rootEl.getBoundingClientRect().top : 0) - landing(heading, gap);
    const address = `#${encodeURIComponent(id)}`;
    if (historyMode === 'replace') window.history.replaceState(window.history.state, '', address);
    else window.history.pushState(window.history.state, '', address);
    letGo.current();
    if (keepInView) keep(id, heading, rootEl, behavior);
    const top = rootEl ? rootEl.scrollTop : window.scrollY;
    const room = rootEl
      ? rootEl.scrollHeight - rootEl.clientHeight - top
      : document.documentElement.scrollHeight - window.innerHeight - top;
    if (Math.abs(delta > 0 ? Math.min(delta, room) : Math.max(delta, -top)) < 1) {
      // Nowhere to scroll (already there, or at an end): no scrollend to wait for
      setCurrent(id);
      return;
    }
    setPin(id, 'scrollend');
    if (rootEl) rootEl.scrollBy({ top: delta, behavior });
    else window.scrollBy({ top: delta, behavior });
  };

  if (items.length < 2) return null;

  return (
    <nav ref={containerRef} aria-label={ariaLabel} className="relative border-l border-misc-divider">
      {indicator && (
        <span
          aria-hidden
          className={`pointer-events-none absolute -left-px top-0 w-0.5 rounded-full bg-primary-dark ${
            indicator.animate ? 'transition-[transform,height] duration-[var(--os-duration-slide)] ease-emphasized motion-reduce:transition-none' : ''
          }`}
          style={{ transform: `translateY(${indicator.y}px)`, height: indicator.height }}
        />
      )}
      <ul className="m-0 flex list-none flex-col p-0">
        {items.map((item) => {
          const isCurrent = item.id === current;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={isCurrent ? 'location' : undefined}
                data-tab-selected={isCurrent ? 'true' : undefined}
                onClick={(e) => onLinkClick(e, item.id)}
                className={`block rounded-control py-1 pr-2 text-body2 hover:text-fg-primary ${item.level === 3 ? 'pl-6' : 'pl-3'} ${
                  isCurrent ? 'text-fg-primary' : 'text-fg-secondary'
                } ${focusRing}`}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export { OnThisPage };
