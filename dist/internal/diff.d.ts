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
/** Past this many tokens (words and the spaces between them) on either side nothing is matched, so the work stays small */
export declare const MAX_DIFF_WORDS = 2000;
/**
 * A word-based diff by longest common subsequence. The texts are split at white space and the spaces are
 * tokens of their own, so joining the same and removed words gives `before` and joining the same and added
 * words gives `after`. Neighbours of one kind are joined, and a removed run comes before the added run that
 * replaces it. Past 2,000 tokens on either side all of `before` is removed and all of `after` is added.
 */
export declare function diffWords(before: string, after: string): DiffWord[];
