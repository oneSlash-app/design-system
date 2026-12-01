'use client';
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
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
}

// More than this many open-able regions are noise for a screen reader's landmark list
const MAX_REGIONS = 6;

/**
 * Headings that each hold a full-width button opening a panel under it, with hairlines between and no box.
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
}: AccordionProps) {
  const ids = items.map((item) => item.id);
  const [inner, setInner] = useState(() => normalizeOpen(defaultOpen, ids, multiple));
  const controlled = open !== undefined;
  const current = normalizeOpen(controlled ? open : inner, ids, multiple);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  // The effect below reads the latest values through here, so the hashchange listener is not re-bound on every render
  const latest = useRef({ current, controlled, multiple, onOpenChange });
  latest.current = { current, controlled, multiple, onOpenChange };

  const change = (next: string[]) => {
    if (!latest.current.controlled) setInner(next);
    latest.current.onOpenChange?.(next);
  };

  const key = ids.join('\n');
  useEffect(() => {
    if (!linkable) return;
    let frame = 0;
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
      const { current: now, multiple: many } = latest.current;
      if (!now.includes(item)) change(toggleOpen(now, item, many));
      if (!scroll) return;
      // After the panels that close have left the layout, bring the heading just under the header (scroll-margin-top)
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        document.getElementById(`${id}-${item}`)?.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
      });
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => {
      cancelAnimationFrame(frame);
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

  return (
    <div className="w-full border-y border-misc-divider divide-y divide-misc-divider">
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
          <div key={item.id}>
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
                className={`flex w-full items-center justify-between gap-3 rounded-control py-3 text-left text-subtitle1 text-fg-primary ${focusRing}`}
              >
                {secondTitle ? (
                  <span className="flex min-w-0 flex-col">
                    <span id={titleId} className="min-w-0 break-words">{item.title}</span>
                    <span id={secondId} className="truncate text-body2 text-fg-secondary">{secondTitle}</span>
                  </span>
                ) : (
                  <span className="min-w-0 break-words">{item.title}</span>
                )}
                <ChevronDown
                  aria-hidden
                  strokeWidth={2}
                  className={`h-6 w-6 shrink-0 text-fg-secondary transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </Heading>
            <div
              id={panelId}
              hidden={!isOpen}
              role={regions ? 'region' : undefined}
              aria-labelledby={regions ? titleId ?? buttonId : undefined}
              className="pb-4 text-body1 text-fg-secondary"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export { Accordion };
