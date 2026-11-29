import React, { type ReactNode } from 'react';
/** What a FormField hands to its control */
export interface FormFieldControlProps {
    id: string;
    /** The help text's id, or the error text's id while there is an error. Absent when neither is shown. */
    'aria-describedby'?: string;
    /** `true` while there is an error. Absent otherwise. */
    'aria-invalid'?: boolean;
}
interface FormFieldProps {
    /** The control's id. The label points at it. */
    id: string;
    label: string;
    /** A line under the control. The error replaces it while `error` is set. */
    help?: string;
    /** Shown under the control in place of the help text, and marks the control invalid */
    error?: string;
    /** Adds a required mark to the label that screen readers read as "required" */
    required?: boolean;
    /**
     * A function that returns the control, e.g.
     * `{(f) => <TextField id={f.id} aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} … />}`.
     * A render prop, not a cloned child: the ids reach the control through props you can see, so
     * nothing needs a `className`, a spread or a wrapper, and it works with any ODS control that
     * takes `id` and `aria-describedby` (TextField, Textarea, Select, RadioGroup, Checkbox). Only
     * TextField and Textarea take `aria-invalid`.
     * The `<label for>` only names an input, textarea or button. Give a Select or RadioGroup the same
     * text as its `aria-label`.
     */
    children: (field: FormFieldControlProps) => ReactNode;
}
/** A label, a control and its help or error text, tied together for screen readers */
export default function FormField({ id, label, help, error, required, children }: FormFieldProps): React.JSX.Element;
export { FormField };
