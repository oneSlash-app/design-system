import React from 'react';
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
export default function DateField({ id, label, value, onChange, min, max, required, disabled, helperText, errorText, calendar, 'aria-describedby': ariaDescribedBy, }: DateFieldProps): React.JSX.Element;
export {};
