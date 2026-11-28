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
     * focus and leave each item's tabIndex as it is, so Tab also walks the items; Tab is not trapped.
     * Open it in a `Popover` with `returnFocus` so Escape and a chosen item give focus back to the trigger.
     */
    navigable?: boolean;
    /** The menu's name, such as 'Message actions'. Used only when `navigable`. */
    'aria-label'?: string;
}
declare const Menu: React.ForwardRefExoticComponent<MenuProps & React.RefAttributes<HTMLDivElement>>;
export default Menu;
export { Menu };
