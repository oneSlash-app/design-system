import React from 'react';
import type { DiffWord } from '../internal/diff';

export type { DiffWord } from '../internal/diff';
export { diffWords, tooLongToDiff } from '../internal/diff';

interface DiffTextProps {
  /** The words in order. `diffWords(before, after)` makes them from two texts. */
  words: DiffWord[];
  /** Hidden; it names the block for a screen reader ('Suggested text') */
  label: string;
}

/**
 * The words a change adds and removes, inside a line of text. A removed word is a `<del>` with a line through
 * it and a quiet error fill, an added word an `<ins>` with an underline and a quiet success fill, and each also
 * has hidden text 'Removed: ' or 'Added: ' before it and a hidden '. ' after it, so color is never the only sign
 * and a screen reader hears each change apart from the next. Long words wrap inside the block. With no added or
 * removed word the text is plain.
 *
 * `diffWords` splits at white space, so a text with no spaces (Chinese or Japanese, say) is one token: any change
 * marks the whole text removed and added. Past 2,000 tokens on either side (about 1,000 words) it also gives up
 * and marks everything; `tooLongToDiff(before, after)` is true then, so a page can show the new text plain instead.
 */
export default function DiffText({ words, label }: DiffTextProps) {
  return (
    <div role="group" aria-label={label} className="m-0 min-w-0 max-w-full whitespace-pre-wrap break-words text-body2 text-fg-primary">
      {words.map((word, i) =>
        word.kind === 'removed' ? (
          <del key={i} className="rounded-inline bg-error-alertBg line-through">
            <span className="sr-only">Removed: </span>
            {word.text}
            <span className="sr-only">. </span>
          </del>
        ) : word.kind === 'added' ? (
          <ins key={i} className="rounded-inline bg-success-alertBg underline">
            <span className="sr-only">Added: </span>
            {word.text}
            <span className="sr-only">. </span>
          </ins>
        ) : (
          <React.Fragment key={i}>{word.text}</React.Fragment>
        ),
      )}
    </div>
  );
}

export { DiffText };
