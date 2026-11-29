import React from 'react';
interface ProgressProps {
    /** What is measured, e.g. "Responses". Always the meter's name, even with `hideLabel`. */
    label: string;
    /** The amount used. */
    value: number;
    /** The limit. `null` means there is no limit: the label and the text show, with no bar and no `meter` role. */
    max: number | null;
    /** The words for the amount, in place of '<value> of <max> <unit>'. */
    valueText?: string;
    /** What is counted, e.g. "responses". Goes after the numbers in the default text. */
    unit?: string;
    /**
     * `limit` (default) is how much of a limit is used: the bar turns to a warning near it and to an error at it.
     * `share` is one part of a total (`max` is the total): always the main color, no status words, and the text is
     * '42%, 1,240 responses'. A share is not a limit.
     */
    kind?: 'limit' | 'share';
    /** The share of `max` where the bar turns to a warning. Defaults to 0.8. */
    warnAt?: number;
    /** Keeps the name for a screen reader and hides the row of words, for a bar in a table cell. */
    hideLabel?: boolean;
    /** Bar thickness: 4px or 6px. */
    size?: 'small' | 'medium';
    id?: string;
    'aria-describedby'?: string;
}
/**
 * A meter: how much of a limit is used. It is not a task progress bar and not a spinner. The bar turns to a
 * warning near the limit and to an error at it, and says so in words, never by color alone.
 */
export default function Progress({ label, value, max, valueText, unit, kind, warnAt, hideLabel, size, id, 'aria-describedby': describedBy, }: ProgressProps): React.JSX.Element;
export {};
