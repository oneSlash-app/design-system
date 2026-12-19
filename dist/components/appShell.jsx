'use client';
import React, { useEffect, useId, useRef } from 'react';
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Drawer from './drawer';
import IconButton from './iconButton';
import Tooltip from './tooltip';
import TitleBar from './titleBar';
import { focusRing } from './sharedStyles';
// Tailwind's md breakpoint: the sidebar is a column from here up
const WIDE = '(min-width: 768px)';
/**
 * An app's frame: a skip link, the sidebar beside main from md up, and below md a top bar whose
 * Menu IconButton opens the same sidebar in a start Drawer.
 */
export default function AppShell({ sidebar, children, pane, title, navOpen, onNavOpenChange, menuLabel = 'Menu', sidebarHidden = false, skipLabel = 'Skip to content', onSidebarHiddenChange, hideLabel = 'Hide sidebar', showLabel = 'Show sidebar', }) {
    const mainId = useId();
    const paneId = useId();
    const drawerId = useId();
    const onNavOpenChangeRef = useRef(onNavOpenChange);
    onNavOpenChangeRef.current = onNavOpenChange;
    const columnRef = useRef(null);
    const mainRef = useRef(null);
    // Set when widening closes the Drawer while focus was in it: the Menu IconButton it would go back to is hidden from md up
    const refocusAfterWiden = useRef(false);
    const hideRef = useRef(null);
    const showRef = useRef(null);
    // Set by a press on the hide or show control: the other control takes focus once it is on screen
    const focusAfterToggle = useRef(null);
    useEffect(() => {
        const which = focusAfterToggle.current;
        if (!which)
            return;
        focusAfterToggle.current = null;
        (which === 'hide' ? hideRef : showRef).current?.focus();
    }, [sidebarHidden]);
    // The Drawer is for a phone: widening past md closes it, so the page is never left locked under it
    useEffect(() => {
        if (!navOpen)
            return;
        const wide = window.matchMedia(WIDE);
        const closeIfWide = () => {
            if (!wide.matches)
                return;
            refocusAfterWiden.current = !!document.getElementById(drawerId)?.contains(document.activeElement);
            onNavOpenChangeRef.current(false);
        };
        closeIfWide();
        wide.addEventListener('change', closeIfWide);
        return () => wide.removeEventListener('change', closeIfWide);
    }, [navOpen]); // eslint-disable-line react-hooks/exhaustive-deps
    // After the close commits (the Drawer's cleanup has already sent focus to the hidden Menu IconButton),
    // focus the current item in the column that is now on screen, or else main.
    useEffect(() => {
        if (navOpen || !refocusAfterWiden.current)
            return;
        refocusAfterWiden.current = false;
        (columnRef.current?.querySelector('[aria-current]') ?? mainRef.current)?.focus();
    }, [navOpen]);
    // A choice in the menu (a link or a menu item in the sidebar itself) closes it. A Button that opens
    // its own menu (aria-haspopup) does not, nor does a disabled item (aria-disabled), and neither does
    // an item in a Popover, which is not in the panel.
    const closeOnChoice = (e) => {
        const choice = e.target.closest?.('a[href], [role="menuitem"]');
        if (!choice || !e.currentTarget.contains(choice))
            return;
        if (!choice.hasAttribute('aria-haspopup') && choice.getAttribute('aria-disabled') !== 'true')
            onNavOpenChange(false);
    };
    const skipLink = (target, shown) => (<a href={`#${target}`} className={`sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[var(--os-z-tooltip)] focus:rounded-control focus:bg-background-elevated focus:px-3 focus:py-2 focus:text-body2 focus:text-fg-primary focus:shadow-overlay ${focusRing}${shown}`}>
      {skipLabel}
    </a>);
    return (<div className="min-h-[100dvh] bg-background-default md:flex">
      {/* With a pane, below lg the pane takes main's place, so the skip link goes to the pane there */}
      {skipLink(mainId, pane ? ' hidden lg:block' : '')}
      {pane && skipLink(paneId, ' lg:hidden')}
      {/* Menu sits beside the TitleBar, not in its back slot: TitleBar puts Back on its own line below md */}
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-misc-divider bg-background-default py-2 pl-2 pr-4 md:hidden">
        <IconButton color="iconOnly" state="enabled" size="medium" icon={Menu} ariaLabel={menuLabel} aria-expanded={navOpen} aria-controls={drawerId} onClick={() => onNavOpenChange(true)}/>
        <div className="min-w-0 flex-1">
          <TitleBar title={title} level={2}/>
        </div>
      </div>
      {/* Not while the phone menu is open, so the sidebar is mounted once. navOpen is true only below md. */}
      {onSidebarHiddenChange && sidebarHidden && (<div className="hidden shrink-0 p-2 md:block">
          <Tooltip title={showLabel}>
            <IconButton ref={showRef} color="iconOnly" state="enabled" size="medium" icon={PanelLeftOpen} ariaLabel={showLabel} onClick={() => {
                focusAfterToggle.current = 'hide';
                onSidebarHiddenChange(false);
            }}/>
          </Tooltip>
        </div>)}
      {!sidebarHidden && !navOpen && (<div ref={columnRef} className="hidden md:flex md:sticky md:top-0 md:h-[100dvh] w-[16rem] shrink-0 flex-col overflow-y-auto [&>*]:flex-1">
          {onSidebarHiddenChange ? (<>
              <div className="!flex-none flex justify-end px-2 pt-2">
                <Tooltip title={hideLabel}>
                  <IconButton ref={hideRef} color="iconOnly" state="enabled" size="medium" icon={PanelLeftClose} ariaLabel={hideLabel} onClick={() => {
                    focusAfterToggle.current = 'show';
                    onSidebarHiddenChange(true);
                }}/>
                </Tooltip>
              </div>
              {sidebar}
            </>) : (sidebar)}
        </div>)}
      <main ref={mainRef} id={mainId} tabIndex={-1} className={`min-w-0 flex-1 p-xlarge outline-none md:p-xxlarge ${pane ? 'hidden lg:block' : ''}`}>
        {children}
      </main>
      {pane && (<div id={paneId} tabIndex={-1} className="flex min-w-0 flex-1 outline-none lg:sticky lg:top-0 lg:h-[100dvh] lg:flex-none">
          {pane}
        </div>)}
      <Drawer id={drawerId} isOpen={navOpen} onClose={() => onNavOpenChange(false)} aria-label={menuLabel} side="start" size="small">
        {/* The panel already has its own background and padding: a Navigation drops its column's edge, fill and padding here */}
        <div onClick={closeOnChoice} className="[&>nav]:border-r-0 [&>nav]:bg-transparent [&>nav]:p-0">
          {sidebar}
        </div>
      </Drawer>
    </div>);
}
export { AppShell };
