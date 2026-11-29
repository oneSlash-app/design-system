export declare const MONTH_NAMES: string[];
/** Days in a month, `month` 1 to 12 */
export declare function daysInMonth(year: number, month: number): number;
/** 'M/D/YYYY', 'MM/DD/YYYY' or 'YYYY-MM-DD' to an ISO day; null for any other text or a day that does not exist */
export declare function parseTyped(text: string): string | null;
/** Whether the text is M/D/Y with a year of one to three digits, such as '11/16/26' */
export declare function shortYear(text: string): boolean;
/**
 * Reads what was typed into a date field. Empty text is `{ value: '', error: null }`; text that is not a real date,
 * or is outside `min`/`max`, is `{ value: '', error: <why> }`; a good date is its ISO day, its text as MM/DD/YYYY and no error.
 */
export declare function readTyped(text: string, min?: string, max?: string): {
    value: string;
    text: string;
    error: string | null;
};
/** '2026-11-16' to '11/16/2026' */
export declare function toTyped(value: string): string;
/** '2026-11-16' to 'Nov 16, 2026' */
export declare function formatLong(value: string): string;
/** '2026-11-16' to 'November 2026' */
export declare function monthLabel(value: string): string;
export declare function addDays(value: string, n: number): string;
/** Moves by whole months and keeps the day, clamped to the last day of a shorter month (Jan 31 + 1 is Feb 28) */
export declare function addMonths(value: string, n: number): string;
/** ISO day strings sort as text */
export declare function compare(a: string, b: string): -1 | 0 | 1;
/** The user's own date, from the local clock */
export declare function todayIso(): string;
/** 0 for Sunday to 6 for Saturday */
export declare function weekday(value: string): number;
/** The month of `value` as weeks from Sunday to Saturday; `null` for the cells outside the month */
export declare function monthGrid(value: string): (string | null)[][];
/** Whether `value` is within `min` and `max` (either may be missing) */
export declare function inRange(value: string, min?: string, max?: string): boolean;
