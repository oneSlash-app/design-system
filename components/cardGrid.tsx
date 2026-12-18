'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { spanFor } from '../internal/masonry';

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
   * once when the script measures them, and again if a font or a late picture changes a card's height. Default `grid`.
   */
  arrangement?: 'grid' | 'masonry';
  /** The cards, in reading order. Tab and a screen reader follow this order. */
  children: React.ReactNode;
  /** `ul` reads the cards as a list, each in an `li`. Use `div` when the cards are not a list. Default `ul`. */
  as?: 'div' | 'ul';
  className?: string;
}

const gridColumns = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

// The small row the masonry cards span, in px
const ROW_UNIT = 8;

// Joins the class names that are set, so no stray spaces reach the markup
const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

export default function CardGrid({ columns = 3, ruled = false, arrangement = 'grid', children, as = 'ul', className = '' }: CardGridProps) {
  const listRef = useRef<HTMLElement | null>(null);
  const masonry = arrangement === 'masonry';
  const lines = ruled && !masonry;
  const cards = React.Children.toArray(children);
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
    masonry ? 'grid-cols-2 items-start' : 'grid-cols-1 sm:grid-cols-2',
    gridColumns[columns],
    masonry ? 'gap-x-large gap-y-xlarge' : !lines && 'gap-large',
    // Each cell draws the line on its top and left; the list hides the ones on its outer edge
    lines && '[clip-path:inset(1px_0_0_1px)]',
    className,
  );
  // In the grid arrangement the item is a grid of one cell, so the card fills the row's height and words at the foot line up.
  // A masonry card keeps its own height.
  const itemClass = cx('min-w-0', !masonry && 'grid', lines && 'border-l border-t border-misc-divider p-large');
  const Item = as === 'ul' ? 'li' : 'div';
  const List = as;

  return (
    <List ref={listRef as React.Ref<never>} className={listClass}>
      {cards.map((card, i) => (
        <Item key={React.isValidElement(card) && card.key != null ? card.key : i} className={itemClass}>
          {card}
        </Item>
      ))}
    </List>
  );
}

export { CardGrid };
