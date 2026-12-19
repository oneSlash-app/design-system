// Menu's pure helper, kept out of the public API (index.ts and the package exports do not reach internal/)
// The index of the item a key moves focus to in a navigable Menu, or `current` when the key does
// nothing. ArrowDown and ArrowUp wrap; with no item focused yet (`current` -1) they go to the first
// and the last. Home and End go to the first and the last. A single character moves to the next
// item after `current` whose label starts with it, ignoring case and wrapping.
export function nextIndex({ key, current, count, labels }) {
    if (count === 0)
        return current;
    switch (key) {
        case 'ArrowDown':
            return current < 0 ? 0 : (current + 1) % count;
        case 'ArrowUp':
            return current < 0 ? count - 1 : (current - 1 + count) % count;
        case 'Home':
            return 0;
        case 'End':
            return count - 1;
    }
    // Space activates an item, so it is not a character to search for
    if (key.length !== 1 || key.trim() === '')
        return current;
    const letter = key.toLowerCase();
    for (let step = 1; step <= count; step++) {
        const index = (current + step + count) % count;
        if ((labels[index] ?? '').trim().toLowerCase().startsWith(letter))
            return index;
    }
    return current;
}
