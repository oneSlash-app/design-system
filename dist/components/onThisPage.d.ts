import React from 'react';
export interface OnThisPageItem {
    /** The id of the heading on the page; the link goes to `#id` */
    id: string;
    label: string;
    /** 3 is indented under the 2 above it. A row does not draw it. Default 2. */
    level?: 2 | 3;
}
interface OnThisPageProps {
    /** The page's headings, in page order. Fewer than two render nothing. In a row only the level 2 items count toward the two. */
    items: OnThisPageItem[];
    /** Names the nav. Default 'On this page'. */
    'aria-label'?: string;
    /** The id of the element that scrolls, when it is not the window */
    root?: string;
    /**
     * How far below the top of the scroll area a heading counts as reached, in px. Default 40, plus the height of a
     * `SiteHeader` above the page (`--os-header-offset`) when the window scrolls. A click scrolls the heading to just
     * under that header, or to its `scroll-margin-top` when that is more. Leave it out in a row: the row sets where a
     * heading lands.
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
    /**
     * 'column', the default, is a list for an aside. 'row' is one line that sticks under the `SiteHeader` at every width and
     * scrolls sideways inside itself, for a few short labels such as months. It sticks only inside its parent, so make it a
     * direct child of the tall element that holds the sections. A row does not draw `level: 3` items. It gives each heading
     * in `items` a scroll margin, so a click or a `#hash` link lands below the header and the row. The header must be on the
     * page before the row or with it: one that comes later does not scroll a page opened with a `#hash` again.
     */
    layout?: 'column' | 'row';
}
/**
 * Links to a long page's headings, with the one the reader is at marked. The current heading is the last one
 * above `offset`; the last item at the end of the scroll; the one in the `#hash` on load. A click keeps its item
 * current until the scroll ends. Reduced motion jumps instead of scrolling. `history="replace"` leaves no entry
 * for Back, and `keepInView` holds the heading while the page above it loads. `layout="row"` is one sticky line of
 * the same links under the header.
 */
export default function OnThisPage({ items, 'aria-label': ariaLabel, root, offset, history: historyMode, keepInView, layout, }: OnThisPageProps): React.JSX.Element | null;
export { OnThisPage };
