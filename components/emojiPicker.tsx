'use client';
import React, { useEffect, useRef, useState } from 'react';
import TextField from './textField';
import { focusRing, stateTransition } from './sharedStyles';
import { emojiGroups, quickEmoji, searchEmoji, type EmojiEntry, type EmojiGroup } from '../internal/emoji';

interface EmojiPickerProps {
  /** Prefix for the ids: the search field is `<id>-search`, the status line `<id>-status`, a group's heading `<id>-group-<group id>`. */
  id: string;
  /** Called with the emoji on a click, Enter or Space. Inside a `<Popover returnFocus>`, close the Popover here. */
  onPick: (emoji: EmojiEntry) => void;
  /** The emoji (`char`) the person has already used, shown pressed. */
  selected?: string[];
  /** The groups to show. Defaults to the 96 built-in emoji in six groups. */
  groups?: EmojiGroup[];
  /** The row shown first as 'Frequently used'. Defaults to the six quick emoji; `[]` hides it. */
  frequent?: EmojiEntry[];
  /** Names the picker. */
  'aria-label'?: string;
}

const COLUMNS = 8;

type Section = { id: string; label: string; emojis: EmojiEntry[] };

// Where an arrow key moves from cell `index`, given each section's size. Left and Right step one cell in
// reading order; Up and Down step a row in the same column, into the next or previous section at its edge,
// and to the last emoji of a short row. 'field' is the search field, above the first row.
function move(sizes: number[], index: number, key: string): number | 'field' {
  const total = sizes.reduce((a, b) => a + b, 0);
  const starts = sizes.map((_, s) => sizes.slice(0, s).reduce((a, b) => a + b, 0));
  let s = 0;
  while (index >= starts[s] + sizes[s]) s++;
  const i = index - starts[s];
  const col = i % COLUMNS;
  if (key === 'ArrowLeft') return Math.max(index - 1, 0);
  if (key === 'ArrowRight') return Math.min(index + 1, total - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return total - 1;
  if (key === 'ArrowDown') {
    if (Math.floor(i / COLUMNS) < Math.floor((sizes[s] - 1) / COLUMNS)) return starts[s] + Math.min(i + COLUMNS, sizes[s] - 1);
    if (s + 1 < sizes.length) return starts[s + 1] + Math.min(col, sizes[s + 1] - 1);
    return index;
  }
  // ArrowUp
  if (i >= COLUMNS) return index - COLUMNS;
  if (s === 0) return 'field';
  const lastRow = Math.floor((sizes[s - 1] - 1) / COLUMNS) * COLUMNS;
  return starts[s - 1] + Math.min(lastRow + col, sizes[s - 1] - 1);
}

// A search field over a grid of emoji in groups, eight to a row. ArrowDown from the field enters the grid;
// in the grid the arrows move in two directions, Home and End go to the first and last emoji, and Enter or
// Space picks. The field and one emoji are the only tab stops. Escape is left to the Popover around it.
export default function EmojiPicker({
  id,
  onPick,
  selected = [],
  groups = emojiGroups,
  frequent = quickEmoji,
  'aria-label': ariaLabel = 'Emoji',
}: EmojiPickerProps) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const scroller = useRef<HTMLDivElement | null>(null);
  const searchId = `${id}-search`;

  // Focus the field when the picker opens. The Popover may not be positioned yet, so the page must not scroll.
  useEffect(() => {
    document.getElementById(searchId)?.focus({ preventScroll: true });
  }, [searchId]);

  const searching = query.trim() !== '';
  const results = searching ? searchEmoji(groups, query) : [];
  const sections: Section[] = (searching
    ? [{ id: 'results', label: 'Results', emojis: results }]
    : [{ id: 'frequent', label: 'Frequently used', emojis: frequent }, ...groups]
  ).filter((s) => s.emojis.length > 0);
  const sizes = sections.map((s) => s.emojis.length);
  const total = sizes.reduce((a, b) => a + b, 0);
  const stop = Math.min(active, Math.max(total - 1, 0));

  const status = searching
    ? results.length > 0 ? `${results.length} emoji` : `No emoji match "${query.trim()}"`
    : `${searchEmoji(groups, '').length} emoji`;

  // Focus a cell without scrolling the page, then scroll only the grid so the cell (and, in a first row,
  // its group's heading) shows
  const focusCell = (index: number) => {
    setActive(index);
    const box = scroller.current;
    const cell = box?.querySelectorAll('button')[index];
    if (!box || !cell) return;
    cell.focus({ preventScroll: true });
    const row = cell.parentElement;
    const inFirstRow = row ? Array.prototype.indexOf.call(row.children, cell) < COLUMNS : false;
    const group = inFirstRow ? cell.closest('[role="group"]') : null;
    const top = (group ?? cell).getBoundingClientRect().top;
    const bottom = cell.getBoundingClientRect().bottom;
    const view = box.getBoundingClientRect();
    if (top < view.top) box.scrollTop -= view.top - top;
    else if (bottom > view.bottom) box.scrollTop += bottom - view.bottom;
  };

  const onFieldKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key !== 'ArrowDown' || total === 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    focusCell(0);
  };

  const onGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!(e.target instanceof HTMLButtonElement) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const next = move(sizes, stop, e.key);
    if (next === 'field') document.getElementById(searchId)?.focus({ preventScroll: true });
    else focusCell(next);
  };

  let flat = 0;

  return (
    <div id={id} role="group" aria-label={ariaLabel} className="flex flex-col gap-small w-fit">
      <TextField
        id={searchId}
        type="search"
        size="small"
        aria-label="Search emoji"
        placeholder="Search emoji"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onFieldKeyDown}
      />
      <p id={`${id}-status`} role="status" aria-live="polite" className="px-1 text-caption text-fg-primary">{status}</p>
      {total > 0 && (
        <div ref={scroller} className="max-h-72 overflow-y-auto" onKeyDown={onGridKeyDown}>
          {sections.map((section) => {
            const headingId = `${id}-group-${section.id}`;
            return (
              <div key={section.id} role="group" aria-labelledby={headingId}>
                <h3 id={headingId} className="px-1 py-1 text-caption text-fg-primary">{section.label}</h3>
                <div className="grid grid-cols-8 w-80">
                  {section.emojis.map((emoji) => {
                    const index = flat++;
                    const on = selected.includes(emoji.char);
                    return (
                      <button
                        key={emoji.char}
                        type="button"
                        tabIndex={index === stop ? 0 : -1}
                        aria-label={emoji.name}
                        aria-pressed={on || undefined}
                        className={`w-10 h-10 flex items-center justify-center rounded-control ${on ? 'bg-background-accent200' : 'hover:bg-background-accent100'} ${stateTransition} ${focusRing}`}
                        onFocus={() => setActive(index)}
                        onClick={() => onPick(emoji)}
                      >
                        <span aria-hidden="true" className="text-h5 leading-none">{emoji.char}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
