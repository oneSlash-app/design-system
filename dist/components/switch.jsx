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
import React, { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { drag } from '../internal/drag';
import { layer } from '../internal/layer';
import { runSpring } from '../internal/spring';
import { nextSwitchValue } from '../internal/switch';
import { focusRing, stateTransition } from './sharedStyles';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
/** How far the knob goes from off to on, in px: `translate-x-4`, which is 1rem */
var travel = function () { return parseFloat(getComputedStyle(document.documentElement).fontSize); };
/** How far past an end a held knob can be pulled */
var GIVE = 1.6;
/** How far ahead a flick is read, in seconds */
var FLICK = 0.06;
/** The fastest it can be thrown, in travels per second */
var FASTEST = 14;
/** How long the parent has to take a dragged change before the knob goes back, in ms */
var ANSWER = 100;
var clamp = function (value, min, max) { return Math.min(max, Math.max(min, value)); };
// The knob's motion. `checked` decides where the knob rests (a class), and this moves it away from there: under a finger,
// and back on a spring. It is written to the element, not to state, so a drag renders nothing.
function useKnob(checked, canChange, onChange) {
    var track = useRef(null);
    var knob = useRef(null);
    var latest = useRef({ checked: checked, canChange: canChange, onChange: onChange });
    var motion = useRef({ offset: 0, speed: 0 });
    var draw = function (offset) {
        var _a;
        var m = motion.current;
        m.offset = offset;
        (_a = m.held) !== null && _a !== void 0 ? _a : (m.held = layer(knob.current));
        m.held.set("translateX(".concat(offset, "px)"));
    };
    var rest = function () {
        var _a;
        var m = motion.current;
        (_a = m.run) === null || _a === void 0 ? void 0 : _a.stop();
        clearTimeout(m.timer);
        m.run = runSpring({
            from: [m.offset],
            velocity: [m.speed],
            to: [0],
            spring: 'switch',
            precision: 0.05,
            onFrame: function (_a, _b) {
                var offset = _a[0];
                var speed = _b[0];
                draw(offset);
                m.speed = speed;
            },
            onEnd: function () { var _a; return (_a = m.held) === null || _a === void 0 ? void 0 : _a.clear(); },
        });
    };
    // The class has moved the knob to its new place: start from where it was seen
    useIsomorphicLayoutEffect(function () {
        if (latest.current.checked === checked)
            return;
        latest.current.checked = checked;
        draw(motion.current.offset + (checked ? -travel() : travel()));
        // A change while the knob is held leaves it in the hand
        if (!motion.current.dragging)
            rest();
    }, [checked]);
    useIsomorphicLayoutEffect(function () {
        latest.current = __assign(__assign({}, latest.current), { canChange: canChange, onChange: onChange });
    });
    useEffect(function () {
        var m = motion.current;
        var from = 0;
        var began = false;
        var home = function () { return (latest.current.checked ? travel() : 0); };
        var stop = drag(track.current, {
            axis: 'x',
            atEdge: true,
            canStart: function () { return latest.current.canChange(); },
            onStart: function () {
                var _a;
                (_a = m.run) === null || _a === void 0 ? void 0 : _a.stop();
                clearTimeout(m.timer);
                m.speed = 0;
                m.dragging = true;
                began = latest.current.checked;
                from = home() + m.offset;
            },
            onMove: function (delta) { return draw(clamp(from + delta, -GIVE, travel() + GIVE) - home()); },
            onEnd: function (_, velocity, cancelled) {
                var fastest = FASTEST * travel();
                m.dragging = false;
                m.speed = clamp(velocity, -fastest, fastest);
                var next = home() + m.offset + velocity * FLICK > travel() / 2;
                // When the app changed it during the drag, a knob left where it started asks for nothing
                if (cancelled || next === latest.current.checked || next === began || !latest.current.canChange()) {
                    rest();
                    return;
                }
                m.timer = setTimeout(rest, ANSWER);
                latest.current.onChange(next);
            },
        });
        return function () {
            var _a, _b;
            stop();
            (_a = m.run) === null || _a === void 0 ? void 0 : _a.stop();
            clearTimeout(m.timer);
            (_b = m.held) === null || _b === void 0 ? void 0 : _b.clear();
            m.held = undefined;
            m.offset = 0;
            m.dragging = false;
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    return { track: track, knob: knob };
}
/** A settings row with an on/off switch at the right. A press, a drag of the knob, Space and Enter toggle it. */
export default function Switch(_a) {
    var id = _a.id, checked = _a.checked, onChange = _a.onChange, label = _a.label, description = _a.description, _b = _a.disabled, disabled = _b === void 0 ? false : _b, _c = _a.busy, busy = _c === void 0 ? false : _c, error = _a.error, ariaLabel = _a["aria-label"];
    var generatedId = useId();
    var switchId = id !== null && id !== void 0 ? id : generatedId;
    var descriptionId = "".concat(switchId, "-description");
    var errorId = "".concat(switchId, "-error");
    var describedBy = [description ? descriptionId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
    var handleClick = function () {
        var next = nextSwitchValue({ checked: checked, busy: busy, disabled: disabled });
        if (next !== undefined)
            onChange(next);
    };
    var _d = useKnob(checked, function () { return !busy && !disabled; }, onChange), trackRef = _d.track, knobRef = _d.knob;
    var track = disabled
        ? checked
            ? 'bg-fg-disabled border-transparent'
            : 'border-fg-disabled'
        : checked
            ? 'bg-accent-main border-transparent'
            : 'border-fg-secondary';
    var thumb = disabled
        ? checked
            ? 'bg-fg-contrast'
            : 'bg-fg-disabled'
        : checked
            ? 'bg-accent-contrast'
            : 'bg-fg-secondary';
    // The spinner takes the color of the track behind the thumb
    var spinner = checked && !disabled ? 'text-accent-main' : 'text-background-default';
    return (<div className="flex flex-col w-full">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col min-w-0">
          {label && (<label htmlFor={switchId} className={"text-body1 ".concat(disabled ? 'text-fg-disabled cursor-not-allowed' : 'text-fg-primary cursor-pointer')}>
              {label}
            </label>)}
          {description && (<p id={descriptionId} className={"text-body2 ".concat(disabled ? 'text-fg-disabled' : 'text-fg-secondary')}>
              {description}
            </p>)}
        </div>
        <button ref={trackRef} type="button" role="switch" id={switchId} aria-checked={checked} aria-label={ariaLabel} aria-describedby={describedBy} aria-invalid={error ? true : undefined} aria-busy={busy || undefined} disabled={disabled} onClick={handleClick} className={"relative flex flex-shrink-0 items-center w-10 h-6 px-0.5 touch-pan-y rounded-full border-2 ".concat(stateTransition, " ").concat(focusRing, " ").concat(track, " ").concat(disabled ? 'cursor-not-allowed' : busy ? 'cursor-wait' : 'cursor-pointer')}>
          <span ref={knobRef} aria-hidden="true" className={"flex items-center justify-center w-4 h-4 rounded-full ".concat(thumb, " ").concat(checked ? 'translate-x-4' : 'translate-x-0')}>
            {busy && (
        // A spinner keeps turning under reduced motion, as LoadingSmall does: a still ring reads as stuck
        <span className={"w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin ".concat(spinner)}/>)}
          </span>
        </button>
      </div>
      {error && (<p id={errorId} className="mt-1 text-error-text text-body2">
          {error}
        </p>)}
    </div>);
}
export { Switch };
