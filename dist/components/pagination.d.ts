import React from 'react';
interface PaginationProps {
    /** The page being shown, counted from 1. */
    page: number;
    /** How many pages there are. With 1 or fewer, nothing renders. */
    pageCount: number;
    /** Called with the page asked for. Also called with the last page when `page` is past `pageCount` (a filter left fewer pages). */
    onPageChange?: (page: number) => void;
    /** Names the navigation. Defaults to 'Pages'. */
    'aria-label'?: string;
    /** `default` is 'Previous', 'Page 3 of 12' and 'Next'. `compact` is two small arrows and '2 of 5', for a card. */
    variant?: 'default' | 'compact';
    /** Makes Previous and Next links to the address of that page, with `rel="prev"` and `rel="next"`. `onPageChange` is still called. */
    getHref?: (page: number) => string;
    /**
     * The id of the element (the table) to scroll to the top of the view after a press of Previous or Next. Instant under
     * reduced motion. Focus stays on Next so a keyboard user keeps paging, and the live region announces the page.
     * A page set from outside (a filter reset) does not scroll.
     */
    scrollTargetId?: string;
}
/**
 * Previous and Next with the page named in words. There are no numbered buttons: they do not fit a phone or 500 pages.
 * The page text is a polite live region. When the press that reaches the first or last page leaves focus on a
 * disabled button, focus moves to the other one.
 */
export default function Pagination({ page, pageCount, onPageChange, 'aria-label': ariaLabel, variant, getHref, scrollTargetId, }: PaginationProps): React.JSX.Element | null;
export {};
