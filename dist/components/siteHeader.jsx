'use client';
import React, { useEffect, useId, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import Drawer from './drawer';
import IconButton from './iconButton';
import { focusRing } from './sharedStyles';
import { SiteBrandLink } from '../internal/siteBrand';
// Tailwind's md breakpoint: the links are a row in the bar from here up
var WIDE = '(min-width: 768px)';
/**
 * A site's bar, sticky at the top: a skip link, the brand, the main links and the actions. Below md the
 * links and `actions` move into a start Drawer a Menu IconButton opens; the brand and the `phoneAction` stay.
 * With no `links` and no `actions` there is no Main nav, no Menu IconButton and no Drawer, unless `sectionLinks` gives the menu
 * the open section's pages.
 * While mounted it sets `--os-header-offset` (its height) on `<html>`; `PageShell` with `aside` gives its level 2 and 3 headings
 * `scroll-margin-top: var(--os-header-offset, 0px)`, so a `#hash` link lands below the bar. Other headings need the same.
 * Use one SiteHeader per page: there is one `--os-header-offset`, and unmounting any header removes it.
 */
export default function SiteHeader(_a) {
    var brand = _a.brand, links = _a.links, actions = _a.actions, phoneAction = _a.phoneAction, nav = _a.nav, sectionLinks = _a.sectionLinks, _b = _a.menuLabel, menuLabel = _b === void 0 ? 'Menu' : _b, _c = _a.skipLabel, skipLabel = _c === void 0 ? 'Skip to content' : _c, _d = _a.mainId, mainId = _d === void 0 ? 'main' : _d;
    var drawerId = useId();
    var sectionTitleId = useId();
    // Without links, actions or section links there is nothing for a Menu to hold
    var hasMenu = links.length > 0 || !!actions || !!(sectionLinks === null || sectionLinks === void 0 ? void 0 : sectionLinks.links.length);
    var _e = useState(false), menuOpen = _e[0], setMenuOpen = _e[1];
    var barRef = useRef(null);
    // Set when widening closes the Drawer while focus was in it: the Menu IconButton it would go back to is hidden from md up
    var refocusAfterWiden = useRef(false);
    // Publish the bar's height for what sticks or scrolls below it (PageShell's aside, OnThisPage, heading scroll-margin)
    useEffect(function () {
        var bar = barRef.current;
        if (!bar)
            return;
        var root = document.documentElement;
        var publish = function () { return root.style.setProperty('--os-header-offset', "".concat(bar.getBoundingClientRect().height, "px")); };
        publish();
        // On a server-rendered page the browser scrolled to the #hash before the offset existed, so the heading sits under
        // the bar. Scroll to it once more, now with the scroll margin. Only on the first publish, never on a resize.
        var target = null;
        try {
            target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
        }
        catch (_a) {
            // a malformed hash names no heading
        }
        // Only a heading under the bar: one far above it means the person (or the browser's restore) scrolled on
        var top = target === null || target === void 0 ? void 0 : target.getBoundingClientRect().top;
        if (target && top !== undefined && top > -2 && top < bar.getBoundingClientRect().height) {
            target.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
        var observer = new ResizeObserver(publish);
        observer.observe(bar);
        return function () {
            observer.disconnect();
            root.style.removeProperty('--os-header-offset');
        };
    }, []);
    // The Drawer is for a phone: widening past md closes it, so the page is never left locked under it
    useEffect(function () {
        if (!menuOpen)
            return;
        var wide = window.matchMedia(WIDE);
        var closeIfWide = function () {
            var _a;
            if (!wide.matches)
                return;
            refocusAfterWiden.current = !!((_a = document.getElementById(drawerId)) === null || _a === void 0 ? void 0 : _a.contains(document.activeElement));
            setMenuOpen(false);
        };
        closeIfWide();
        wide.addEventListener('change', closeIfWide);
        return function () { return wide.removeEventListener('change', closeIfWide); };
    }, [menuOpen]); // eslint-disable-line react-hooks/exhaustive-deps
    // After the close commits (the Drawer's cleanup has already sent focus to the hidden Menu IconButton),
    // focus the current link in the bar that is now on screen, or else the brand.
    useEffect(function () {
        var _a, _b, _c, _d;
        if (menuOpen || !refocusAfterWiden.current)
            return;
        refocusAfterWiden.current = false;
        (_d = ((_b = (_a = barRef.current) === null || _a === void 0 ? void 0 : _a.querySelector('nav [aria-current]')) !== null && _b !== void 0 ? _b : (_c = barRef.current) === null || _c === void 0 ? void 0 : _c.querySelector('a[href]'))) === null || _d === void 0 ? void 0 : _d.focus();
    }, [menuOpen]);
    // A link or a Button in the menu closes it. A Button that opens its own menu (aria-haspopup) does not.
    var closeOnChoice = function (e) {
        var _a, _b;
        var choice = (_b = (_a = e.target).closest) === null || _b === void 0 ? void 0 : _b.call(_a, 'a[href], button');
        if (choice && e.currentTarget.contains(choice) && !choice.hasAttribute('aria-haspopup'))
            setMenuOpen(false);
    };
    var list = function (items, vertical) { return (<ul className={"m-0 flex list-none p-0 ".concat(vertical ? 'flex-col gap-0.5' : 'flex-wrap items-center gap-x-1 gap-y-0.5')}>
      {items.map(function (link) { return (<li key={link.href + link.label}>
          <a href={link.href} aria-current={link.current ? 'page' : undefined} className={"block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 ".concat(vertical ? 'px-3 py-2.5 text-body1' : 'px-2 py-1.5 text-body2', " ").concat(link.current ? 'bg-background-accent100 text-fg-primary' : 'text-fg-secondary hover:text-fg-primary', " ").concat(focusRing)}>
            {link.label}
          </a>
        </li>); })}
    </ul>); };
    var linkList = function (vertical) { return (<nav aria-label="Main" className={vertical ? '' : 'hidden min-w-0 flex-1 md:block'}>
      {list(links, vertical)}
    </nav>); };
    // The Drawer is a sibling of the header: a sticky header is a stacking context, and the panel must sit above the page
    return (<>
      <header ref={barRef} className="sticky top-0 z-10 border-b border-misc-divider bg-background-default">
        <a href={"#".concat(mainId)} className={"sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[var(--os-z-tooltip)] focus:rounded-control focus:bg-background-elevated focus:px-3 focus:py-2 focus:text-body2 focus:text-fg-primary focus:shadow-overlay ".concat(focusRing)}>
          {skipLabel}
        </a>
        <div className="mx-auto flex w-full max-w-page-wide items-center gap-2 py-2 pl-2 pr-4 md:gap-4 md:px-xxlarge">
          {hasMenu && (<div className="shrink-0 md:hidden">
              <IconButton color="iconOnly" state="enabled" size="medium" icon={Menu} ariaLabel={menuLabel} aria-expanded={menuOpen} aria-controls={drawerId} onClick={function () { return setMenuOpen(true); }}/>
            </div>)}
          <SiteBrandLink brand={brand}/>
          {/* Not while the menu is open, so the links and actions are mounted once. menuOpen is true only below md. */}
          {!menuOpen && links.length > 0 && linkList(false)}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {actions && !menuOpen && <div className="hidden items-center gap-2 md:flex">{actions}</div>}
            {phoneAction}
          </div>
        </div>
        {nav && <div className="mx-auto w-full max-w-page-wide px-4 pb-2 md:px-xxlarge">{nav}</div>}
      </header>
      {hasMenu && (<Drawer id={drawerId} isOpen={menuOpen} onClose={function () { return setMenuOpen(false); }} aria-label={menuLabel} side="start" size="small">
          <div onClick={closeOnChoice} className="flex flex-col gap-4">
            {(links.length > 0 || !(sectionLinks === null || sectionLinks === void 0 ? void 0 : sectionLinks.links.length)) && linkList(true)}
            {sectionLinks && sectionLinks.links.length > 0 && (<nav aria-labelledby={sectionTitleId}>
                <h2 id={sectionTitleId} className="px-3 pb-1 text-caption text-fg-secondary">
                  {sectionLinks.title}
                </h2>
                {list(sectionLinks.links, true)}
              </nav>)}
            {actions && <div className="flex flex-col items-start gap-2">{actions}</div>}
          </div>
        </Drawer>)}
    </>);
}
export { SiteHeader };
