// Checks a set of files against what a DropZone accepts. Pure, so it can be tested without a browser.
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
