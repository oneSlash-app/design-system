import React from 'react';
interface DateFieldProps {
    id: string;
    label?: string;
    /** The day as `'YYYY-MM-DD'`, or `''` for none. */
    value: string;
    /** Called with `'YYYY-MM-DD'` when a good date is typed (on blur or Enter) or picked, and with `''` when the typed text is empty or not a date that can be chosen. */
    onChange: (value: string) => void;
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
export default function DateField({ id, label, value, onChange, min, max, required, disabled, helperText, errorText, calendar, 'aria-describedby': ariaDescribedBy, }: DateFieldProps): React.JSX.Element;
export {};
