'use client';
import React from 'react';
import { stateTransition } from './sharedStyles';
/**
 * A ref lands on the `<input>`, or on the `<textarea>` when `multiline`, so a screen can move focus to the field,
 * for example after a button clears it. Focus moved this way is announced with the field's own name and description.
 */
var TextField = React.forwardRef(function TextField(_a, ref) {
    var id = _a.id, label = _a.label, value = _a.value, _b = _a.type, type = _b === void 0 ? 'text' : _b, onChange = _a.onChange, onBlur = _a.onBlur, onFocus = _a.onFocus, onKeyDown = _a.onKeyDown, onSubmit = _a.onSubmit, _c = _a.autoFocus, autoFocus = _c === void 0 ? false : _c, _d = _a.multiline, multiline = _d === void 0 ? false : _d, _e = _a.maxRows, maxRows = _e === void 0 ? 6 : _e, _f = _a.disabled, disabled = _f === void 0 ? false : _f, _g = _a.readOnly, readOnly = _g === void 0 ? false : _g, _h = _a.error, error = _h === void 0 ? false : _h, _j = _a.errorText, errorText = _j === void 0 ? 'This field is required' : _j, helperText = _a.helperText, _k = _a.required, required = _k === void 0 ? false : _k, _l = _a.size, size = _l === void 0 ? 'medium' : _l, placeholder = _a.placeholder, name = _a.name, _m = _a.autoComplete, autoComplete = _m === void 0 ? 'off' : _m, inputMode = _a.inputMode, tabIndex = _a.tabIndex, maxLength = _a.maxLength, minLength = _a.minLength, spellCheck = _a.spellCheck, ariaDescribedBy = _a["aria-describedby"], _o = _a["aria-invalid"], ariaInvalid = _o === void 0 ? false : _o, role = _a.role, ariaLabel = _a["aria-label"], ariaExpanded = _a["aria-expanded"], ariaControls = _a["aria-controls"], ariaActiveDescendant = _a["aria-activedescendant"], ariaAutocomplete = _a["aria-autocomplete"];
    var handleKeyDown = function (e) {
        // Ctrl+Enter or Cmd+Enter to submit
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onSubmit) {
            e.preventDefault();
            onSubmit();
        }
        if (onKeyDown)
            onKeyDown(e);
    };
    // Define classes for size: text size and padding
    var sizeClasses = {
        large: 'text-body1 p-3 leading-[1.375rem]', // body1 (16px), padding 12px
        medium: 'text-body1 p-2 leading-[1.375rem]', // body1 (16px), padding 8px
        small: 'text-body2 p-2 leading-[1.125rem]', // body2 (14px), padding 8px
        tiny: 'text-caption p-1 leading-[1rem]', // caption (12px), padding 4px
    }[size];
    var baseClasses = "w-full border rounded-control outline-none ".concat(stateTransition, "\n    placeholder:text-fg-disabled");
    // One background and text color per state, so disabled can't be overridden by the enabled ones
    var colorClasses = disabled
        ? 'bg-transparent text-fg-disabled cursor-not-allowed'
        : 'bg-background-default text-fg-primary';
    // Border: error > focus (1px offset outline, the same weight as the border) > hover > default
    var getBorderColor = function () {
        if (error || ariaInvalid) {
            return 'border-error-main focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-error-main';
        }
        if (disabled) {
            return 'border-fg-disabled';
        }
        return "border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary";
    };
    var errorId = "".concat(id, "-error");
    var helperId = "".concat(id, "-helper");
    // Get inputMode for mobile keyboard optimization
    var getInputMode = function () {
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
    var containerClasses = "\n    ".concat(colorClasses, "\n    ").concat(baseClasses, "\n    ").concat(sizeClasses, "\n    ").concat(getBorderColor(), "\n  ");
    var ownDescription = error ? errorId : helperText ? helperId : undefined;
    var errorProps = {
        'aria-invalid': error || ariaInvalid || undefined,
        'aria-describedby': [ownDescription, ariaDescribedBy].filter(Boolean).join(' ') || undefined,
        role: role,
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
        {multiline ? (<textarea ref={ref} id={id} rows={maxRows} className={containerClasses} value={value} onChange={onChange} placeholder={placeholder} onFocus={onFocus} onBlur={onBlur} onKeyDown={handleKeyDown} autoFocus={autoFocus} disabled={disabled} readOnly={readOnly} required={required} name={name} autoComplete={autoComplete} inputMode={inputMode} tabIndex={tabIndex} maxLength={maxLength} minLength={minLength} spellCheck={spellCheck} {...errorProps}/>) : (<input ref={ref} id={id} type={type} inputMode={inputMode !== null && inputMode !== void 0 ? inputMode : getInputMode()} className={containerClasses} value={value} onChange={onChange} placeholder={placeholder} onFocus={onFocus} onBlur={onBlur} onKeyDown={handleKeyDown} autoFocus={autoFocus} disabled={disabled} readOnly={readOnly} required={required} name={name} autoComplete={autoComplete} tabIndex={tabIndex} maxLength={maxLength} minLength={minLength} spellCheck={spellCheck} {...errorProps}/>)}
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
