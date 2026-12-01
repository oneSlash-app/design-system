import React from 'react';
interface AlertProps {
    /** Lets a control point at the alert with `aria-describedby`, such as a Select whose save failed. */
    id?: string;
    open?: boolean;
    type: 'success' | 'warning' | 'error' | 'info' | 'default';
    message: string;
    secondMessage?: string;
    onClose?: () => void;
    showCloseButton?: boolean;
    /** The close button's accessible name, for a close that does more than dismiss a message ('Turn off plan mode'). Default 'Dismiss'. No effect without `showCloseButton`. */
    closeLabel?: string;
    variant?: 'toast' | 'inline';
    /** Not set: the alert dismisses itself after 5 seconds unless it has a close button. `false` keeps it open; `true` dismisses it even with a close button. */
    autoDismiss?: boolean;
    /** Default `true`: the alert is a live region (`role="alert"` for errors, `role="status"` otherwise). `false` drops the role, for an alert whose text is announced elsewhere, as Toaster does. */
    announce?: boolean;
}
export default function Alert({ id, open, type, message, secondMessage, onClose, showCloseButton, closeLabel, variant, autoDismiss, announce, }: AlertProps): React.JSX.Element | null;
export {};
