export type ChartFormat = 'count' | 'money';
/**
 * The y ticks from 0: round steps of 1, 2, 2.5 or 5 × 10ⁿ, the last tick at or above `max`, 3 to 5 ticks.
 * `max` 0 (or below, or not a number) gives `[0, 1]`.
 */
export declare function niceTicks(max: number, count?: number): number[];
/**
 * The indexes of the x labels to print: the first, the last and every `ceil(n / most)`th. When the last
 * would touch the one before it, that neighbour is dropped and the last is kept.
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
 * `null` breaks the line.
 */
export declare function linePath(values: (number | null)[], top: number): string;
/** A tick: compact from 10,000 up ('12.4K', '$12.4K'), else exact. */
export declare function axisText(n: number, format?: ChartFormat): string;
/** The exact value with its unit, for the readout and the table: '1,234,567 comments', '$18.40', 'No data'. */
export declare function exactText(n: number | null, format?: ChartFormat, unit?: string): string;
