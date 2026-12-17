import React from 'react';
interface HeadingProps {
    children: React.ReactNode;
    /** The element: h1 to h4. Pick the one that fits the page's outline, not the size. */
    level?: 1 | 2 | 3 | 4;
    /**
     * How large it is set. Default 'h6'. `level` still picks the element, so the page's outline does not change with the size.
     * The size does not change with the window. For a size that steps down on a phone, use the part that owns the heading (`Hero`, `PageHeader`).
     */
    size?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'subtitle1' | 'subtitle2';
    /** `danger` gives the heading the error text color, for a danger zone. */
    color?: 'default' | 'danger';
    id?: string;
    className?: string;
    /** -1 lets a page move focus to the heading (a pane's title on open) without putting it in the tab order. */
    tabIndex?: number;
}
declare const Heading: React.ForwardRefExoticComponent<HeadingProps & React.RefAttributes<HTMLHeadingElement>>;
export default Heading;
