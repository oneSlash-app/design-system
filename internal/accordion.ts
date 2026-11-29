// Accordion's pure helpers, kept out of the public API (index.ts and the package exports do not reach internal/)

// The open ids to keep: only ids of real items, in item order, and at most one when only one may be open
export function normalizeOpen(open: readonly string[], ids: readonly string[], multiple: boolean): string[] {
  const known = ids.filter((id) => open.includes(id));
  return multiple ? known : known.slice(0, 1);
}

// The open ids after the item `id` is toggled. In one-open mode opening an item closes the other.
export function toggleOpen(open: readonly string[], id: string, multiple: boolean): string[] {
  if (open.includes(id)) return open.filter((x) => x !== id);
  return multiple ? [...open, id] : [id];
}

// The item a `#hash` names (`<prefix>-<item id>`), or null. A malformed hash names no item.
export function hashItem(hash: string, prefix: string, ids: readonly string[]): string | null {
  if (hash.length < 2) return null;
  let target: string;
  try {
    target = decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
  return ids.find((id) => `${prefix}-${id}` === target) ?? null;
}

// The index of the heading a key moves focus to, or -1 when the key is not one of them.
// ArrowDown and ArrowUp wrap; Home and End go to the first and the last.
export function nextHeading(key: string, current: number, count: number): number {
  if (count === 0) return -1;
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
