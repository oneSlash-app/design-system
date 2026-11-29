// Accordion's pure helpers, kept out of the public API (index.ts and the package exports do not reach internal/)
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
// The open ids to keep: only ids of real items, in item order, and at most one when only one may be open
export function normalizeOpen(open, ids, multiple) {
    var known = ids.filter(function (id) { return open.includes(id); });
    return multiple ? known : known.slice(0, 1);
}
// The open ids after the item `id` is toggled. In one-open mode opening an item closes the other.
export function toggleOpen(open, id, multiple) {
    if (open.includes(id))
        return open.filter(function (x) { return x !== id; });
    return multiple ? __spreadArray(__spreadArray([], open, true), [id], false) : [id];
}
// The item a `#hash` names (`<prefix>-<item id>`), or null. A malformed hash names no item.
export function hashItem(hash, prefix, ids) {
    var _a;
    if (hash.length < 2)
        return null;
    var target;
    try {
        target = decodeURIComponent(hash.slice(1));
    }
    catch (_b) {
        return null;
    }
    return (_a = ids.find(function (id) { return "".concat(prefix, "-").concat(id) === target; })) !== null && _a !== void 0 ? _a : null;
}
// The index of the heading a key moves focus to, or -1 when the key is not one of them.
// ArrowDown and ArrowUp wrap; Home and End go to the first and the last.
export function nextHeading(key, current, count) {
    if (count === 0)
        return -1;
    switch (key) {
        case 'ArrowDown':
            return (current + 1) % count;
        case 'ArrowUp':
            return (current - 1 + count) % count;
        case 'Home':
            return 0;
        case 'End':
            return count - 1;
        default:
            return -1;
    }
}
