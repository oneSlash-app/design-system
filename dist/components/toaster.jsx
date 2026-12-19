'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useEffect, useLayoutEffect, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import Alert from './alert';
import { drag, ownsSwipe } from '../internal/drag';
import { flip } from '../internal/flip';
import { mover } from '../internal/mover';
import { addToast, removeToast, visibleToasts, pauseReducer, isPaused, announcementText, liveRegionFor } from '../internal/toaster';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// Matches Alert's exit transition
var EXIT_MS = 150;
// The announcer writes one toast per tick, so a screen reader hears each one in a burst
var ANNOUNCE_EVERY_MS = 150;
// An announced text leaves its region, so a reader browsing the page later does not find it
var ANNOUNCE_CLEAR_MS = 5000;
/** A toast let go past this much of its width, or thrown this fast in px per second, leaves */
var AWAY_AT = 0.42;
var THROWN = 550;
/** The slowest it leaves, in px per second */
var LEAVE = 900;
var store = { toasts: [], mounts: [] };
var serverStore = { toasts: [], mounts: [] };
var listeners = new Set();
var nextId = 0;
var setStore = function (next) {
    store = next;
    listeners.forEach(function (l) { return l(); });
};
var subscribe = function (listener) {
    listeners.add(listener);
    return function () { return listeners.delete(listener); };
};
/** Shows a toast and returns its id. Call it from client code (event handlers and effects), not from a Server Component or a server action. */
export function toast(input) {
    var id = "toast-".concat(++nextId);
    // During a server render there is no Toaster to show it, and the store would outlive the request
    if (typeof window === 'undefined')
        return id;
    setStore(__assign(__assign({}, store), { toasts: addToast(store.toasts, input, id) }));
    return id;
}
export function dismissToast(id) {
    var toasts = removeToast(store.toasts, id);
    if (toasts !== store.toasts)
        setStore(__assign(__assign({}, store), { toasts: toasts }));
}
function Toast(_a) {
    var item = _a.item;
    var _b = useState(true), open = _b[0], setOpen = _b[1];
    var _c = useReducer(pauseReducer, { hovered: false, focused: false }), pause = _c[0], dispatch = _c[1];
    var paused = isPaused(pause);
    var remainingMs = useRef(item.duration);
    useEffect(function () {
        if (!open || paused || remainingMs.current === null)
            return;
        var startedAt = Date.now();
        var timer = setTimeout(function () { return setOpen(false); }, remainingMs.current);
        return function () {
            clearTimeout(timer);
            if (remainingMs.current !== null)
                remainingMs.current -= Date.now() - startedAt;
        };
    }, [open, paused]);
    // Let the alert fade out, then take the toast out of the store
    useEffect(function () {
        if (open)
            return;
        var timer = setTimeout(function () { return dismissToast(item.id); }, EXIT_MS);
        return function () { return clearTimeout(timer); };
    }, [open, item.id]);
    // A finger or a pen swipes it away to either side. A mouse has the Close button.
    var ref = useRef(null);
    useEffect(function () {
        var el = ref.current;
        var x = mover(function (at) { el.style.translate = at === 0 ? '' : "".concat(at, "px"); });
        var from = 0;
        var stop = drag(el, {
            axis: 'x',
            canStart: function (e) { return e.pointerType !== 'mouse' && !ownsSwipe(e.target, el); },
            onStart: function () {
                x.stop();
                from = x.at;
                dispatch('hold');
            },
            onMove: function (delta) { return x.put(from + delta); },
            onEnd: function (_, velocity, cancelled) {
                dispatch('letGo');
                var way = Math.sign(x.at) || 1;
                var leaves = !cancelled && (Math.abs(x.at) > el.offsetWidth * AWAY_AT || velocity * way > THROWN);
                if (!leaves)
                    return x.go(0, 'settle', { velocity: velocity });
                var _a = el.getBoundingClientRect(), left = _a.left, right = _a.right;
                var out = way > 0 ? x.at + window.innerWidth - left : x.at - right;
                x.go(out, 'sheet', { velocity: way * Math.max(LEAVE, velocity * way), past: true, onEnd: function () { return dismissToast(item.id); } });
            },
        });
        return function () {
            stop();
            x.stop();
        };
    }, [item.id]);
    return (<div ref={ref} className="pointer-events-auto touch-pan-y touch-pinch-zoom" onMouseEnter={function () { return dispatch('pointerEnter'); }} onMouseLeave={function () { return dispatch('pointerLeave'); }} onFocus={function () { return dispatch('focus'); }} 
    // Focus moving to another element inside the same toast has not left it
    onBlur={function (e) { if (!e.currentTarget.contains(e.relatedTarget))
        dispatch('blur'); }}>
      <Alert variant="inline" showCloseButton autoDismiss={false} open={open} type={item.type} message={item.message} secondMessage={item.secondMessage} 
    // The Toaster's live regions announce it; a role here would make it heard twice
    announce={false} onClose={function () { return dismissToast(item.id); }}/>
    </div>);
}
// Mount once near the app root. A second Toaster renders nothing.
export default function Toaster() {
    var _a = useSyncExternalStore(subscribe, function () { return store; }, function () { return serverStore; }), toasts = _a.toasts, mounts = _a.mounts;
    var me = useState(function () { return Symbol('Toaster'); })[0];
    var first = mounts[0] === me;
    // The live regions are in the page before any text goes in, since a region that arrives filled is often not read
    var polite = useRef(null);
    var assertive = useRef(null);
    var seen = useRef(new Set());
    var queue = useRef([]);
    // The tick runs only while toasts wait to be announced, so a page with no toast starts no timer
    var tickRef = useRef(null);
    var frame = useRef(null);
    var clearTimers = useRef({});
    useEffect(function () {
        setStore(__assign(__assign({}, store), { mounts: __spreadArray(__spreadArray([], store.mounts, true), [me], false) }));
        return function () { return setStore(__assign(__assign({}, store), { mounts: store.mounts.filter(function (m) { return m !== me; }) })); };
    }, [me]);
    // Each tick: empty the next toast's region, then write its text on the next frame, so the same text twice is heard twice
    var tick = function () {
        if (frame.current !== null)
            return;
        var next = queue.current[0];
        if (!next) {
            clearInterval(tickRef.current);
            tickRef.current = null;
            return;
        }
        var el = (next.region === 'assertive' ? assertive : polite).current;
        if (!el)
            return;
        queue.current.shift();
        el.textContent = '';
        frame.current = requestAnimationFrame(function () {
            frame.current = null;
            el.textContent = next.text;
            clearTimeout(clearTimers.current[next.region]);
            clearTimers.current[next.region] = setTimeout(function () { el.textContent = ''; }, ANNOUNCE_CLEAR_MS);
        });
    };
    // Each new toast is queued once, oldest first; a dismissed toast does not change the queue
    useEffect(function () {
        var _a;
        var fresh = toasts.filter(function (t) { return !seen.current.has(t.id); }).reverse();
        seen.current = new Set(toasts.map(function (t) { return t.id; }));
        // Another Toaster announces
        if (mounts.length > 0 && !first) {
            queue.current = [];
            return;
        }
        (_a = queue.current).push.apply(_a, fresh.map(function (t) { return ({ text: announcementText(t), region: liveRegionFor(t.type) }); }));
        if (first && queue.current.length > 0 && tickRef.current === null)
            tickRef.current = setInterval(tick, ANNOUNCE_EVERY_MS);
    }, [toasts, mounts, first]);
    // Stop everything when this Toaster stops announcing or unmounts
    useEffect(function () {
        if (!first)
            return;
        return function () {
            if (tickRef.current !== null)
                clearInterval(tickRef.current);
            tickRef.current = null;
            if (frame.current !== null)
                cancelAnimationFrame(frame.current);
            frame.current = null;
            Object.values(clearTimers.current).forEach(clearTimeout);
            clearTimers.current = {};
        };
    }, [first]);
    var shown = visibleToasts(toasts);
    // When a toast comes or goes, the others slide to their new places
    var column = useRef(null);
    var slide = useState(function () { return flip(function (_, el, y) { el.style.transform = y === 0 ? '' : "translateY(".concat(y, "px)"); }); })[0];
    useIsomorphicLayoutEffect(function () {
        slide.place(column.current ? shown.map(function (item, i) { return [item.id, column.current.children[i]]; }) : []);
    });
    useEffect(function () { return function () { return slide.stop(); }; }, [slide]);
    if (!first)
        return null;
    return (<>
      <div ref={polite} className="sr-only" role="status" aria-live="polite" aria-atomic="true"/>
      <div ref={assertive} className="sr-only" role="alert" aria-live="assertive" aria-atomic="true"/>
      {shown.length > 0 && (
        // Above modals; the column lets clicks through beside and between the toasts
        <div className="fixed top-4 inset-x-0 z-[var(--os-z-tooltip)] flex justify-center px-4 pointer-events-none">
          <div ref={column} className="flex flex-col gap-2 w-full max-w-md">
            {shown.map(function (item) { return <Toast key={item.id} item={item}/>; })}
          </div>
        </div>)}
    </>);
}
