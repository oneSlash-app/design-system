export type FileRejection = {
    name: string;
    reason: 'type' | 'size' | 'count';
};
type FileInfo = {
    name: string;
    type: string;
    size: number;
};
interface CheckOptions {
    /** MIME types ('image/png'), wildcards ('image/*') or extensions ('.pdf'). Left out, every file is accepted. */
    accept?: string[];
    /** The largest file, in bytes */
    maxBytes?: number;
    multiple: boolean;
    /** With `multiple`: the most files in one choice. Left out, no limit. */
    maxFiles?: number;
}
/**
 * Returns the indexes of the files to keep and the files to refuse with a reason. A wrong type or a file over
 * `maxBytes` is refused as `type` or `size`. A good file past the number allowed (one, unless `multiple`; then
 * `maxFiles`) is refused as `count`, in order.
 */
export declare function checkFiles(files: FileInfo[], { accept, maxBytes, multiple, maxFiles }: CheckOptions): {
    accepted: number[];
    rejected: FileRejection[];
};
export {};
