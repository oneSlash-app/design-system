'use client';
import React from 'react';
import { stateTransition } from './sharedStyles';
/**
 * A ref lands on the `<input>`, or on the `<textarea>` when `multiline`, so a screen can move focus to the field,
 * for example after a button clears it. Focus moved this way is announced with the field's own name and description.
 */
const TextField = React.forwardRef(function TextField({ id, label, value, type = 'text', onChange, onBlur, onFocus, onKeyDown, onSubmit, autoFocus = false, multiline = false, maxRows = 6, disabled = false, readOnly = false, error = false, errorText = 'This field is required', helperText, required = false, size = 'medium', placeholder, name, autoComplete = 'off', inputMode, tabIndex, maxLength, minLength, spellCheck, 'aria-describedby': ariaDescribedBy, 'aria-invalid': ariaInvalid = false, role, 'aria-label': ariaLabel, 'aria-expanded': ariaExpanded, 'aria-controls': ariaControls, 'aria-activedescendant': ariaActiveDescendant, 'aria-autocomplete': ariaAutocomplete, }, ref) {
    const handleKeyDown = (e) => {
        // Ctrl+Enter or Cmd+Enter to submit
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onSubmit) {
            e.preventDefault();
            onSubmit();
        }
        if (onKeyDown)
            onKeyDown(e);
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
    const getInputMode = () => {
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
    return (<div className="flex flex-col w-full">
      {label && (<label htmlFor={id} className="mb-1 text-body2 text-fg-secondary">
          {label}{required && <span className="text-error-text ml-0.5">*</span>}
        </label>)}
      <div className="relative">
        {multiline ? (<textarea ref={ref} id={id} rows={maxRows} className={containerClasses} value={value} onChange={onChange} placeholder={placeholder} onFocus={onFocus} onBlur={onBlur} onKeyDown={handleKeyDown} autoFocus={autoFocus} disabled={disabled} readOnly={readOnly} required={required} name={name} autoComplete={autoComplete} inputMode={inputMode} tabIndex={tabIndex} maxLength={maxLength} minLength={minLength} spellCheck={spellCheck} {...errorProps}/>) : (<input ref={ref} id={id} type={type} inputMode={inputMode ?? getInputMode()} className={containerClasses} value={value} onChange={onChange} placeholder={placeholder} onFocus={onFocus} onBlur={onBlur} onKeyDown={handleKeyDown} autoFocus={autoFocus} disabled={disabled} readOnly={readOnly} required={required} name={name} autoComplete={autoComplete} tabIndex={tabIndex} maxLength={maxLength} minLength={minLength} spellCheck={spellCheck} {...errorProps}/>)}
      </div>
      {error && (<p id={errorId} className="mt-1 text-error-text text-body2">
          {errorText}
        </p>)}
      {!error && helperText && (<p id={helperId} className="mt-1 text-fg-secondary text-body2">
          {helperText}
        </p>)}
    </div>);
});
TextField.displayName = 'TextField';
export default TextField;
