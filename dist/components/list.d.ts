import React from 'react';
interface ListProps {
    items: React.ReactNode[];
    size?: 'body1' | 'body2';
    tone?: 'primary' | 'secondary';
    marker?: 'none' | 'dot' | 'number';
    className?: string;
    /**
     * The number the first item shows, with `marker="number"`. Ignored for other markers. Default none, so the list
     * starts at 1. It is the `start` attribute of the `<ol>`, so screen readers read the same numbers.
     */
    start?: number;
    /**
     * An `id` and classes for each `<li>`, matched to `items` by position. Leave a position `undefined` for an item
     * that needs neither. Default none. An `id` makes the item the target of an in-page link, such as a footnote. It
     * adds no role or name.
     */
    itemProps?: ({
        id?: string;
        className?: string;
    } | undefined)[];
}
export default function List({ items, size, tone, marker, className, start, itemProps }: ListProps): React.JSX.Element;
export {};
