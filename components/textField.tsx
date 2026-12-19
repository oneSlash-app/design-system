'use client';
import React from 'react';
import { stateTransition } from './sharedStyles';

interface TextFieldProps extends Pick<React.AriaAttributes, 'aria-label' | 'aria-expanded' | 'aria-controls' | 'aria-activedescendant' | 'aria-autocomplete'> {
  id: string;
  label?: string;
  value: string;
  type?: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url' | 'search';
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit?: () => void; // Triggered on Ctrl+Enter or Cmd+Enter
  autoFocus?: boolean;
  multiline?: boolean;
  maxRows?: number;
  disabled?: boolean;
  /** Passed to the `<input>` or `<textarea>`: the text can be focused and selected but not changed. Keeps the normal colors, unlike `disabled`. `required` has no effect on a read-only field. */
  readOnly?: boolean;
  error?: boolean;
  /** Message shown under the field when `error` is true */
  errorText?: string;
  /** A caption under the field. Tied to the field with `aria-describedby`. While `error` is true the error text replaces it, so the error text should restate the rule. */
  helperText?: string;
  required?: boolean;
  size?: 'large' | 'medium' | 'small' | 'tiny';
  placeholder?: string;
  name?: string;
  /**
   * The phone keyboard to show, such as `numeric` for a one-time code that is digits only. Wins over the keyboard
   * `type` picks. Leave `type` as `text` for a code: `number` drops leading zeros and adds a spinner.
   */
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
  /** Browser autofill hint, e.g. "username" or "current-password". Defaults to "off". */
  autoComplete?: string;
  tabIndex?: number;
  /** Passed to the `<input>` or `<textarea>`: the browser stops typing at this many characters */
  maxLength?: number;
  /** Passed to the `<input>` or `<textarea>`: the browser blocks a form submit below this many characters */
  minLength?: number;
  /** Passed to the `<input>` or `<textarea>`. Left to the browser's default when not set. */
  spellCheck?: boolean;
  /** Id of the element that describes the field, e.g. a `FormField`'s help or error text. Read after the field's own helper text. */
  'aria-describedby'?: string;
  /** Marks the field invalid and draws the error border without the built-in error text, for a `FormField` that shows its own */
  'aria-invalid'?: boolean;
  /**
   * Passed to the `<input>` or `<textarea>`. `role="combobox"` with `aria-expanded`, `aria-controls`,
   * `aria-activedescendant` and `aria-autocomplete` makes a search field that drives a list below it, as in a quick
   * switcher. `aria-label` names a field that has no visible `label`, such as a search field.
   */
  role?: React.AriaRole;
}

/**
 * A ref lands on the `<input>`, or on the `<textarea>` when `multiline`, so a screen can move focus to the field,
 * for example after a button clears it. Focus moved this way is announced with the field's own name and description.
 */
const TextField: React.ForwardRefExoticComponent<TextFieldProps & React.RefAttributes<HTMLInputElement | HTMLTextAreaElement>> = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, TextFieldProps>(function TextField({
  id,
  label,
  value,
  type = 'text',
  onChange,
  onBlur,
  onFocus,
  onKeyDown,
  onSubmit,
  autoFocus = false,
  multiline = false,
  maxRows = 6,
  disabled = false,
  readOnly = false,
  error = false,
  errorText = 'This field is required',
  helperText,
  required = false,
  size = 'medium',
  placeholder,
  name,
  autoComplete = 'off',
  inputMode,
  tabIndex,
  maxLength,
  minLength,
  spellCheck,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid = false,
  role,
  'aria-label': ariaLabel,
  'aria-expanded': ariaExpanded,
  'aria-controls': ariaControls,
  'aria-activedescendant': ariaActiveDescendant,
  'aria-autocomplete': ariaAutocomplete,
}, ref) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    // Ctrl+Enter or Cmd+Enter to submit
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onSubmit) {
      e.preventDefault();
      onSubmit();
    }
    if (onKeyDown) onKeyDown(e);
  };

  // Define classes for size: text size and padding
  const sizeClasses = {
    large: 'text-body1 p-3 leading-[1.375rem]', // body1 (16px), padding 12px
    medium: 'text-body1 p-2 leading-[1.375rem]', // body1 (16px), padding 8px
    small: 'text-body2 p-2 leading-[1.125rem]', // body2 (14px), padding 8px
    tiny: 'text-caption p-1 leading-[1rem]', // caption (12px), padding 4px
  }[size];

  const baseClasses = `w-full border rounded-control outline-none ${stateTransition}
    placeholder:text-fg-disabled`;

  // One background and text color per state, so disabled can't be overridden by the enabled ones
  const colorClasses = disabled
    ? 'bg-transparent text-fg-disabled cursor-not-allowed'
    : 'bg-background-default text-fg-primary';

  // Border: error > focus (1px offset outline, the same weight as the border) > hover > default
  const getBorderColor = () => {
    if (error || ariaInvalid) {
      return 'border-error-main focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-error-main';
    }
    if (disabled) {
      return 'border-fg-disabled';
    }
    return `border-fg-disabled
      hover:border-fg-secondary
      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary`;
  };

  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;

  // Get inputMode for mobile keyboard optimization
  const getInputMode = (): React.HTMLAttributes<HTMLInputElement>['inputMode'] => {
    switch (type) {
      case 'number':
        return 'numeric';
      case 'tel':
        return 'tel';
      case 'email':
        return 'email';
      case 'url':
        return 'url';
      case 'search':
        return 'search';
      default:
        return undefined;
    }
  };

  const containerClasses = `
    ${colorClasses}
    ${baseClasses}
    ${sizeClasses}
    ${getBorderColor()}
  `;

  const ownDescription = error ? errorId : helperText ? helperId : undefined;
  const errorProps = {
    'aria-invalid': error || ariaInvalid || undefined,
    'aria-describedby': [ownDescription, ariaDescribedBy].filter(Boolean).join(' ') || undefined,
    role,
    'aria-label': ariaLabel,
    'aria-expanded': ariaExpanded,
    'aria-controls': ariaControls,
    'aria-activedescendant': ariaActiveDescendant,
    'aria-autocomplete': ariaAutocomplete,
  };

  return (
    <div className="flex flex-col w-full">
      {label && (
        <label htmlFor={id} className="mb-1 text-body2 text-fg-secondary">
          {label}{required && <span className="text-error-text ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {multiline ? (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            id={id}
            rows={maxRows}
            className={containerClasses}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={handleKeyDown}
            autoFocus={autoFocus}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            name={name}
            autoComplete={autoComplete}
            inputMode={inputMode}
            tabIndex={tabIndex}
            maxLength={maxLength}
            minLength={minLength}
            spellCheck={spellCheck}
            {...errorProps}
          />
        ) : (
          <input
            ref={ref as React.Ref<HTMLInputElement>}
            id={id}
            type={type}
            inputMode={inputMode ?? getInputMode()}
            className={containerClasses}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={handleKeyDown}
            autoFocus={autoFocus}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            name={name}
            autoComplete={autoComplete}
            tabIndex={tabIndex}
            maxLength={maxLength}
            minLength={minLength}
            spellCheck={spellCheck}
            {...errorProps}
          />
        )}
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-error-text text-body2">
          {errorText}
        </p>
      )}
      {!error && helperText && (
        <p id={helperId} className="mt-1 text-fg-secondary text-body2">
          {helperText}
        </p>
      )}
    </div>
  );
});

TextField.displayName = 'TextField';

export default TextField;
