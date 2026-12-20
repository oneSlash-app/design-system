import React from 'react';
import { type IconComponent, type IconSource } from './iconSlot';
interface MenuItemProps {
    /** Renders the row as a link. The link has no `role`, so a navigable Menu's arrow keys skip it: use `onClick` items there. Ignored while `disabled`. */
    href?: string;
    iconName?: string;
    /**
     * Wins over `iconName`. An icon component (`Pencil` from `lucide-react`) is sized and colored like a named
     * icon, and only that icon is bundled. Any other node (e.g. a brand logo) is drawn as given.
     */
    icon?: React.ReactNode | IconComponent;
    userHandle?: string;
    userImgUrl?: string;
    label: string;
    secondLabel?: string;
    isSelected?: boolean;
    /**
     * Runs once when the row is chosen, by a click, Enter or Space. With `href` it goes on the `<a>`, so Enter on
     * the focused link runs it too (Space does not press a link), `event.currentTarget` is the `<a>`, and
     * `event.preventDefault()` stops the navigation. A press in `rightAction` does not run it. Not called while `disabled`.
     */
    onClick?: any;
    className?: string;
    size?: 'tiny' | 'small' | 'medium';
    tag?: {
        label: React.ReactNode;
        iconName?: string;
        color?: 'default' | 'success' | 'warning' | 'error' | 'info';
        variant?: 'contained' | 'textOnly' | 'dot';
    };
    iconRight?: IconSource;
    rightAction?: React.ReactNode;
    /** ARIA role; Select passes 'option'. Defaults to 'menuitem'. Pass 'menuitemradio' for one current choice among several: `isSelected` then sets `aria-checked`. */
    role?: string;
    id?: string;
    /** Keyboard highlight used by Select's listbox */
    isActive?: boolean;
    /**
     * Only with `role="option"`: wins over the `aria-selected` computed from `isSelected`. In a suggestion
     * list (mentions, commands) pass `aria-selected={isActive}` so it follows the highlighted row.
     */
    'aria-selected'?: boolean;
    /** Select keeps focus on its trigger and passes -1. On a link it goes on the `<a>`, and only when given. */
    tabIndex?: number;
    /** `danger` gives the label and the left icon the error text color, for Delete and the like. `isSelected` wins over it. */
    color?: 'default' | 'danger';
    /** Marks the current page in a side nav so a screen reader announces it. On a link it goes on the `<a>`, otherwise on the row. */
    'aria-current'?: 'page' | boolean;
    /** The row's name when the label and tag alone do not say it, e.g. a count: 'Inbox, 3 unread'. On a link it goes on the `<a>`. */
    'aria-label'?: string;
    /**
     * The keys that run this row's action from anywhere on the page, such as 'Meta+/ Control+/'. A screen reader
     * reads it with the row. Use the names the ARIA spec uses (Meta, Control, Shift, Alt, then the key), with a
     * space between the Mac and the other form. It only tells; the page still needs its own `useHotkey`. Show the
     * keys to sighted people in `tag`. On a link it goes on the `<a>`.
     */
    'aria-keyshortcuts'?: string;
    /** For a row that shows or hides others (a group of places): whether they are shown. Use with `role="button"`. On a link it goes on the `<a>`. */
    'aria-expanded'?: boolean;
    /**
     * `2` indents the row one step, for a place inside another place. `3` indents it two steps, only for a place
     * inside a level 2 place. Nothing goes deeper. Default 1. The indent is visual only and a screen reader does
     * not hear it, so the names or the order must still make sense without it.
     */
    level?: 1 | 2 | 3;
    /**
     * The row cannot be chosen now. Default false. It is dimmed, has `aria-disabled="true"` and tabIndex -1 (in
     * place of any `tabIndex`), so Tab and a navigable Menu's arrow keys skip it. `onClick` is not called, by a
     * click, Enter or Space. `href` is ignored: there is no link, and `role` and the `aria-*` props go on the row.
     * A selected row keeps its fill. `AppShell`'s phone menu stays open on a press. Disable `rightAction` yourself.
     * A person cannot reach the row with Tab to learn why: when they need to know, keep it pressable and say why
     * on press, or show the reason in text they can see.
     */
    disabled?: boolean;
    /**
     * Makes the row a place a list row can be dropped on: a row dragged out of an `ItemList` with `draggable` or
     * `onReorder`. It gets the row's id, once, on the drop. While such a drag is over the row it shows the selected
     * fill and a 2px outline around it, like the focus ring, and clears them when the drag leaves, ends elsewhere or
     * drops. A dragged file or text shows nothing and does nothing. Not called while `disabled`. A row dragged from
     * another window of the same app is accepted too, so the id may be one this page does not know: check it. A drop
     * is a pointer action: give the same move a keyboard way, such as `onClick` opening a place to choose.
     */
    onDropItem?: (id: string) => void;
}
export default function MenuItem(props: MenuItemProps): React.JSX.Element;
export {};
