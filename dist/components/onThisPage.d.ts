import React from 'react';
export interface OnThisPageItem {
    /** The id of the heading on the page; the link goes to `#id` */
    id: string;
    label: string;
    /** 3 is indented under the 2 above it. Default 2. */
    level?: 2 | 3;
}
interface OnThisPageProps {
    /** The page's headings, in page order. Fewer than two render nothing. */
    items: OnThisPageItem[];
    /** Names the nav. Default 'On this page'. */
    'aria-label'?: string;
    /** The id of the element that scrolls, when it is not the window */
    root?: string;
    /**
     * How far below the top of the scroll area a heading counts as reached, in px. Default 40, plus the height of a
     * `SiteHeader` above the page (`--os-header-offset`) when the window scrolls. A click scrolls the heading to just
     * under that header, or to its `scroll-margin-top` when that is more.
     */
    offset?: number;
    /**
     * What a click does to the browser history. 'push', the default, adds an entry for the `#hash`, so Back returns
     * to where the reader was. 'replace' changes the address only, for a page that Back should leave.
     */
    history?: 'push' | 'replace';
    /**
     * After a click, keep the heading in place while the page changes height, as images above it load. It lets go
     * after 3 seconds, or when the reader scrolls, presses a key or presses the pointer.
     */
    keepInView?: boolean;
}
/**
 * Links to a long page's headings, with the one the reader is at marked. The current heading is the last one
 * above `offset`; the last item at the end of the scroll; the one in the `#hash` on load. A click keeps its item
 * current until the scroll ends. Reduced motion jumps instead of scrolling. `history="replace"` leaves no entry
 * for Back, and `keepInView` holds the heading while the page above it loads.
 */
export default function OnThisPage({ items, 'aria-label': ariaLabel, root, offset, history: historyMode, keepInView, }: OnThisPageProps): React.JSX.Element | null;
export { OnThisPage };
