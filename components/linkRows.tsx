'use client';
import React, { useRef } from 'react';
import NextLink from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Icon from './icon';
import { pressable } from '../internal/press';
import { focusRing } from './sharedStyles';

export interface LinkRowsProps {
  /** One link per row, in order. `external` opens the link in a new tab and says so. */
  items: { label: string; href: string; external?: boolean }[];
  /** Put '(01)', '(02)' and so on before each label. Default true. */
  numbered?: boolean;
  /** Names the list as a navigation landmark, such as "Page sections". Without it the list is not a nav. */
  'aria-label'?: string;
}

// The tile waits off the row at the top. It moves by an inline transform, not a class, so v3 and v4 (which move a class by `translate`) agree.
const away = { top: 'translateY(-100%)', bottom: 'translateY(100%)' } as const;
const rest = 'translateY(0)';

const rowClass = `group relative flex items-center justify-between gap-large overflow-hidden border-b border-misc-divider px-medium py-xlarge text-fg-primary ${focusRing}`;
// Under reduced motion the tile and the arrow appear and go with no slide (transition-none, and the arrow stays in place)
const tileClass =
  'absolute inset-0 bg-background-panel transition-transform duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none';
const arrowClass =
  'relative shrink-0 -translate-x-3 opacity-0 transition-[opacity,transform,translate] duration-[var(--os-duration-section)] ease-section group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:translate-x-0 motion-reduce:transition-none';

function Row({ label, href, external, number }: { label: string; href: string; external?: boolean; number?: string }) {
  const tile = useRef<HTMLSpanElement>(null);
  const hovered = useRef(false);

  // Jump to the edge with no transition, then let the transition carry the tile in
  const fillFrom = (edge: 'top' | 'bottom') => {
    const el = tile.current;
    if (!el) return;
    el.style.transition = 'none';
    el.style.transform = away[edge];
    void el.offsetHeight;
    el.style.transition = '';
    el.style.transform = rest;
  };
  // The half of the row the pointer is in, from its position against the row's middle
  const edge = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientY - r.top < r.height / 2 ? 'top' : 'bottom';
  };
  const onFocus = (e: React.FocusEvent<HTMLElement>) => {
    // A click focuses the link too, and the pointer has filled it already: only the keyboard fills here
    if (!e.currentTarget.matches(':focus-visible')) return;
    fillFrom('top');
  };

  const handlers = {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      hovered.current = true;
      fillFrom(edge(e));
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      hovered.current = false;
      // A row the keyboard is on stays filled
      if (e.currentTarget.matches(':focus-visible') && document.activeElement === e.currentTarget) return;
      if (tile.current) tile.current.style.transform = away[edge(e)];
    },
    onFocus,
    onBlur: () => {
      if (!hovered.current && tile.current) tile.current.style.transform = away.top;
    },
  };

  const content = (
    <>
      <span ref={tile} aria-hidden="true" data-link-rows-tile="" className={tileClass} style={{ transform: away.top }} />
      <span className="relative flex items-baseline gap-large">
        {number && <span className="text-caption text-fg-secondary">{number}</span>}
        <span className="text-h5 md:text-h4">
          {label}
          {external && <span className="sr-only"> (opens in a new tab)</span>}
        </span>
      </span>
      <span aria-hidden="true" className={arrowClass}>
        <Icon icon={external ? ArrowUpRight : ArrowRight} size="medium" color="inherit" />
      </span>
    </>
  );

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={rowClass} {...handlers} {...pressable('flat')}>
      {content}
    </a>
  ) : (
    <NextLink href={href} className={rowClass} {...handlers} {...pressable('flat')}>
      {content}
    </NextLink>
  );
}

/**
 * A list of large links, one per row, each with a hairline under it. A tile fills the row from the edge the pointer came
 * in by (top or bottom) and leaves by the edge it went out by; the keyboard fills it from the top. The arrow at the end
 * fades and slides in. Reduced motion shows and hides both with no slide.
 */
export default function LinkRows({ items, numbered = true, 'aria-label': ariaLabel }: LinkRowsProps) {
  const list = (
    <ul className="border-t border-misc-divider">
      {items.map((item, i) => (
        <li key={`${item.href}-${i}`}>
          <Row {...item} number={numbered ? `(${String(i + 1).padStart(2, '0')})` : undefined} />
        </li>
      ))}
    </ul>
  );
  return ariaLabel ? <nav aria-label={ariaLabel}>{list}</nav> : list;
}

export { LinkRows };
