'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useSlidingIndicator } from './slidingIndicator';
import { focusRing } from './sharedStyles';
import { hashId, isAtBottom, pickCurrent } from '../internal/scrollSpy';
// A click or a #hash pins its item as current while the page scrolls there, so the items in between don't flash past
var PIN_LIMIT = 1000;
var INPUT_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
/**
 * Links to a long page's headings, with the one the reader is at marked. The current heading is the last one
 * above `offset`; the last item at the end of the scroll; the one in the `#hash` on load. A click keeps its item
 * current until the scroll ends. Reduced motion jumps instead of scrolling.
 */
export default function OnThisPage(_a) {
    var _b, _c;
    var items = _a.items, _d = _a["aria-label"], ariaLabel = _d === void 0 ? 'On this page' : _d, root = _a.root, _e = _a.offset, offset = _e === void 0 ? 40 : _e;
    var ids = items.map(function (item) { return item.id; });
    var key = ids.join('\n');
    var _f = useState((_c = (_b = items[0]) === null || _b === void 0 ? void 0 : _b.id) !== null && _c !== void 0 ? _c : null), current = _f[0], setCurrent = _f[1];
    var _g = useSlidingIndicator("".concat(key, "|").concat(current)), containerRef = _g.containerRef, indicator = _g.indicator;
    var pin = useRef(null);
    var pinTimer = useRef(undefined);
    // The effect below puts its recompute here, for the click handler
    var refresh = useRef(function () { });
    var setPin = function (id, until) {
        clearTimeout(pinTimer.current);
        pin.current = { id: id, until: until };
        setCurrent(id);
        if (until === 'scrollend') {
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
            var tops = ids.map(function (id) {
                var el = document.getElementById(id);
                return el ? el.getBoundingClientRect().top - base : null;
            });
            var metrics = rootEl
                ? { scrollTop: rootEl.scrollTop, clientHeight: rootEl.clientHeight, scrollHeight: rootEl.scrollHeight }
                : {
                    scrollTop: window.scrollY,
                    clientHeight: window.innerHeight,
                    scrollHeight: document.documentElement.scrollHeight,
                };
            var i = pickCurrent(tops, offset, isAtBottom(metrics));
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
    var onLinkClick = function (e, id) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
            return;
        var heading = document.getElementById(id);
        if (!heading)
            return;
        e.preventDefault();
        setPin(id, 'scrollend');
        window.history.pushState(window.history.state, '', "#".concat(encodeURIComponent(id)));
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        // 'instant' ignores a page's own `scroll-behavior: smooth`
        heading.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    };
    if (items.length < 2)
        return null;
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
