'use client';
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { focusRing } from './sharedStyles';
import { hashItem, nextHeading, normalizeOpen, toggleOpen } from '../internal/accordion';
// More than this many open-able regions are noise for a screen reader's landmark list
var MAX_REGIONS = 6;
/**
 * Headings that each hold a full-width button opening a panel under it, with hairlines between and no box.
 * Closed panels are in the server HTML, `hidden`. A panel is a `region` named by its heading when there are 6 items
 * or fewer. Up, Down, Home and End move between the headings.
 */
export default function Accordion(_a) {
    var items = _a.items, _b = _a.multiple, multiple = _b === void 0 ? true : _b, _c = _a.defaultOpen, defaultOpen = _c === void 0 ? [] : _c, open = _a.open, onOpenChange = _a.onOpenChange, _d = _a.headingLevel, headingLevel = _d === void 0 ? 3 : _d, _e = _a.linkable, linkable = _e === void 0 ? false : _e, id = _a.id;
    var ids = items.map(function (item) { return item.id; });
    var _f = useState(function () { return normalizeOpen(defaultOpen, ids, multiple); }), inner = _f[0], setInner = _f[1];
    var controlled = open !== undefined;
    var current = normalizeOpen(controlled ? open : inner, ids, multiple);
    var buttons = useRef([]);
    // The effect below reads the latest values through here, so the hashchange listener is not re-bound on every render
    var latest = useRef({ current: current, controlled: controlled, multiple: multiple, onOpenChange: onOpenChange });
    latest.current = { current: current, controlled: controlled, multiple: multiple, onOpenChange: onOpenChange };
    var change = function (next) {
        var _a, _b;
        if (!latest.current.controlled)
            setInner(next);
        (_b = (_a = latest.current).onOpenChange) === null || _b === void 0 ? void 0 : _b.call(_a, next);
    };
    var key = ids.join('\n');
    useEffect(function () {
        if (!linkable)
            return;
        var frame = 0;
        // On mount the browser has already jumped to a server-rendered #hash, so scroll again only when the heading sits
        // under the header (where that jump put it). A reload or back that restored a scroll position far from it stays.
        var first = true;
        var apply = function () {
            var item = hashItem(window.location.hash, id, ids);
            if (!item)
                return;
            var heading = document.getElementById("".concat(id, "-").concat(item));
            var scroll = true;
            if (first && heading) {
                var offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--os-header-offset')) || 0;
                var top_1 = heading.getBoundingClientRect().top;
                // A client-rendered page has no jump to rely on: at the top of the page, a heading far below needs the scroll
                scroll = (top_1 > -2 && top_1 <= offset + 2) || (window.scrollY === 0 && top_1 > offset + 2);
            }
            first = false;
            var _a = latest.current, now = _a.current, many = _a.multiple;
            if (!now.includes(item))
                change(toggleOpen(now, item, many));
            if (!scroll)
                return;
            // After the panels that close have left the layout, bring the heading just under the header (scroll-margin-top)
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(function () {
                var _a;
                (_a = document.getElementById("".concat(id, "-").concat(item))) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: 'start', behavior: 'instant' });
            });
        };
        apply();
        window.addEventListener('hashchange', apply);
        return function () {
            cancelAnimationFrame(frame);
            window.removeEventListener('hashchange', apply);
        };
    }, [linkable, id, key]); // eslint-disable-line react-hooks/exhaustive-deps
    var onKeyDown = function (e, index) {
        var _a;
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
            return;
        var to = nextHeading(e.key, index, items.length);
        if (to < 0)
            return;
        e.preventDefault();
        (_a = buttons.current[to]) === null || _a === void 0 ? void 0 : _a.focus();
    };
    var Heading = "h".concat(headingLevel);
    var regions = items.length <= MAX_REGIONS;
    return (<div className="w-full border-y border-misc-divider divide-y divide-misc-divider">
      {items.map(function (item, index) {
            var isOpen = current.includes(item.id);
            var headingId = "".concat(id, "-").concat(item.id);
            var buttonId = "".concat(headingId, "-button");
            var panelId = "".concat(headingId, "-panel");
            var secondTitle = item.secondTitle;
            // With a second line, names point at the title's own span: a reference to the button would read both lines
            var titleId = secondTitle ? "".concat(headingId, "-title") : undefined;
            var secondId = secondTitle ? "".concat(headingId, "-second") : undefined;
            return (<div key={item.id}>
            <Heading id={headingId} aria-labelledby={titleId} className="m-0 scroll-mt-[var(--os-header-offset,0px)]">
              <button ref={function (el) {
                    buttons.current[index] = el;
                }} id={buttonId} type="button" aria-expanded={isOpen} aria-controls={panelId} aria-labelledby={titleId} aria-describedby={secondId} onClick={function () { return change(toggleOpen(current, item.id, multiple)); }} onKeyDown={function (e) { return onKeyDown(e, index); }} className={"flex w-full items-center justify-between gap-3 rounded-control py-3 text-left text-subtitle1 text-fg-primary ".concat(focusRing)}>
                {secondTitle ? (<span className="flex min-w-0 flex-col">
                    <span id={titleId} className="min-w-0 break-words">{item.title}</span>
                    <span id={secondId} className="truncate text-body2 text-fg-secondary">{secondTitle}</span>
                  </span>) : (<span className="min-w-0 break-words">{item.title}</span>)}
                <ChevronDown aria-hidden strokeWidth={2} className={"h-6 w-6 shrink-0 text-fg-secondary transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ".concat(isOpen ? 'rotate-180' : '')}/>
              </button>
            </Heading>
            <div id={panelId} hidden={!isOpen} role={regions ? 'region' : undefined} aria-labelledby={regions ? titleId !== null && titleId !== void 0 ? titleId : buttonId : undefined} className="pb-4 text-body1 text-fg-secondary">
              {item.content}
            </div>
          </div>);
        })}
    </div>);
}
export { Accordion };
