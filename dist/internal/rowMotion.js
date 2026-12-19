var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
// How the rows of an ItemList move: one dragged by its handle while the others make room, one swiped to the side, and every
// row sliding to its new place when the order changes. Everything is written to the elements, so a drag renders nothing.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { drag, ownsSwipe } from './drag';
import { flip } from './flip';
import { mover } from './mover';
import { prefersReducedMotion } from './reducedMotion';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
/** Marks on a row's parts: its handle, the face that a swipe moves, and what shows behind the face */
export var GRIP = 'data-ods-grip';
export var FACE = 'data-ods-face';
export var UNDER = 'data-ods-under';
// Written out whole so the app's Tailwind finds them
var LIFTED = ['z-10', 'rounded-control', 'bg-background-elevated', 'shadow-overlay'];
var LIFT = 0.035;
/** A row keeps this much of the hand's speed when it lands, and this is the most it takes, in px per second */
var KEEP = 0.6;
var FASTEST = 1600;
/** How long the parent has to take a change before the rows go back, in ms */
var ANSWER = 100;
/** This near the edge of what scrolls, in px, a held row scrolls it, by this many px a frame at most */
var NEAR = 48;
var SCROLL = 12;
/** A row let go past this much of its width, or thrown this fast in px per second, is acted on */
var AWAY_AT = 0.42;
var THROWN = 550;
/** The slowest a row leaves, in px per second */
var LEAVE = 900;
/** How long a row that was acted on is remembered, in ms: time to confirm, and no more */
export var REMEMBER = 60000;
var clamp = function (value, min, max) { return Math.min(max, Math.max(min, value)); };
function scrollerOf(el) {
    var _a;
    for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(getComputedStyle(p).overflowY))
            return p;
    }
    return (_a = document.scrollingElement) !== null && _a !== void 0 ? _a : document.documentElement;
}
var drawFace = function (row, x) {
    var face = row.querySelector(":scope > [".concat(FACE, "]"));
    var under = row.querySelector(":scope > [".concat(UNDER, "]"));
    if (!face || !under)
        return;
    // The row leaves under the edge of the list, so it never makes anything scroll sideways
    row.style.overflow = x === 0 ? '' : 'hidden';
    face.style.transform = x === 0 ? '' : "translateX(".concat(x, "px)");
    under.style.visibility = x === 0 ? '' : 'visible';
    under.style.clipPath = x === 0 ? '' : x > 0 ? "inset(0 calc(100% - ".concat(x, "px) 0 0)") : "inset(0 0 0 calc(100% - ".concat(-x, "px))");
};
export function useRowMotion(_a) {
    var ids = _a.ids, onMove = _a.onMove, onAway = _a.onAway;
    var els = useRef(new Map());
    var latest = useRef({ ids: ids, onMove: onMove, onAway: onAway });
    latest.current = { ids: ids, onMove: onMove, onAway: onAway };
    var held = useRef(null);
    var timer = useRef();
    // The row that is, or was last, lifted, and how far
    var lift = useRef(null);
    // Rows that were acted on: if the app takes one out, it leaves this way
    var acted = useRef(new Map());
    var swipes = useRef(new Map());
    var ghosts = useRef(new Set());
    var slide = useState(function () {
        return flip(function (id, el, y) {
            var _a;
            var up = ((_a = lift.current) === null || _a === void 0 ? void 0 : _a.id) === id ? lift.current.m.at : 0;
            el.style.transform = y === 0 && up === 0 ? '' : "translateY(".concat(y, "px) scale(").concat(1 + LIFT * up, ")");
        });
    })[0];
    var y = function (id) { var _a; return (_a = slide.rows.get(id)) === null || _a === void 0 ? void 0 : _a.y; };
    var home = function () { return slide.rows.forEach(function (row) { if (row.y.at !== 0 || row.y.moving)
        row.y.go(0, 'settle'); }); };
    var raise = function (id) {
        var _a, _b;
        var _c, _d;
        var before = lift.current;
        if (before) {
            before.m.stop();
            before.m.put(0);
            (_c = els.current.get(before.id)) === null || _c === void 0 ? void 0 : (_a = _c.classList).remove.apply(_a, LIFTED);
        }
        var draw = function () {
            var row = y(id);
            var el = els.current.get(id);
            if (row && el)
                el.style.transform = row.at === 0 && m.at === 0 ? '' : "translateY(".concat(row.at, "px) scale(").concat(1 + LIFT * m.at, ")");
        };
        var m = mover(draw);
        lift.current = { id: id, m: m };
        (_d = els.current.get(id)) === null || _d === void 0 ? void 0 : (_b = _d.classList).add.apply(_b, LIFTED);
        m.go(1, 'settle', { precision: 0.005 });
    };
    var lower = function () {
        var now = lift.current;
        now === null || now === void 0 ? void 0 : now.m.go(0, 'settle', {
            precision: 0.005,
            onEnd: function () {
                var _a;
                var _b;
                (_b = els.current.get(now.id)) === null || _b === void 0 ? void 0 : (_a = _b.classList).remove.apply(_a, LIFTED);
                if (lift.current === now)
                    lift.current = null;
            },
        });
    };
    var letGo = function () {
        var h = held.current;
        held.current = null;
        if (h)
            cancelAnimationFrame(h.frame);
        window.removeEventListener('keydown', onEscape, true);
        lower();
        return h;
    };
    var onEscape = useRef(function (e) {
        if (e.key !== 'Escape' || !held.current)
            return;
        e.preventDefault();
        e.stopPropagation();
        stopHold.current();
    }).current;
    var stopHold = useRef(function () { });
    stopHold.current = function () {
        if (letGo())
            home();
    };
    // Where the held row is, and the place it would take: past the middle of a row, it takes that row's place
    var follow = function () {
        var _a;
        var h = held.current;
        if (!h)
            return;
        var tops = h.tops, heights = h.heights, from = h.from;
        var last = tops.length - 1;
        var at = clamp(h.y0 + h.delta + h.scroller.scrollTop - h.scroll0, tops[0] - tops[from] - 8, tops[last] + heights[last] - heights[from] - tops[from] + 8);
        (_a = y(h.id)) === null || _a === void 0 ? void 0 : _a.put(at);
        var top = tops[from] + at;
        var to = from;
        for (var i = from + 1; i <= last && top + heights[from] > tops[i] + heights[i] / 2; i++)
            to = i;
        for (var i = from - 1; i >= 0 && top < tops[i] + heights[i] / 2; i--)
            to = i;
        if (to === h.to)
            return;
        h.to = to;
        h.ids.forEach(function (id, i) {
            var _a;
            if (i === from)
                return;
            (_a = y(id)) === null || _a === void 0 ? void 0 : _a.go(i > from && i <= to ? -h.pitch : i < from && i >= to ? h.pitch : 0, 'settle');
        });
    };
    var scrollNear = function () {
        var h = held.current;
        if (!h)
            return;
        var page = h.scroller === document.scrollingElement;
        var box = h.scroller.getBoundingClientRect();
        var top = page ? 0 : Math.max(0, box.top);
        var bottom = page ? window.innerHeight : Math.min(window.innerHeight, box.bottom);
        var into = h.pointer < top + NEAR ? h.pointer - top - NEAR : h.pointer > bottom - NEAR ? h.pointer - bottom + NEAR : 0;
        if (into !== 0) {
            var before = h.scroller.scrollTop;
            h.scroller.scrollTop += clamp(into / NEAR, -1, 1) * SCROLL;
            if (h.scroller.scrollTop !== before)
                follow();
        }
        h.frame = requestAnimationFrame(scrollNear);
    };
    var dragByHandle = function (id, grip) {
        return drag(grip, {
            axis: 'y',
            canStart: function () { return !!latest.current.onMove; },
            onStart: function () {
                var _a, _b, _c;
                var order = latest.current.ids;
                var from = order.indexOf(id);
                var rows = order.map(function (i) { return slide.rows.get(i); });
                if (from < 0 || rows.some(function (row) { return !row || row.top === null; }))
                    return;
                clearTimeout(timer.current);
                var tops = rows.map(function (row) { return row.top; });
                var heights = rows.map(function (row) { return row.el.offsetHeight; });
                (_a = y(id)) === null || _a === void 0 ? void 0 : _a.stop();
                var scroller = scrollerOf(grip);
                held.current = {
                    id: id,
                    ids: order,
                    from: from,
                    to: from,
                    tops: tops,
                    heights: heights,
                    pitch: from < order.length - 1 ? tops[from + 1] - tops[from] : tops[from] + heights[from] - tops[from - 1] - heights[from - 1],
                    y0: (_c = (_b = y(id)) === null || _b === void 0 ? void 0 : _b.at) !== null && _c !== void 0 ? _c : 0,
                    delta: 0,
                    pointer: window.innerHeight / 2,
                    scroller: scroller,
                    scroll0: scroller.scrollTop,
                    frame: 0,
                };
                raise(id);
                window.addEventListener('keydown', onEscape, true);
                held.current.frame = requestAnimationFrame(scrollNear);
            },
            onMove: function (delta, _, at) {
                var _a;
                if (((_a = held.current) === null || _a === void 0 ? void 0 : _a.id) !== id)
                    return;
                held.current.delta = delta;
                held.current.pointer = at;
                follow();
            },
            onEnd: function (_, velocity, cancelled) {
                var _a, _b, _c;
                if (((_a = held.current) === null || _a === void 0 ? void 0 : _a.id) !== id)
                    return;
                var _d = letGo(), from = _d.from, to = _d.to;
                var row = y(id);
                if (row)
                    row.speed = clamp(velocity, -FASTEST, FASTEST) * KEEP;
                if (cancelled || to === from) {
                    row === null || row === void 0 ? void 0 : row.go(0, 'settle');
                    home();
                    return;
                }
                timer.current = setTimeout(function () {
                    if (row)
                        row.speed = 0;
                    home();
                }, ANSWER);
                (_c = (_b = latest.current).onMove) === null || _c === void 0 ? void 0 : _c.call(_b, id, to);
            },
        });
    };
    var note = function (id, way, velocity) {
        var el = els.current.get(id);
        if (el)
            acted.current.set(id, { way: way, velocity: way * Math.max(LEAVE, way * velocity), left: el.offsetLeft, width: el.offsetWidth, time: Date.now() });
    };
    var swipeAway = function (id, el) {
        var x = mover(function (at) { return drawFace(el, at); });
        swipes.current.set(id, x);
        var from = 0;
        var wait;
        var stop = drag(el, {
            axis: 'x',
            canStart: function (e) { return !!latest.current.onAway && e.pointerType !== 'mouse' && !e.target.closest("[".concat(GRIP, "]")) && !ownsSwipe(e.target, el); },
            onStart: function () {
                clearTimeout(wait);
                x.stop();
                from = x.at;
            },
            onMove: function (delta) { return x.put(from + delta); },
            onEnd: function (_, velocity, cancelled) {
                var _a, _b;
                var way = Math.sign(x.at) || 1;
                if (cancelled || !(Math.abs(x.at) > el.offsetWidth * AWAY_AT || velocity * way > THROWN)) {
                    x.go(0, 'settle', { velocity: velocity });
                    return;
                }
                note(id, way, velocity);
                wait = setTimeout(function () { return x.go(0, 'settle', { velocity: 0 }); }, ANSWER);
                (_b = (_a = latest.current).onAway) === null || _b === void 0 ? void 0 : _b.call(_a, id);
            },
        });
        return function () {
            stop();
            clearTimeout(wait);
            x.stop();
            swipes.current.delete(id);
        };
    };
    // A row the app took out after its action leaves as a copy: the real one is already gone from the page
    var leave = function (id, el, top, parent) {
        var _a, _b;
        var how = acted.current.get(id);
        var copy = el.cloneNode(true);
        __spreadArray([copy], Array.from(copy.querySelectorAll('[id]')), true).forEach(function (e) { return e.removeAttribute('id'); });
        copy.setAttribute('aria-hidden', 'true');
        copy.setAttribute('inert', '');
        copy.classList.remove('relative');
        Object.assign(copy.style, { position: 'absolute', top: "".concat(top, "px"), left: "".concat(how.left, "px"), width: "".concat(how.width, "px"), transform: '' });
        parent.appendChild(copy);
        var x = mover(function (at) { return drawFace(copy, at); });
        ghosts.current.add(x);
        x.at = (_b = (_a = swipes.current.get(id)) === null || _a === void 0 ? void 0 : _a.at) !== null && _b !== void 0 ? _b : 0;
        x.go(how.way * how.width, 'sheet', {
            velocity: how.velocity,
            past: true,
            onEnd: function () {
                copy.remove();
                ghosts.current.delete(x);
            },
        });
    };
    var on = !!(onMove || onAway);
    // The last row gone has no other to tell where the list is
    var list = useRef(null);
    useIsomorphicLayoutEffect(function () {
        // A list that shrinks to one row has no handles any more, but a held row has still to be let go
        if (!on && slide.rows.size === 0)
            return;
        var entries = ids.flatMap(function (id) {
            var el = els.current.get(id);
            return el ? [[id, el]] : [];
        });
        var h = held.current;
        var changedWhileHeld = h && (h.ids.length !== ids.length || h.ids.some(function (id, i) { return id !== ids[i]; }));
        if (changedWhileHeld)
            letGo();
        var _a = slide.place(entries), changed = _a.changed, gone = _a.gone;
        // The app answered a drop
        if (changed)
            clearTimeout(timer.current);
        if (changedWhileHeld)
            home();
        if (entries[0])
            list.current = entries[0][1].parentElement;
        var parent = list.current;
        gone.forEach(function (_a) {
            var id = _a.id, el = _a.el, top = _a.top, was = _a.y;
            var how = acted.current.get(id);
            if ((parent === null || parent === void 0 ? void 0 : parent.isConnected) && top !== null && how && Date.now() - how.time < REMEMBER && !prefersReducedMotion())
                leave(id, el, top + was.at, parent);
            acted.current.delete(id);
        });
    });
    // One drag for each handle and each row, kept while the element is, so a render never ends a drag
    var refs = useRef(new Map());
    var stops = useRef(new Map());
    var grips = useRef(new WeakMap());
    useEffect(function () {
        var seen = new Set();
        var keep = function (el, start) {
            if (!el)
                return;
            seen.add(el);
            if (!stops.current.has(el))
                stops.current.set(el, start(el));
        };
        els.current.forEach(function (el, id) {
            var _a;
            if (onMove) {
                // Look for the handle only in a row that has none known, or whose handle was replaced
                var grip = (_a = grips.current.get(el)) !== null && _a !== void 0 ? _a : null;
                if (!grip || !el.contains(grip)) {
                    grip = el.querySelector("[".concat(GRIP, "]"));
                    if (grip)
                        grips.current.set(el, grip);
                    else
                        grips.current.delete(el);
                }
                keep(grip, function (handle) { return dragByHandle(id, handle); });
            }
            if (onAway)
                keep(el, function (row) { return swipeAway(id, row); });
        });
        stops.current.forEach(function (stop, el) {
            if (seen.has(el))
                return;
            stop();
            stops.current.delete(el);
        });
    });
    useEffect(function () { return function () {
        var _a;
        stops.current.forEach(function (stop) { return stop(); });
        stops.current.clear();
        if (held.current)
            cancelAnimationFrame(held.current.frame);
        held.current = null;
        window.removeEventListener('keydown', onEscape, true);
        clearTimeout(timer.current);
        (_a = lift.current) === null || _a === void 0 ? void 0 : _a.m.stop();
        ghosts.current.forEach(function (x) { return x.stop(); });
        slide.stop();
    }; }, []);
    return {
        /** The same function for a row id on every render, so React does not detach and attach each row's ref each time */
        rowRef: function (id) {
            var known = refs.current.get(id);
            if (known)
                return known;
            var ref = function (el) {
                if (el) {
                    els.current.set(id, el);
                    return;
                }
                if (refs.current.get(id) !== ref)
                    return;
                els.current.delete(id);
                refs.current.delete(id);
            };
            refs.current.set(id, ref);
            return ref;
        },
        /** The row's button was pressed: if the app takes the row out, it leaves to the end side */
        press: function (id) { return note(id, 1, LEAVE); },
    };
}
