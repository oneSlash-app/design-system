import React from 'react';
interface PopoverProps {
    id?: string;
    anchorEl?: HTMLElement | null;
    open: boolean;
    onClose: () => void;
    children: React.ReactNode;
    /**
     * When the Popover closes (Escape, a click outside, or `open` going false), focus goes back to
     * `anchorEl` if it was inside the Popover or nowhere (on the body). Tab or Shift+Tab pressed inside the
     * Popover also closes it (`onClose`) and focuses `anchorEl`. Pass the focusable trigger as `anchorEl`.
     */
    returnFocus?: boolean;
    /** The dialog's name. Give one unless the content is a `navigable` (or `role`d) `Menu` with its own `aria-label`: that Menu names itself, and the Popover around it stays unnamed so it is not heard twice. */
    'aria-label'?: string;
    /** The id of the element that names the dialog, as an alternative to `aria-label`. */
    'aria-labelledby'?: string;
}
export default function Popover({ id, anchorEl, open, onClose, children, returnFocus, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, }: PopoverProps): React.ReactPortal | null;
export {};
