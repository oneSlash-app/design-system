import React from 'react';
interface SwitchBaseProps {
    /** On the `<button>`. Defaults to a generated id. */
    id?: string;
    checked: boolean;
    /** Called once with the value a press or a drag asks for, on release. The Switch stays controlled: it shows `checked` until the parent changes it. */
    onChange: (next: boolean) => void;
    /** A line under the label. Tied to the switch with `aria-describedby`. */
    description?: string;
    disabled?: boolean;
    /** A change is being saved: the switch keeps its position, shows a spinner in the thumb and ignores presses. Set it from the parent while its request runs. */
    busy?: boolean;
    /** Shown under the row and tied to the switch. The parent sets it and puts `checked` back when a change fails. */
    error?: string;
}
type SwitchProps = SwitchBaseProps & ({
    label: string;
    'aria-label'?: string;
} | {
    label?: undefined;
    'aria-label': string;
});
/** A settings row with an on/off switch at the right. A press, a drag of the knob, Space and Enter toggle it. */
export default function Switch({ id, checked, onChange, label, description, disabled, busy, error, 'aria-label': ariaLabel, }: SwitchProps): React.JSX.Element;
export { Switch };
