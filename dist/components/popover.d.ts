import React from 'react';
/**
 * An anchor that is not an element, such as a text selection's saved Range:
 * `{ getBoundingClientRect: () => range.getBoundingClientRect(), contextElement: body }`.
 */
export interface VirtualAnchor {
    /** The box the Popover sits against, in viewport coordinates */
    getBoundingClientRect(): DOMRect;
    /** The element the box is in. The Popover follows its scroll containers, and uses it to tell whether it sits in the top Modal or Drawer. */
    contextElement: Element;
}
interface PopoverProps {
    id?: string;
    /**
     * What the Popover sits against, below its start edge: an element, or a `VirtualAnchor`. Default none, and
     * then the Popover does not show. Keep a `VirtualAnchor` the same object between renders (state or a memo),
     * or the Popover is positioned again on every render without end. With a `VirtualAnchor` there is no
     * trigger: every press outside the Popover closes it, and `returnFocus` and `tabWithin` do nothing.
     * The Popover takes no focus when it opens, so a text selection stays. Pressing a control in it moves
     * focus unless that control calls `preventDefault` on `mousedown`. It still needs a name.
     */
    anchorEl?: HTMLElement | VirtualAnchor | null;
    open: boolean;
    onClose: () => void;
    children: React.ReactNode;
    /**
     * When the Popover closes (Escape, a click outside, or `open` going false), focus goes back to
     * `anchorEl` if it was inside the Popover or nowhere (on the body). Tab or Shift+Tab pressed inside the
     * Popover also closes it (`onClose`) and focuses `anchorEl`. Pass the focusable trigger as `anchorEl`.
     */
    returnFocus?: boolean;
    /**
     * Used only with `returnFocus`, for a Popover that holds a form of several controls. Default false.
     * Tab and Shift+Tab move between the controls inside; only Tab from the last one or Shift+Tab from the
     * first closes the Popover (`onClose`) and focuses `anchorEl`, as does either key from an element that is
     * not one of those controls. The controls are the visible, enabled ones in the tab order, in DOM order
     * (a positive `tabIndex` does not move one). Radios with the same name in the same form are one stop:
     * the checked one, or with none checked the first (the last for Shift+Tab). A `summary`, editable text
     * and an `iframe` are stops too. Tab pressed inside an `iframe` is left to the browser.
     * A key that a child has already handled (`preventDefault`) is left alone. The dialog's role and name,
     * Escape and a click outside do not change.
     */
    tabWithin?: boolean;
    /** The dialog's name. Give one unless the content is a `navigable` (or `role`d) `Menu` with its own `aria-label`: that Menu names itself, and the Popover around it stays unnamed so it is not heard twice. */
    'aria-label'?: string;
    /** The id of the element that names the dialog, as an alternative to `aria-label`. */
    'aria-labelledby'?: string;
}
export default function Popover({ id, anchorEl, open, onClose, children, returnFocus, tabWithin, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, }: PopoverProps): React.ReactPortal | null;
export {};
