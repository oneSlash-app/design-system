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
