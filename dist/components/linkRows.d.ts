import React from 'react';
export interface LinkRowsProps {
    /** One link per row, in order. `external` opens the link in a new tab and says so. */
    items: {
        label: string;
        href: string;
        external?: boolean;
    }[];
    /** Put '(01)', '(02)' and so on before each label. Default true. */
    numbered?: boolean;
    /** Names the list as a navigation landmark, such as "Page sections". Without it the list is not a nav. */
    'aria-label'?: string;
}
/**
 * A list of large links, one per row, each with a hairline under it. A tile fills the row from the edge the pointer came
 * in by (top or bottom) and leaves by the edge it went out by; the keyboard fills it from the top. The arrow at the end
 * fades and slides in. Reduced motion shows and hides both with no slide.
 */
export default function LinkRows({ items, numbered, 'aria-label': ariaLabel }: LinkRowsProps): React.JSX.Element;
export { LinkRows };
