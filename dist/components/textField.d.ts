import React from 'react';
interface TextFieldProps extends Pick<React.AriaAttributes, 'aria-label' | 'aria-expanded' | 'aria-controls' | 'aria-activedescendant' | 'aria-autocomplete'> {
    id: string;
    label?: string;
    value: string;
    type?: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url' | 'search';
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onBlur?: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onFocus?: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onSubmit?: () => void;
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
declare const TextField: React.ForwardRefExoticComponent<TextFieldProps & React.RefAttributes<HTMLInputElement | HTMLTextAreaElement>>;
export default TextField;
