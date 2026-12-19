'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { segmentTrackStyle, useSlidingIndicator } from './slidingIndicator';
import { focusRing } from './sharedStyles';
import { hashId, isAtBottom, pickCurrent } from '../internal/scrollSpy';

export interface OnThisPageItem {
  /** The id of the heading on the page; the link goes to `#id` */
  id: string;
  label: string;
  /** 3 is indented under the 2 above it. A row does not draw it. Default 2. */
  level?: 2 | 3;
}

interface OnThisPageProps {
  /** The page's headings, in page order. Fewer than two render nothing. In a row only the level 2 items count toward the two. */
  items: OnThisPageItem[];
  /** Names the nav. Default 'On this page'. */
  'aria-label'?: string;
  /** The id of the element that scrolls, when it is not the window */
  root?: string;
  /**
   * How far below the top of the scroll area a heading counts as reached, in px. Default 40, plus the height of a
   * `SiteHeader` above the page (`--os-header-offset`) when the window scrolls. A click scrolls the heading to just
   * under that header, or to its `scroll-margin-top` when that is more. Leave it out in a row: the row sets where a
   * heading lands.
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
  /**
   * 'column', the default, is a list for an aside. 'row' is one line that sticks under the `SiteHeader` at every width and
   * scrolls sideways inside itself, for a few short labels such as months. It sticks only inside its parent, so make it a
   * direct child of the tall element that holds the sections. A row does not draw `level: 3` items. It gives each heading
   * in `items` a scroll margin, so a click or a `#hash` link lands below the header and the row. The header must be on the
   * page before the row or with it: one that comes later does not scroll a page opened with a `#hash` again.
   */
  layout?: 'column' | 'row';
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

const scrollMetrics = (rootEl: HTMLElement | null) =>
  rootEl
    ? { scrollTop: rootEl.scrollTop, clientHeight: rootEl.clientHeight, scrollHeight: rootEl.scrollHeight }
    : { scrollTop: window.scrollY, clientHeight: window.innerHeight, scrollHeight: document.documentElement.scrollHeight };

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The space between a row and the heading a jump lands on
const ROW_GAP = 16;
// The focus ring ends 4px outside a link; one more for a link whose width is not a whole number of pixels
const RING_ROOM = 5;

// Scrolls the row sideways, and nothing else, until the link and the focus ring around it are in view. It scrolls also
// when the link is in view already, to stop a glide to the link before it, which would take this one out of view.
const revealInRow = (nav: HTMLElement, link: HTMLElement, jump = prefersReducedMotion()) => {
  const start = link.offsetLeft - RING_ROOM;
  const end = link.offsetLeft + link.offsetWidth + RING_ROOM - nav.clientWidth;
  const left = Math.min(start, Math.max(end, nav.scrollLeft));
  nav.scrollTo({ left, behavior: jump || left === nav.scrollLeft ? 'instant' : 'smooth' });
};

// A layout effect does not run on the server and warns there
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const INPUT_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

/**
 * Links to a long page's headings, with the one the reader is at marked. The current heading is the last one
 * above `offset`; the last item at the end of the scroll; the one in the `#hash` on load. A click keeps its item
 * current until the scroll ends. Reduced motion jumps instead of scrolling. `history="replace"` leaves no entry
 * for Back, and `keepInView` holds the heading while the page above it loads. `layout="row"` is one sticky line of
 * the same links under the header.
 */
export default function OnThisPage({
  items,
  'aria-label': ariaLabel = 'On this page',
  root,
  offset,
  history: historyMode = 'push',
  keepInView = false,
  layout = 'column',
}: OnThisPageProps) {
  const isRow = layout === 'row';
  const shown = isRow ? items.filter((item) => item.level !== 3) : items;
  const ids = shown.map((item) => item.id);
  const key = ids.join('\n');
  const [current, setCurrent] = useState<string | null>(shown[0]?.id ?? null);
  const { containerRef, indicator } = useSlidingIndicator(`${key}|${current}`, isRow ? revealInRow : undefined);
  const pin = useRef<{ id: string; until: 'input' | 'scrollend' } | null>(null);
  const pinTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // The effect below puts its recompute here, for the click handler
  const refresh = useRef<() => void>(() => {});
  // Ends the hold a click with keepInView started
  const letGo = useRef<() => void>(() => {});
  useEffect(() => () => letGo.current(), []);

  // A row covers the top of the page, so every heading gets a scroll margin that clears it. A click, a #hash link and the
  // current item all read that margin. The header's height stays a variable in it, so it follows a header that arrives,
  // grows or goes. A layout effect sets it before a router scrolls to the #hash.
  const allIds = items.map((item) => item.id);
  const opened = useRef(false);
  useIsomorphicLayoutEffect(() => {
    const nav = containerRef.current;
    if (!isRow || !nav) return;
    const rootEl = root ? document.getElementById(root) : null;
    const own = new Map<HTMLElement, string>();
    const setMargins = () => {
      const height = nav.getBoundingClientRect().height + ROW_GAP;
      allIds.forEach((id) => {
        const heading = document.getElementById(id);
        if (!heading) return;
        if (!own.has(heading)) own.set(heading, heading.style.scrollMarginTop);
        heading.style.scrollMarginTop = rootEl ? `${height}px` : `calc(var(--os-header-offset, 0px) + ${height}px)`;
      });
    };

    const hashed = opened.current ? null : document.getElementById(hashId(window.location.hash, allIds) ?? '');
    opened.current = true;
    const jumpedTo = hashed ? landing(hashed, 0) : 0;
    setMargins();
    // Opened with a #hash, the browser scrolled there before the margin was set. Scroll once more, only if the heading is
    // still where that jump left it: at its old margin, or lower at the end of the page. Anywhere else the reader has
    // scrolled on, and after Back or a reload the browser has put back the reader's own place.
    const visit = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (hashed && (!visit || visit.type === 'navigate')) {
      const top = hashed.getBoundingClientRect().top - (rootEl ? rootEl.getBoundingClientRect().top : 0);
      const short = top > jumpedTo && top < landing(hashed, 0) && isAtBottom(scrollMetrics(rootEl));
      if (Math.abs(top - jumpedTo) < 2 || short) hashed.scrollIntoView({ block: 'start', behavior: 'instant' });
    }

    // The row changes height as fonts load, and a heading can come to the page later
    const observer = new ResizeObserver(setMargins);
    [nav, ...(rootEl ? Array.from(rootEl.children) : [document.body])].forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      own.forEach((margin, heading) => {
        heading.style.scrollMarginTop = margin;
      });
    };
  }, [isRow, allIds.join('\n'), root]); // eslint-disable-line react-hooks/exhaustive-deps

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
      const i = pickCurrent(tops, offset ?? 40 + gap, isAtBottom(scrollMetrics(rootEl)));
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
    // The heading ends just under a header above the page; 'instant' ignores a page's own `scroll-behavior: smooth`
    const behavior = prefersReducedMotion() ? ('instant' as ScrollBehavior) : 'smooth';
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

