import React from 'react';
interface TableContainerProps {
    children: React.ReactNode;
    /** Names the table. Name it when it can overflow; a named table is a Tab stop. With a name the table sits in a scrollable `role="region"` of the same name that a keyboard can focus and scroll, for a table wider than a phone. The scroll box is `relative`, so hidden text inside it (a `Link` with `announceNewTab`) scrolls with the table and never widens the page. */
    'aria-label'?: string;
    /** With `aria-label`: the width the table keeps, e.g. '640px', so its columns do not squeeze and the region scrolls sideways. Ignored without a name. */
    minWidth?: string;
}
export default function TableContainer({ children, 'aria-label': ariaLabel, minWidth }: TableContainerProps): React.JSX.Element;
export {};
