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
/** Attributes for an element that gives way when it is pressed. Leave them off while it is disabled or loading. */
export function pressable(kind) {
    var _a;
    return _a = {}, _a[ATTRIBUTE] = kind !== null && kind !== void 0 ? kind : '', _a;
}
var presses = new WeakMap();
var current = null;
var lastPoint = null;
var draw = function (press) {
    var _a = press.at, pressed = _a[0], x = _a[1], y = _a[2];
    var scale = 1 - (1 - press.depth) * pressed;
    // Shrinking around the point pressed, said as a move and a scale so the element keeps its own transform origin
    var dx = x + press.point[0] * (1 - scale);
    var dy = y + press.point[1] * (1 - scale);
    press.held.set("translate(".concat(dx, "px, ").concat(dy, "px) scale(").concat(scale, ")"));
};
var start = function (el, at, pointerId) {
    var _a, _b, _c;
    release();
    var before = presses.get(el);
    (_a = before === null || before === void 0 ? void 0 : before.run) === null || _a === void 0 ? void 0 : _a.stop();
    before === null || before === void 0 ? void 0 : before.held.clear();
    var box = el.getBoundingClientRect();
    var x = at ? at.x : box.left + box.width / 2;
    var y = at ? at.y : box.top + box.height / 2;
    var _d = getComputedStyle(el).transformOrigin.split(' ').map(parseFloat), originX = _d[0], originY = _d[1];
    var kind = el.getAttribute(ATTRIBUTE);
    var press = {
        el: el,
        at: (_b = before === null || before === void 0 ? void 0 : before.at) !== null && _b !== void 0 ? _b : [0, 0, 0],
        speed: (_c = before === null || before === void 0 ? void 0 : before.speed) !== null && _c !== void 0 ? _c : [0, 0, 0],
        depth: kind === 'flat' ? SHALLOWEST : Math.min(SHALLOWEST, Math.max(DEEPEST, 1 - INSET / box.width)),
        point: [x - box.left - originX, y - box.top - originY],
        held: layer(el),
    };
    presses.set(el, press);
    current = { press: press, pointerId: pointerId, x: x, y: y, lean: kind === 'lean' && !!at };
    // The lean is left out: the pointer sets it
    press.run = runSpring({
        from: [press.at[0]],
        to: [1],
        spring: 'open',
        precision: 0.004,
        onFrame: function (_a, _b) {
            var value = _a[0];
            var speed = _b[0];
            press.at[0] = value;
            press.speed[0] = speed;
            draw(press);
        },
    });
};
var release = function () {
    var _a;
    if (!current)
        return;
    var press = current.press;
    current = null;
    (_a = press.run) === null || _a === void 0 ? void 0 : _a.stop();
    press.run = runSpring({
        from: press.at,
        velocity: press.speed,
        to: [0, 0, 0],
        spring: 'press',
        precision: 0.004,
        onFrame: function (at, speed) {
            press.at = at;
            press.speed = speed;
            draw(press);
        },
        onEnd: function () {
            press.held.clear();
            presses.delete(press.el);
        },
    });
};
var pressed = function (target) {
    var el = target instanceof Element ? target.closest("[".concat(ATTRIBUTE, "]")) : null;
    return el && !el.matches(':disabled') ? el : null;
};
/** Where the last pointer press landed, from the top left of `within`. Null when it was elsewhere or a key came after it. */
export function pressPoint(within) {
    if (!lastPoint || !within.contains(lastPoint.target))
        return null;
    var box = within.getBoundingClientRect();
    return { x: lastPoint.x - box.left, y: lastPoint.y - box.top };
}
var listen = function () {
    var on = function (type, handler) {
        return window.addEventListener(type, handler, { capture: true, passive: true });
    };
    on('pointerdown', function (e) {
        if (e.button !== 0)
            return;
        lastPoint = { target: e.target, x: e.clientX, y: e.clientY };
        var el = pressed(e.target);
        if (el)
            start(el, { x: e.clientX, y: e.clientY }, e.pointerId);
    });
    on('pointermove', function (e) {
        if (!(current === null || current === void 0 ? void 0 : current.lean) || e.pointerId !== current.pointerId || prefersReducedMotion())
            return;
        var follow = function (moved) { return Math.max(-LEAN_MAX, Math.min(LEAN_MAX, moved * LEAN)); };
        current.press.at[1] = follow(e.clientX - current.x);
        current.press.at[2] = follow(e.clientY - current.y);
        draw(current.press);
    });
    var lift = function (e) {
        if (e.pointerId === (current === null || current === void 0 ? void 0 : current.pointerId))
            release();
    };
    on('pointerup', lift);
    // The browser took the pointer, to scroll or to drag a link
    on('pointercancel', lift);
    on('contextmenu', release);
    on('keydown', function (e) {
        lastPoint = null;
        if (e.repeat || (e.key !== ' ' && e.key !== 'Enter'))
            return;
        var el = pressed(e.target);
        // A key typed in something inside the part is not a press of the part
        if (el && el === e.target)
            start(el, null);
    });
    on('keyup', function () {
        if ((current === null || current === void 0 ? void 0 : current.pointerId) === undefined)
            release();
    });
    on('blur', function (e) {
        // Focus leaves a part held by a key, or the window itself loses it
        if (e.target === window || ((current === null || current === void 0 ? void 0 : current.pointerId) === undefined && e.target === (current === null || current === void 0 ? void 0 : current.press.el)))
            release();
    });
};
// Once for the page, even with two copies of the package on it
var FLAG = '__osPress';
if (typeof window !== 'undefined' && !(FLAG in window)) {
    Object.defineProperty(window, FLAG, { value: true });
    listen();
}
