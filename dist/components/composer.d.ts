import React from 'react';
interface ComposerProps {
    /** On the text area */
    id: string;
    value: string;
    onChange: (value: string) => void;
    /**
     * Called by Enter and by the send control when the trimmed value is not empty and the Composer
     * is not `disabled` or `sending`. The Composer does not clear the value: the caller owns `value`
     * and sets it to `''` once the message is taken.
     */
    onSubmit: () => void;
    placeholder?: string;
    /** The text area's name. Required: the field has no visible label, and `placeholder` is not one. */
    'aria-label': string;
    /** The text area and the send control are disabled; `above` still shows. Disable your own `tools`. */
    disabled?: boolean;
    /** The text area grows from one line to this many, then scrolls */
    maxRows?: number;
    autoFocus?: boolean;
    /** Inside the border, over the text: attachment chips, a notice, a suggestion list */
    above?: React.ReactNode;
    /** Bottom left, inside the border: `IconButton`s such as attach or mention the agent */
    tools?: React.ReactNode;
    sendLabel?: string;
    /** The send control shows that it is loading, and Enter does not send */
    sending?: boolean;
    /** When set, the send control becomes a stop control that calls this. It stays pressable
     * whatever the text and while `disabled`, so a run can always be stopped. */
    onStop?: () => void;
    stopLabel?: string;
    /**
     * Called first, for every key. Call `preventDefault()` to keep the key from the Composer:
     * a suggestion list does this for the arrows, Enter and Escape.
     */
    onKeyDown?: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}
export default function Composer({ id, value, onChange, onSubmit, placeholder, 'aria-label': ariaLabel, disabled, maxRows, autoFocus, above, tools, sendLabel, sending, onStop, stopLabel, onKeyDown, }: ComposerProps): React.JSX.Element;
export {};
