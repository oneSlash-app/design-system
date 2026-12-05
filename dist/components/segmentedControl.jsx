'use client';
import React, { useRef } from 'react';
import { SlidingPill, segmentDisabledIdleClasses, segmentDisabledSelectedClasses, segmentIdleClasses, segmentItemClasses, segmentSelectedClasses, segmentSizes, segmentTrackClasses, segmentTrackStyle, useSlidingIndicator, } from './slidingIndicator';
/**
 * A row of options that sets one value on the same page, with the look of `TabsContainer fill`.
 * Use tabs to switch panels and this to change a value. Arrow keys move and select; only the
 * selected option is in the tab order.
 */
export default function SegmentedControl(_a) {
    var options = _a.options, value = _a.value, onChange = _a.onChange, ariaLabel = _a["aria-label"], _b = _a.size, size = _b === void 0 ? 'medium' : _b, _c = _a.width, width = _c === void 0 ? 'fill' : _c, _d = _a.disabled, disabled = _d === void 0 ? false : _d;
    var _e = useSlidingIndicator(options), containerRef = _e.containerRef, indicator = _e.indicator;
    var refs = useRef([]);
    var sizeClasses = segmentSizes[size];
    var selectedIndex = options.findIndex(function (o) { return o.value === value; });
    // With no match the first option is the way in
    var tabStop = selectedIndex === -1 ? 0 : selectedIndex;
    var move = function (to) {
        var _a;
        (_a = refs.current[to]) === null || _a === void 0 ? void 0 : _a.focus();
        onChange(options[to].value);
    };
    var handleKeyDown = function (e) {
        var current = refs.current.findIndex(function (el) { return el === document.activeElement; });
        if (current === -1 || options.length === 0)
            return;
        var last = options.length - 1;
        var next = {
            ArrowRight: current === last ? 0 : current + 1,
            ArrowDown: current === last ? 0 : current + 1,
            ArrowLeft: current === 0 ? last : current - 1,
            ArrowUp: current === 0 ? last : current - 1,
            Home: 0,
            End: last,
        }[e.key];
        if (next === undefined)
            return;
        e.preventDefault();
        move(next);
    };
    return (<div ref={containerRef} role="radiogroup" aria-label={ariaLabel} aria-disabled={disabled || undefined} onKeyDown={handleKeyDown} className={segmentTrackClasses(width === 'fill', options.length > 0)} style={segmentTrackStyle}>
      <SlidingPill indicator={indicator} disabled={disabled}/>
      {options.map(function (option, i) {
            var selected = i === selectedIndex;
            return (<button key={option.value} ref={function (el) {
                    refs.current[i] = el;
                }} type="button" role="radio" aria-checked={selected} tabIndex={i === tabStop ? 0 : -1} disabled={disabled || undefined} data-tab-selected={selected} onClick={function () { return onChange(option.value); }} className={segmentItemClasses(width === 'fill', sizeClasses.tab, disabled
                    ? (selected ? segmentDisabledSelectedClasses : segmentDisabledIdleClasses)
                    : (selected ? segmentSelectedClasses : segmentIdleClasses), disabled)}>
            <div className={"flex flex-col text-center ".concat(sizeClasses.label)}>
              <span className="whitespace-nowrap">{option.label}</span>
            </div>
          </button>);
        })}
    </div>);
}
export { SegmentedControl };
