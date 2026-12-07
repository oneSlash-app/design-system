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
export declare const MAX_DIFF_LINES = 2000;
/**
 * A line-based diff by longest common subsequence. A removed line comes before the added line that replaces it.
 * A trailing newline adds no empty line, and `\r\n` and `\n` are the same line end.
 * Past 2,000 lines on either side every old line is removed and every new line is added.
 */
export declare function diffLines(before: string, after: string): DiffLine[];
export interface DiffWord {
    kind: DiffKind;
    text: string;
}
/**
 * Past this many tokens on either side nothing is matched, so the work stays small. The unit is tokens, not words:
 * each word and each run of white space between two words is one token, so 2,000 tokens is about 1,000 words.
 */
export declare const MAX_DIFF_WORDS = 2000;
/**
 * A word-based diff by longest common subsequence. The texts are split at white space and the spaces are
 * tokens of their own, so joining the same and removed words gives `before` and joining the same and added
 * words gives `after`. Neighbours of one kind are joined, and a removed run comes before the added run that
 * replaces it. Past 2,000 tokens on either side all of `before` is removed and all of `after` is added
 * (`tooLongToDiff` says when). A text with no white space, such as Chinese or Japanese, is one token, so any
 * change to it removes the whole text and adds the whole new one.
 */
export declare function diffWords(before: string, after: string): DiffWord[];
/**
 * Whether `diffWords(before, after)` would give up and mark all of `before` removed and all of `after` added:
 * true when either text has more than 2,000 tokens (words and the runs of white space between them, about
 * 1,000 words). Show the new text plain then.
 */
export declare function tooLongToDiff(before: string, after: string): boolean;
