export type DiffKind = 'added' | 'removed' | 'same';

export interface DiffLine {
  kind: DiffKind;
  text: string;
  /** The line's number in the old text; not on an added line */
  oldNumber?: number;
  /** The line's number in the new text; not on a removed line */
  newNumber?: number;
}

/** Past this many lines on either side nothing is matched, so the work stays small */
export const MAX_DIFF_LINES = 2000;

// One trailing newline ends the last line and adds none. Windows line ends count as one
const split = (text: string) => (text === '' ? [] : text.replace(/\r?\n$/, '').split(/\r?\n/));

/**
 * Walks two lists in order by longest common subsequence and reports each item once, by index: `same` for a
 * match, `removed` for an item only in `a`, `added` for an item only in `b`. When both are possible the
 * removal comes first. Both diffs use it, so they break ties the same way.
 */
function walk(
  a: string[],
  b: string[],
  same: (i: number, j: number) => void,
  removed: (i: number) => void,
  added: (j: number) => void,
) {
  // lcs[i][j]: the longest common run of a[i..] and b[j..]
  const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      same(i++, j++);
    } else if (i < a.length && (j === b.length || lcs[i + 1][j] >= lcs[i][j + 1])) {
      removed(i++);
    } else {
      added(j++);
    }
  }
}

/**
 * A line-based diff by longest common subsequence. A removed line comes before the added line that replaces it.
 * A trailing newline adds no empty line, and `\r\n` and `\n` are the same line end.
 * Past 2,000 lines on either side every old line is removed and every new line is added.
 */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = split(before);
  const b = split(after);
  const out: DiffLine[] = [];
  if (a.length > MAX_DIFF_LINES || b.length > MAX_DIFF_LINES) {
    a.forEach((text, i) => out.push({ kind: 'removed', text, oldNumber: i + 1 }));
    b.forEach((text, i) => out.push({ kind: 'added', text, newNumber: i + 1 }));
    return out;
  }
  walk(
    a,
    b,
    (i, j) => out.push({ kind: 'same', text: a[i], oldNumber: i + 1, newNumber: j + 1 }),
    (i) => out.push({ kind: 'removed', text: a[i], oldNumber: i + 1 }),
    (j) => out.push({ kind: 'added', text: b[j], newNumber: j + 1 }),
  );
  return out;
}

export interface DiffWord {
  kind: DiffKind;
  text: string;
}

/**
 * Past this many tokens on either side nothing is matched, so the work stays small. The unit is tokens, not words:
 * each word and each run of white space between two words is one token, so 2,000 tokens is about 1,000 words.
 */
export const MAX_DIFF_WORDS = 2000;

// Spaces are tokens, so the pieces join back to the text. A text with no token gives none.
const tokens = (text: string) => text.split(/(\s+)/).filter((token) => token !== '');

/**
 * A word-based diff by longest common subsequence. The texts are split at white space and the spaces are
 * tokens of their own, so joining the same and removed words gives `before` and joining the same and added
 * words gives `after`. Neighbours of one kind are joined, and a removed run comes before the added run that
 * replaces it. Past 2,000 tokens on either side all of `before` is removed and all of `after` is added
 * (`tooLongToDiff` says when). A text with no white space, such as Chinese or Japanese, is one token, so any
 * change to it removes the whole text and adds the whole new one.
 */
export function diffWords(before: string, after: string): DiffWord[] {
  const a = tokens(before);
  const b = tokens(after);
  const out: DiffWord[] = [];
  const push = (kind: DiffKind, text: string) => {
    if (text === '') return;
    const last = out[out.length - 1];
    if (last && last.kind === kind) last.text += text;
    else out.push({ kind, text });
  };
  if (a.length > MAX_DIFF_WORDS || b.length > MAX_DIFF_WORDS) {
    push('removed', a.join(''));
    push('added', b.join(''));
    return out;
  }
  // Between two matches the removed and the added tokens are gathered, then the removed ones go first
  let removed = '';
  let added = '';
  const flush = () => {
    push('removed', removed);
    push('added', added);
    removed = '';
    added = '';
  };
  walk(
    a,
    b,
    (i) => {
      flush();
      push('same', a[i]);
    },
    (i) => {
      removed += a[i];
    },
    (j) => {
      added += b[j];
    },
  );
  flush();
  return out;
}

/**
 * Whether `diffWords(before, after)` would give up and mark all of `before` removed and all of `after` added:
 * true when either text has more than 2,000 tokens (words and the runs of white space between them, about
 * 1,000 words). Show the new text plain then.
 */
export function tooLongToDiff(before: string, after: string): boolean {
  return tokens(before).length > MAX_DIFF_WORDS || tokens(after).length > MAX_DIFF_WORDS;
}
