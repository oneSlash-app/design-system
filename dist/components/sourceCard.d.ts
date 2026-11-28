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
    /** Makes the card a button. With `href`, the link wins. */
    onClick?: () => void;
    /** With `href`: open in a new tab. Another site (`http(s)://`) always opens in a new tab. */
    openInNewTab?: boolean;
    /** Overrides the accessible name of a link or button card, which is the title and then the meta */
    'aria-label'?: string;
}
export default function SourceCard({ icon, title, meta, href, onClick, openInNewTab, 'aria-label': ariaLabel, }: SourceCardProps): React.JSX.Element;
export {};
