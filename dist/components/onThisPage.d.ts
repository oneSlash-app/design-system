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
     * under that header.
     */
    offset?: number;
}
/**
 * Links to a long page's headings, with the one the reader is at marked. The current heading is the last one
 * above `offset`; the last item at the end of the scroll; the one in the `#hash` on load. A click keeps its item
 * current until the scroll ends. Reduced motion jumps instead of scrolling.
 */
export default function OnThisPage({ items, 'aria-label': ariaLabel, root, offset }: OnThisPageProps): React.JSX.Element | null;
export { OnThisPage };
