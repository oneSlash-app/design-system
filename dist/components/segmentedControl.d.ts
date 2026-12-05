import React from 'react';
interface SegmentedControlProps {
    options: {
        value: string;
        label: string;
    }[];
    /** The selected option's value. The control stays controlled: it shows `value` until the parent changes it. */
    value: string;
    onChange: (value: string) => void;
    /** Names the group, e.g. "Range". Required: the options alone do not say what they choose. */
    'aria-label': string;
    size?: 'medium' | 'small' | 'tiny';
    /** `fill` takes the width of its container. `fit` is as wide as its options, for a control that sits beside a heading. */
    width?: 'fill' | 'fit';
    /** Shows the value and takes no press and no focus, e.g. a setting only an admin can change. Say why beside it. */
    disabled?: boolean;
}
/**
 * A row of options that sets one value on the same page, with the look of `TabsContainer fill`.
 * Use tabs to switch panels and this to change a value. Arrow keys move and select; only the
 * selected option is in the tab order.
 */
export default function SegmentedControl({ options, value, onChange, 'aria-label': ariaLabel, size, width, disabled, }: SegmentedControlProps): React.JSX.Element;
export { SegmentedControl };
