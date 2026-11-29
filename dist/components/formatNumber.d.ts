/** '1,240'. With `compact`, from 10,000 up: '12.4K', '1.2M', '10B', '3.5T'. Below 10,000 it stays exact. */
export declare function formatCount(n: number, { compact }?: {
    compact?: boolean;
}): string;
/** '$1,240.00' (two decimals). A non-zero amount under a cent is '< $0.01'. With `compact`, from 10,000 up: '$12.4K'. */
export declare function formatMoney(n: number, { currency, compact }?: {
    currency?: string;
    compact?: boolean;
}): string;
/** A fraction as a whole percent: 0.124 is '12%'. A small non-zero share is '< 1%'. */
export declare function formatPercent(fraction: number): string;
/** Base 1024. 'B' as is; KB and MB keep one decimal under 10 ('1.5 KB') and are whole from 10; GB and TB have one decimal. */
export declare function formatBytes(n: number): string;
/** '340 ms', '1.2 s', '4 min 10 s', '1 h 5 min'. */
export declare function formatDuration(ms: number): string;
export type ChangePeriod = 'day' | 'week' | 'month' | 'quarter' | 'year';
export type Change = {
    direction: 'up' | 'down' | 'same' | 'new' | null;
    text: string;
};
/**
 * The change line under a stat: 'Up 12% from last week', 'Down 5% from last week', 'No change from last week',
 * 'New this week' (the previous value was 0). With no previous value there is nothing to compare: direction null, no text.
 */
export declare function formatChange(value: number | null | undefined, previous: number | null | undefined, period?: ChangePeriod): Change;
