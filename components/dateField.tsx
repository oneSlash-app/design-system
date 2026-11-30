'use client';
import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import TextField from './textField';
import IconButton from './iconButton';
import Popover from './popover';
import Calendar from './calendar';
import { Cluster } from './layout';
import { formatLong, readTyped, toTyped } from '../internal/date';

/** What `onChange` says besides the day: the text in the field, and why it is not a date, or `null` */
export interface DateFieldChange {
  text: string;
  error: string | null;
}

interface DateFieldProps {
  id: string;
  label?: string;
  /** The day as `'YYYY-MM-DD'`, or `''` for none. */
  value: string;
  /**
   * Called with `'YYYY-MM-DD'` when a good date is typed (on blur or Enter) or picked, and with `''` when the typed text
   * is empty or not a date that can be chosen. The second argument tells the two apart: `error` is `null` for an empty
   * field and for a good date, and the field's own message ('Enter a real date as MM/DD/YYYY.') for a date typed wrong
   * or out of range. A form blocks its submit while `error` is set.
   */
  onChange: (value: string, detail: DateFieldChange) => void;
  /** The first day that can be chosen, `'YYYY-MM-DD'`. */
  min?: string;
  /** The last day that can be chosen, `'YYYY-MM-DD'`. */
  max?: string;
  required?: boolean;
  disabled?: boolean;
  /** The caption under the field. Defaults to 'MM/DD/YYYY'. */
  helperText?: string;
  /** An error from the form, such as a required field left empty. While set it replaces the field's own messages. */
  errorText?: string;
  /** Show the 'Choose date' button that opens a Calendar. Turn it off for a date far away, such as a date of birth. */
  calendar?: boolean;
  /** Id of the element that describes the field. Read after the field's own helper or error text. */
  'aria-describedby'?: string;
}

const labelClass = 'mb-1 text-body2 text-fg-secondary';

// A date typed as MM/DD/YYYY, or picked from a Calendar in a Popover. The text stays as typed until the
// field loses focus or Enter is pressed; then it is read, and a date that is not real or not in range says why.
export default function DateField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  required = false,
  disabled = false,
  helperText = 'MM/DD/YYYY',
  errorText,
  calendar = true,
  'aria-describedby': ariaDescribedBy,
}: DateFieldProps) {
  const [text, setText] = useState(value ? toTyped(value) : '');
  const [ownError, setOwnError] = useState('');
  const [open, setOpen] = useState(false);
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  // The last value this field reported, so a value from outside can be told apart from our own
  const reported = useRef(value);

  useEffect(() => {
    if (value === reported.current) return;
    reported.current = value;
    setText(value ? toTyped(value) : '');
    setOwnError('');
  }, [value]);

  const report = (next: string, detail: DateFieldChange) => {
    reported.current = next;
    onChange(next, detail);
  };

  const commit = () => {
    const read = readTyped(text, min, max);
    setOwnError(read.error ?? '');
    if (read.value) setText(read.text);
    report(read.value, { text: read.text, error: read.error });
  };

  const pick = (day: string) => {
    setText(toTyped(day));
    setOwnError('');
    report(day, { text: toTyped(day), error: null });
    setOpen(false);
    button?.focus();
  };

  const shownError = errorText || ownError;

  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  // With the calendar button, the helper or error line is drawn under the whole row, not under the input. It then has
  // the row's width, so a helper that fits on one line where the error does keeps the Buttons below from moving.
  const ownDescription = shownError ? errorId : helperText ? helperId : undefined;

  const field = calendar ? (
    <TextField
      id={id}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === 'Enter') commit(); }}
      required={required}
      disabled={disabled}
      autoComplete="off"
      aria-invalid={!!shownError}
      aria-describedby={[ownDescription, ariaDescribedBy].filter(Boolean).join(' ') || undefined}
    />
  ) : (
    <TextField
      id={id}
      label={label}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === 'Enter') commit(); }}
      required={required}
      disabled={disabled}
      error={!!shownError}
      errorText={shownError}
      helperText={helperText}
      autoComplete="off"
      aria-describedby={ariaDescribedBy}
    />
  );

  if (!calendar) return field;

  return (
    <div className="flex flex-col w-full">
      {label && (
        <label htmlFor={id} className={labelClass}>
          {label}{required && <span className="text-error-text ml-0.5">*</span>}
        </label>
      )}
      {/* The button lines up with the input (both 40px); the helper or error text sits under the whole row */}
      <Cluster gap="small" align="start">
        <div className="flex-1 min-w-0">{field}</div>
        <IconButton
          ref={setButton as React.Ref<HTMLButtonElement | HTMLAnchorElement>}
          id={`${id}-choose`}
          color="iconOnly"
          state={disabled ? 'disabled' : 'enabled'}
          size="large"
          icon={CalendarDays}
          ariaLabel={value ? `Choose date, ${formatLong(value)}` : 'Choose date'}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        />
      </Cluster>
      {shownError ? (
        <p id={errorId} className="mt-1 text-error-text text-body2">
          {shownError}
        </p>
      ) : (
        helperText && (
          <p id={helperId} className="mt-1 text-fg-secondary text-body2">
            {helperText}
          </p>
        )
      )}
      <Popover id={`${id}-popover`} anchorEl={button} open={open} onClose={() => setOpen(false)} returnFocus aria-label={label || 'Choose date'}>
        <Calendar id={`${id}-calendar`} value={value} min={min} max={max} aria-label={label || 'Choose date'} autoFocus onChange={pick} />
      </Popover>
    </div>
  );
}
