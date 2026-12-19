// Pages side by side in one box: the current one, and while it moves, the one beside it. They follow a finger, or slide
// when the index changes. Places are written to the elements, so a swipe renders nothing but the page that comes in.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { drag, ownsSwipe } from './drag';
import { mover } from './mover';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
/** A page let go past this much of the width, read this many seconds ahead, gives way to the one beside it */
var STEP_AT = 0.42;
var AHEAD = 0.18;
/** How much of a pull past the first or last page is followed */
var STRETCH = 0.35;
/** How long the parent has to change the index before the page goes back, in ms */
var ANSWER = 100;
/** The most speed a page keeps, as a share of the way left per second, so it never shows what is past it */
var FASTEST = 15;
export function usePages(props) {
    var latest = useRef(props);
    latest.current = props;
    var box = useState(function () {
        var current = props.index;
        var currentEl = null;
        // The page beside: its index, its side (1 is the end side), and its element once it is drawn
        var beside = null;
        var side = 1;
        var besideEl = null;
        var width = 0;
        var timer;
        var x = mover(function (at) {
            if (currentEl)
                currentEl.style.transform = at === 0 ? '' : "translateX(".concat(at, "px)");
            if (besideEl)
                besideEl.style.transform = "translateX(".concat(at + side * width, "px)");
        });
        var release = function () {
            if (!besideEl)
                return;
            var style = besideEl.style;
            style.position = style.top = style.left = style.width = style.transform = '';
            besideEl.removeAttribute('aria-hidden');
            besideEl.removeAttribute('inert');
            if (latest.current.hides)
                besideEl.hidden = true;
            besideEl = null;
        };
        var adopt = function () {
            var _a;
            var view = latest.current.view();
            var el = beside === null ? null : latest.current.page(beside);
            if (!view || !el || el === besideEl)
                return;
            release();
            besideEl = el;
            el.hidden = false;
            el.setAttribute('aria-hidden', 'true');
            el.setAttribute('inert', '');
            Object.assign(el.style, { position: 'absolute', top: '0', left: '0', width: '100%', transform: "translateX(".concat(x.at + side * width, "px)") });
            view.style.minHeight = "".concat(Math.max((_a = currentEl === null || currentEl === void 0 ? void 0 : currentEl.offsetHeight) !== null && _a !== void 0 ? _a : 0, el.offsetHeight), "px");
        };
        var setBeside = function (next, way) {
            var _a, _b;
            if (next === beside && (next === null || way === side))
                return;
            release();
            beside = next;
            side = way;
            (_b = (_a = latest.current).show) === null || _b === void 0 ? void 0 : _b.call(_a, next);
            adopt();
        };
        var hold = function () {
            var view = latest.current.view();
            if (!view)
                return;
            width = view.clientWidth;
            view.style.position = 'relative';
            view.style.overflow = 'hidden';
        };
        var rest = function () {
            setBeside(null, side);
            var view = latest.current.view();
            if (view)
                view.style.position = view.style.overflow = view.style.minHeight = '';
            if (currentEl)
                currentEl.style.transform = '';
        };
        var home = function () { return x.go(0, 'slide', { onEnd: rest }); };
        return {
            /** After each render */
            place: function () {
                var _a, _b;
                var _c = latest.current, index = _c.index, page = _c.page, slides = _c.slides;
                if (index === current) {
                    currentEl = page(index);
                    adopt();
                    return;
                }
                clearTimeout(timer);
                var way = Math.sign(index - current);
                var was = current;
                var speed = x.speed;
                x.stop();
                var before = page(was);
                var held = before === null || before === void 0 ? void 0 : before.contains(document.activeElement);
                hold();
                // Where the new page is now: it is beside already, or it comes in from its side
                var from = x.at + way * width;
                release();
                current = index;
                currentEl = page(index);
                beside = null;
                if (!before || !currentEl || width === 0 || (slides === null || slides === void 0 ? void 0 : slides()) === false) {
                    if (currentEl)
                        currentEl.hidden = false;
                    x.put(0);
                    rest();
                    (_b = (_a = latest.current).show) === null || _b === void 0 ? void 0 : _b.call(_a, null);
                    return;
                }
                beside = was;
                side = -way;
                adopt();
                x.put(from);
                // It may have been the page beside, which is hidden again as it is let go
                currentEl.hidden = false;
                if (held)
                    currentEl.focus({ preventScroll: true });
                x.go(0, 'slide', { velocity: Math.min(Math.abs(from) * FASTEST, Math.max(-Math.abs(from) * FASTEST, speed)), onEnd: rest });
            },
            listen: function (view) {
                var from = 0;
                var stop = drag(view, {
                    axis: 'x',
                    canStart: function (e) { var _a, _b; return e.pointerType !== 'mouse' && !ownsSwipe(e.target, view) && ((_b = (_a = latest.current).canSwipe) === null || _b === void 0 ? void 0 : _b.call(_a, e)) !== false; },
                    onStart: function () {
                        clearTimeout(timer);
                        x.stop();
                        from = x.at;
                        hold();
                    },
                    onMove: function (delta) {
                        var at = from + delta;
                        var way = at < 0 ? 1 : -1;
                        var next = beside !== null && way === side ? beside : current + way;
                        var there = next >= 0 && next < latest.current.count;
                        setBeside(there ? next : null, way);
                        x.put(there ? Math.max(-width, Math.min(width, at)) : at * STRETCH);
                    },
                    onEnd: function (_, velocity, cancelled) {
                        var _a;
                        var past = (_a = latest.current.past) !== null && _a !== void 0 ? _a : width * STEP_AT;
                        x.speed = velocity;
                        if (cancelled || beside === null || -side * (x.at + velocity * AHEAD) < past || -side * x.at <= 0) {
                            home();
                            return;
                        }
                        timer = setTimeout(function () {
                            x.speed = 0;
                            home();
                        }, ANSWER);
                        latest.current.onStep(beside);
                    },
                });
                return function () {
                    stop();
                    clearTimeout(timer);
                    x.stop();
                };
            },
        };
    })[0];
    useIsomorphicLayoutEffect(function () { return box.place(); });
    useEffect(function () {
        var view = latest.current.view();
        return view ? box.listen(view) : undefined;
    }, [box]);
}
