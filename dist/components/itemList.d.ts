import React from 'react';
import MenuItem from './menuItem';
export { moveItem } from '../internal/reorder';
type MenuItemTag = NonNullable<React.ComponentProps<typeof MenuItem>['tag']>;
interface ItemListItem {
    id: string;
    label: string;
    secondLabel?: string;
    /** Makes the row a link. A click, Enter or Space follows it; a keyboard move only calls `onSelect`. */
    href?: string;
    tag?: MenuItemTag;
    userHandle?: string;
    userImgUrl?: string;
}
/** The words a reorder speaks and names its handle with. Give the ones your app words differently, in its language. */
export type ReorderLabels = {
    /** The handle's name, for the row `label` */
    handle: (label: string) => string;
    lifted: (label: string) => string;
    moved: (label: string, place: number, total: number) => string;
    dropped: (label: string, place: number, total: number) => string;
    cancelled: (label: string) => string;
};
interface ItemListProps {
    /** Prefix for the rows' ids: a row is `<id>-<item.id>`. */
    id: string;
    items: ItemListItem[];
    /** The open item. Its row is the list's one tab stop; with none, the first row is. */
    selectedId?: string;
    /**
     * `how` is 'keyboard' for a move with the arrows, Home, End or a letter: replace the address (`router.replace`), so Back
     * does not step through each row. It is 'pointer' when the row is activated, by a click, Enter or Space: a link row follows
     * its link then, so push (or let the link do it).
     */
    onSelect: (id: string, how: 'pointer' | 'keyboard') => void;
    'aria-label': string;
    /** Whether a move with the arrows, Home, End or a letter also opens the row. `'md'` (default) does so from 768px up; below it Enter or Space opens. */
    selectOnMove?: boolean | 'md';
    /**
     * Makes the rows movable, when there are two or more. Each gets a handle: Space or Enter lifts the row, Arrow Up and Down
     * move it, Space or Enter drops it and Escape puts it back. A row can also be dragged. `toIndex` is the row's new place
     * in the list; reorder `items` with it (see `moveItem`). It is called on every step: once per arrow press, once per pointer
     * drop, and once more by Escape to put a moved row back. A consumer that saves should expect several calls for one keyboard move.
     */
    onReorder?: (id: string, toIndex: number) => void;
    /** Words for the handle and for what a screen reader hears, when the defaults are not in your app's language */
    reorderLabels?: Partial<ReorderLabels>;
    /**
     * Makes the rows draggable, each carrying its id, so a row can be dropped on a `MenuItem` with `onDropItem`. No handles
     * are shown and the list is not reordered. `onReorder` already does this, so it is only needed without it. Default false.
     */
    draggable?: boolean;
}
export default function ItemList({ id, items, selectedId, onSelect, 'aria-label': ariaLabel, selectOnMove, onReorder, reorderLabels, draggable }: ItemListProps): React.JSX.Element;
export { ItemList };
