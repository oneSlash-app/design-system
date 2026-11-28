import React from 'react';
interface FileChipProps {
    /** One line; a longer name is cut at the end with an ellipsis */
    name: string;
    /** A short type label such as 'PDF', shown in a small tinted box before the name */
    kind?: string;
    /**
     * One line of secondary text: the size, or the status. An uploading or failed chip
     * does not announce its state in words, so put the words here ('Uploading', 'Upload failed').
     */
    meta?: string;
    /** Default `ready`. `uploading` shows a spinner in place of `kind` and sets `aria-busy`; `failed` shows an alert icon and the error color. */
    state?: 'ready' | 'uploading' | 'failed';
    /** Adds a remove button beside the name */
    onRemove?: () => void;
    /** Default `Remove <name>` */
    removeLabel?: string;
    /** Makes the name part a link. A path goes through `next/link`; an `http(s)://` URL is a plain `<a>`. */
    href?: string;
    /** Makes the name part a button. With `href`, the link wins. */
    onClick?: () => void;
    /** With `href`: open in a new tab. Another site (`http(s)://`) always opens in a new tab. */
    openInNewTab?: boolean;
}
export default function FileChip({ name, kind, meta, state, onRemove, removeLabel, href, onClick, openInNewTab, }: FileChipProps): React.JSX.Element;
export {};
