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
