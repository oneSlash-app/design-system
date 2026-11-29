import React from 'react';
interface RadioOption {
    label: string;
    secondLabel?: string;
    value: string;
    /** In the `card` variant, a small info tag beside the label, e.g. "Recommended" */
    badge?: string;
    disabled?: boolean;
}
interface RadioGroupProps {
    options: RadioOption[];
    selectedValue: string;
    onChange: (value: string) => void;
    direction?: 'horizontal' | 'vertical';
    /** On the `radiogroup` element, so a `FormField` label and help text can point at it */
    id?: string;
    'aria-label'?: string;
    /** Id of the element that describes the group, e.g. help or error text */
    'aria-describedby'?: string;
    /** `card` draws each option as a bordered card that is the radio's label, with the selected one in the accent border */
    variant?: 'default' | 'card';
    /** Disables every option */
    disabled?: boolean;
}
export default function RadioGroup({ options, selectedValue, onChange, direction, id, 'aria-label': ariaLabel, 'aria-describedby': ariaDescribedBy, variant, disabled, }: RadioGroupProps): React.JSX.Element;
export {};
