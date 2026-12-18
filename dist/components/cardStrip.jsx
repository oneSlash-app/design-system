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
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from './button';
import useReducedMotion from './useReducedMotion';
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// The row moves left by one set of cards and one gap (--os-strip-set, measured), so it lands on the first copy and
// starts over with no jump. Enough copies follow to fill the viewport at the end of each loop. Before the first measure
// there is one copy, and the end padding equals the gap, so the keyframe's 50% fallback is one set too.
var row = 'flex w-max gap-large pr-large';
// The keyframe is behind motion-safe, so reduced motion never starts it. Ten seconds a card. Hover, focus inside the
// viewport and Pause hold it where it is. The group is the viewport only, so focus on the Pause Button does not hold it.
var move = 'motion-safe:[animation:os-strip-move_calc(var(--os-strip-cards)*10s)_linear_infinite] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] data-[paused=true]:[animation-play-state:paused]';
var item = 'w-[300px] md:w-[340px] shrink-0';
// Joins the class names that are set, so no stray spaces reach the markup
var cx = function () {
    var parts = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        parts[_i] = arguments[_i];
    }
    return parts.filter(Boolean).join(' ');
};
/**
 * A row of cards that moves slowly sideways and starts over, for a site's list of what a product does.
 * For cards, not quotes: a quote needs time to read, and a moving one is hard to read.
 * A 'Pause' Button comes first. Hover and focus inside the row hold it too.
 * The server sends a still row that scrolls sideways, and it stays still for a reader who asks for reduced motion.
 * Once the browser says motion is fine, the Button shows and the row moves, with copies of the cards after it
 * that a screen reader and Tab skip. The copies repeat the children as they are, so give the children no `id`.
 */
export default function CardStrip(_a) {
    var label = _a.label, children = _a.children, _b = _a.pauseLabel, pauseLabel = _b === void 0 ? 'Pause' : _b, _c = _a.playLabel, playLabel = _c === void 0 ? 'Play' : _c, _d = _a.className, className = _d === void 0 ? '' : _d;
    var moving = !useReducedMotion();
    var _e = useState(false), paused = _e[0], setPaused = _e[1];
    var _f = useState({ copies: 1, set: 0 }), fill = _f[0], setFill = _f[1];
    var listRef = useRef(null);
    var viewportRef = useRef(null);
    var buttonRef = useRef(null);
    var buttonHadFocus = useRef(false);
    var cards = React.Children.toArray(children);
    var n = cards.length;
    var copies = moving ? fill.copies : 0;
    // Read while the Button is still in the page: if reduced motion takes it away, focus moves to the row (below)
    if (typeof document !== 'undefined')
        buttonHadFocus.current = !!buttonRef.current && document.activeElement === buttonRef.current;
    // inert is set here, not as a prop, so React 18 and 19 write the same attribute. A layout effect runs before
    // the browser paints, so a copy is never reachable for a frame.
    useIsomorphicLayoutEffect(function () {
        var _a;
        (_a = listRef.current) === null || _a === void 0 ? void 0 : _a.querySelectorAll(':scope > li[aria-hidden="true"]').forEach(function (li) { return li.setAttribute('inert', ''); });
    });
    // One set is from the first card to the first copy. Enough copies to cover the viewport, so the row's end never shows.
    useIsomorphicLayoutEffect(function () {
        var list = listRef.current;
        var viewport = viewportRef.current;
        if (!moving || !list || !viewport || n === 0 || typeof ResizeObserver === 'undefined')
            return;
        var measure = function () {
            var items = list.children;
            if (!items[n])
                return;
            var set = items[n].offsetLeft - items[0].offsetLeft;
            if (set <= 0)
                return;
            var next = Math.max(1, Math.ceil(viewport.clientWidth / set));
            setFill(function (f) { return (f.copies === next && f.set === set ? f : { copies: next, set: set }); });
        };
        measure();
        var observer = new ResizeObserver(measure);
        observer.observe(viewport);
        observer.observe(list.children[0]);
        return function () { return observer.disconnect(); };
    }, [moving, n]);
    // The viewport clips, but it still scrolls to show a focused card. Back at the start once the strip moves again.
    useIsomorphicLayoutEffect(function () {
        if (moving && !paused && viewportRef.current)
            viewportRef.current.scrollLeft = 0;
    }, [moving, paused]);
    // Reduced motion took the Button away while it had focus: keep focus on the strip, not the page
    useIsomorphicLayoutEffect(function () {
        var _a;
        if (!moving && buttonHadFocus.current) {
            buttonHadFocus.current = false;
            (_a = viewportRef.current) === null || _a === void 0 ? void 0 : _a.focus();
        }
    }, [moving]);
    var leave = function (e) {
        if (moving && !e.currentTarget.contains(e.relatedTarget))
            e.currentTarget.scrollLeft = 0;
    };
    var style = __assign({ '--os-strip-cards': n }, (moving && fill.set > 0 && { '--os-strip-set': "".concat(fill.set, "px") }));
    return (<div className={cx('flex flex-col items-start gap-medium', className)}>
      {moving && (<Button ref={buttonRef} size="small" type="secondary" state="enabled" label={paused ? playLabel : pauseLabel} onClickButton={function () { return setPaused(function (p) { return !p; }); }}/>)}
      <div ref={viewportRef} onBlur={leave} role="region" aria-label={label} tabIndex={moving ? undefined : 0} className={moving ? 'group w-full overflow-hidden' : 'w-full overflow-x-auto'}>
        <ul ref={listRef} className={cx(row, moving && move)} style={style} data-paused={moving ? paused : undefined}>
          {cards.map(function (card, i) { return (<li key={"card-".concat(i)} className={item}>
              {card}
            </li>); })}
          {Array.from({ length: copies }, function (_, c) {
            return cards.map(function (card, i) { return (<li key={"copy-".concat(c, "-").concat(i)} aria-hidden="true" className={item}>
                {card}
              </li>); });
        })}
        </ul>
      </div>
    </div>);
}
export { CardStrip };
