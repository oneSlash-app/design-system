// Dragging with a mouse, a finger or a pen, along one axis.
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
/** How far the pointer moves before a press becomes a drag */
var START = 6;
/** The end of the drag that its speed is read from, in ms */
var RECENT = 90;
/** A sideways touch this near the window's side belongs to the phone's own back swipe */
var EDGE = 24;
/** A touch can send its click late. After this it is a new one. */
var CLICK_AFTER = 400;
/** Returns a function that stops listening. The element needs a `touch-action` that leaves this axis to the page's code. */
export function drag(el, _a) {
    var axis = _a.axis, _b = _a.atEdge, atEdge = _b === void 0 ? false : _b, canStart = _a.canStart, onStart = _a.onStart, onMove = _a.onMove, onEnd = _a.onEnd;
    var stop = null;
    var allowClick = null;
    // The click that a browser sends when the drag ends. One from a key or a screen reader has no detail, and passes.
    var stopClick = function () {
        var onClick = function (e) {
            if (e.detail === 0 || !el.contains(e.target))
                return;
            e.preventDefault();
            e.stopPropagation();
            allowClick === null || allowClick === void 0 ? void 0 : allowClick();
        };
        var timer = setTimeout(function () { return allowClick === null || allowClick === void 0 ? void 0 : allowClick(); }, CLICK_AFTER);
        window.addEventListener('click', onClick, { capture: true });
        allowClick = function () {
            clearTimeout(timer);
            window.removeEventListener('click', onClick, { capture: true });
            allowClick = null;
        };
    };
    var onDown = function (down) {
        allowClick === null || allowClick === void 0 ? void 0 : allowClick();
        if (stop || down.button !== 0 || (canStart === null || canStart === void 0 ? void 0 : canStart(down)) === false)
            return;
        if (!atEdge && axis === 'x' && down.pointerType === 'touch' && (down.clientX < EDGE || down.clientX > window.innerWidth - EDGE))
            return;
        var along = function (e) { return (axis === 'x' ? e.clientX : e.clientY); };
        var across = function (e) { return (axis === 'x' ? e.clientY : e.clientX); };
        var origin = 0;
        var dragging = false;
        var recent = [[down.timeStamp, along(down)]];
        var velocityAt = function (time) {
            var first = recent.find(function (_a) {
                var t = _a[0];
                return time - t <= RECENT;
            });
            var last = recent[recent.length - 1];
            return first ? (last[1] - first[1]) / (Math.max(16, time - first[0]) / 1000) : 0;
        };
        var move = function (e) {
            if (e.pointerId !== down.pointerId)
                return;
            if (!dragging) {
                var far = Math.abs(along(e) - along(down));
                var off = Math.abs(across(e) - across(down));
                if (Math.hypot(far, off) < START)
                    return;
                // Going the other way: the person is scrolling or selecting
                if (off > far) {
                    stop === null || stop === void 0 ? void 0 : stop();
                    return;
                }
                dragging = true;
                origin = along(e);
                recent.push([e.timeStamp, origin]);
                onStart === null || onStart === void 0 ? void 0 : onStart();
                return;
            }
            recent = __spreadArray(__spreadArray([], recent.filter(function (_a) {
                var t = _a[0];
                return e.timeStamp - t <= RECENT;
            }), true), [[e.timeStamp, along(e)]], false);
            onMove(along(e) - origin, velocityAt(e.timeStamp));
        };
        var end = function (e) {
            if (e.pointerId !== down.pointerId)
                return;
            stop === null || stop === void 0 ? void 0 : stop();
            if (!dragging)
                return;
            var cancelled = e.type === 'pointercancel';
            if (!cancelled)
                stopClick();
            onEnd(recent[recent.length - 1][1] - origin, cancelled ? 0 : velocityAt(e.timeStamp), cancelled);
        };
        // Something around the element is being dragged by the browser. Safari then sends no pointercancel.
        var taken = function () {
            stop === null || stop === void 0 ? void 0 : stop();
            if (dragging)
                onEnd(recent[recent.length - 1][1] - origin, 0, true);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', end);
        window.addEventListener('pointercancel', end);
        window.addEventListener('dragstart', taken);
        stop = function () {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', end);
            window.removeEventListener('pointercancel', end);
            window.removeEventListener('dragstart', taken);
            stop = null;
        };
    };
    el.addEventListener('pointerdown', onDown);
    return function () {
        el.removeEventListener('pointerdown', onDown);
        stop === null || stop === void 0 ? void 0 : stop();
        allowClick === null || allowClick === void 0 ? void 0 : allowClick();
    };
}
