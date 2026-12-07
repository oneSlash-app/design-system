// Moving one item in a list (pure, so it can be tested without a browser), and the drag type a row carries.

/** The drag data type of a row dragged out of an ItemList. A drop target reads the row's id from it. */
export const ITEM_DRAG_TYPE = 'application/x-ods-item';

/**
 * A new list with the item at `from` moved to place `to`. `to` is clamped to the list. A `from` outside the
 * list returns a copy unchanged. The list given is never changed.
 */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = items.slice();
  if (!Number.isInteger(from) || from < 0 || from >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(Math.min(Math.max(to, 0), next.length), 0, item);
  return next;
}
