'use client';
import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { popTransition, stateTransition } from './sharedStyles';
/** The ref reaches the `<input>`, so a page can move focus to it */
var Checkbox = forwardRef(function Checkbox(_a, ref) {
    var label = _a.label, secondLabel = _a.secondLabel, _b = _a.checked, checked = _b === void 0 ? false : _b, onChange = _a.onChange, _c = _a.disabled, disabled = _c === void 0 ? false : _c, id = _a.id, ariaDescribedBy = _a["aria-describedby"], ariaLabel = _a["aria-label"], _d = _a.indeterminate, indeterminate = _d === void 0 ? false : _d;
    var _e = useState(checked), isChecked = _e[0], setIsChecked = _e[1];
    var inputRef = useRef(null);
    var isMixed = indeterminate && !isChecked;
    var filled = isChecked || isMixed;
    // Follow the parent when it changes `checked` (e.g. resetting a form). Done while rendering, not in an
    // effect, so the box never paints the old value first
    var _f = useState(checked), lastChecked = _f[0], setLastChecked = _f[1];
    if (checked !== lastChecked) {
        setLastChecked(checked);
        setIsChecked(checked);
    }
    // The DOM property is what browsers expose to assistive tech as mixed
    useEffect(function () {
        if (inputRef.current)
            inputRef.current.indeterminate = isMixed;
    }, [isMixed]);
    var handleChange = function (event) {
        if (disabled)
            return;
        // While mixed, the parent decides: the box stays mixed until it sets `checked`
        if (isMixed) {
            event.target.indeterminate = true;
            onChange === null || onChange === void 0 ? void 0 : onChange(event.target.checked);
            return;
        }
        setIsChecked(event.target.checked);
        onChange === null || onChange === void 0 ? void 0 : onChange(event.target.checked);
    };
    return (<label className={"group relative flex items-start ".concat(disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>
      {/* Native input keeps keyboard focus, Space to toggle and screen-reader semantics */}
      <input type="checkbox" ref={function (el) {
            inputRef.current = el;
            if (typeof ref === 'function')
                ref(el);
            else if (ref)
                ref.current = el;
        }} id={id} aria-describedby={ariaDescribedBy} aria-label={ariaLabel} data-indeterminate={isMixed ? 'true' : undefined} className="peer sr-only" checked={isChecked} disabled={disabled} onChange={handleChange}/>
      <span className={"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full ".concat(stateTransition, "\n          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\n          ").concat(disabled ? '' : 'group-hover:bg-action-selected')}>
        {/* Checkbox */}
        <span className={"relative w-4 h-4 border-2 rounded ".concat(stateTransition, " ").concat(disabled
            ? filled
                ? 'bg-fg-disabled border-transparent'
                : 'border-fg-disabled'
            : filled
                ? 'bg-fg-primary border-transparent'
                : 'border-fg-secondary', " flex items-center justify-center")}>
          {/* Always rendered so the tick can scale in and out. The dash takes its place while mixed */}
          <svg className={"w-3 h-3 text-fg-contrast ".concat(popTransition, " ").concat(filled ? 'scale-100' : 'scale-0')} fill="none" stroke="currentColor" viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <path strokeWidth="2" d={isMixed ? 'M2 6h8' : 'M1 6l4 3 6-7'}/>
          </svg>
        </span>
      </span>
      {(label || secondLabel) && (<span className="flex flex-col ml-2">
          {label && (<span className={"text-body1 ".concat(disabled
                    ? 'text-fg-disabled'
                    : 'text-fg-primary')}>
              {label}
            </span>)}
          {secondLabel && (<span className={"text-body2 opacity-70 ".concat(disabled
                    ? 'text-fg-disabled'
                    : 'text-fg-primary')}>
              {secondLabel}
            </span>)}
        </span>)}
    </label>);
});
export default Checkbox;
