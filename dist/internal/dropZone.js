// Checks a set of files against what a DropZone accepts (pure, so it can be tested without a browser), and
// the drag state DropZone and Composer share.
import { useEffect, useRef, useState } from 'react';
function matchesType(file, pattern) {
    var p = pattern.trim().toLowerCase();
    if (!p)
        return false;
    var name = file.name.toLowerCase();
    if (p.startsWith('.'))
        return name.endsWith(p);
    // A file with no type (some systems give none) is matched by extension only
    if (!file.type)
        return false;
    var type = file.type.toLowerCase();
    if (p.endsWith('/*'))
        return type.startsWith(p.slice(0, -1));
    return type === p;
}
/**
 * Returns the indexes of the files to keep and the files to refuse with a reason. A wrong type or a file over
 * `maxBytes` is refused as `type` or `size`. A good file past the number allowed (one, unless `multiple`; then
 * `maxFiles`) is refused as `count`, in order.
 */
export function checkFiles(files, _a) {
    var accept = _a.accept, maxBytes = _a.maxBytes, multiple = _a.multiple, maxFiles = _a.maxFiles;
    var limit = multiple ? (maxFiles !== null && maxFiles !== void 0 ? maxFiles : Infinity) : 1;
    var accepted = [];
    var rejected = [];
    files.forEach(function (file, index) {
        if (accept && accept.length > 0 && !accept.some(function (p) { return matchesType(file, p); })) {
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
    return { accepted: accepted, rejected: rejected };
}
var hasFiles = function (e) { var _a, _b; return Array.from((_b = (_a = e.dataTransfer) === null || _a === void 0 ? void 0 : _a.types) !== null && _b !== void 0 ? _b : []).includes('Files'); };
/**
 * The handlers for a box that takes dropped files, and whether a file drag is over it. Only a drag whose types
 * include 'Files' is handled, so a text drag stays native. The state clears on drag leave, on drop and when the
 * drag is cancelled.
 */
export function useFileDrag(_a) {
    var off = _a.off, ignore = _a.ignore, onFiles = _a.onFiles;
    // Entering a child fires dragenter before the parent's dragleave, so count them to keep the state steady
    var depth = useRef(0);
    var _b = useState(false), dragging = _b[0], setDragging = _b[1];
    var stop = function () {
        depth.current = 0;
        setDragging(false);
    };
    // A drag cancelled with Escape, or dropped somewhere else, may not reach the box: clear on the page's events
    useEffect(function () {
        if (!dragging)
            return;
        var onKey = function (e) {
            if (e.key === 'Escape')
                stop();
        };
        window.addEventListener('drop', stop);
        window.addEventListener('dragend', stop);
        window.addEventListener('keydown', onKey);
        return function () {
            window.removeEventListener('drop', stop);
            window.removeEventListener('dragend', stop);
            window.removeEventListener('keydown', onKey);
        };
    }, [dragging]);
    useEffect(function () {
        if (off || ignore)
            stop();
    }, [off, ignore]);
    var onDragEnter = function (e) {
        if (off || !hasFiles(e))
            return;
        e.preventDefault();
        if (ignore)
            return;
        depth.current += 1;
        setDragging(true);
    };
    var onDragOver = function (e) {
        if (off || !hasFiles(e))
            return;
        e.preventDefault();
    };
    var onDragLeave = function (e) {
        if (off || !hasFiles(e))
            return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0)
            setDragging(false);
    };
    var onDrop = function (e) {
        if (off || !hasFiles(e))
            return;
        e.preventDefault();
        stop();
        if (ignore)
            return;
        onFiles(Array.from(e.dataTransfer.files));
    };
    return { dragging: dragging, dropProps: { onDragEnter: onDragEnter, onDragOver: onDragOver, onDragLeave: onDragLeave, onDrop: onDrop } };
}
