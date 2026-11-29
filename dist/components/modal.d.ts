import React from 'react';
interface ModalProps {
    isOpen: boolean;
    title?: string;
    secondTitle?: string;
    children: React.ReactNode;
    onClose: () => void;
    actions?: React.ReactNode;
    /** `fill` is the viewport less 16px on a phone and 32px from md, for a Lightbox. */
    size?: 'small' | 'medium' | 'large' | 'fill';
    initialFocus?: 'first' | 'body';
    /**
     * Names the dialog when it has no title (a search dialog), or in place of a title that changes as the
     * dialog is used (a Lightbox, whose title is the image shown). Wins over the title for the name.
     */
    'aria-label'?: string;
    /** `top` sits the panel at the top below sm, so a phone keyboard does not cover a field in it. Centered from sm up. Default 'center'. */
    placement?: 'center' | 'top';
}
export default function Modal({ isOpen, title, secondTitle, children, onClose, actions, size, initialFocus, 'aria-label': ariaLabel, placement, }: ModalProps): React.JSX.Element | null;
export {};
