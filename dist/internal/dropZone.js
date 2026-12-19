// Checks a set of files against what a DropZone accepts (pure, so it can be tested without a browser), and
// the drag state DropZone and Composer share.
import { useEffect, useRef, useState } from 'react';
function matchesType(file, pattern) {
    const p = pattern.trim().toLowerCase();
    if (!p)
        return false;
    const name = file.name.toLowerCase();
    if (p.startsWith('.'))
        return name.endsWith(p);
    // A file with no type (some systems give none) is matched by extension only
    if (!file.type)
        return false;
    const type = file.type.toLowerCase();
    if (p.endsWith('/*'))
        return type.startsWith(p.slice(0, -1));
    return type === p;
}
/**
 * Returns the indexes of the files to keep and the files to refuse with a reason. A wrong type or a file over
 * `maxBytes` is refused as `type` or `size`. A good file past the number allowed (one, unless `multiple`; then
 * `maxFiles`) is refused as `count`, in order.
 */
export function checkFiles(files, { accept, maxBytes, multiple, maxFiles }) {
    const limit = multiple ? (maxFiles ?? Infinity) : 1;
    const accepted = [];
    const rejected = [];
    files.forEach((file, index) => {
        if (accept && accept.length > 0 && !accept.some((p) => matchesType(file, p))) {
            rejected.push({ name: file.name, reason: 'type' });
        }
        else if (maxBytes !== undefined && file.size > maxBytes) {
            rejected.push({ name: file.name, reason: 'size' });
        }
        else if (accepted.length >= limit) {
            rejected.push({ name: file.name, reason: 'count' });
        }
        else {
            accepted.push(index);
        }
    });
    return { accepted, rejected };
}
const hasFiles = (e) => Array.from(e.dataTransfer?.types ?? []).includes('Files');
/**
 * The handlers for a box that takes dropped files, and whether a file drag is over it. Only a drag whose types
 * include 'Files' is handled, so a text drag stays native. The state clears on drag leave, on drop and when the
 * drag is cancelled.
 */
export function useFileDrag({ off, ignore, onFiles }) {
    // Entering a child fires dragenter before the parent's dragleave, so count them to keep the state steady
    const depth = useRef(0);
    const [dragging, setDragging] = useState(false);
    const stop = () => {
        depth.current = 0;
        setDragging(false);
    };
    // A drag cancelled with Escape, or dropped somewhere else, may not reach the box: clear on the page's events
    useEffect(() => {
        if (!dragging)
            return;
        const onKey = (e) => {
            if (e.key === 'Escape')
                stop();
        };
        window.addEventListener('drop', stop);
        window.addEventListener('dragend', stop);
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('drop', stop);
            window.removeEventListener('dragend', stop);
            window.removeEventListener('keydown', onKey);
        };
    }, [dragging]);
    useEffect(() => {
        if (off || ignore)
            stop();
    }, [off, ignore]);
    const onDragEnter = (e) => {
        if (off || !hasFiles(e))
            return;
        e.preventDefault();
        if (ignore)
            return;
        depth.current += 1;
        setDragging(true);
    };
    const onDragOver = (e) => {
        if (off || !hasFiles(e))
            return;
        e.preventDefault();
    };
    const onDragLeave = (e) => {
        if (off || !hasFiles(e))
            return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0)
            setDragging(false);
    };
    const onDrop = (e) => {
        if (off || !hasFiles(e))
            return;
        e.preventDefault();
        stop();
        if (ignore)
            return;
        onFiles(Array.from(e.dataTransfer.files));
    };
    return { dragging, dropProps: { onDragEnter, onDragOver, onDragLeave, onDrop } };
}
