import React from 'react';
import { type ChangePeriod } from './formatNumber';
interface StatTileProps {
    /** What the number is, e.g. "Responses". It is the tile's name. */
    label: string;
    /** The number. `null` means there is no data yet; it shows 'No data yet', never 0. A percent is a fraction (0.124 is 12%). */
    value: number | null;
    /** How the number reads: a count (default), money, a percent, bytes (base 1024) or a duration in milliseconds. */
    format?: 'count' | 'money' | 'percent' | 'bytes' | 'duration';
    /** For `money`: the currency code. Defaults to USD. */
    currency?: string;
    /** What is counted, e.g. "responses", set after the number. */
    unit?: string;
    /** The value for the period before, in the same unit. Gives the change line; without it there is none. For `percent` it is a fraction too, and the change reads in points ('Up 3 pts from last week'), which a screen reader hears as 'percentage points'. */
    previous?: number | null;
    /** The period `previous` is from. Defaults to week. */
    period?: ChangePeriod;
    /** A line under the number, e.g. "7 of 8 seats used". */
    caption?: string;
    /** Shows a skeleton in place of the number and the change line, and marks the tile busy. */
    loading?: boolean;
    /** The number is h5 at every width. `large` sets it h4, and h3 from `md` up. */
    size?: 'default' | 'large';
    id?: string;
}
/**
 * One headline number: a label, the number, how it changed and an optional note. From 10,000 up a count or an amount
 * shows in its short form ('1.2M') and the exact number is in hidden text, so a screen reader hears '1,234,567'.
 * The change line is never colored: more is not good or bad by itself. A row of tiles is `<Grid compact columns={4}>`.
 */
export default function StatTile({ label, value, format, currency, unit, previous, period, caption, loading, size, id, }: StatTileProps): React.JSX.Element;
export {};
