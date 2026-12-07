'use client';
import React, { useId } from 'react';
import { nextSwitchValue } from '../internal/switch';
import { focusRing, stateTransition } from './sharedStyles';
/** A settings row with an on/off switch at the right. Space and Enter toggle it. */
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
        <button type="button" role="switch" id={switchId} aria-checked={checked} aria-label={ariaLabel} aria-describedby={describedBy} aria-invalid={error ? true : undefined} aria-busy={busy || undefined} disabled={disabled} onClick={handleClick} className={"relative flex flex-shrink-0 items-center w-10 h-6 px-0.5 rounded-full border-2 ".concat(stateTransition, " ").concat(focusRing, " ").concat(track, " ").concat(disabled ? 'cursor-not-allowed' : busy ? 'cursor-wait' : 'cursor-pointer')}>
          <span aria-hidden="true" className={"flex items-center justify-center w-4 h-4 rounded-full ".concat(thumb, " transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ").concat(checked ? 'translate-x-4' : 'translate-x-0')}>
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
