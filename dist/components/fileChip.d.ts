import React from 'react';
interface FileChipProps {
    /** One line; a longer name is cut at the end with an ellipsis */
    name: string;
    /** A short type label such as 'PDF', shown in a small tinted box before the name */
    kind?: string;
    /**
     * An image URL, default undefined. The picture is drawn small and cropped in a square, in place of `kind`.
     * The uploading and failed marks come first. If the picture does not load, `kind` shows again; a new URL
     * starts over. With an object URL, the caller makes it once, keeps it, and revokes it when done.
     * Accessibility: it is decorative (an empty `alt`), since `name` identifies the file, and the chip's name
     * does not change. It is not a preview: show an image people need to see some other way.
     */
    thumbnail?: string;
    /**
     * One line of secondary text: the size, or the status. An uploading or failed chip
     * does not announce its state in words, so put the words here ('Uploading', 'Upload failed').
     * A change of `state` is not announced either: when it matters, the caller announces it in a live region.
     */
    meta?: string;
    /** Default `ready`. `uploading` shows a spinner in place of `kind` and sets `aria-busy`; `failed` shows an alert icon and the error color. */
    state?: 'ready' | 'uploading' | 'failed';
    /**
     * Adds a remove button beside the name. A failed chip can still be removed. After it runs, the
     * caller moves focus: to the next chip, or to the message box when none is left.
     */
    onRemove?: () => void;
    /** Default `Remove <name>` */
    removeLabel?: string;
    /** Makes the name part a link. A path goes through `next/link`; an `http(s)://` URL is a plain `<a>`. */
    href?: string;
    /**
     * Makes the name part a button. Ignored when `href` is set: the link wins and `onClick` does not run.
     * A retry for a failed chip is the caller's: pass `onClick` that retries, and a `meta` such as 'Failed. Try again'.
     */
    onClick?: () => void;
    /** With `href`: open in a new tab. Another site (`http(s)://`) always opens in a new tab. */
    openInNewTab?: boolean;
}
export default function FileChip({ name, kind, thumbnail, meta, state, onRemove, removeLabel, href, onClick, openInNewTab, }: FileChipProps): React.JSX.Element;
export {};
