'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { mover } from '../internal/mover';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
/** How much the list steps back and dims behind the page */
var BACK = 0.04;
var DIM = 0.16;
// What scrolls around the part: a panel, or the window
function scrollerOf(el) {
    var _a;
    for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(getComputedStyle(p).overflowY))
            return p;
    }
    return (_a = document.scrollingElement) !== null && _a !== void 0 ? _a : document.documentElement;
}
function visibleBox(scroller) {
    var all = { top: 0, left: 0, right: document.documentElement.clientWidth, bottom: window.innerHeight };
    if (scroller === document.scrollingElement)
        return all;
    var box = scroller.getBoundingClientRect();
    return { top: Math.max(0, box.top), left: Math.max(0, box.left), right: Math.min(all.right, box.right), bottom: Math.min(all.bottom, box.bottom) };
}
// How far a header that stays at the top, such as `SiteHeader` or the phone bar of `AppShell`, covers what scrolls
function coveredTop(box, _a) {
    var top = _a.top, left = _a.left, right = _a.right, bottom = _a.bottom;
    var covered = 0;
    for (var _i = 0, _b = document.elementsFromPoint((left + right) / 2, top + 1); _i < _b.length; _i++) {
        var hit = _b[_i];
        for (var el = hit; el && !el.contains(box) && !box.contains(el); el = el.parentElement) {
            if (!/sticky|fixed/.test(getComputedStyle(el).position))
                continue;
            var rect = el.getBoundingClientRect();
            // Not a cover over the whole window
            if (rect.height < (bottom - top) / 2)
                covered = Math.max(covered, rect.bottom - top);
        }
    }
    return covered;
}
// The color behind the part. A page with no fill of its own would show the list through it while it opens.
function fillBehind(el) {
    for (var p = el; p; p = p.parentElement) {
        var backgroundColor = getComputedStyle(p).backgroundColor;
        if (backgroundColor !== 'transparent' && backgroundColor !== 'rgba(0, 0, 0, 0)')
            return backgroundColor;
    }
    return 'Canvas';
}
// Over the other one, at the place in the window where it was before the other one took its room
function pin(el, top) {
    Object.assign(el.style, { position: 'absolute', left: '0', right: '0', top: '0' });
    el.style.top = "".concat(top - el.getBoundingClientRect().top, "px");
}
var clear = function (el) {
    var style = el.style;
    style.position = style.left = style.right = style.top = style.transform = style.transformOrigin = '';
    style.opacity = style.clipPath = style.zIndex = style.backgroundColor = '';
};
var jump = function (scroller, top) { return scroller.scrollTo({ top: top, behavior: 'instant' }); };
/**
 * A list whose items open into a page in the same screen. The page grows out of its item and closes back into it. The list
 * stays mounted, hidden, so its state is kept, and closing puts the scroll and the focus back. It scrolls with whatever is
 * around it.
 */
