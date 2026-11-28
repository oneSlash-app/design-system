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
}
export default function Popover({ id, anchorEl, open, onClose, children, returnFocus, }: PopoverProps): React.ReactPortal | null;
export {};
