import React from 'react';
import type { DiffWord } from '../internal/diff';
export type { DiffWord } from '../internal/diff';
export { diffWords } from '../internal/diff';
interface DiffTextProps {
    /** The words in order. `diffWords(before, after)` makes them from two texts. */
    words: DiffWord[];
    /** Hidden; it names the block for a screen reader ('Suggested text') */
    label: string;
}
/**
 * The words a change adds and removes, inside a line of text. A removed word is a `<del>` with a line through
 * it and a quiet error fill, an added word an `<ins>` with an underline and a quiet success fill, and each also
 * has hidden text 'Removed: ' or 'Added: ', so color is never the only sign. Long words wrap inside the block.
 * With no added or removed word the text is plain.
 */
export default function DiffText({ words, label }: DiffTextProps): React.JSX.Element;
export { DiffText };
