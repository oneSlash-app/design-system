import React from 'react';
import MenuItem from './menuItem';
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
}
export default function ItemList({ id, items, selectedId, onSelect, 'aria-label': ariaLabel, selectOnMove }: ItemListProps): React.JSX.Element;
export { ItemList };
