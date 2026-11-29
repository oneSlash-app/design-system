// Which heading a long page is "at", for OnThisPage. Pure, so it is tested without a page.

/** How close to the end of the scroll counts as the end, in px */
export const BOTTOM_SLACK = 2;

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
export function isAtBottom({ scrollTop, clientHeight, scrollHeight }: ScrollMetrics): boolean {
  if (scrollHeight <= clientHeight + BOTTOM_SLACK) return false;
  return scrollTop + clientHeight >= scrollHeight - BOTTOM_SLACK;
}

/**
 * The index of the current item. `tops` holds each heading's distance from the top of the scroll
 * area (null for a heading that is not on the page yet).
 * - At the end of the scroll, the last item: a last section shorter than the window never reaches the offset.
 * - Otherwise the last heading at or above `offset`.
 * - Above every heading, the first item.
 * - -1 when no heading is on the page.
 */
export function pickCurrent(tops: (number | null)[], offset: number, atBottom: boolean): number {
  let first = -1;
  let last = -1;
  let passed = -1;
  tops.forEach((top, i) => {
    if (top === null) return;
    if (first < 0) first = i;
    last = i;
    if (top <= offset) passed = i;
  });
  if (first < 0) return -1;
  if (atBottom) return last;
  return passed >= 0 ? passed : first;
}

/** The id a `#hash` names, when it is one of the items; else null. Reads `#a%20b` as `a b`. */
export function hashId(hash: string, ids: string[]): string | null {
  if (!hash || hash === '#') return null;
  let id = hash.startsWith('#') ? hash.slice(1) : hash;
  try {
    id = decodeURIComponent(id);
  } catch {
    // keep the raw text
  }
  return ids.includes(id) ? id : null;
}
