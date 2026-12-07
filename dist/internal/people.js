// A short spoken name for a group: up to three names, then two and a count.
export function peopleLabel(names) {
    if (names.length === 0)
        return '';
    if (names.length === 1)
        return names[0];
    if (names.length === 2)
        return "".concat(names[0], " and ").concat(names[1]);
    if (names.length === 3)
        return "".concat(names[0], ", ").concat(names[1], " and ").concat(names[2]);
    return "".concat(names[0], ", ").concat(names[1], " and ").concat(names.length - 2, " others");
}
// A small check: some text, an @, then some text, with no spaces. The server has the last word.
export function looksLikeEmail(text) {
    return /^[^@\s,;]+@[^@\s,;]+$/.test(text);
}
// The people a query finds, at most `max`, in the order given: a word of the name starts with the query, or the
// email does. Case is ignored. People whose id is in `picked` are left out. An empty query finds no one.
export function matchPeople(people, query, picked, max) {
    if (picked === void 0) { picked = []; }
    if (max === void 0) { max = 8; }
    var q = query.trim().toLowerCase();
    if (q === '')
        return [];
    return people
        .filter(function (p) { return !picked.includes(p.id); })
        .filter(function (p) { var _a; return p.name.toLowerCase().split(/\s+/).some(function (word) { return word.startsWith(q); }) || p.name.toLowerCase().startsWith(q) || ((_a = p.email) !== null && _a !== void 0 ? _a : '').toLowerCase().startsWith(q); })
        .slice(0, max);
}
// The addresses in a pasted text, split by commas, semicolons, spaces or new lines, lower-cased, each once.
// Null when the text holds fewer than two parts or a part that is not an address: the paste is then plain text.
export function pastedAddresses(text) {
    var parts = text.split(/[\s,;]+/).filter(Boolean);
    if (parts.length < 2 || !parts.every(looksLikeEmail))
        return null;
    return Array.from(new Set(parts.map(function (part) { return part.toLowerCase(); })));
}
