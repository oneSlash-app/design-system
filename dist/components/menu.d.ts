import React from 'react';
interface MenuProps {
    children: React.ReactNode;
    width?: number | string;
    className?: string;
    /**
     * Makes the list a keyboard menu (`role="menu"`): on mount it focuses its first item; ArrowDown and
     * ArrowUp move to the next and previous item and wrap, Home and End go to the first and last, and a
     * letter moves to the next item whose label starts with it. The items are the `role="menuitem"`
     * descendants (MenuItem's default role), skipping any with `aria-disabled="true"`. Keys move real
     * focus and leave each item's tabIndex as it is. Open it in a `Popover` with `returnFocus` so Escape,
     * Tab, Shift+Tab and a chosen item close it and give focus back to the trigger. Items with `href` are
     * links without the menuitem role, so the keys skip them: use `onClick` items in a navigable Menu.
     */
    navigable?: boolean;
    /**
     * The list element's role; wins over the `role="menu"` that `navigable` sets. For a suggestion list
     * (mentions, commands) pass `role="listbox"` and an `id` that the text area's `aria-controls` points at,
     * without `navigable`: the Menu then adds no focus or key handling, and the caller drives
     * `MenuItem role="option" isActive` and `aria-activedescendant` itself, as Select does.
     */
    role?: string;
    /** On the list element, for `aria-controls` */
    id?: string;
    /** The list's name, such as 'Message actions'. Set only when the list has a role (`role` or `navigable`). */
    'aria-label'?: string;
}
declare const Menu: React.ForwardRefExoticComponent<MenuProps & React.RefAttributes<HTMLDivElement>>;
export default Menu;
export { Menu };
