'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { focusRing } from './sharedStyles';
import { hashItem, nextHeading, normalizeOpen, toggleOpen } from '../internal/accordion';

export interface AccordionItem {
  /** Names the item in `open` and in the address (`#<id>-<item.id>`) */
  id: string;
  /** The words on the heading's button */
  title: string;
  /**
   * One line of secondary text under the title, inside the heading's button, such as a preview of the panel. A long
   * line is cut with an ellipsis. The heading, button and region stay named by the title alone; this line is the
   * button's description. Default none. For a preview of a closed item only, control `open` and leave it off open items.
   */
  secondTitle?: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  /** More than one item can be open. `false` keeps one open: opening an item closes the other. Default true. */
  multiple?: boolean;
  /** The item ids open at first, when `open` is not given */
  defaultOpen?: string[];
  /** The item ids open now. With it the accordion is controlled: say what changed in `onOpenChange`. */
  open?: string[];
  onOpenChange?: (open: string[]) => void;
  /** The heading element of each item, 2 to 4. Pick the one that fits the page's outline. Default 3. */
  headingLevel?: 2 | 3 | 4;
  /** Opens the item named by the address `#<id>-<item.id>` on load and on change, and scrolls it under a `SiteHeader` */
  linkable?: boolean;
  /** Prefixes the ids of the items and their panels */
  id: string;
  /** `ruled` has hairlines between the items and no box. `boxed` sets each item in its own box on the panel color, with `Card`'s box padding and a gap between. Default `ruled`. */
  look?: 'ruled' | 'boxed';
  /** `chevron` turns over when open. `plus` turns to a cross when open. Default `chevron`. */
  icon?: 'chevron' | 'plus';
  /**
   * An answer grows open and shrinks closed in place of showing at once. In server HTML and with no script, a closed
   * answer is `hidden`, as without `grow`. Default false.
   */
  grow?: boolean;
}

// More than this many open-able regions are noise for a screen reader's landmark list
const MAX_REGIONS = 6;

// Joins the class names that are set, so no stray spaces reach the markup
const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// The longest transition on an element, in ms: 0 with reduced motion, where the answer has no transition
const transitionMs = (el: Element) =>
  Math.max(
    0,
    ...getComputedStyle(el)
      .transitionDuration.split(',')
      .map((d) => parseFloat(d) * (d.trim().endsWith('ms') ? 1 : 1000) || 0),
  );

/**
 * Headings that each hold a full-width button opening a panel under it, with hairlines between and no box, or each in
 * its own box with `look="boxed"`.
 * Closed panels are in the server HTML, `hidden`. A panel is a `region` named by its heading when there are 6 items
 * or fewer. Up, Down, Home and End move between the headings.
 */
