'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import useReducedMotion from './useReducedMotion';
var SHORTEST = 6000;
/**
 * Moves through `count` steps on a timer, for a product demo that plays by itself.
 * It starts stopped on the server, while hydrating and with reduced motion, so it never moves before the browser says it may.
 * Pointer over or focus inside the area with `holdProps` holds the timer without changing `playing`.
 * `setIndex` picks a step and pauses, and `toggle` is for the 'Pause'/'Play' Button, which comes first.
 */
export default function useAutoAdvance(count, options) {
    var _a;
    if (options === void 0) { options = {}; }
    var wait = Math.max((_a = options.interval) !== null && _a !== void 0 ? _a : SHORTEST, SHORTEST);
    var reduced = useReducedMotion();
    var _b = useState(0), step = _b[0], setStep = _b[1];
    // null until the visitor presses 'Pause', 'Play' or a step; their choice then stands
    var _c = useState(null), choice = _c[0], setChoice = _c[1];
    var _d = useState(false), hovered = _d[0], setHovered = _d[1];
    var _e = useState(false), focused = _e[0], setFocused = _e[1];
    // Bumped to wait one more step while focus is still inside
    var _f = useState(0), rearm = _f[0], setRearm = _f[1];
    var area = useRef(null);
    // Fewer steps than before: stay on the last one
    if (step > 0 && step >= count)
        setStep(Math.max(count - 1, 0));
    var index = Math.min(step, Math.max(count - 1, 0));
    var playing = choice !== null && choice !== void 0 ? choice : (!options.paused && !reduced);
    // Focus is checked when the step is due, not trusted from the last blur: a focused element that is
    // removed from the page sends no blur, and the hold would never end.
    useEffect(function () {
        if (!playing || hovered || count < 2)
            return;
        var timer = setTimeout(function () {
            var _a;
            if (focused && ((_a = area.current) === null || _a === void 0 ? void 0 : _a.contains(document.activeElement))) {
                setRearm(function (n) { return n + 1; });
                return;
            }
            setFocused(false);
            setStep(function (i) { return (i + 1) % count; });
        }, wait);
        return function () { return clearTimeout(timer); };
    }, [playing, hovered, focused, rearm, count, wait, index]);
    var setIndex = useCallback(function (i) {
        setStep(i);
        setChoice(false);
    }, []);
    var toggle = useCallback(function () { return setChoice(!playing); }, [playing]);
    var holdProps = {
        onPointerEnter: function () { return setHovered(true); },
        onPointerLeave: function () { return setHovered(false); },
        onFocus: function (e) {
            area.current = e.currentTarget;
            setFocused(true);
        },
        onBlur: function (e) {
            if (!e.currentTarget.contains(e.relatedTarget))
                setFocused(false);
        },
    };
    return { index: index, setIndex: setIndex, playing: playing, toggle: toggle, holdProps: holdProps };
}
