import { prefersReducedMotion } from './reducedMotion';
// The same numbers as motion.spring in designTokens.js. CSS has them as --os-spring-*, for motion that starts from rest;
// this file is for motion that starts from a drag or is caught on its way. scripts/motion-core.test.js keeps them equal.
export var SPRINGS = {
    press: { stiffness: 420, damping: 17 },
    switch: { stiffness: 520, damping: 30 },
    settle: { stiffness: 380, damping: 27 },
    sheet: { stiffness: 260, damping: 26 },
    slide: { stiffness: 420, damping: 39 },
    zoom: { stiffness: 900, damping: 57 },
    open: { stiffness: 2200, damping: 84 },
};
/** Where a spring is, measured from its stop, and how fast it goes, `seconds` after it was let go. */
export function springAt(offset, velocity, name, seconds) {
    var _a = SPRINGS[name], stiffness = _a.stiffness, damping = _a.damping;
    var decay = damping / 2;
    var swing = Math.sqrt(stiffness - decay * decay);
    var side = (velocity + decay * offset) / swing;
    var fade = Math.exp(-decay * seconds);
    var cos = Math.cos(swing * seconds);
    var sin = Math.sin(swing * seconds);
    var x = fade * (offset * cos + side * sin);
    return [x, fade * swing * (side * cos - offset * sin) - decay * x];
}
/** Runs values to their stops from any place and speed. Under reduced motion they are there at once. */
export function runSpring(_a) {
    var from = _a.from, _b = _a.velocity, velocity = _b === void 0 ? from.map(function () { return 0; }) : _b, to = _a.to, spring = _a.spring, _c = _a.precision, precision = _c === void 0 ? 0.3 : _c, onFrame = _a.onFrame, onEnd = _a.onEnd;
    var frame = 0;
    var land = function () {
        onFrame(to, to.map(function () { return 0; }));
        onEnd === null || onEnd === void 0 ? void 0 : onEnd();
    };
    if (prefersReducedMotion()) {
        land();
        return { stop: function () { } };
    }
    var start;
    var step = function (now) {
        start !== null && start !== void 0 ? start : (start = now);
        var seconds = (now - start) / 1000;
        var at = from.map(function (value, i) { return springAt(value - to[i], velocity[i], spring, seconds); });
        if (at.every(function (_a) {
            var x = _a[0], v = _a[1];
            return Math.abs(x) < precision && Math.abs(v) < precision * 12;
        })) {
            land();
            return;
        }
        onFrame(at.map(function (_a, i) {
            var x = _a[0];
            return x + to[i];
        }), at.map(function (_a) {
            var v = _a[1];
            return v;
        }));
        // A frame may have stopped the run
        if (frame)
            frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return {
        stop: function () {
            cancelAnimationFrame(frame);
            frame = 0;
        },
    };
}
