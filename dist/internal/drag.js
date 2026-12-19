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
// A press belongs to the innermost thing that can be dragged along an axis: a Switch inside a page that slides keeps its own
var claims = new WeakMap();
/**
 * Whether a sideways swipe that starts on `target` belongs to something inside `root`: a field, a slider, a player, a strip
 * that scrolls, a part that takes sideways touches itself (a map, a drawing, a carousel), or a Modal over the page
 */
export function ownsSwipe(target, root) {
    for (var el = target instanceof Element ? target : null; el && el !== root; el = el.parentElement) {
        if (el.matches('input, textarea, select, video, audio, [role="slider"], [aria-modal="true"]') || el.isContentEditable)
            return true;
        var _a = getComputedStyle(el), overflowX = _a.overflowX, overflowY = _a.overflowY, position = _a.position, touchAction = _a.touchAction;
        if (position === 'fixed')
            return true;
        if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(overflowX))
            return true;
        // A box that scrolls up and down says `pan-y` only to let the swipe through
        if (/none|pan-y|^pinch/.test(touchAction) && !/pan-x/.test(touchAction) && !(/pan-y/.test(touchAction) && /auto|scroll/.test(overflowY)))
            return true;
    }
    return false;
}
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
        var _a, _b, _c;
        allowClick === null || allowClick === void 0 ? void 0 : allowClick();
        if (stop || down.button !== 0 || (canStart === null || canStart === void 0 ? void 0 : canStart(down)) === false)
            return;
        if (!atEdge && axis === 'x' && down.pointerType === 'touch') {
            if (down.clientX < EDGE || down.clientX > window.innerWidth - EDGE)
                return;
            // Zoomed in, a finger looks around
            if (((_b = (_a = window.visualViewport) === null || _a === void 0 ? void 0 : _a.scale) !== null && _b !== void 0 ? _b : 1) > 1.01)
                return;
        }
        var claimed = (_c = claims.get(down)) !== null && _c !== void 0 ? _c : '';
        if (claimed.includes(axis))
            return;
        claims.set(down, claimed + axis);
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
            // The button went up where the page could not see it
            if (e.pointerType === 'mouse' && e.buttons === 0) {
                taken(e);
                return;
            }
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
            onMove(along(e) - origin, velocityAt(e.timeStamp), along(e));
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
        var taken = function (e) {
            if (e.defaultPrevented)
                return;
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
