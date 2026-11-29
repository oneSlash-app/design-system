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
}
export default function Checkbox({ label, secondLabel, checked, onChange, disabled, id, 'aria-describedby': ariaDescribedBy, }: CheckboxProps): React.JSX.Element;
export {};
