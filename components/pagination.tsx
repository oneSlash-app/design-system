'use client';
import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './button';
import IconButton from './iconButton';
import { formatCount } from './formatNumber';

interface PaginationProps {
  /** The page being shown, counted from 1. */
  page: number;
  /** How many pages there are. With 1 or fewer, nothing renders. */
  pageCount: number;
  /** Called with the page asked for. Also called with the last page when `page` is past `pageCount` (a filter left fewer pages). */
  onPageChange?: (page: number) => void;
  /** Names the navigation. Defaults to 'Pages'. */
  'aria-label'?: string;
  /** `default` is 'Previous', 'Page 3 of 12' and 'Next'. `compact` is two small arrows and '2 of 5', for a card. */
  variant?: 'default' | 'compact';
  /** Makes Previous and Next links to the address of that page, with `rel="prev"` and `rel="next"`. `onPageChange` is still called. */
  getHref?: (page: number) => string;
  /**
   * The id of the element (the table) to scroll to the top of the view after a press of Previous or Next. Instant under
   * reduced motion. Focus stays on Next so a keyboard user keeps paging, and the live region announces the page.
   * A page set from outside (a filter reset) does not scroll.
   */
  scrollTargetId?: string;
}

/**
 * Previous and Next with the page named in words. There are no numbered buttons: they do not fit a phone or 500 pages.
 * The page text is a polite live region. When the press that reaches the first or last page leaves focus on a
 * disabled button, focus moves to the other one.
 */
export default function Pagination({
  page,
  pageCount,
  onPageChange,
  'aria-label': ariaLabel = 'Pages',
  variant = 'default',
  getHref,
  scrollTargetId,
}: PaginationProps) {
  const navRef = useRef<HTMLElement>(null);
  const prevRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const nextRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const pending = useRef<{ to: number; focus: 'prev' | 'next' } | null>(null);
  const onChange = useRef(onPageChange);
  onChange.current = onPageChange;
  const lastPage = useRef(page);
  // The page a press of Previous or Next asked for, so only reaching it scrolls: a parent resetting the page, the clamp and the first render do not
  const pressed = useRef<number | null>(null);

  const last = Math.max(1, pageCount);
  const shown = Math.max(1, Math.min(page, last));

  // A filter that leaves fewer pages than the one being shown
  useEffect(() => {
    if (page > pageCount) onChange.current?.(last);
  }, [page, pageCount, last]);

  // Focus must not drop to the page when the Button it was on turns disabled
  useEffect(() => {
    const p = pending.current;
    if (!p || p.to !== shown) return;
    pending.current = null;
    const active = document.activeElement;
    if (active && active !== document.body && !navRef.current?.contains(active)) return;
    (p.focus === 'prev' ? prevRef : nextRef).current?.focus();
  }, [shown]);

  useEffect(() => {
    if (lastPage.current === shown) return;
    lastPage.current = shown;
    const byPress = pressed.current === shown;
    pressed.current = null;
    if (!scrollTargetId || !byPress) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(scrollTargetId)?.scrollIntoView({ block: 'start', behavior: reduced ? ('instant' as ScrollBehavior) : 'smooth' });
  }, [shown, scrollTargetId]);

  if (pageCount <= 1) return null;

  const atFirst = shown <= 1;
  const atLast = shown >= last;

  const go = (to: number, from: 'prev' | 'next') => {
    if (to < 1 || to > last || to === shown) return;
    if (to === 1 || to === last) pending.current = { to, focus: from === 'prev' ? 'next' : 'prev' };
    pressed.current = to;
    onChange.current?.(to);
  };
  const prevHref = getHref && !atFirst ? getHref(shown - 1) : undefined;
  const nextHref = getHref && !atLast ? getHref(shown + 1) : undefined;
  // `rel` is not a Button prop; it lands on the anchor with the rest
  const prevRel = prevHref ? ({ rel: 'prev' } as object) : {};
  const nextRel = nextHref ? ({ rel: 'next' } as object) : {};
  const of = `${formatCount(shown)} of ${formatCount(pageCount)}`;
  const text = variant === 'compact' ? of : `Page ${of}`;
  const live = (
    <span aria-live="polite" aria-atomic="true" className={`tabular-nums text-fg-secondary ${variant === 'compact' ? 'text-caption' : 'text-body2'}`}>
      {text}
    </span>
  );

  if (variant === 'compact') {
    return (
      <nav ref={navRef} aria-label={ariaLabel} className="flex items-center gap-1">
        <IconButton
          ref={prevRef}
          color="iconOnly"
          size="tiny"
          state={atFirst ? 'disabled' : 'enabled'}
          icon={ChevronLeft}
          ariaLabel="Previous page"
          href={prevHref}
          onClick={() => go(shown - 1, 'prev')}
          {...prevRel}
        />
        {live}
        <IconButton
          ref={nextRef}
          color="iconOnly"
          size="tiny"
          state={atLast ? 'disabled' : 'enabled'}
          icon={ChevronRight}
          ariaLabel="Next page"
          href={nextHref}
          onClick={() => go(shown + 1, 'next')}
          {...nextRel}
        />
      </nav>
    );
  }

  return (
    <nav ref={navRef} aria-label={ariaLabel} className="flex items-center justify-between gap-2">
      <Button
        ref={prevRef}
        size="small"
        type="tertiary"
        state={atFirst ? 'disabled' : 'enabled'}
        label="Previous"
        decoIcon={ChevronLeft}
        aria-label="Previous page"
        href={prevHref}
        onClickButton={() => go(shown - 1, 'prev')}
        {...prevRel}
      />
      {live}
      <Button
        ref={nextRef}
        size="small"
        type="tertiary"
        state={atLast ? 'disabled' : 'enabled'}
        label="Next"
        actionIcon={ChevronRight}
        aria-label="Next page"
        href={nextHref}
        onClickButton={() => go(shown + 1, 'next')}
        {...nextRel}
      />
    </nav>
  );
}
