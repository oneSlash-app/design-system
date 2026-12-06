import React from 'react';
interface ModalProps {
    isOpen: boolean;
    title?: string;
    secondTitle?: string;
    children: React.ReactNode;
    onClose: () => void;
    actions?: React.ReactNode;
    /**
     * A row under the title that stays put while the body scrolls, such as a search field and its result count.
     * It counts as the start of the body for `initialFocus="body"`. Default none.
     */
    top?: React.ReactNode;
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
    /**
     * Where focus goes on close when the element that opened the Modal is no longer on the page, such as
     * a row the Modal deleted. Without it, focus falls to the page. Unused while the opener is still there.
     */
    returnFocus?: () => HTMLElement | null | undefined;
}
export default function Modal({ isOpen, title, secondTitle, children, onClose, actions, top, size, initialFocus, 'aria-label': ariaLabel, placement, returnFocus, }: ModalProps): React.JSX.Element | null;
export {};
