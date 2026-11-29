'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import Navigation from './navigation';
import MenuItem from './menuItem';
import { nextIndex } from '../internal/menu';

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type MenuItemTag = NonNullable<React.ComponentProps<typeof MenuItem>['tag']>;

interface ItemListItem {
  id: string;
  label: string;
  secondLabel?: string;
  /** Makes the row a link. A click, Enter or Space follows it; a keyboard move only calls `onSelect`. */
  href?: string;
  tag?: MenuItemTag;
  userHandle?: string;
  userImgUrl?: string;
}

interface ItemListProps {
  /** Prefix for the rows' ids: a row is `<id>-<item.id>`. */
  id: string;
  items: ItemListItem[];
  /** The open item. Its row is the list's one tab stop; with none, the first row is. */
  selectedId?: string;
  /**
   * `how` is 'keyboard' for a move with the arrows, Home, End or a letter: replace the address (`router.replace`), so Back
   * does not step through each row. It is 'pointer' when the row is activated, by a click, Enter or Space: a link row follows
   * its link then, so push (or let the link do it).
   */
  onSelect: (id: string, how: 'pointer' | 'keyboard') => void;
  'aria-label': string;
  /** Whether a move with the arrows, Home, End or a letter also opens the row. `'md'` (default) does so from 768px up; below it Enter or Space opens. */
  selectOnMove?: boolean | 'md';
}

const MOVE_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

// A list of rows beside their detail, moved with the keyboard. The keys are handled on the rows
// only, so arrows typed in a field, or used to scroll the page, never move it.
export default function ItemList({ id, items, selectedId, onSelect, 'aria-label': ariaLabel, selectOnMove = 'md' }: ItemListProps) {
  const rowId = (itemId: string) => `${id}-${itemId}`;
  // A link row's id is on the content inside its <a>, which is what takes focus
  const rowEl = (itemId: string) => {
    const el = document.getElementById(rowId(itemId));
    return (el?.closest('a') as HTMLElement | null) ?? el;
  };
  const stop = items.some((item) => item.id === selectedId) ? selectedId : items[0]?.id;

  // When the open row is removed while it has focus, focus goes to the row now at its place, else the last
  const focusedId = useRef<string | null>(null);
  const prev = useRef({ items, selectedId });
  useIsomorphicLayoutEffect(() => {
    const { items: before, selectedId: was } = prev.current;
    prev.current = { items, selectedId };
    if (was == null || items.some((item) => item.id === was) || focusedId.current !== was) return;
    focusedId.current = null;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const at = before.findIndex((item) => item.id === was);
    const next = items[Math.min(at, items.length - 1)];
    if (next) rowEl(next.id)?.focus();
  });

  const onKeyDown = (index: number) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    const row = rowEl(items[index].id);
    if (!row || e.target !== row || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ') {
      // A link does not click itself on Space, so click it here. A button row's MenuItem clicks itself and calls
      // preventDefault first, so the defaultPrevented check above keeps it from clicking twice.
      e.preventDefault();
      row.click();
      return;
    }
    const count = items.length;
    const to =
      e.key === 'ArrowDown' ? Math.min(index + 1, count - 1)
      : e.key === 'ArrowUp' ? Math.max(index - 1, 0)
      : nextIndex({ key: e.key, current: index, count, labels: items.map((item) => item.label) });
    if (!MOVE_KEYS.includes(e.key) && to === index) return;
    e.preventDefault();
    if (to === index) return;
    rowEl(items[to].id)?.focus();
    const select = selectOnMove === 'md' ? window.matchMedia('(min-width: 768px)').matches : selectOnMove;
    if (select) onSelect(items[to].id, 'keyboard');
  };

  return (
    <Navigation aria-label={ariaLabel}>
      {items.map((item, index) => {
        const selected = item.id === selectedId;
        return (
          <div
            key={item.id}
            onKeyDown={onKeyDown(index)}
            onFocus={() => (focusedId.current = item.id)}
            onBlur={(e) => {
              // Focus that moves to another element leaves the row; a row removed from the page keeps its mark
              if (e.relatedTarget) focusedId.current = null;
            }}
            // Every activation is a click (Enter and Space too) and a link follows it, so it is never a 'keyboard' move
            onClick={() => onSelect(item.id, 'pointer')}
          >
            <MenuItem
              id={rowId(item.id)}
              href={item.href}
              role="button"
              label={item.label}
              secondLabel={item.secondLabel}
              tag={item.tag}
              userHandle={item.userHandle}
              userImgUrl={item.userImgUrl}
              isSelected={selected}
              aria-current={selected ? (item.href ? 'page' : true) : undefined}
              tabIndex={item.id === stop ? 0 : -1}
            />
          </div>
        );
      })}
    </Navigation>
  );
}

export { ItemList };
