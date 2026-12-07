'use client';
import React, { useId } from 'react';
import { nextSwitchValue } from '../internal/switch';
import { focusRing, stateTransition } from './sharedStyles';

interface SwitchBaseProps {
  /** On the `<button>`. Defaults to a generated id. */
  id?: string;
  checked: boolean;
  /** Called with the value the press asks for. The Switch stays controlled: it shows `checked` until the parent changes it. */
  onChange: (next: boolean) => void;
  /** A line under the label. Tied to the switch with `aria-describedby`. */
  description?: string;
  disabled?: boolean;
  /** A change is being saved: the switch keeps its position, shows a spinner in the thumb and ignores presses. Set it from the parent while its request runs. */
  busy?: boolean;
  /** Shown under the row and tied to the switch. The parent sets it and puts `checked` back when a change fails. */
  error?: string;
}

// A visible label, or an `aria-label` when the row's text sits elsewhere
type SwitchProps = SwitchBaseProps &
  ({ label: string; 'aria-label'?: string } | { label?: undefined; 'aria-label': string });

/** A settings row with an on/off switch at the right. Space and Enter toggle it. */
export default function Switch({
  id,
  checked,
  onChange,
  label,
  description,
  disabled = false,
  busy = false,
  error,
  'aria-label': ariaLabel,
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const descriptionId = `${switchId}-description`;
  const errorId = `${switchId}-error`;
  const describedBy = [description ? descriptionId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;

  const handleClick = () => {
    const next = nextSwitchValue({ checked, busy, disabled });
    if (next !== undefined) onChange(next);
  };

  const track = disabled
    ? checked
      ? 'bg-fg-disabled border-transparent'
      : 'border-fg-disabled'
    : checked
      ? 'bg-accent-main border-transparent'
      : 'border-fg-secondary';
  const thumb = disabled
    ? checked
      ? 'bg-fg-contrast'
      : 'bg-fg-disabled'
    : checked
      ? 'bg-accent-contrast'
      : 'bg-fg-secondary';
  // The spinner takes the color of the track behind the thumb
  const spinner = checked && !disabled ? 'text-accent-main' : 'text-background-default';

  return (
    <div className="flex flex-col w-full">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col min-w-0">
          {label && (
            <label
              htmlFor={switchId}
              className={`text-body1 ${disabled ? 'text-fg-disabled cursor-not-allowed' : 'text-fg-primary cursor-pointer'}`}
            >
              {label}
            </label>
          )}
          {description && (
            <p id={descriptionId} className={`text-body2 ${disabled ? 'text-fg-disabled' : 'text-fg-secondary'}`}>
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          role="switch"
          id={switchId}
          aria-checked={checked}
          aria-label={ariaLabel}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          aria-busy={busy || undefined}
          disabled={disabled}
          onClick={handleClick}
          className={`relative flex flex-shrink-0 items-center w-10 h-6 px-0.5 rounded-full border-2 ${stateTransition} ${focusRing} ${track} ${
            disabled ? 'cursor-not-allowed' : busy ? 'cursor-wait' : 'cursor-pointer'
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex items-center justify-center w-4 h-4 rounded-full ${thumb} transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ${
              checked ? 'translate-x-4' : 'translate-x-0'
            }`}
          >
            {busy && (
              // A spinner keeps turning under reduced motion, as LoadingSmall does: a still ring reads as stuck
              <span
                className={`w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin ${spinner}`}
              />
            )}
          </span>
        </button>
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-error-text text-body2">
          {error}
        </p>
      )}
    </div>
  );
}

export { Switch };
