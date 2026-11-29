'use client';
import React, { useEffect, useId, useRef } from 'react';
import { Menu } from 'lucide-react';
import Drawer from './drawer';
import IconButton from './iconButton';
import TitleBar from './titleBar';
import { focusRing } from './sharedStyles';
// Tailwind's md breakpoint: the sidebar is a column from here up
var WIDE = '(min-width: 768px)';
/**
 * An app's frame: a skip link, the sidebar beside main from md up, and below md a top bar whose
 * Menu IconButton opens the same sidebar in a start Drawer.
 */
export default function AppShell(_a) {
    var sidebar = _a.sidebar, children = _a.children, pane = _a.pane, title = _a.title, navOpen = _a.navOpen, onNavOpenChange = _a.onNavOpenChange, _b = _a.menuLabel, menuLabel = _b === void 0 ? 'Menu' : _b, _c = _a.sidebarHidden, sidebarHidden = _c === void 0 ? false : _c, _d = _a.skipLabel, skipLabel = _d === void 0 ? 'Skip to content' : _d;
    var mainId = useId();
    var drawerId = useId();
    var onNavOpenChangeRef = useRef(onNavOpenChange);
    onNavOpenChangeRef.current = onNavOpenChange;
    // The Drawer is for a phone: widening past md closes it, so the page is never left locked under it
    useEffect(function () {
        if (!navOpen)
            return;
        var wide = window.matchMedia(WIDE);
        var closeIfWide = function () {
            if (wide.matches)
                onNavOpenChangeRef.current(false);
        };
        closeIfWide();
        wide.addEventListener('change', closeIfWide);
        return function () { return wide.removeEventListener('change', closeIfWide); };
    }, [navOpen]);
    // A choice in the menu (a link or a menu item in the sidebar itself) closes it. A Button that opens
    // its own menu (aria-haspopup) does not, and neither does an item in a Popover, which is not in the panel.
    var closeOnChoice = function (e) {
        var _a, _b;
        var choice = (_b = (_a = e.target).closest) === null || _b === void 0 ? void 0 : _b.call(_a, 'a[href], [role="menuitem"]');
        if (choice && e.currentTarget.contains(choice) && !choice.hasAttribute('aria-haspopup'))
            onNavOpenChange(false);
    };
    return (<div className="min-h-[100dvh] bg-background-default md:flex">
      <a href={"#".concat(mainId)} className={"sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[var(--os-z-tooltip)] focus:rounded-control focus:bg-background-elevated focus:px-3 focus:py-2 focus:text-body2 focus:text-fg-primary focus:shadow-overlay ".concat(focusRing)}>
        {skipLabel}
      </a>
      <div className="sticky top-0 z-10 border-b border-misc-divider bg-background-default py-2 pl-2 pr-4 md:hidden">
        <TitleBar title={title} level={2} back={<IconButton color="iconOnly" state="enabled" size="medium" icon={Menu} ariaLabel={menuLabel} aria-expanded={navOpen} aria-controls={drawerId} onClick={function () { return onNavOpenChange(true); }}/>}/>
      </div>
      {!sidebarHidden && (<div className="hidden md:flex md:sticky md:top-0 md:h-[100dvh] w-[16rem] shrink-0 flex-col overflow-y-auto [&>*]:flex-1">
          {sidebar}
        </div>)}
      <main id={mainId} tabIndex={-1} className={"min-w-0 flex-1 outline-none ".concat(pane ? 'hidden lg:block' : '')}>
        {children}
      </main>
      {pane && <div className="flex min-w-0 flex-1 lg:sticky lg:top-0 lg:h-[100dvh] lg:flex-none">{pane}</div>}
      <Drawer id={drawerId} isOpen={navOpen} onClose={function () { return onNavOpenChange(false); }} aria-label={menuLabel} side="start" size="small">
        {/* The panel already has its own background and padding: a Navigation drops its column's edge, fill and padding here */}
        <div onClick={closeOnChoice} className="[&>nav]:border-r-0 [&>nav]:bg-transparent [&>nav]:p-0">
          {sidebar}
        </div>
      </Drawer>
    </div>);
}
export { AppShell };
