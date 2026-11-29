import React from 'react';
export interface SelectOption {
    value: string;
    label: string;
    iconName?: string;
}
interface SelectProps {
    value?: string | string[];
    options: SelectOption[];
    onChange?: (value: string | string[]) => void;
    disabled?: boolean;
    placeholder?: string;
    decoIconName?: string;
    width?: number | string;
    multiple?: boolean;
    className?: string;
    /** On the combobox element, so a `FormField` label and help text can point at it */
    id?: string;
    'aria-label'?: string;
    /** Id of the element that describes the select, e.g. help or error text */
    'aria-describedby'?: string;
}
export default function Select({ value, options, onChange, disabled, placeholder, decoIconName, width, multiple, className, id, 'aria-label': ariaLabel, 'aria-describedby': ariaDescribedBy, }: SelectProps): React.JSX.Element;
export { Select };
