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
export default function DiffText({ words, label }: DiffTextProps) {
  return (
    <div role="group" aria-label={label} className="m-0 min-w-0 max-w-full whitespace-pre-wrap break-words text-body2 text-fg-primary">
      {words.map((word, i) =>
        word.kind === 'removed' ? (
          <del key={i} className="rounded-sm bg-error-alertBg line-through">
            <span className="sr-only">Removed: </span>
            {word.text}
          </del>
        ) : word.kind === 'added' ? (
          <ins key={i} className="rounded-sm bg-success-alertBg underline">
            <span className="sr-only">Added: </span>
            {word.text}
          </ins>
        ) : (
          <React.Fragment key={i}>{word.text}</React.Fragment>
        ),
      )}
    </div>
  );
}

export { DiffText };