  if (shown.length < 2) return null;

  if (isRow) {
    // Under the header (z-10), over the page. The padding keeps the focus ring inside the part that scrolls
    return (
      <nav
        ref={containerRef}
        aria-label={ariaLabel}
        style={segmentTrackStyle}
        className={`sticky ${
          root ? 'top-0' : 'top-[var(--os-header-offset,0px)]'
        } z-[9] overflow-x-auto border-b border-misc-divider bg-background-default px-1 py-1.5`}
      >
        {indicator && (
          <span
            aria-hidden
            className={`pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-primary-dark ${
              indicator.animate ? 'transition-[transform,width] duration-[var(--os-duration-slide)] ease-emphasized motion-reduce:transition-none' : ''
            }`}
            style={{ transform: `translateX(${indicator.x}px)`, width: indicator.width }}
          />
        )}
        <ul className="m-0 flex w-max list-none gap-1 p-0">
          {shown.map((item) => {
            const isCurrent = item.id === current;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isCurrent ? 'location' : undefined}
                  data-tab-selected={isCurrent ? 'true' : undefined}
                  onClick={(e) => onLinkClick(e, item.id)}
                  // A browser leaves a focused link that is partly in view where it is, with its ring cut off. Not for a
                  // pointer: the link would move from under it before the click
                  onFocus={(e) => {
                    const link = e.currentTarget;
                    if (containerRef.current && link.matches(':focus-visible')) revealInRow(containerRef.current, link, true);
                  }}
                  className={`block whitespace-nowrap rounded-control px-2 py-1 text-body2 hover:text-fg-primary ${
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
