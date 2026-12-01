import { type DragEvent } from 'react';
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
interface FileDragOptions {
    /** The box takes no part: the page keeps every drag and drop */
    off: boolean;
    /** A file drop is taken from the page, so the browser does not open the file, then ignored, with no highlight */
    ignore: boolean;
    /** Every file of a drop, unchecked. May be empty. */
    onFiles: (files: File[]) => void;
}
/**
 * The handlers for a box that takes dropped files, and whether a file drag is over it. Only a drag whose types
 * include 'Files' is handled, so a text drag stays native. The state clears on drag leave, on drop and when the
 * drag is cancelled.
 */
export declare function useFileDrag({ off, ignore, onFiles }: FileDragOptions): {
    dragging: boolean;
    dropProps: {
        onDragEnter: (e: DragEvent) => void;
        onDragOver: (e: DragEvent) => void;
        onDragLeave: (e: DragEvent) => void;
        onDrop: (e: DragEvent) => void;
    };
};
export {};
