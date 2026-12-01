import React from 'react';
import { type IconSource } from './iconSlot';
interface SourceCardProps {
    /** Shown at the left in secondary color. A Lucide icon name, an icon component or an element. */
    icon?: IconSource;
    /** One line; a longer title is cut with an ellipsis */
    title: string;
    /** One line of secondary text under the title: where the source lives, or its date */
    meta?: string;
    /** Makes the card a link. A path goes through `next/link`; an `http(s)://` URL is a plain `<a>`. */
    href?: string;
    /** Makes the card a button. Ignored when `href` is set: the link wins and `onClick` does not run. */
    onClick?: () => void;
    /**
     * With `href`: hears the link's click, also from Enter and from a click with a modifier key. The link still opens
     * unless this calls `event.preventDefault()`. A middle click does not call it. Ignored without `href`.
     * Default none. It changes no role or name.
     */
    onLinkClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
    /** A short text at the right end ('Open'), in the info text color. Shown only on a link or button card, and part of its accessible name. */
    action?: string;
    /** With `href`: open in a new tab. Another site (`http(s)://`) always opens in a new tab. */
    openInNewTab?: boolean;
    /** Overrides the accessible name of a link or button card: by default the title, the meta and the action, joined with commas */
    'aria-label'?: string;
}
/** The ref reaches the link or the button, so a page can move focus back to the card that opened something. A static card has no ref target. */
declare const SourceCard: React.ForwardRefExoticComponent<SourceCardProps & React.RefAttributes<HTMLButtonElement | HTMLAnchorElement>>;
export default SourceCard;
