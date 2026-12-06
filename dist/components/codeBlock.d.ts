import React from 'react';
interface CodeBlockProps {
    /** The text, exactly as it is copied. Line breaks stay. */
    code: string;
    /** Visible above the code ('Install command', 'button.tsx'); it names the scroll region and the Copy button */
    label: string;
    /** Shown beside the label for the reader ('tsx', 'bash'). It does not color the code. */
    language?: string;
    /** Wrap long lines instead of scrolling them sideways. Default false. */
    wrap?: boolean;
    /**
     * The most lines the code is tall; the rest scrolls inside the code, in the same named region a keyboard can focus.
     * Copy still copies the whole text. Default none: the code is as tall as its text.
     */
    maxRows?: number;
    /** The button's words. Defaults to "Copy". */
    copyLabel?: string;
    /** The button's words for 2 seconds after the text is on the clipboard. Defaults to "Copied". */
    copiedLabel?: string;
    /**
     * Draws a 1px divider line around the code. Default false. Use it where the code sits on a surface close to its
     * own, such as a panel or a Modal, so the code still reads as its own box.
     */
    framed?: boolean;
    /** Prefixes the ids of the code and the line shown when copying is blocked */
    id: string;
}
/**
 * Code in a figure: a visible label, a Copy button at the end of the label row, and the code on the panel
 * surface. A long line scrolls inside the code, a named region a keyboard can focus and scroll; the page never
 * does. "Copied" shows only after the browser accepted the text; otherwise a line says to copy by hand.
 * With `wrap` the block is still a Tab stop, so use `wrap` only for short blocks, or give a long one `maxRows`.
 * No highlighting and no line numbers. One line to paste is a `CopyField`.
 */
export default function CodeBlock({ code, label, language, wrap, maxRows, copyLabel, copiedLabel, framed, id, }: CodeBlockProps): React.JSX.Element;
export { CodeBlock };
