'use client';
import React, { forwardRef, useEffect, useRef } from 'react';
import { nextIndex } from '../internal/menu';
const ITEMS = '[role="menuitem"]:not([aria-disabled="true"]), [role="menuitemradio"]:not([aria-disabled="true"])';
const Menu = forwardRef(({ children, width, className = '', navigable = false, role, id, 'aria-label': ariaLabel }, ref) => {
    const listRole = role ?? (navigable ? 'menu' : undefined);
    const listRef = useRef(null);
    const items = () => Array.from(listRef.current?.querySelectorAll(ITEMS) ?? []);
    // Inside a Popover the Menu mounts once the anchor is set, so this runs as the menu opens
    useEffect(() => {
        if (navigable)
            items()[0]?.focus({ preventScroll: true });
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    const handleKeyDown = (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey)
            return;
        const list = items();
        const item = e.target.closest('[role="menuitem"], [role="menuitemradio"]');
        const current = item ? list.indexOf(item) : -1;
        const labels = list.map((el) => el.textContent ?? '');
        const next = nextIndex({ key: e.key, current, count: list.length, labels });
        if (next === current || next < 0)
            return;
        e.preventDefault();
        list[next].focus();
    };
    // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
    return (<div ref={ref} className={`
          bg-background-overlay
          rounded-container
          shadow-overlay
          dark:ring-1 dark:ring-misc-divider
          overflow-hidden
          ${className}
        `} style={{ width: width || 'auto' }}>
        {/* 4px padding keeps the 8px item corners concentric with the 12px menu corners */}
        <div ref={listRef} id={id} role={listRole} aria-label={listRole ? ariaLabel : undefined} onKeyDown={navigable ? handleKeyDown : undefined} className="p-1 flex flex-col gap-0.5">
          {children}
        </div>
      </div>);
});
Menu.displayName = 'Menu';
export default Menu;
export { Menu };
