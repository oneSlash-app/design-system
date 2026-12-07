/** The drag data type of a row dragged out of an ItemList. A drop target reads the row's id from it. */
export declare const ITEM_DRAG_TYPE = "application/x-ods-item";
/**
 * A new list with the item at `from` moved to place `to`. `to` is clamped to the list. A `from` outside the
 * list returns a copy unchanged. The list given is never changed.
 */
export declare function moveItem<T>(items: readonly T[], from: number, to: number): T[];
