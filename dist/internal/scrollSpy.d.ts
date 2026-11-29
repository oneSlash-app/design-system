/** How close to the end of the scroll counts as the end, in px */
export declare const BOTTOM_SLACK = 2;
/** The window to read from: its scroll position and sizes */
export interface ScrollMetrics {
    scrollTop: number;
    clientHeight: number;
    scrollHeight: number;
}
/**
 * Whether the scroll is at its end. A page that does not scroll is not at its end: its last
 * section would otherwise be current on a short page.
 */
export declare function isAtBottom({ scrollTop, clientHeight, scrollHeight }: ScrollMetrics): boolean;
/**
 * The index of the current item. `tops` holds each heading's distance from the top of the scroll
 * area (null for a heading that is not on the page yet).
 * - At the end of the scroll, the last item: a last section shorter than the window never reaches the offset.
 * - Otherwise the last heading at or above `offset`.
 * - Above every heading, the first item.
 * - -1 when no heading is on the page.
 */
export declare function pickCurrent(tops: (number | null)[], offset: number, atBottom: boolean): number;
/** The id a `#hash` names, when it is one of the items; else null. Reads `#a%20b` as `a b`. */
export declare function hashId(hash: string, ids: string[]): string | null;