export default function Accordion({
  items,
  multiple = true,
  defaultOpen = [],
  open,
  onOpenChange,
  headingLevel = 3,
  linkable = false,
  id,
  look = 'ruled',
  icon = 'chevron',
  grow = false,
}: AccordionProps) {
  const ids = items.map((item) => item.id);
  const [inner, setInner] = useState(() => normalizeOpen(defaultOpen, ids, multiple));
  const controlled = open !== undefined;
  const current = normalizeOpen(controlled ? open : inner, ids, multiple);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  // A growing answer stays `hidden` until the script runs, then closes by height and is `inert`
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (grow) setReady(true);
  }, [grow]);
  // React 18 and 19 treat the `inert` prop differently, so it is set on the element here, before paint, so a closed answer
  // never takes Tab for a frame
  useIsomorphicLayoutEffect(() => {
    panels.current.forEach((panel, index) => {
      if (!panel) return;
      if (grow && ready && !current.includes(ids[index])) panel.setAttribute('inert', '');
      else panel.removeAttribute('inert');
    });
  });
  // The effect below reads the latest values through here, so the hashchange listener is not re-bound on every render
  const latest = useRef({ current, controlled, multiple, onOpenChange, grow });
  latest.current = { current, controlled, multiple, onOpenChange, grow };

  const change = (next: string[]) => {
    if (!latest.current.controlled) setInner(next);
    latest.current.onOpenChange?.(next);
  };

  const key = ids.join('\n');
  useEffect(() => {
    if (!linkable) return;
    let frame = 0;
    // Undoes the wait for a shrinking answer, when a new hash comes first or the accordion goes
    let stopWaiting = () => {};
    // On mount the browser has already jumped to a server-rendered #hash, so scroll again only when the heading sits
    // under the header (where that jump put it). A reload or back that restored a scroll position far from it stays.
    let first = true;
    const apply = () => {
      const item = hashItem(window.location.hash, id, ids);
      if (!item) return;
      const heading = document.getElementById(`${id}-${item}`);
      let scroll = true;
      if (first && heading) {
        const offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--os-header-offset')) || 0;
        const top = heading.getBoundingClientRect().top;
        // A client-rendered page has no jump to rely on: at the top of the page, a heading far below needs the scroll
        scroll = (top > -2 && top <= offset + 2) || (window.scrollY === 0 && top > offset + 2);
      }
      first = false;
      const { current: now, multiple: many, grow: growing } = latest.current;
      const next = now.includes(item) ? now : toggleOpen(now, item, many);
      if (next !== now) change(next);
      if (!scroll) return;
      // The answers that close. Without grow they leave the layout at once; with grow they shrink over the section duration.
      const closing = now.filter((other) => !next.includes(other));
      const toHeading = () =>
        document.getElementById(`${id}-${item}`)?.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
      // Bring the heading just under the header (scroll-margin-top), after the next render
      cancelAnimationFrame(frame);
      stopWaiting();
      frame = requestAnimationFrame(() => {
        toHeading();
        if (!growing || closing.length === 0) return;
        // A growing answer above the heading is still shrinking, so the heading moves up past the header as it does.
        // Scroll again once the shrink ends, or after its duration if no transitionend comes.
        const grids = closing
          .map((other) => document.getElementById(`${id}-${other}-panel`)?.firstElementChild)
          // A hidden answer (before the script is ready) has no height and no shrink to wait for
          .filter((el): el is HTMLElement => el instanceof HTMLElement && el.getBoundingClientRect().height > 0);
        const wait = Math.max(0, ...grids.map(transitionMs));
        if (wait === 0) return;
        let timer = 0;
        const onEnd = (e: TransitionEvent) => {
          if (grids.includes(e.target as HTMLElement)) done();
        };
        const done = () => {
          stopWaiting();
          toHeading();
        };
        stopWaiting = () => {
          window.clearTimeout(timer);
          grids.forEach((grid) => grid.removeEventListener('transitionend', onEnd));
          stopWaiting = () => {};
        };
        grids.forEach((grid) => grid.addEventListener('transitionend', onEnd));
        timer = window.setTimeout(done, wait + 100);
      });
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => {
      cancelAnimationFrame(frame);
      stopWaiting();
      window.removeEventListener('hashchange', apply);
    };
  }, [linkable, id, key]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const to = nextHeading(e.key, index, items.length);
    if (to < 0) return;
    e.preventDefault();
    buttons.current[to]?.focus();
  };

  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4';
  const regions = items.length <= MAX_REGIONS;
  const boxed = look === 'boxed';
  const Toggle = icon === 'plus' ? Plus : ChevronDown;
  const turned = icon === 'plus' ? 'rotate-45' : 'rotate-180';
  // A boxed item has Card's box padding on the parts that act, so the whole top of the box opens it: the button takes the
  // top and sides, and the answer the sides and bottom. An open button keeps Card's gap between title and body under it.
  const boxedButton = (isOpen: boolean) =>
    cx(
      'rounded-container px-large pt-large md:px-xxlarge md:pt-xxlarge',
      isOpen ? 'pb-medium' : 'pb-large md:pb-xxlarge',
      // With grow the space under the title changes with the answer, so the box's height moves in one piece
      grow && 'transition-[padding] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none',
    );
  const answer = `${boxed ? 'px-large pb-large md:px-xxlarge md:pb-xxlarge' : 'pb-4'} text-body1 text-fg-secondary`;

  return (
    <div className={boxed ? 'flex w-full flex-col gap-medium' : 'w-full border-y border-misc-divider divide-y divide-misc-divider'}>
      {items.map((item, index) => {
        const isOpen = current.includes(item.id);
        const headingId = `${id}-${item.id}`;
        const buttonId = `${headingId}-button`;
        const panelId = `${headingId}-panel`;
        const { secondTitle } = item;
        // With a second line, names point at the title's own span: a reference to the button would read both lines
        const titleId = secondTitle ? `${headingId}-title` : undefined;
        const secondId = secondTitle ? `${headingId}-second` : undefined;
        return (
          <div key={item.id} className={boxed ? 'rounded-container bg-background-panel' : undefined}>
            <Heading id={headingId} aria-labelledby={titleId} className="m-0 scroll-mt-[var(--os-header-offset,0px)]">
              <button
                ref={(el) => {
                  buttons.current[index] = el;
                }}
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-labelledby={titleId}
                aria-describedby={secondId}
                onClick={() => change(toggleOpen(current, item.id, multiple))}
                onKeyDown={(e) => onKeyDown(e, index)}
                className={`flex w-full items-center justify-between gap-3 ${boxed ? boxedButton(isOpen) : 'rounded-control py-3'} text-left text-subtitle1 text-fg-primary ${focusRing}`}
              >
                {secondTitle ? (
                  <span className="flex min-w-0 flex-col">
                    <span id={titleId} className="min-w-0 break-words">{item.title}</span>
                    <span id={secondId} className="truncate text-body2 text-fg-secondary">{secondTitle}</span>
                  </span>
                ) : (
                  <span className="min-w-0 break-words">{item.title}</span>
                )}
                <Toggle
                  aria-hidden
                  strokeWidth={2}
                  className={`h-6 w-6 shrink-0 text-fg-secondary transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ${
                    isOpen ? turned : ''
                  }`}
                />
              </button>
            </Heading>
            {grow ? (
              <div
                ref={(el) => {
                  panels.current[index] = el;
                }}
                id={panelId}
                hidden={!isOpen && !ready}
                role={regions ? 'region' : undefined}
                aria-labelledby={regions ? titleId ?? buttonId : undefined}
                aria-hidden={!isOpen && ready ? true : undefined}
              >
                <div
                  className={`grid ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  } transition-[grid-template-rows] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none`}
                >
                  <div className="overflow-hidden">
                    <div className={answer}>{item.content}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                id={panelId}
                hidden={!isOpen}
                role={regions ? 'region' : undefined}
                aria-labelledby={regions ? titleId ?? buttonId : undefined}
                className={answer}
              >
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export { Accordion };
