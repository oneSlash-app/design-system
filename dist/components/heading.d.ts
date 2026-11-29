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
}
export default function Heading({ children, level, size, color, id, className }: HeadingProps): React.JSX.Element;
export {};
