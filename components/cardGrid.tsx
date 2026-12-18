'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { spanFor } from '../internal/masonry';
import Icon from './icon';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface CardGridProps {
  /** How many columns from `lg` (1024px) up. Default 3. */
  columns?: 2 | 3 | 4;
  /** Hairlines between the cards in place of a gap. Meant for `Card look="open"`. Works with the `grid` arrangement only. */
  ruled?: boolean;
  /**
   * `grid` lines the cards up in rows: one column on a phone, two from `sm` (640px), `columns` from `lg`.
   * `masonry` lets cards of different heights stack in tight columns, 24px to 31px apart: two columns on a phone, `columns` from `lg`.
   * Without a script, masonry shows a plain grid. With server rendering the page first shows that grid, then the cards move up
   * once when the script measures them, and again if a font or a late picture changes a card's height.
   * `flow` is steps in order: one row from `lg` with an arrow between each card, one column below it with an arrow down.
   * It is for 2 to 4 cards. The row has a column per card, so `columns` is not used. Past 4, the cards wrap to a new row, and the
   * arrow at the end of a row shows only in the column. The arrows are hidden from a screen reader. Default `grid`.
   */
  arrangement?: 'grid' | 'masonry' | 'flow';
  /** The cards, in reading order. Tab and a screen reader follow this order. Give each card a `key`, so masonry knows when a card comes in or goes out and measures the cards again. */
  children: React.ReactNode;
  /** `ul` reads the cards as a list, each in an `li`. Use `div` when the cards are not a list. Default `ul`. */
  as?: 'div' | 'ul';
  className?: string;
}

const gridColumns = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

// A flow's arrow sits in the gap after its card: under it in a column, beside it from lg, where the row starts
const flowArrow =
  'pointer-events-none absolute inset-x-0 top-full flex h-xlarge items-center justify-center lg:inset-x-auto lg:inset-y-0 lg:left-full lg:h-auto lg:w-xlarge';

// The small row the masonry cards span, in px
const ROW_UNIT = 8;

// Joins the class names that are set, so no stray spaces reach the markup
const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

export default function CardGrid({ columns = 3, ruled = false, arrangement = 'grid', children, as = 'ul', className = '' }: CardGridProps) {
  const listRef = useRef<HTMLElement | null>(null);
  const masonry = arrangement === 'masonry';
  const flow = arrangement === 'flow';
  const lines = ruled && arrangement === 'grid';
  const cards = React.Children.toArray(children);
  const across = Math.min(4, Math.max(2, cards.length)) as 2 | 3 | 4;
  // Changes when a card comes in or goes out, even when the number of cards stays the same
  const cardKeys = cards.map((card) => (React.isValidElement(card) ? String(card.key) : '')).join('|');

  // Masonry: the server sends a plain grid, so nothing overlaps without a script. Here each card spans as many small rows as its
  // height needs. The row gap moves into the span, so cards in a column sit 24px to 31px apart, not 24px to 55px.
  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!masonry || !list || typeof ResizeObserver === 'undefined') return;
    const items = Array.from(list.children) as HTMLElement[];
    let live = true;
    const measure = () => {
      if (!live) return;
      // The gap the classes set, read on each measure (a class may change it at a breakpoint) with the inline gap taken away
      list.style.removeProperty('row-gap');
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      // Read every height first, then write, so the browser lays out once
      const heights = items.map((item) => item.getBoundingClientRect().height);
      list.style.gridAutoRows = `${ROW_UNIT}px`;
      list.style.rowGap = '0px';
      items.forEach((item, i) => {
        item.style.gridRowEnd = `span ${spanFor(heights[i] + gap, ROW_UNIT, 0)}`;
      });
    };
    measure();
    // A late picture, a new font or a narrower window changes a card's height
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    items.forEach((item) => observer.observe(item));
    return () => {
      live = false;
      observer.disconnect();
      list.style.removeProperty('grid-auto-rows');
      list.style.removeProperty('row-gap');
      items.forEach((item) => item.style.removeProperty('grid-row-end'));
    };
  }, [masonry, as, cardKeys]);

  const listClass = cx(
    'grid',
    masonry ? 'grid-cols-2 items-start' : flow ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2',
    gridColumns[flow ? across : columns],
    // A flow's gap is wide enough for its arrows
    masonry ? 'gap-x-large gap-y-xlarge' : flow ? 'gap-xlarge' : !lines && 'gap-large',
    // Each cell draws the line on its top and left; the list hides the ones on its outer edge
    lines && '[clip-path:inset(1px_0_0_1px)]',
    className,
  );
  // In the grid arrangement the item is a grid of one cell, so the card fills the row's height and words at the foot line up.
  // A masonry card keeps its own height.
  const itemClass = cx(flow && 'relative', 'min-w-0', !masonry && 'grid', lines && 'border-l border-t border-misc-divider p-large');
  const Item = as === 'ul' ? 'li' : 'div';
  const List = as;

  return (
    <List ref={listRef as React.Ref<never>} className={listClass}>
      {cards.map((card, i) => (
        <Item key={React.isValidElement(card) && card.key != null ? card.key : i} className={itemClass}>
          {card}
          {flow && i < cards.length - 1 && (
            // At the end of a full row there is no next card beside it, so that arrow shows only in the column
            <span aria-hidden="true" className={cx(flowArrow, (i + 1) % across === 0 && 'lg:hidden')}>
              <Icon icon={ArrowDown} size="small" color="secondary" className="lg:hidden" />
              <Icon icon={ArrowRight} size="small" color="secondary" className="hidden lg:block" />
            </span>
          )}
        </Item>
      ))}
    </List>
  );
}

export { CardGrid };
