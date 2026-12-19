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
import { layer } from './layer';
import { prefersReducedMotion } from './reducedMotion';
import { runSpring } from './spring';
var ATTRIBUTE = 'data-os-press';
/** A press takes about this much off the width, so a small button gives way clearly and a wide one does not lurch */
var INSET = 8.4;
var DEEPEST = 0.93;
var SHALLOWEST = 0.98;
/** How much of the pointer's move the part follows, and the most it goes, in px */
var LEAN = 0.18;
var LEAN_MAX = 9;
/** A quick tap still goes in for this long, in ms, so it shows */
var SHORTEST = 90;
/** Attributes for an element that gives way when it is pressed. Leave them off while it is disabled or loading. */
export function pressable(kind) {
    var _a;
    return _a = {}, _a[ATTRIBUTE] = kind !== null && kind !== void 0 ? kind : '', _a;
}
// On the window, so that two copies of the package on a page share one set of listeners and what they know
var KEY = '__osPress';
var shared = function () { var _a; var _b; return ((_a = (_b = window)[KEY]) !== null && _a !== void 0 ? _a : (_b[KEY] = { presses: new WeakMap(), lastPoint: null })); };
var current = null;
var draw = function (press) {
    var _a = press.at, pressed = _a[0], x = _a[1], y = _a[2];
    var scale = 1 - (1 - press.depth) * pressed;
    // Shrinking around the point pressed, said as a move and a scale so the element keeps its own transform origin
    var dx = x + press.point[0] * (1 - scale);
    var dy = y + press.point[1] * (1 - scale);
    press.held.set("translate(".concat(dx, "px, ").concat(dy, "px) scale(").concat(scale, ")"));
};
var start = function (el, at, by) {
    var _a, _b;
    release();
    var presses = shared().presses;
    var before = presses.get(el);
    (_a = before === null || before === void 0 ? void 0 : before.run) === null || _a === void 0 ? void 0 : _a.stop();
    clearTimeout(before === null || before === void 0 ? void 0 : before.timer);
    before === null || before === void 0 ? void 0 : before.held.clear();
    var box = el.getBoundingClientRect();
    // The app may have scaled the element: the layer works in its own px, not the window's
    var zoom = box.width / el.offsetWidth || 1;
    var x = at ? at.x : box.left + box.width / 2;
    var y = at ? at.y : box.top + box.height / 2;
    var _c = getComputedStyle(el).transformOrigin.split(' ').map(parseFloat), originX = _c[0], originY = _c[1];
    var kind = el.getAttribute(ATTRIBUTE);
    var press = {
        el: el,
        at: [0, 0, 0],
        speed: (_b = before === null || before === void 0 ? void 0 : before.speed) !== null && _b !== void 0 ? _b : [0, 0, 0],
        depth: kind === 'flat' ? SHALLOWEST : Math.min(SHALLOWEST, Math.max(DEEPEST, 1 - INSET / el.offsetWidth)),
        point: [(x - box.left) / zoom - originX, (y - box.top) / zoom - originY],
        held: layer(el),
        began: performance.now(),
    };
    if (before) {
        // Caught on its way back: start where it is seen, though the point pressed is a new one
        var _d = before.at, pressed_1 = _d[0], leanX = _d[1], leanY = _d[2];
        var lost = (1 - press.depth) * pressed_1;
        press.at = [pressed_1, leanX + (before.point[0] - press.point[0]) * lost, leanY + (before.point[1] - press.point[1]) * lost];
    }
    presses.set(el, press);
    var hold = __assign(__assign({ press: press }, by), { x: x, y: y, lean: kind === 'lean' && !!at, leaned: false });
    current = hold;
    press.run = runSpring({
        from: press.at,
        velocity: press.speed,
        to: [1, 0, 0],
        spring: 'open',
        precision: 0.004,
        onFrame: function (now, speed) {
            // Once the pointer moves, it sets the lean
            press.at = hold.leaned ? [now[0], press.at[1], press.at[2]] : now;
            press.speed = hold.leaned ? [speed[0], 0, 0] : speed;
            draw(press);
        },
    });
};
var springBack = function (press) {
    var _a;
    (_a = press.run) === null || _a === void 0 ? void 0 : _a.stop();
    var end = function () {
        press.held.clear();
        shared().presses.delete(press.el);
    };
    // A part taken out of the page while it was held has nothing left to show
    if (!press.el.isConnected) {
        end();
        return;
    }
    press.run = runSpring({
        from: press.at,
        velocity: press.speed,
        to: [0, 0, 0],
        spring: 'press',
        precision: 0.004,
        onFrame: function (at, speed) {
            var _a;
            if (!press.el.isConnected) {
                (_a = press.run) === null || _a === void 0 ? void 0 : _a.stop();
                end();
                return;
            }
            press.at = at;
            press.speed = speed;
            draw(press);
        },
        onEnd: end,
    });
};
// `now` when the browser took the pointer, so the press should not show as one
var release = function (now) {
    if (now === void 0) { now = false; }
    if (!current)
        return;
    var press = current.press;
    current = null;
    var left = SHORTEST - (performance.now() - press.began);
    if (now || left <= 0 || prefersReducedMotion())
        springBack(press);
    else
        press.timer = setTimeout(springBack, left, press);
};
var pressed = function (target) {
    if (!(target instanceof Element))
        return null;
    var el = target.closest("[".concat(ATTRIBUTE, "]"));
    // A disabled control inside a linked card does not press the card
    var off = target.closest(':disabled, [aria-disabled="true"]');
    return el && !(off && el.contains(off)) ? el : null;
};
// The part a key presses: the focused one, or the one around or just inside a focused link (a linked Card or MenuItem).
// A key typed in something else inside a part is not a press of the part.
var pressedByKey = function (target) {
    if (!(target instanceof Element))
        return null;
    if (target.hasAttribute(ATTRIBUTE))
        return pressed(target);
    if (target.tagName !== 'A')
        return null;
    var inside = target.firstElementChild;
    if (inside === null || inside === void 0 ? void 0 : inside.hasAttribute(ATTRIBUTE))
        return pressed(inside);
    // Only a card is pressed by the link in it. A link at the end of a row is its own thing.
    var around = pressed(target);
    return (around === null || around === void 0 ? void 0 : around.getAttribute(ATTRIBUTE)) === 'flat' ? around : null;
};
/** The element's box as it is at rest, whatever press it or a part around it is in. For placing something beside it. */
export function restingBox(el) {
    var _a, _b;
    var presses = shared().presses;
    var held = [];
    for (var part = el.closest("[".concat(ATTRIBUTE, "]")); part; part = (_b = (_a = part.parentElement) === null || _a === void 0 ? void 0 : _a.closest("[".concat(ATTRIBUTE, "]"))) !== null && _b !== void 0 ? _b : null) {
        var press = presses.get(part);
        if (press)
            held.push(press);
    }
    held.forEach(function (press) { return press.held.clear(); });
    var box = el.getBoundingClientRect();
    held.forEach(draw);
    return box;
}
/** Where the last pointer press landed, from the top left of `within`. Null when it was elsewhere or a key came after it. */
export function pressPoint(within) {
    var lastPoint = shared().lastPoint;
    if (!lastPoint || !within.contains(lastPoint.target))
        return null;
    var box = restingBox(within);
    return { x: lastPoint.x - box.left, y: lastPoint.y - box.top };
}
var listen = function () {
    var on = function (type, handler) {
        return window.addEventListener(type, handler, { capture: true, passive: true });
    };
    on('pointerdown', function (e) {
        if (e.button !== 0)
            return;
        shared().lastPoint = { target: e.target, x: e.clientX, y: e.clientY };
        var el = pressed(e.target);
        if (el)
            start(el, { x: e.clientX, y: e.clientY }, { pointerId: e.pointerId });
    });
    on('pointermove', function (e) {
        if (!current || e.pointerId !== current.pointerId)
            return;
        // The button went up where the page could not see it
        if (e.pointerType === 'mouse' && e.buttons === 0) {
            release();
            return;
        }
        if (!current.lean || prefersReducedMotion())
            return;
        var follow = function (moved) { return Math.max(-LEAN_MAX, Math.min(LEAN_MAX, moved * LEAN)); };
        current.leaned = true;
        current.press.at = [current.press.at[0], follow(e.clientX - current.x), follow(e.clientY - current.y)];
        draw(current.press);
    });
    var lift = function (e) {
        if (e.pointerId === (current === null || current === void 0 ? void 0 : current.pointerId))
            release();
    };
    on('pointerup', lift);
    // The browser took the pointer, to scroll or to drag a link. Safari sends no pointercancel for a link, only dragstart.
    on('pointercancel', function (e) {
        if (e.pointerId === (current === null || current === void 0 ? void 0 : current.pointerId))
            release(true);
    });
    on('dragstart', function () { return release(true); });
    on('contextmenu', function () { return release(); });
    on('keydown', function (e) {
        shared().lastPoint = null;
        if (e.repeat || (e.key !== ' ' && e.key !== 'Enter'))
            return;
        var el = pressedByKey(e.target);
        if (el)
            start(el, null, { focus: e.target });
    });
    on('keyup', function () {
        if ((current === null || current === void 0 ? void 0 : current.pointerId) === undefined)
            release();
    });
    on('blur', function (e) {
        // Focus leaves a part held by a key, or the window itself loses it
        if (e.target === window || ((current === null || current === void 0 ? void 0 : current.pointerId) === undefined && e.target === (current === null || current === void 0 ? void 0 : current.focus)))
            release();
    });
};
if (typeof window !== 'undefined' && !(KEY in window)) {
    shared();
    listen();
}
