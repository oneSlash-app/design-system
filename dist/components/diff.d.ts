import React from 'react';
import type { DiffLine } from '../internal/diff';
export type { DiffLine } from '../internal/diff';
export { diffLines } from '../internal/diff';
interface DiffProps {
    /** Prefixes the id of the scroll region */
    id: string;
    /** Visible above the lines ('settings.ts'); it names the scroll region */
    label: string;
    /** The lines in order. `diffLines(before, after)` makes them from two texts. */
    lines: DiffLine[];
    /**
     * The most lines the diff is tall; the rest scrolls inside it, in the same named region a keyboard can focus.
     * Default none: the diff is as tall as its lines.
     */
    maxRows?: number;
    /** Shown when no line changed, or there are no lines. Default 'No changes'. */
    emptyText?: string;
    /** Wrap long lines instead of scrolling them sideways. Default false. */
    wrap?: boolean;
    /** Draw each line's number in the old text and in the new text, before its mark. Default false. */
    lineNumbers?: boolean;
}
/**
 * The lines a change adds and removes, in a figure: a visible label, then a table in a named region. An added
 * line has a quiet success fill and a removed line a quiet error fill, and each also has a `+` or `-` mark and
 * hidden text 'Added: ' or 'Removed: ', so color is never the only sign. A long line scrolls inside the region,
 * a Tab stop a keyboard can scroll; the page never does. When nothing changed it shows `emptyText` instead.
 * `lineNumbers` adds the old and the new line number to each row, for eyes only.
 */
export default function Diff({ id, label, lines, maxRows, emptyText, wrap, lineNumbers }: DiffProps): React.JSX.Element;
export { Diff };
