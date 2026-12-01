import React from 'react';
export interface AccordionItem {
    /** Names the item in `open` and in the address (`#<id>-<item.id>`) */
    id: string;
    /** The words on the heading's button */
    title: string;
    /**
     * One line of secondary text under the title, inside the heading's button, such as a preview of the panel. A long
     * line is cut with an ellipsis. The heading, button and region stay named by the title alone; this line is the
     * button's description. Default none. For a preview of a closed item only, control `open` and leave it off open items.
     */
    secondTitle?: string;
    content: React.ReactNode;
}
interface AccordionProps {
    items: AccordionItem[];
    /** More than one item can be open. `false` keeps one open: opening an item closes the other. Default true. */
    multiple?: boolean;
    /** The item ids open at first, when `open` is not given */
    defaultOpen?: string[];
    /** The item ids open now. With it the accordion is controlled: say what changed in `onOpenChange`. */
    open?: string[];
    onOpenChange?: (open: string[]) => void;
    /** The heading element of each item, 2 to 4. Pick the one that fits the page's outline. Default 3. */
    headingLevel?: 2 | 3 | 4;
    /** Opens the item named by the address `#<id>-<item.id>` on load and on change, and scrolls it under a `SiteHeader` */
    linkable?: boolean;
    /** Prefixes the ids of the items and their panels */
    id: string;
}
/**
 * Headings that each hold a full-width button opening a panel under it, with hairlines between and no box.
 * Closed panels are in the server HTML, `hidden`. A panel is a `region` named by its heading when there are 6 items
 * or fewer. Up, Down, Home and End move between the headings.
 */
export default function Accordion({ items, multiple, defaultOpen, open, onOpenChange, headingLevel, linkable, id, }: AccordionProps): React.JSX.Element;
export { Accordion };
