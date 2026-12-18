import React from 'react';
export interface CardGridProps {
    /** How many columns from `lg` (1024px) up. Default 3. */
    columns?: 2 | 3 | 4;
    /** Hairlines between the cards in place of a gap. Meant for `Card look="open"`. Works with the `grid` arrangement only. */
    ruled?: boolean;
    /**
     * `grid` lines the cards up in rows: one column on a phone, two from `sm` (640px), `columns` from `lg`.
     * `masonry` lets cards of different heights stack in tight columns, 24px to 31px apart: two columns on a phone, `columns` from `lg`.
     * Without a script, masonry shows a plain grid. With server rendering the page first shows that grid, then the cards move up
     * once when the script measures them, and again if a font or a late picture changes a card's height.
     * `flow` is steps in order: one row from `lg` with an arrow between each card, one column below it with an arrow down.
     * It is for 2 to 4 cards. The row has a column per card, so `columns` is not used. Past 4, the cards wrap to a new row, and the
     * arrow at the end of a row shows only in the column. The arrows are hidden from a screen reader. Default `grid`.
     */
    arrangement?: 'grid' | 'masonry' | 'flow';
    /** The cards, in reading order. Tab and a screen reader follow this order. Give each card a `key`, so masonry knows when a card comes in or goes out and measures the cards again. */
    children: React.ReactNode;
    /** `ul` reads the cards as a list, each in an `li`. Use `div` when the cards are not a list. Default `ul`. */
    as?: 'div' | 'ul';
    className?: string;
}
export default function CardGrid({ columns, ruled, arrangement, children, as, className }: CardGridProps): React.JSX.Element;
export { CardGrid };
