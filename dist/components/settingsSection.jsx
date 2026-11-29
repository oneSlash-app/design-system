'use client';
import React, { useEffect, useId, useRef } from 'react';
import Heading from './heading';
// A hairline, a title, a description and then the controls. Reads as one block, so it never splits.
export default function SettingsSection(_a) {
    var title = _a.title, description = _a.description, children = _a.children, _b = _a.tone, tone = _b === void 0 ? 'default' : _b, id = _a.id, _c = _a.level, level = _c === void 0 ? 2 : _c;
    var generated = useId();
    var titleId = id ? "".concat(id, "-title") : generated;
    var danger = tone === 'danger';
    return (<section id={id} aria-labelledby={titleId} className={"flex flex-col gap-large border-t pt-large ".concat(danger ? 'border-error-main' : 'border-misc-divider')}>
      <div className="flex flex-col gap-small">
        <Heading level={level} id={titleId} color={danger ? 'danger' : 'default'}>
          {title}
        </Heading>
        {description && <p className="text-body2 text-fg-secondary">{description}</p>}
      </div>
      <div className="flex flex-col gap-medium">{children}</div>
    </section>);
}
// Sections in one column, two from md up. A grid, so a section is never cut across columns.
export function SettingsColumns(_a) {
    var children = _a.children;
    return <div className="grid grid-cols-1 items-start gap-xlarge md:grid-cols-2">{children}</div>;
}
// A side nav beside its content from md up. On a phone the nav is the page and an item opens its content, so only one shows at a time.
var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
var isHidden = function (el) { return !el || getComputedStyle(el).display === 'none'; };
// Written out whole so the app's Tailwind finds them
var navColumns = {
    narrow: 'md:grid-cols-[16rem_minmax(0,1fr)]',
    wide: 'md:grid-cols-[22rem_minmax(0,1fr)]',
};
// Below md a list of rows is the screen on its own: no divider beside nothing, and no row marked open while nothing is open
var listOnPhone = 'max-md:[&>nav]:border-r-0 max-md:[&_[aria-current]:not([aria-current=false])]:bg-transparent max-md:[&_[aria-current]:not([aria-current=false])_*]:bg-transparent max-md:[&_[aria-current]:not([aria-current=false])_*]:text-fg-primary';
export function SettingsLayout(_a) {
    var nav = _a.nav, children = _a.children, showContent = _a.showContent, back = _a.back, _b = _a.navWidth, navWidth = _b === void 0 ? 'narrow' : _b;
    var navRef = useRef(null);
    var contentRef = useRef(null);
    var prev = useRef(showContent);
    // On a phone one side hides the other, and the focused control goes with it. Move focus to the side that shows:
    // the back Button (or the first control) when the content opens, the open item when the nav returns.
    // From md up both sides show, so focus stays where it is.
    useEffect(function () {
        var _a, _b, _c, _d;
        // Compare with the last value, not a first-run flag: StrictMode runs the effect twice on mount.
        if (prev.current === showContent)
            return;
        prev.current = showContent;
        if (showContent && isHidden(navRef.current)) {
            (_b = (_a = contentRef.current) === null || _a === void 0 ? void 0 : _a.querySelector(FOCUSABLE)) === null || _b === void 0 ? void 0 : _b.focus();
        }
        else if (!showContent && isHidden(contentRef.current)) {
            var items = navRef.current;
            (_d = ((_c = items === null || items === void 0 ? void 0 : items.querySelector('[aria-current]')) !== null && _c !== void 0 ? _c : items === null || items === void 0 ? void 0 : items.querySelector(FOCUSABLE))) === null || _d === void 0 ? void 0 : _d.focus();
        }
    }, [showContent]);
    return (<div className={"grid grid-cols-1 items-start gap-xlarge ".concat(navColumns[navWidth])}>
      <div ref={navRef} className={"".concat(showContent ? 'hidden md:block' : 'block').concat(navWidth === 'wide' ? " ".concat(listOnPhone) : '')}>{nav}</div>
      <div ref={contentRef} className={"flex-col gap-large ".concat(showContent ? 'flex' : 'hidden md:flex')}>
        {back && <div className="md:hidden">{back}</div>}
        {children}
      </div>
    </div>);
}
export { SettingsSection };
