import React from 'react';
interface MenuItemProps {
    /** Renders the row as a link. The link has no `role`, so a navigable Menu's arrow keys skip it: use `onClick` items there. */
    href?: string;
    iconName?: string;
    icon?: React.ReactNode;
    userHandle?: string;
    userImgUrl?: string;
    label: string;
    secondLabel?: string;
    isSelected?: boolean;
    onClick?: any;
    className?: string;
    size?: 'tiny' | 'small' | 'medium';
    tag?: {
        label: React.ReactNode;
        iconName?: string;
        color?: 'default' | 'success' | 'warning' | 'error' | 'info';
        variant?: 'contained' | 'textOnly' | 'dot';
    };
    iconRight?: string;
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
    /** For a row that shows or hides others (a group of places): whether they are shown. Use with `role="button"`. On a link it goes on the `<a>`. */
    'aria-expanded'?: boolean;
    /** `2` indents the row one step, for a place inside another place. Default 1. */
    level?: 1 | 2;
}
export default function MenuItem({ href, iconName, icon, userHandle, userImgUrl, label, secondLabel, isSelected, onClick, className, size, tag, iconRight, rightAction, role, id, isActive, 'aria-selected': ariaSelected, tabIndex, color, 'aria-current': ariaCurrent, 'aria-label': ariaLabel, 'aria-expanded': ariaExpanded, level, }: MenuItemProps): React.JSX.Element;
export {};
