export type ChartFormat = 'count' | 'money';
/**
 * The y ticks from 0: round steps of 1, 2, 2.5 or 5 × 10ⁿ, the last tick at or above `max`, 3 to 5 ticks.
 * `max` 0 (or below, or not a number) gives `[0, 1]`. With `integer` (counts) the step is a whole number of
 * at least 1, so max 1 gives `[0, 1]`, max 2 `[0, 1, 2]` and max 10 `[0, 5, 10]`.
 */
export declare function niceTicks(max: number, count?: number, { integer }?: {
    integer?: boolean;
}): number[];
/**
 * The indexes of the x labels to print: the first, the last and every `ceil(n / most)`th. When the run
 * misses the last, the last replaces the run's final label: it is right-aligned and takes up to a step of
 * room, so beside a label less than a step away it would always overlap.
 */
export declare function labelEvery(n: number, most?: number): number[];
/**
 * The point a key moves to: Left and Right by one with no wrap, Home the first, End the last. Any other key
 * keeps `current`. `current` -1 is no point yet: Right and Home start at the first, Left and End at the last.
 */
export declare function nextPoint(key: string, current: number, count: number): number;
/** The x of point `i` of `n` in a 0 to 100 box. One point sits in the middle. */
export declare const pointX: (i: number, n: number) => number;
/**
 * An SVG `d` in a 0 to 100 box, 0 at the bottom and `top` at the top. Each run of values starts with `M`, so a
 * `null` breaks the line. The axis starts at 0, so a value below 0 is drawn at 0 and never below the plot.
 */
export declare function linePath(values: (number | null)[], top: number): string;
/** A tick: compact from 10,000 up ('12.4K', '$12.4K'), else exact. */
export declare function axisText(n: number, format?: ChartFormat): string;
/** The exact value with its unit, for the readout and the table: '1,234,567 comments', '$18.40', 'No data'. */
export declare function exactText(n: number | null, format?: ChartFormat, unit?: string): string;
/**
 * A point of named series in words, each value's exact text before its name: 'Nov 14: 58 opened, 41 done'.
 * A gap in one series reads 'No data for done'; a point with no value in any series reads 'Nov 14: No data'.
 */
export declare function seriesReadout(label: string, points: {
    name: string;
    value: number | null;
}[], format?: ChartFormat, unit?: string): string;
export interface StackDay {
    /** One per series; null when missing or not a finite number */
    values: (number | null)[];
    /** The true sum, or null when any series is missing */
    total: number | null;
    /** The sum of the positive values, or 0 when total is null. The bar's height. */
    height: number;
}
export interface Stack {
    days: StackDay[];
    /** Per series, over complete days only */
    totals: (number | null)[];
    /** Over complete days only */
    total: number | null;
    /** Some day is not complete */
    gaps: boolean;
}
/** The sums of `n` stacked days. A day with any series missing has no total and no bar. */
export declare function stackDays(n: number, series: {
    values: (number | null)[];
}[]): Stack;
/**
 * A stacked day in words: 'Nov 14: 58 comments. Figma 30, Jira 28.' With a source missing there is no
 * total: 'Nov 14: Figma 30, No data for Jira.'
 */
export declare function stackReadout(label: string, parts: {
    name: string;
    value: number | null;
}[], format?: ChartFormat, unit?: string): string;
