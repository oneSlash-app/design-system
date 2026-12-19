import React from 'react';
import type { icons } from 'lucide-react';
import type { IconComponent } from './iconSlot';
type IconName = keyof typeof icons;
export interface CardProps {
    /** `box` sits on the panel color with padding. `open` has no color and no padding, for a picture card or a ruled grid. Default `box`. */
    look?: 'box' | 'open';
    /** `foot` puts the words at the bottom of the card, so cards in a row line their words up. Default `top`. */
    wordsAt?: 'top' | 'foot';
    /**
     * Where the picture sits: at the top, or at the bottom of the card, so pictures in a row line up. With `wordsAt="foot"` too, the words sit over the picture at the bottom, with the free space above them.
     * `start` is a lead card: from `md` the picture sits beside the words in two equal columns, on a phone above them. The title is h4 size and the body is body1. The icon, the number and the words share the second column, and `wordsAt="foot"` puts the words at the bottom of that column. Without a `picture` it is one column. Default `top`.
     */
    picturePlacement?: 'top' | 'foot' | 'start';
    /** An icon at the top of the card: a Lucide icon name, or an icon component such as `Flag` from `lucide-react`, or an element (`<Flag />`). With a component or an element only that icon is bundled. Give this or `number`. */
    icon?: IconName | IconComponent | React.ReactElement;
    /** A number at the top of the card, shown with two digits: 1 is 01. */
    number?: number;
    /** An image, or a panel of real UI (a demo card). In a link card it grows a little on hover and on focus, unless the reader asks for reduced motion. */
    picture?: React.ReactNode;
    /** Crop the picture to this width over height. Without it the picture keeps its own shape. */
    pictureRatio?: number;
    /** A small mono line above the title. */
    label?: React.ReactNode;
    title: React.ReactNode;
    /** A quiet line under the title, such as the client. */
    meta?: React.ReactNode;
    body?: React.ReactNode;
    /** A static tag, such as a `Tag` that says 'Pro'. It sits beside the label, or beside the title when there is room and no label. Never a clickable tag: it would be a second Tab stop, and the link's cover would take its clicks. */
    tag?: React.ReactNode;
    /** A tag with a lock and these words, such as 'Password'. */
    locked?: string;
    /** The card in the accent color in place of the panel, with the box's corners and padding whatever the `look`. One per grid at most. */
    accent?: boolean;
    /** A list with checks, for a compare card. */
    checks?: React.ReactNode[];
    /** Makes the whole card one link, named by its title. A box card then fills on hover, as `LinkCard` does. An accent card has no hover fill. */
    href?: string;
    /** Opens the link in a new tab and says so to a screen reader. */
    external?: boolean;
    /** The title's element. Pick the one that fits the page's outline. Default 3. */
    headingLevel?: 2 | 3 | 4;
    className?: string;
}
export default function Card({ look, wordsAt, picturePlacement, icon, number, picture, pictureRatio, label, title, meta, body, tag, locked, accent, checks, href, external, headingLevel, className, }: CardProps): React.JSX.Element;
export { Card };
