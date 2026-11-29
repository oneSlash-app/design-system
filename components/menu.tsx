'use client';
import React, { forwardRef, useEffect, useRef } from 'react';
import { nextIndex } from '../internal/menu';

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

const ITEMS = '[role="menuitem"]:not([aria-disabled="true"]), [role="menuitemradio"]:not([aria-disabled="true"])';

const Menu = forwardRef<HTMLDivElement, MenuProps>(
  ({ children, width, className = '', navigable = false, role, id, 'aria-label': ariaLabel }, ref) => {
    const listRole = role ?? (navigable ? 'menu' : undefined);
    const listRef = useRef<HTMLDivElement>(null);
    const items = () => Array.from(listRef.current?.querySelectorAll<HTMLElement>(ITEMS) ?? []);

    // Inside a Popover the Menu mounts once the anchor is set, so this runs as the menu opens
    useEffect(() => {
      if (navigable) items()[0]?.focus({ preventScroll: true });
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const list = items();
      const item = (e.target as HTMLElement).closest<HTMLElement>('[role="menuitem"], [role="menuitemradio"]');
      const current = item ? list.indexOf(item) : -1;
      const labels = list.map((el) => el.textContent ?? '');
      const next = nextIndex({ key: e.key, current, count: list.length, labels });
      if (next === current || next < 0) return;
      e.preventDefault();
      list[next].focus();
    };

    // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
    return (
      <div
        ref={ref}
        className={`
          bg-background-overlay
          rounded-container
          shadow-overlay
          dark:ring-1 dark:ring-misc-divider
          overflow-hidden
          ${className}
        `}
        style={{ width: width || 'auto' }}
      >
        {/* 4px padding keeps the 8px item corners concentric with the 12px menu corners */}
        <div
          ref={listRef}
          id={id}
          role={listRole}
          aria-label={listRole ? ariaLabel : undefined}
          onKeyDown={navigable ? handleKeyDown : undefined}
          className="p-1 flex flex-col gap-0.5"
        >
          {children}
        </div>
      </div>
    );
  }
);

Menu.displayName = 'Menu';

export default Menu;
export { Menu };
