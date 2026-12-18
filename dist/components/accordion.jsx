'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { focusRing } from './sharedStyles';
import { hashItem, nextHeading, normalizeOpen, toggleOpen } from '../internal/accordion';
// More than this many open-able regions are noise for a screen reader's landmark list
var MAX_REGIONS = 6;
// Joins the class names that are set, so no stray spaces reach the markup
var cx = function () {
    var parts = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        parts[_i] = arguments[_i];
    }
    return parts.filter(Boolean).join(' ');
};
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// The longest transition on an element, in ms: 0 with reduced motion, where the answer has no transition
var transitionMs = function (el) {
    return Math.max.apply(Math, __spreadArray([0], getComputedStyle(el)
        .transitionDuration.split(',')
        .map(function (d) { return parseFloat(d) * (d.trim().endsWith('ms') ? 1 : 1000) || 0; }), false));
};
/**
 * Headings that each hold a full-width button opening a panel under it, with hairlines between and no box, or each in
 * its own box with `look="boxed"`.
 * Closed panels are in the server HTML, `hidden`. A panel is a `region` named by its heading when there are 6 items
 * or fewer. Up, Down, Home and End move between the headings.
 */
export default function Accordion(_a) {
    var items = _a.items, _b = _a.multiple, multiple = _b === void 0 ? true : _b, _c = _a.defaultOpen, defaultOpen = _c === void 0 ? [] : _c, open = _a.open, onOpenChange = _a.onOpenChange, _d = _a.headingLevel, headingLevel = _d === void 0 ? 3 : _d, _e = _a.linkable, linkable = _e === void 0 ? false : _e, id = _a.id, _f = _a.look, look = _f === void 0 ? 'ruled' : _f, _g = _a.icon, icon = _g === void 0 ? 'chevron' : _g, _h = _a.grow, grow = _h === void 0 ? false : _h;
    var ids = items.map(function (item) { return item.id; });
    var _j = useState(function () { return normalizeOpen(defaultOpen, ids, multiple); }), inner = _j[0], setInner = _j[1];
    var controlled = open !== undefined;
    var current = normalizeOpen(controlled ? open : inner, ids, multiple);
    var buttons = useRef([]);
    var panels = useRef([]);
    // A growing answer stays `hidden` until the script runs, then closes by height and is `inert`
    var _k = useState(false), ready = _k[0], setReady = _k[1];
    useEffect(function () {
        if (grow)
            setReady(true);
    }, [grow]);
    // React 18 and 19 treat the `inert` prop differently, so it is set on the element here, before paint, so a closed answer
    // never takes Tab for a frame
    useIsomorphicLayoutEffect(function () {
        panels.current.forEach(function (panel, index) {
            if (!panel)
                return;
            if (grow && ready && !current.includes(ids[index]))
                panel.setAttribute('inert', '');
            else
                panel.removeAttribute('inert');
        });
    });
    // The effect below reads the latest values through here, so the hashchange listener is not re-bound on every render
    var latest = useRef({ current: current, controlled: controlled, multiple: multiple, onOpenChange: onOpenChange, grow: grow });
    latest.current = { current: current, controlled: controlled, multiple: multiple, onOpenChange: onOpenChange, grow: grow };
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
        // Undoes the wait for a shrinking answer, when a new hash comes first or the accordion goes
        var stopWaiting = function () { };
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
            var _a = latest.current, now = _a.current, many = _a.multiple, growing = _a.grow;
            var next = now.includes(item) ? now : toggleOpen(now, item, many);
            if (next !== now)
                change(next);
            if (!scroll)
                return;
            // The answers that close. Without grow they leave the layout at once; with grow they shrink over the section duration.
            var closing = now.filter(function (other) { return !next.includes(other); });
            var toHeading = function () { var _a; return (_a = document.getElementById("".concat(id, "-").concat(item))) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: 'start', behavior: 'instant' }); };
            // Bring the heading just under the header (scroll-margin-top), after the next render
            cancelAnimationFrame(frame);
            stopWaiting();
            frame = requestAnimationFrame(function () {
                toHeading();
                if (!growing || closing.length === 0)
                    return;
                // A growing answer above the heading is still shrinking, so the heading moves up past the header as it does.
                // Scroll again once the shrink ends, or after its duration if no transitionend comes.
                var grids = closing
                    .map(function (other) { var _a; return (_a = document.getElementById("".concat(id, "-").concat(other, "-panel"))) === null || _a === void 0 ? void 0 : _a.firstElementChild; })
                    // A hidden answer (before the script is ready) has no height and no shrink to wait for
                    .filter(function (el) { return el instanceof HTMLElement && el.getBoundingClientRect().height > 0; });
                var wait = Math.max.apply(Math, __spreadArray([0], grids.map(transitionMs), false));
                if (wait === 0)
                    return;
                var timer = 0;
                var onEnd = function (e) {
                    if (grids.includes(e.target))
                        done();
                };
                var done = function () {
                    stopWaiting();
                    toHeading();
                };
                stopWaiting = function () {
                    window.clearTimeout(timer);
                    grids.forEach(function (grid) { return grid.removeEventListener('transitionend', onEnd); });
                    stopWaiting = function () { };
                };
                grids.forEach(function (grid) { return grid.addEventListener('transitionend', onEnd); });
                timer = window.setTimeout(done, wait + 100);
            });
        };
        apply();
        window.addEventListener('hashchange', apply);
        return function () {
            cancelAnimationFrame(frame);
            stopWaiting();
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
    var boxed = look === 'boxed';
    var Toggle = icon === 'plus' ? Plus : ChevronDown;
    var turned = icon === 'plus' ? 'rotate-45' : 'rotate-180';
    // A boxed item has Card's box padding on the parts that act, so the whole top of the box opens it: the button takes the
    // top and sides, and the answer the sides and bottom. An open button keeps Card's gap between title and body under it.
    var boxedButton = function (isOpen) {
        return cx('rounded-container px-large pt-large md:px-xxlarge md:pt-xxlarge', isOpen ? 'pb-medium' : 'pb-large md:pb-xxlarge', 
        // With grow the space under the title changes with the answer, so the box's height moves in one piece
        grow && 'transition-[padding] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none');
    };
    var answer = "".concat(boxed ? 'px-large pb-large md:px-xxlarge md:pb-xxlarge' : 'pb-4', " text-body1 text-fg-secondary");
    return (<div className={boxed ? 'flex w-full flex-col gap-medium' : 'w-full border-y border-misc-divider divide-y divide-misc-divider'}>
      {items.map(function (item, index) {
            var isOpen = current.includes(item.id);
            var headingId = "".concat(id, "-").concat(item.id);
            var buttonId = "".concat(headingId, "-button");
            var panelId = "".concat(headingId, "-panel");
            var secondTitle = item.secondTitle;
            // With a second line, names point at the title's own span: a reference to the button would read both lines
            var titleId = secondTitle ? "".concat(headingId, "-title") : undefined;
            var secondId = secondTitle ? "".concat(headingId, "-second") : undefined;
            return (<div key={item.id} className={boxed ? 'rounded-container bg-background-panel' : undefined}>
            <Heading id={headingId} aria-labelledby={titleId} className="m-0 scroll-mt-[var(--os-header-offset,0px)]">
              <button ref={function (el) {
                    buttons.current[index] = el;
                }} id={buttonId} type="button" aria-expanded={isOpen} aria-controls={panelId} aria-labelledby={titleId} aria-describedby={secondId} onClick={function () { return change(toggleOpen(current, item.id, multiple)); }} onKeyDown={function (e) { return onKeyDown(e, index); }} className={"flex w-full items-center justify-between gap-3 ".concat(boxed ? boxedButton(isOpen) : 'rounded-control py-3', " text-left text-subtitle1 text-fg-primary ").concat(focusRing)}>
                {secondTitle ? (<span className="flex min-w-0 flex-col">
                    <span id={titleId} className="min-w-0 break-words">{item.title}</span>
                    <span id={secondId} className="truncate text-body2 text-fg-secondary">{secondTitle}</span>
                  </span>) : (<span className="min-w-0 break-words">{item.title}</span>)}
                <Toggle aria-hidden strokeWidth={2} className={"h-6 w-6 shrink-0 text-fg-secondary transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ".concat(isOpen ? turned : '')}/>
              </button>
            </Heading>
            {grow ? (<div ref={function (el) {
                        panels.current[index] = el;
                    }} id={panelId} hidden={!isOpen && !ready} role={regions ? 'region' : undefined} aria-labelledby={regions ? titleId !== null && titleId !== void 0 ? titleId : buttonId : undefined} aria-hidden={!isOpen && ready ? true : undefined}>
                <div className={"grid ".concat(isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]', " transition-[grid-template-rows] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none")}>
                  <div className="overflow-hidden">
                    <div className={answer}>{item.content}</div>
                  </div>
                </div>
              </div>) : (<div id={panelId} hidden={!isOpen} role={regions ? 'region' : undefined} aria-labelledby={regions ? titleId !== null && titleId !== void 0 ? titleId : buttonId : undefined} className={answer}>
                {item.content}
              </div>)}
          </div>);
        })}
    </div>);
}
export { Accordion };