export default function OpenFrom(_a) {
    var openId = _a.openId, list = _a.list, page = _a.page;
    var open = openId !== null && openId !== void 0 ? openId : null;
    var root = useRef(null);
    var listEl = useRef(null);
    var pageEl = useRef(null);
    var startedOpen = useState(open !== null)[0];
    // The page stays, as it was last, until it has closed
    var _b = useState(false), leaving = _b[0], setLeaving = _b[1];
    var lastPage = useRef(page);
    if (open !== null)
        lastPage.current = page;
    var _c = useState(open), last = _c[0], setLast = _c[1];
    if (last !== open) {
        setLast(open);
        setLeaving(open === null);
    }
    var shown = useRef(open);
    var back = useRef(null);
    var drawAt = useRef(function () { });
    var p = useState(function () {
        var m = mover(function (at) { return drawAt.current(at); });
        m.at = open === null ? 0 : 1;
        return m;
    })[0];
    useIsomorphicLayoutEffect(function () {
        var _a, _b, _c, _d, _e, _f;
        var was = shown.current;
        shown.current = open;
        var _g = [root.current, listEl.current, pageEl.current], box = _g[0], under = _g[1], over = _g[2];
        if (was === open || !box || !under || !over)
            return;
        var focusPage = function () {
            var _a;
            var heading = (_a = over.querySelector('h1, h2, h3, h4, h5, h6')) !== null && _a !== void 0 ? _a : over;
            if (!heading.hasAttribute('tabindex'))
                heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
        };
        var toTop = function (scroller) {
            var seen = visibleBox(scroller);
            var past = seen.top + coveredTop(box, seen) - box.getBoundingClientRect().top;
            if (past > 0)
                jump(scroller, scroller.scrollTop - past);
        };
        // From one page to another there is no item to grow from
        if (was !== null && open !== null) {
            toTop(scrollerOf(box));
            focusPage();
            return;
        }
        var opening = open !== null;
        var speed = p.speed;
        p.stop();
        var id = open !== null && open !== void 0 ? open : was;
        var item = function () { return Array.from(under.querySelectorAll('[data-open-id]')).find(function (el) { return el.dataset.openId === id; }); };
        // Where the one that leaves is in the window, before the other takes its room
        var leaver = opening ? under : over;
        leaver.style.transform = '';
        var leaverTop = leaver.getBoundingClientRect().top;
        if (opening && !back.current) {
            var around = scrollerOf(box);
            back.current = { scroller: around, top: around.scrollTop };
        }
        var scroller = (_b = (_a = back.current) === null || _a === void 0 ? void 0 : _a.scroller) !== null && _b !== void 0 ? _b : scrollerOf(box);
        clear(under);
        clear(over);
        under.hidden = false;
        Object.assign(box.style, { position: 'relative', overflow: 'hidden' });
        // `clip` leaves a sticky header in the page where it is. A browser without it keeps `hidden`.
        box.style.overflow = 'clip';
        box.style.minHeight = "".concat(visibleBox(scroller).bottom - visibleBox(scroller).top, "px");
        under.toggleAttribute('inert', opening);
        over.toggleAttribute('inert', !opening);
        pin(leaver, leaverTop);
        var seen = visibleBox(scroller);
        var visible = function (rect) { return !!rect && rect.width > 0 && rect.bottom > seen.top && rect.top < seen.bottom; };
        if (opening)
            toTop(scroller);
        else if (back.current)
            jump(scroller, back.current.top);
        // It was opened by its address, so there is no place to go back to
        else if (!visible((_c = item()) === null || _c === void 0 ? void 0 : _c.getBoundingClientRect()))
            (_d = item()) === null || _d === void 0 ? void 0 : _d.scrollIntoView({ block: 'center', behavior: 'instant' });
        pin(leaver, leaverTop);
        var from = (_e = item()) === null || _e === void 0 ? void 0 : _e.getBoundingClientRect();
        var onScreen = visible(from);
        var full = over.getBoundingClientRect();
        over.style.zIndex = '1';
        over.style.backgroundColor = fillBehind(box);
        under.style.transformOrigin = "50% ".concat((seen.top + seen.bottom) / 2 - under.getBoundingClientRect().top, "px");
        drawAt.current = function (at) {
            var q = Math.min(1, Math.max(0, at));
            var z = 1 - q;
            if (from && onScreen) {
                // Only what can be seen of the page grows, so a long page is not at its full width long before its full height
                var bottom = Math.min(full.bottom, seen.bottom);
                over.style.clipPath = "inset(".concat(Math.max(0, from.top - full.top) * z, "px ").concat(Math.max(0, full.right - from.right) * z, "px ").concat(full.bottom - bottom + Math.max(0, bottom - from.bottom) * z, "px ").concat(Math.max(0, from.left - full.left) * z, "px round ").concat(12 * z, "px)");
                over.style.opacity = String(Math.min(1, q * 5));
                under.style.transform = "scale(".concat(1 - BACK * q, ")");
            }
            else
                over.style.opacity = String(q);
            under.style.opacity = String(1 - DIM * q);
        };
        drawAt.current(p.at);
        if (opening)
            focusPage();
        else {
            var to = item();
            if (to) {
                var target = to.matches('a[href], button, [tabindex]') ? to : (_f = to.querySelector('a[href], button, [tabindex]')) !== null && _f !== void 0 ? _f : to;
                if (target === to && !to.matches('a[href], button, [tabindex]'))
                    to.tabIndex = -1;
                target.focus({ preventScroll: true });
            }
        }
        p.go(opening ? 1 : 0, 'zoom', {
            velocity: speed,
            precision: 0.002,
            onEnd: function () {
                clear(under);
                clear(over);
                box.style.position = box.style.overflow = box.style.minHeight = '';
                under.removeAttribute('inert');
                over.removeAttribute('inert');
                under.hidden = opening;
                if (!opening) {
                    back.current = null;
                    setLeaving(false);
                }
            },
        });
    }, [open, p]);
    useEffect(function () { return function () { return p.stop(); }; }, [p]);
    return (<div ref={root}>
      <div ref={listEl} hidden={startedOpen}>{list}</div>
      {(open !== null || leaving) && <div ref={pageEl}>{open !== null ? page : lastPage.current}</div>}
    </div>);
}
/** Marks an item of the list, such as a `Card` with an `href`, and opens it here instead of following its link. */
export function OpenItem(_a) {
    var id = _a.id, onOpen = _a.onOpen, children = _a.children;
    return (<div data-open-id={id} 
    // Before the link's own handler, which may be a router's
    onClickCapture={function (e) {
            var link = e.currentTarget.querySelector('a[href]');
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !(link === null || link === void 0 ? void 0 : link.contains(e.target)))
                return;
            if ((link.target && link.target !== '_self') || link.hasAttribute('download'))
                return;
            e.preventDefault();
            onOpen(id);
        }}>
      {children}
    </div>);
}
export { OpenFrom };
