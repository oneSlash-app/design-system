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
import { segmentTrackStyle, useSlidingIndicator } from './slidingIndicator';
import { focusRing } from './sharedStyles';
import { hashId, isAtBottom, pickCurrent } from '../internal/scrollSpy';
// A click or a #hash pins its item as current while the page scrolls there, so the items in between don't flash past
var PIN_LIMIT = 1000;
// With keepInView, how long after a click the heading is held in place
var KEEP_LIMIT = 3000;
var headerOffset = function () { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--os-header-offset')) || 0; };
// Where a jump puts a heading, from the top of the scroll area: under the header (`gap`), or lower when the
// heading's own scroll-margin-top asks for it, as a #hash link would
var landing = function (heading, gap) {
    return Math.max(gap, parseFloat(getComputedStyle(heading).scrollMarginTop) || 0);
};
var scrollMetrics = function (rootEl) {
    return rootEl
        ? { scrollTop: rootEl.scrollTop, clientHeight: rootEl.clientHeight, scrollHeight: rootEl.scrollHeight }
        : { scrollTop: window.scrollY, clientHeight: window.innerHeight, scrollHeight: document.documentElement.scrollHeight };
};
var prefersReducedMotion = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
// The space between a row and the heading a jump lands on
var ROW_GAP = 16;
// The focus ring ends 4px outside a link; one more for a link whose width is not a whole number of pixels
var RING_ROOM = 5;
// Scrolls the row sideways, and nothing else, until the link and the focus ring around it are in view. It scrolls also
// when the link is in view already, to stop a glide to the link before it, which would take this one out of view.
var revealInRow = function (nav, link, jump) {
    if (jump === void 0) { jump = prefersReducedMotion(); }
    var start = link.offsetLeft - RING_ROOM;
    var end = link.offsetLeft + link.offsetWidth + RING_ROOM - nav.clientWidth;
    var left = Math.min(start, Math.max(end, nav.scrollLeft));
    nav.scrollTo({ left: left, behavior: jump || left === nav.scrollLeft ? 'instant' : 'smooth' });
};
// A layout effect does not run on the server and warns there
var useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
var INPUT_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
/**
 * Links to a long page's headings, with the one the reader is at marked. The current heading is the last one
 * above `offset`; the last item at the end of the scroll; the one in the `#hash` on load. A click keeps its item
 * current until the scroll ends. Reduced motion jumps instead of scrolling. `history="replace"` leaves no entry
 * for Back, and `keepInView` holds the heading while the page above it loads. `layout="row"` is one sticky line of
 * the same links under the header.
 */
export default function OnThisPage(_a) {
    var _b, _c;
    var items = _a.items, _d = _a["aria-label"], ariaLabel = _d === void 0 ? 'On this page' : _d, root = _a.root, offset = _a.offset, _e = _a.history, historyMode = _e === void 0 ? 'push' : _e, _f = _a.keepInView, keepInView = _f === void 0 ? false : _f, _g = _a.layout, layout = _g === void 0 ? 'column' : _g;
    var isRow = layout === 'row';
    var shown = isRow ? items.filter(function (item) { return item.level !== 3; }) : items;
    var ids = shown.map(function (item) { return item.id; });
    var key = ids.join('\n');
    var _h = useState((_c = (_b = shown[0]) === null || _b === void 0 ? void 0 : _b.id) !== null && _c !== void 0 ? _c : null), current = _h[0], setCurrent = _h[1];
    var _j = useSlidingIndicator("".concat(key, "|").concat(current), isRow ? revealInRow : undefined), containerRef = _j.containerRef, indicator = _j.indicator;
    var pin = useRef(null);
    var pinTimer = useRef(undefined);
    // The effect below puts its recompute here, for the click handler
    var refresh = useRef(function () { });
    // Ends the hold a click with keepInView started
    var letGo = useRef(function () { });
    useEffect(function () { return function () { return letGo.current(); }; }, []);
    // A row covers the top of the page, so every heading gets a scroll margin that clears it. A click, a #hash link and the
    // current item all read that margin. The header's height stays a variable in it, so it follows a header that arrives,
    // grows or goes. A layout effect sets it before a router scrolls to the #hash.
    var allIds = items.map(function (item) { return item.id; });
    var opened = useRef(false);
    useIsomorphicLayoutEffect(function () {
        var _a;
        var nav = containerRef.current;
        if (!isRow || !nav)
            return;
        var rootEl = root ? document.getElementById(root) : null;
        var own = new Map();
        var setMargins = function () {
            var height = nav.getBoundingClientRect().height + ROW_GAP;
            allIds.forEach(function (id) {
                var heading = document.getElementById(id);
                if (!heading)
                    return;
                if (!own.has(heading))
                    own.set(heading, heading.style.scrollMarginTop);
                heading.style.scrollMarginTop = rootEl ? "".concat(height, "px") : "calc(var(--os-header-offset, 0px) + ".concat(height, "px)");
            });
        };
        var hashed = opened.current ? null : document.getElementById((_a = hashId(window.location.hash, allIds)) !== null && _a !== void 0 ? _a : '');
        opened.current = true;
        var jumpedTo = hashed ? landing(hashed, 0) : 0;
        setMargins();
        // Opened with a #hash, the browser scrolled there before the margin was set. Scroll once more, only if the heading is
        // still where that jump left it: at its old margin, or lower at the end of the page. Anywhere else the reader has
        // scrolled on, and after Back or a reload the browser has put back the reader's own place.
        var visit = performance.getEntriesByType('navigation')[0];
        if (hashed && (!visit || visit.type === 'navigate')) {
            var top_1 = hashed.getBoundingClientRect().top - (rootEl ? rootEl.getBoundingClientRect().top : 0);
            var short = top_1 > jumpedTo && top_1 < landing(hashed, 0) && isAtBottom(scrollMetrics(rootEl));
            if (Math.abs(top_1 - jumpedTo) < 2 || short)
                hashed.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
        // The row changes height as fonts load, and a heading can come to the page later
        var observer = new ResizeObserver(setMargins);
        __spreadArray([nav], (rootEl ? Array.from(rootEl.children) : [document.body]), true).forEach(function (el) { return observer.observe(el); });
        return function () {
            observer.disconnect();
            own.forEach(function (margin, heading) {
                heading.style.scrollMarginTop = margin;
            });
        };
    }, [isRow, allIds.join('\n'), root]); // eslint-disable-line react-hooks/exhaustive-deps
    var setPin = function (id, until) {
        clearTimeout(pinTimer.current);
        pin.current = { id: id, until: until };
        setCurrent(id);
        // Where scrollend exists it ends the pin; the timer is for a browser without it
        if (until === 'scrollend' && !('onscrollend' in window)) {
            pinTimer.current = setTimeout(function () {
                pin.current = null;
                refresh.current();
            }, PIN_LIMIT);
        }
    };
    useEffect(function () {
        if (ids.length < 2)
            return;
        var rootEl = root ? document.getElementById(root) : null;
        var target = rootEl !== null && rootEl !== void 0 ? rootEl : window;
        var frame = 0;
        var compute = function () {
            frame = 0;
            if (pin.current)
                return;
            var base = rootEl ? rootEl.getBoundingClientRect().top : 0;
            var gap = rootEl ? 0 : headerOffset();
            var tops = ids.map(function (id) {
                var el = document.getElementById(id);
                if (!el)
                    return null;
                // By default a heading with a deeper scroll margin counts as reached that much lower, so it is current
                // where a jump leaves it. A caller's `offset` is taken as it is.
                return el.getBoundingClientRect().top - base - (offset === undefined ? landing(el, gap) - gap : 0);
            });
            var i = pickCurrent(tops, offset !== null && offset !== void 0 ? offset : 40 + gap, isAtBottom(scrollMetrics(rootEl)));
            if (i >= 0)
                setCurrent(ids[i]);
        };
        var schedule = function () {
            if (!frame)
                frame = requestAnimationFrame(compute);
        };
        refresh.current = compute;
        var release = function (only) {
            if (!pin.current || (only && pin.current.until !== only))
                return;
            clearTimeout(pinTimer.current);
            pin.current = null;
            schedule();
        };
        var onInput = function () { return release(); };
        var onScrollEnd = function () { return release('scrollend'); };
        var onHashChange = function () {
            var id = hashId(window.location.hash, ids);
            if (id)
                setPin(id, 'scrollend');
        };
        // Opened with a #hash: that item is current until the reader scrolls
        var initial = hashId(window.location.hash, ids);
        if (initial)
            setPin(initial, 'input');
        else
            compute();
        target.addEventListener('scroll', schedule, { passive: true });
        target.addEventListener('scrollend', onScrollEnd);
        window.addEventListener('resize', schedule);
        window.addEventListener('hashchange', onHashChange);
        INPUT_EVENTS.forEach(function (type) { return target.addEventListener(type, onInput, { passive: true }); });
        return function () {
            cancelAnimationFrame(frame);
            clearTimeout(pinTimer.current);
            pin.current = null;
            refresh.current = function () { };
            target.removeEventListener('scroll', schedule);
            target.removeEventListener('scrollend', onScrollEnd);
            window.removeEventListener('resize', schedule);
            window.removeEventListener('hashchange', onHashChange);
            INPUT_EVENTS.forEach(function (type) { return target.removeEventListener(type, onInput); });
        };
    }, [key, root, offset]); // eslint-disable-line react-hooks/exhaustive-deps
    // Scrolls to the heading again each time the page changes height. Until the click's own scroll ends it keeps
    // that scroll's behavior, so the glide carries on to where the heading is now; after that it jumps.
    var keep = function (id, heading, rootEl, behavior) {
        if (typeof ResizeObserver === 'undefined')
            return;
        var target = rootEl !== null && rootEl !== void 0 ? rootEl : window;
        var arrived = false;
        var onScrollEnd = function () {
            arrived = true;
        };
        var arrival = setTimeout(onScrollEnd, PIN_LIMIT);
        var align = function () {
            if (!heading.isConnected)
                return stop();
            var base = rootEl ? rootEl.getBoundingClientRect().top : 0;
            var delta = heading.getBoundingClientRect().top - base - landing(heading, rootEl ? 0 : headerOffset());
            var top = rootEl ? rootEl.scrollTop : window.scrollY;
            var room = rootEl
                ? rootEl.scrollHeight - rootEl.clientHeight - top
                : document.documentElement.scrollHeight - window.innerHeight - top;
            if (Math.abs(delta > 0 ? Math.min(delta, room) : Math.max(delta, -top)) < 1)
                return;
            setPin(id, 'scrollend');
            (rootEl !== null && rootEl !== void 0 ? rootEl : window).scrollBy({ top: delta, behavior: arrived ? 'instant' : behavior });
        };
        var observer = new ResizeObserver(align);
        // A scrolling element keeps its own size as its content grows, so its children are watched
        (rootEl ? Array.from(rootEl.children) : [document.body]).forEach(function (el) { return observer.observe(el); });
        var limit = setTimeout(function () { return stop(); }, KEEP_LIMIT);
        var onInput = function () { return stop(); };
        function stop() {
            clearTimeout(arrival);
            clearTimeout(limit);
            observer.disconnect();
            target.removeEventListener('scrollend', onScrollEnd);
            INPUT_EVENTS.forEach(function (type) { return window.removeEventListener(type, onInput); });
        }
        target.addEventListener('scrollend', onScrollEnd);
        INPUT_EVENTS.forEach(function (type) { return window.addEventListener(type, onInput, { passive: true }); });
        letGo.current = stop;
    };
    var onLinkClick = function (e, id) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
            return;
        var heading = document.getElementById(id);
        if (!heading)
            return;
        e.preventDefault();
        var rootEl = root ? document.getElementById(root) : null;
        // The heading ends just under a header above the page; 'instant' ignores a page's own `scroll-behavior: smooth`
        var behavior = prefersReducedMotion() ? 'instant' : 'smooth';
        var gap = rootEl ? 0 : headerOffset();
        var delta = heading.getBoundingClientRect().top - (rootEl ? rootEl.getBoundingClientRect().top : 0) - landing(heading, gap);
        var address = "#".concat(encodeURIComponent(id));
        if (historyMode === 'replace')
            window.history.replaceState(window.history.state, '', address);
        else
            window.history.pushState(window.history.state, '', address);
        letGo.current();
        if (keepInView)
            keep(id, heading, rootEl, behavior);
        var top = rootEl ? rootEl.scrollTop : window.scrollY;
        var room = rootEl
            ? rootEl.scrollHeight - rootEl.clientHeight - top
            : document.documentElement.scrollHeight - window.innerHeight - top;
        if (Math.abs(delta > 0 ? Math.min(delta, room) : Math.max(delta, -top)) < 1) {
            // Nowhere to scroll (already there, or at an end): no scrollend to wait for
            setCurrent(id);
            return;
        }
        setPin(id, 'scrollend');
        if (rootEl)
            rootEl.scrollBy({ top: delta, behavior: behavior });
        else
            window.scrollBy({ top: delta, behavior: behavior });
    };
    if (shown.length < 2)
        return null;
    if (isRow) {
        // Under the header (z-10), over the page. The padding keeps the focus ring inside the part that scrolls
        return (<nav ref={containerRef} aria-label={ariaLabel} style={segmentTrackStyle} className={"sticky ".concat(root ? 'top-0' : 'top-[var(--os-header-offset,0px)]', " z-[9] overflow-x-auto border-b border-misc-divider bg-background-default px-1 py-1.5")}>
        {indicator && (<span aria-hidden className={"pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-primary-dark ".concat(indicator.animate ? 'transition-[transform,width] duration-[var(--os-duration-slide)] ease-emphasized motion-reduce:transition-none' : '')} style={{ transform: "translateX(".concat(indicator.x, "px)"), width: indicator.width }}/>)}
        <ul className="m-0 flex w-max list-none gap-1 p-0">
          {shown.map(function (item) {
                var isCurrent = item.id === current;
                return (<li key={item.id}>
                <a href={"#".concat(item.id)} aria-current={isCurrent ? 'location' : undefined} data-tab-selected={isCurrent ? 'true' : undefined} onClick={function (e) { return onLinkClick(e, item.id); }} 
                // A browser leaves a focused link that is partly in view where it is, with its ring cut off. Not for a
                // pointer: the link would move from under it before the click
                onFocus={function (e) {
                        var link = e.currentTarget;
                        if (containerRef.current && link.matches(':focus-visible'))
                            revealInRow(containerRef.current, link, true);
                    }} className={"block whitespace-nowrap rounded-control px-2 py-1 text-body2 hover:text-fg-primary ".concat(isCurrent ? 'text-fg-primary' : 'text-fg-secondary', " ").concat(focusRing)}>
                  {item.label}
                </a>
              </li>);
            })}
        </ul>
      </nav>);
    }
    return (<nav ref={containerRef} aria-label={ariaLabel} className="relative border-l border-misc-divider">
      {indicator && (<span aria-hidden className={"pointer-events-none absolute -left-px top-0 w-0.5 rounded-full bg-primary-dark ".concat(indicator.animate ? 'transition-[transform,height] duration-[var(--os-duration-slide)] ease-emphasized motion-reduce:transition-none' : '')} style={{ transform: "translateY(".concat(indicator.y, "px)"), height: indicator.height }}/>)}
      <ul className="m-0 flex list-none flex-col p-0">
        {items.map(function (item) {
            var isCurrent = item.id === current;
            return (<li key={item.id}>
              <a href={"#".concat(item.id)} aria-current={isCurrent ? 'location' : undefined} data-tab-selected={isCurrent ? 'true' : undefined} onClick={function (e) { return onLinkClick(e, item.id); }} className={"block rounded-control py-1 pr-2 text-body2 hover:text-fg-primary ".concat(item.level === 3 ? 'pl-6' : 'pl-3', " ").concat(isCurrent ? 'text-fg-primary' : 'text-fg-secondary', " ").concat(focusRing)}>
                {item.label}
              </a>
            </li>);
        })}
      </ul>
    </nav>);
}
export { OnThisPage };
