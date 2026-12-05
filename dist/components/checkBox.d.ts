import React from 'react';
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
export default function Checkbox({ label, secondLabel, checked, onChange, disabled, id, 'aria-describedby': ariaDescribedBy, 'aria-label': ariaLabel, indeterminate, }: CheckboxProps): React.JSX.Element;
export {};
