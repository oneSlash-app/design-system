'use client';
import React, { useState, useEffect, useRef, isValidElement } from 'react';
import { createPortal } from 'react-dom';
import { usePopper } from 'react-popper';
import { overlayHidden, overlayTransition, overlayVisible } from './sharedStyles';
import { useOverlayTransition } from './useOverlayTransition';
import Menu from './menu';
import { isInTopOverlay } from '../internal/overlayStack';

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
  /** The dialog's name. Needed unless the child is a `Menu` with an `aria-label`, which the Popover takes. */
  'aria-label'?: string;
  /** The id of the element that names the dialog, as an alternative to `aria-label`. */
  'aria-labelledby'?: string;
}

export default function Popover({
  id,
  anchorEl,
  open,
  onClose,
  children,
  returnFocus = false,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
}: PopoverProps) {
  const [popoverElement, setPopoverElement] = useState<HTMLDivElement | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const { mounted, visible } = useOverlayTransition(open);

  // Initialize Popper.js
  const { styles, attributes } = usePopper(anchorEl, popoverElement, {
    placement: 'bottom-start', // Default placement, can be customized
    modifiers: [
      { name: 'offset', options: { offset: [0, 4] } }, // Same 4px gap as the Select menu and Tooltip
    ],
  });

  // Close on outside clicks and Escape. Clicks on the anchor are left to the
  // anchor's own toggle, otherwise the popover would close and reopen.
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (popoverElement && !popoverElement.contains(target) && anchorEl && !anchorEl.contains(target)) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Under a Modal or Drawer opened after it, the Escape belongs to that overlay
        if (!isInTopOverlay(anchorEl)) return;
        // Close only the Popover: keep this Escape from reaching a Modal's window listener
        event.stopPropagation();
        onClose();
      } else if (event.key === 'Tab' && returnFocus && anchorEl && popoverElement?.contains(event.target as Node)) {
        // Tab or Shift+Tab leaves the Popover: close it and give focus back to the anchor, before a Modal's
        // Tab trap or the browser moves it somewhere else (the Popover is portaled to the end of the body)
        event.preventDefault();
        event.stopPropagation();
        anchorEl.focus();
        onClose();
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, anchorEl, popoverElement, onClose, returnFocus]);

  // On close, wait one task so a click outside has moved focus first: a click on something
  // focusable keeps it there; a click on nothing leaves it on the body, and then the anchor takes it.
  // A caller may clear `anchorEl` in the same render that closes it, so the last one set is kept.
  const wasOpen = useRef(open);
  const lastAnchor = useRef(anchorEl);
  if (anchorEl) lastAnchor.current = anchorEl;
  useEffect(() => {
    const closed = wasOpen.current && !open;
    wasOpen.current = open;
    const target = lastAnchor.current;
    if (!closed || !returnFocus || !target) return;
    const timer = setTimeout(() => {
      const active = document.activeElement;
      if (!active || active === document.body || popoverElement?.contains(active)) target.focus();
    }, 0);
    return () => clearTimeout(timer);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ensure popover is only rendered after the component mounts
  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!mounted || !hasMounted || !anchorEl) return null;

  // A Menu brings its own surface (4px inset, container corners), so the
  // popover adds none around it rather than doubling the padding and edges.
  const isMenu = isValidElement(children) && children.type === Menu;
  // A Popover with no name of its own takes the Menu's, so a dialog around a Menu is never unnamed
  const menuLabel = isMenu ? (children as React.ReactElement<{ 'aria-label'?: string }>).props['aria-label'] : undefined;
  const dialogLabel = ariaLabelledby ? undefined : ariaLabel ?? menuLabel;
  const panelClass = isMenu
    ? ''
    : 'bg-background-overlay dark:ring-1 dark:ring-misc-divider rounded-control shadow-overlay p-2';

  // Render popover in a portal to prevent layout shifts and positioning issues
  
  // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
  return createPortal(
    <div
      id={id}
      ref={setPopoverElement}
      style={styles.popper}
      {...attributes.popper}
      className="z-[var(--os-z-overlay)]"
      role="dialog"
      aria-label={dialogLabel}
      aria-labelledby={ariaLabelledby}
    >
      {/* Popper owns the outer transform, so the fade and scale go on this inner panel */}
      <div
        className={`${panelClass} origin-top-left
          ${overlayTransition} ${visible ? overlayVisible : overlayHidden}`}
      >
        {children}
      </div>
    </div>,
    document.body // Mounting the popover in the document body for isolation
  );
}