import React from 'react';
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
export default function Calendar({ id, value, onChange, min, max, 'aria-label': ariaLabel, autoFocus }: CalendarProps): React.JSX.Element;
export {};
