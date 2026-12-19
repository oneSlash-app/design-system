import React from 'react';
interface DrawerProps {
    isOpen: boolean;
    /** Called by Close, Escape, a click on the scrim, and once on release when the header is dragged or flicked toward its side. Keep `isOpen` true to refuse: the panel goes back. */
    onClose: () => void;
    /** The visible heading; it names the dialog */
    title?: string;
    /** Names the dialog when there is no visible title */
    'aria-label'?: string;
    /** 'start' (default) for navigation; 'end' for a short task, a bottom sheet below md */
    side?: 'start' | 'end';
    /** 20rem, 24rem (default) or 32rem, never wider than 85vw */
    size?: 'small' | 'medium' | 'large';
    /** Buttons in the header, between the title and Close */
    actions?: React.ReactNode;
    children: React.ReactNode;
    /** As in Modal: 'first' focuses the first focusable element in the panel, 'body' the first in the children */
    initialFocus?: 'first' | 'body';
    /** The Close button's name */
    closeLabel?: string;
    /** The panel's id, for an opener's `aria-controls` */
    id?: string;
    /** `'md'`: a Drawer for a phone. It closes (calls `onClose`) when the window is, or becomes, at least md wide, so the page is never left locked under it. */
    closeFrom?: 'md';
}
/**
 * A panel that slides in over a scrim. It can be dragged back by its header, toward the side it came from. Focus moves in on open and back to the opener on close; Tab
 * stays inside. Escape and a scrim click close it while it is the top overlay, so a Modal opened from
 * inside it closes first.
 */
export default function Drawer({ isOpen, onClose, title, 'aria-label': ariaLabel, side, size, actions, children, initialFocus, closeLabel, id, closeFrom, }: DrawerProps): React.JSX.Element | null;
export { Drawer };
