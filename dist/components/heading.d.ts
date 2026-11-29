import React from 'react';
interface HeadingProps {
    children: React.ReactNode;
    /** The element: h1 to h4. Pick the one that fits the page's outline, not the size. */
    level?: 1 | 2 | 3 | 4;
    /** How large it is set. */
    size?: 'h4' | 'h5' | 'h6' | 'subtitle1';
    /** `danger` gives the heading the error text color, for a danger zone. */
    color?: 'default' | 'danger';
    id?: string;
    className?: string;
    /** -1 lets a page move focus to the heading (a pane's title on open) without putting it in the tab order. */
    tabIndex?: number;
}
export default function Heading({ children, level, size, color, id, className, tabIndex }: HeadingProps): React.JSX.Element;
export {};
