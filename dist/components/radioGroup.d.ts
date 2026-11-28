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
    'aria-label'?: string;
    /** `card` draws each option as a bordered card that is the radio's label, with the selected one in the accent border */
    variant?: 'default' | 'card';
    /** Disables every option */
    disabled?: boolean;
}
export default function RadioGroup({ options, selectedValue, onChange, direction, 'aria-label': ariaLabel, variant, disabled, }: RadioGroupProps): React.JSX.Element;
export {};
