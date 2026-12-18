'use client';
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import Drawer from './drawer';
import IconButton from './iconButton';
import { focusRing } from './sharedStyles';
import { SiteBrandLink } from '../internal/siteBrand';
import { RollText } from '../internal/rollText';
// The bar's classes for each surface; 'solid' is the 2.38.0 string, so a bar without `surface` is unchanged
var SURFACE_CLASS = {
    solid: 'sticky top-0 z-10 border-b border-misc-divider bg-background-default',
    glass: 'sticky top-0 z-10 bg-background-default/80 backdrop-blur-md border-b border-misc-divider',
    clear: 'sticky top-0 z-10',
    // The hairline is there but transparent, so the bar does not change height when it fills in
    'clear-until-scrolled': 'sticky top-0 z-10 border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none data-[first-read=true]:transition-none data-[scrolled=true]:border-misc-divider data-[scrolled=true]:bg-background-default/80 data-[scrolled=true]:backdrop-blur-md',
};
// followTone: the bar and its links ease their colors when the tone under them changes. Behind motion-safe, so reduced
// motion changes at once
var FOLLOW_TONE = 'motion-safe:transition-colors motion-safe:duration-[var(--os-duration-slide)] motion-safe:ease-out';
// 'clear-until-scrolled' has its own transition: followTone adds color to its list, so the bar has one transition set
var CLEAR_UNTIL_SCROLLED_TRANSITION = 'transition-[background-color,border-color,backdrop-filter]';
// A layout effect does not run on the server and warns there
var useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
// How far the page scrolls before a 'clear-until-scrolled' bar turns to glass
var SCROLLED_AFTER = 8;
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
    var brand = _a.brand, links = _a.links, actions = _a.actions, phoneAction = _a.phoneAction, nav = _a.nav, sectionLinks = _a.sectionLinks, _b = _a.menuLabel, menuLabel = _b === void 0 ? 'Menu' : _b, _c = _a.skipLabel, skipLabel = _c === void 0 ? 'Skip to content' : _c, _d = _a.mainId, mainId = _d === void 0 ? 'main' : _d, _e = _a.surface, surface = _e === void 0 ? 'solid' : _e, _f = _a.linksAlign, linksAlign = _f === void 0 ? 'start' : _f, _g = _a.linkMotion, linkMotion = _g === void 0 ? 'none' : _g, _h = _a.followTone, followTone = _h === void 0 ? false : _h;
    var drawerId = useId();
    var sectionTitleId = useId();
    // Without links, actions or section links there is nothing for a Menu to hold
    var hasMenu = links.length > 0 || !!actions || !!(sectionLinks === null || sectionLinks === void 0 ? void 0 : sectionLinks.links.length);
    var _j = useState(false), menuOpen = _j[0], setMenuOpen = _j[1];
    var barRef = useRef(null);
    // Only read for 'clear-until-scrolled'. The server renders false; the first client effect reads the real scroll.
    var _k = useState(false), scrolled = _k[0], setScrolled = _k[1];
    // True until the first read has painted, so a page that opens scrolled shows glass at once and does not fade it in
    var _l = useState(true), firstRead = _l[0], setFirstRead = _l[1];
    // Only read with followTone: true while what is under the bar's bottom edge is dark. The server renders the page tone.
    var _m = useState(false), toneDark = _m[0], setToneDark = _m[1];
    // The read skips while the menu is open, and runs once when it closes
    var menuOpenRef = useRef(false);
    menuOpenRef.current = menuOpen;
    var readToneRef = useRef(null);
    // Set when widening closes the Drawer while focus was in it: the Menu IconButton it would go back to is hidden from md up
    var refocusAfterWiden = useRef(false);
    // Publish the bar's height for what sticks or scrolls below it (PageShell's aside, OnThisPage, heading scroll-margin,
    // a SiteSection with underHeader). A layout effect sets it before the first client paint, so a window Hero does not shrink after it.
    useIsomorphicLayoutEffect(function () {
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
    // A layout effect reads the scroll before the first paint, so the bar never paints clear and then runs the transition
    useIsomorphicLayoutEffect(function () {
        if (surface !== 'clear-until-scrolled')
            return;
        var read = function () { return setScrolled(window.scrollY > SCROLLED_AFTER); };
        read();
        // The transition is switched on after two frames: the first has painted the bar in its real state
        var second = 0;
        var first = requestAnimationFrame(function () {
            second = requestAnimationFrame(function () { return setFirstRead(false); });
        });
        window.addEventListener('scroll', read, { passive: true });
        return function () {
            cancelAnimationFrame(first);
            cancelAnimationFrame(second);
            window.removeEventListener('scroll', read);
        };
    }, [surface]);
    // Read the tone under the bar's bottom edge before the first paint, then on scroll (once a frame), on resize, and when
    // a SiteSection with toneTurn turns (os-tone-change is sent after its class is on the page, so no scroll is needed).
    // Fixed layers are not the page: the open menu and its scrim, a toast or a banner are skipped.
    useIsomorphicLayoutEffect(function () {
        var bar = barRef.current;
        if (!followTone || !bar)
            return;
        var frame = 0;
        var inFixed = function (el) {
            for (var node = el; node; node = node.parentElement) {
                if (getComputedStyle(node).position === 'fixed')
                    return true;
            }
            return false;
        };
        var read = function () {
            cancelAnimationFrame(frame);
            frame = 0;
            if (menuOpenRef.current)
                return;
            var under = document
                .elementsFromPoint(window.innerWidth / 2, bar.getBoundingClientRect().bottom - 1)
                .find(function (el) { return !bar.contains(el) && !inFixed(el); });
            setToneDark(!!under && getComputedStyle(under).getPropertyValue('--os-mode').trim() === 'dark');
        };
        readToneRef.current = read;
        var schedule = function () {
            if (!frame)
                frame = requestAnimationFrame(read);
        };
        read();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        window.addEventListener('os-tone-change', read);
        return function () {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            window.removeEventListener('os-tone-change', read);
            readToneRef.current = null;
            setToneDark(false);
        };
    }, [followTone]);
    // Reads once when the menu closes: what is under the bar may have changed while it was open
    useEffect(function () {
        var _a;
        if (!menuOpen)
            (_a = readToneRef.current) === null || _a === void 0 ? void 0 : _a.call(readToneRef);
    }, [menuOpen]);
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
    var list = function (items, vertical, roll) {
        if (roll === void 0) { roll = false; }
        return (<ul className={"m-0 flex list-none p-0 ".concat(vertical ? 'flex-col gap-0.5' : 'flex-wrap items-center gap-x-1 gap-y-0.5')}>
      {items.map(function (link) { return (<li key={link.href + link.label}>
          <a href={link.href} aria-current={link.current ? 'page' : undefined} className={"block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 ".concat(vertical ? 'px-3 py-2.5 text-body1' : 'px-2 py-1.5 text-body2', " ").concat(link.current ? 'bg-background-accent100 text-fg-primary' : 'text-fg-secondary hover:text-fg-primary', " ").concat(roll ? 'group/roll ' : '').concat(focusRing).concat(!vertical && followTone ? " ".concat(FOLLOW_TONE) : '')}>
            {roll ? <RollText text={link.label}/> : link.label}
          </a>
        </li>); })}
    </ul>);
    };
    var linkList = function (vertical) { return (<nav aria-label="Main" className={vertical ? '' : linksAlign === 'center' ? 'hidden min-w-0 md:flex md:justify-center' : 'hidden min-w-0 flex-1 md:block'}>
      {list(links, vertical, !vertical && linkMotion === 'roll')}
    </nav>); };
    // Without followTone the class string is the released one
    var barClass = !followTone
        ? SURFACE_CLASS[surface]
        : "".concat(surface === 'clear-until-scrolled'
            ? SURFACE_CLASS[surface].replace(CLEAR_UNTIL_SCROLLED_TRANSITION, 'transition-[background-color,border-color,backdrop-filter,color]')
            : "".concat(SURFACE_CLASS[surface], " ").concat(FOLLOW_TONE)).concat(toneDark ? ' dark' : '');
    // The Drawer is a sibling of the header: a sticky header is a stacking context, and the panel must sit above the page
    return (<>
      <header ref={barRef} className={barClass} data-scrolled={surface === 'clear-until-scrolled' ? String(scrolled) : undefined} data-first-read={surface === 'clear-until-scrolled' ? String(firstRead) : undefined}>
        <a href={"#".concat(mainId)} className={"sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[var(--os-z-tooltip)] focus:rounded-control focus:bg-background-elevated focus:px-3 focus:py-2 focus:text-body2 focus:text-fg-primary focus:shadow-overlay ".concat(focusRing)}>
          {skipLabel}
        </a>
        <div className="mx-auto flex w-full max-w-page-wide items-center gap-2 py-2 pl-2 pr-4 md:gap-4 md:px-xxlarge">
          {hasMenu && (<div className="shrink-0 md:hidden">
              <IconButton color="iconOnly" state="enabled" size="medium" icon={Menu} ariaLabel={menuLabel} aria-expanded={menuOpen} aria-controls={drawerId} onClick={function () { return setMenuOpen(true); }}/>
            </div>)}
          {linksAlign === 'center' ? (
        // The brand and the actions share the free space equally from md, so the links sit in the true middle
        <div className="flex shrink-0 md:flex-1">
              <SiteBrandLink brand={brand}/>
            </div>) : (<SiteBrandLink brand={brand}/>)}
          {/* Not while the menu is open, so the links and actions are mounted once. menuOpen is true only below md. */}
          {!menuOpen && links.length > 0 && linkList(false)}
          <div className={"ml-auto flex shrink-0 items-center gap-2".concat(linksAlign === 'center' ? ' md:flex-1 md:justify-end' : '')}>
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
