'use client';
import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import IconButton from './iconButton';
import { focusRing, stateTransition } from './sharedStyles';
import { addDays, addMonths, compare, formatLong, inRange, monthGrid, monthLabel, todayIso, weekday } from '../internal/date';

interface CalendarProps {
  /** Prefix for the ids: a day's button is `<id>-<YYYY-MM-DD>`, the month heading `<id>-heading`. */
  id: string;
  /** The chosen day as `'YYYY-MM-DD'`, or `''` for none. */
  value: string;
  /** Called with the picked day (`'YYYY-MM-DD'`) on a click, Enter or Space. A day outside `min` and `max` is never picked. */
  onChange: (value: string) => void;
  /** The first day that can be picked, `'YYYY-MM-DD'`. */
  min?: string;
  /** The last day that can be picked, `'YYYY-MM-DD'`. */
  max?: string;
  /** Names the calendar, e.g. the field it fills. */
  'aria-label': string;
  /** Focus the day that holds the tab stop when the calendar mounts, as in a Popover that has just opened. */
  autoFocus?: boolean;
}

const WEEKDAYS: [string, string][] = [
  ['Su', 'Sunday'], ['Mo', 'Monday'], ['Tu', 'Tuesday'], ['We', 'Wednesday'], ['Th', 'Thursday'], ['Fr', 'Friday'], ['Sa', 'Saturday'],
];

// The day the tab stop starts on: the chosen day, else today, else the first day that can be picked
function startDay(value: string, min?: string, max?: string): string {
  if (value) return value;
  const today = todayIso();
  if (min && compare(today, min) < 0) return min;
  if (max && compare(today, max) > 0) return max;
  return today;
}

// One month of days in a grid. The arrows move a day or a week, Home and End go to the start and end of the
// week, PageUp and PageDown a month (with Shift, a year). Weeks start on Sunday.
export default function Calendar({ id, value, onChange, min, max, 'aria-label': ariaLabel, autoFocus = false }: CalendarProps) {
  const [active, setActive] = useState(() => startDay(value, min, max));
  const moved = useRef(autoFocus);
  const today = todayIso();

  // A new value from outside moves the tab stop to it
  useEffect(() => {
    if (value) setActive(value);
  }, [value]);

  // After a key moves the tab stop, focus follows it
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    // The Popover may not be positioned yet on the first focus, so the page must not scroll to it
    document.getElementById(`${id}-${active}`)?.focus({ preventScroll: true });
  }, [active, id]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTableElement>) => {
    if (!(e.target instanceof HTMLButtonElement) || e.altKey || e.ctrlKey || e.metaKey) return;
    const day = weekday(active);
    const next = {
      ArrowLeft: () => addDays(active, -1),
      ArrowRight: () => addDays(active, 1),
      ArrowUp: () => addDays(active, -7),
      ArrowDown: () => addDays(active, 7),
      Home: () => addDays(active, -day),
      End: () => addDays(active, 6 - day),
      PageUp: () => addMonths(active, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(active, e.shiftKey ? 12 : 1),
    }[e.key];
    if (!next) return;
    e.preventDefault();
    moved.current = true;
    setActive(next());
  };

  const pick = (day: string) => {
    setActive(day);
    if (inRange(day, min, max)) onChange(day);
  };

  // Tab and Shift+Tab move between the month buttons and the day, so a Popover around the calendar does not
  // close first. Tab from the day and Shift+Tab from 'Previous month' keep their normal behaviour.
  const onTab = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
    const order = [
      document.getElementById(`${id}-prev`),
      document.getElementById(`${id}-next`),
      document.getElementById(`${id}-${active}`),
    ];
    const index = order.indexOf(e.target as HTMLElement);
    if (index < 0) return;
    const to = e.shiftKey ? index - 1 : index + 1;
    if (to < 0 || to > 2) return;
    e.preventDefault();
    e.stopPropagation();
    order[to]?.focus();
  };

  const headingId = `${id}-heading`;

  return (
    <div id={id} role="group" aria-label={ariaLabel} className="flex flex-col gap-small w-fit" onKeyDown={onTab}>
      <div className="flex items-center justify-between">
        <IconButton color="iconOnly" state="enabled" size="medium" icon={ChevronLeft} id={`${id}-prev`} ariaLabel="Previous month" onClick={() => setActive(addMonths(active, -1))} />
        <div id={headingId} aria-live="polite" className="text-subtitle2 text-fg-primary">{monthLabel(active)}</div>
        <IconButton color="iconOnly" state="enabled" size="medium" icon={ChevronRight} id={`${id}-next`} ariaLabel="Next month" onClick={() => setActive(addMonths(active, 1))} />
      </div>
      <table role="grid" aria-labelledby={headingId} className="border-collapse" onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {WEEKDAYS.map(([short, long]) => (
              <th key={short} scope="col" abbr={long} className="w-10 h-8 text-caption font-normal text-fg-primary">{short}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthGrid(active).map((week, w) => (
            <tr key={w}>
              {week.map((day, d) => {
                if (!day) return <td key={d} role="gridcell" className="p-0" />;
                const selected = day === value;
                const allowed = inRange(day, min, max);
                const color = selected
                  ? 'bg-primary-dark text-primary-contrast cursor-pointer'
                  : allowed
                    ? 'text-fg-primary hover:bg-background-accent200 cursor-pointer'
                    : 'text-fg-disabled cursor-not-allowed';
                return (
                  <td key={d} role="gridcell" aria-selected={selected} className="p-0">
                    <button
                      type="button"
                      id={`${id}-${day}`}
                      tabIndex={day === active ? 0 : -1}
                      aria-label={formatLong(day)}
                      aria-current={day === today ? 'date' : undefined}
                      aria-disabled={allowed ? undefined : true}
                      className={`w-10 h-10 flex items-center justify-center rounded-control text-body2 ${day === today ? 'border border-fg-primary' : ''} ${color} ${stateTransition} ${focusRing}`}
                      onClick={() => pick(day)}
                    >
                      {Number(day.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
