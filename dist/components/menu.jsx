'use client';
import React, { forwardRef, useEffect, useRef } from 'react';
import { nextIndex } from '../internal/menu';
var ITEMS = '[role="menuitem"]:not([aria-disabled="true"]), [role="menuitemradio"]:not([aria-disabled="true"])';
var Menu = forwardRef(function (_a, ref) {
    var children = _a.children, width = _a.width, _b = _a.className, className = _b === void 0 ? '' : _b, _c = _a.navigable, navigable = _c === void 0 ? false : _c, role = _a.role, id = _a.id, ariaLabel = _a["aria-label"];
    var listRole = role !== null && role !== void 0 ? role : (navigable ? 'menu' : undefined);
    var listRef = useRef(null);
    var items = function () { var _a, _b; return Array.from((_b = (_a = listRef.current) === null || _a === void 0 ? void 0 : _a.querySelectorAll(ITEMS)) !== null && _b !== void 0 ? _b : []); };
    // Inside a Popover the Menu mounts once the anchor is set, so this runs as the menu opens
    useEffect(function () {
        var _a;
        if (navigable)
            (_a = items()[0]) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    var handleKeyDown = function (e) {
        if (e.altKey || e.ctrlKey || e.metaKey)
            return;
        var list = items();
        var item = e.target.closest('[role="menuitem"], [role="menuitemradio"]');
        var current = item ? list.indexOf(item) : -1;
        var labels = list.map(function (el) { var _a; return (_a = el.textContent) !== null && _a !== void 0 ? _a : ''; });
        var next = nextIndex({ key: e.key, current: current, count: list.length, labels: labels });
        if (next === current || next < 0)
            return;
        e.preventDefault();
        list[next].focus();
    };
    // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
    return (<div ref={ref} className={"\n          bg-background-overlay\n          rounded-container\n          shadow-overlay\n          dark:ring-1 dark:ring-misc-divider\n          overflow-hidden\n          ".concat(className, "\n        ")} style={{ width: width || 'auto' }}>
        {/* 4px padding keeps the 8px item corners concentric with the 12px menu corners */}
        <div ref={listRef} id={id} role={listRole} aria-label={listRole ? ariaLabel : undefined} onKeyDown={navigable ? handleKeyDown : undefined} className="p-1 flex flex-col gap-0.5">
          {children}
        </div>
      </div>);
});
Menu.displayName = 'Menu';
export default Menu;
export { Menu };
