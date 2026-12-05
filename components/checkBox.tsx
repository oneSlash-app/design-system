'use client';
import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { popTransition, stateTransition } from './sharedStyles';

interface CheckboxProps {
  label?: string;
  secondLabel?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** On the `<input>`, so a `FormField` label can point at it */
  id?: string;
  /** Id of the element that describes the checkbox, e.g. help or error text */
  'aria-describedby'?: string;
  /** Names a checkbox that has no visible label, e.g. a row checkbox named for its row */
  'aria-label'?: string;
  /** Mixed state, e.g. the header checkbox of a partly selected list. Shows a dash. A press calls `onChange(true)` and stays mixed until the parent sets `checked`. Does nothing while `checked` */
  indeterminate?: boolean;
}

/** The ref reaches the `<input>`, so a page can move focus to it */
const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({
  label,
  secondLabel,
  checked = false,
  onChange,
  disabled = false,
  id,
  'aria-describedby': ariaDescribedBy,
  'aria-label': ariaLabel,
  indeterminate = false,
}, ref) {
  const [isChecked, setIsChecked] = useState(checked);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isMixed = indeterminate && !isChecked;
  const filled = isChecked || isMixed;

  // Follow the parent when it changes `checked` (e.g. resetting a form). Done while rendering, not in an
  // effect, so the box never paints the old value first
  const [lastChecked, setLastChecked] = useState(checked);
  if (checked !== lastChecked) {
    setLastChecked(checked);
    setIsChecked(checked);
  }

  // The DOM property is what browsers expose to assistive tech as mixed
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = isMixed;
  }, [isMixed]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    // While mixed, the parent decides: the box stays mixed until it sets `checked`
    if (isMixed) {
      event.target.indeterminate = true;
      onChange?.(event.target.checked);
      return;
    }
    setIsChecked(event.target.checked);
    onChange?.(event.target.checked);
  };

  return (
    <label className={`group relative flex items-start ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      {/* Native input keeps keyboard focus, Space to toggle and screen-reader semantics */}
      <input
        type="checkbox"
        ref={(el) => {
          inputRef.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        id={id}
        aria-describedby={ariaDescribedBy}
        aria-label={ariaLabel}
        data-indeterminate={isMixed ? 'true' : undefined}
        className="peer sr-only"
        checked={isChecked}
        disabled={disabled}
        onChange={handleChange}
      />
      <span
        className={`relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full ${stateTransition}
          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary
          ${disabled ? '' : 'group-hover:bg-action-selected'}`}
      >
        {/* Checkbox */}
        <span
          className={`relative w-4 h-4 border-2 rounded ${stateTransition} ${
            disabled
              ? filled
                ? 'bg-fg-disabled border-transparent'
                : 'border-fg-disabled'
              : filled
                ? 'bg-fg-primary border-transparent'
                : 'border-fg-secondary'
          } flex items-center justify-center`}
        >
          {/* Always rendered so the tick can scale in and out. The dash takes its place while mixed */}
          <svg
            className={`w-3 h-3 text-fg-contrast ${popTransition} ${filled ? 'scale-100' : 'scale-0'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 12 12"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden
          >
            <path strokeWidth="2" d={isMixed ? 'M2 6h8' : 'M1 6l4 3 6-7'} />
          </svg>
        </span>
      </span>
      {(label || secondLabel) && (
        <span className="flex flex-col ml-2">
          {label && (
            <span
              className={`text-body1 ${
                disabled
                  ? 'text-fg-disabled'
                  : 'text-fg-primary'
              }`}
            >
              {label}
            </span>
          )}
          {secondLabel && (
            <span
              className={`text-body2 opacity-70 ${
                disabled
                  ? 'text-fg-disabled'
                  : 'text-fg-primary'
              }`}
            >
              {secondLabel}
            </span>
          )}
        </span>
      )}
    </label>
  );
});

export default Checkbox;
