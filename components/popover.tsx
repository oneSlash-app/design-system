'use client';
import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, isValidElement } from 'react';
import { createPortal } from 'react-dom';
import { usePopper } from 'react-popper';
import { anchoredHidden, anchoredTransition, overlayVisible } from './sharedStyles';
import { useOverlayTransition } from './useOverlayTransition';
import Menu from './menu';
import { PICKABLE, isInTopOverlay } from '../internal/overlayStack';
import { pressPoint, restingBox } from '../internal/press';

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

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// PICKABLE plus the other things a browser stops on with Tab
const TAB_STOPS = `${PICKABLE}, details > summary:first-of-type, [contenteditable]:not([contenteditable="false"]), iframe`;

const isRadio = (el: Element): el is HTMLInputElement => el instanceof HTMLInputElement && el.type === 'radio';

// Radios with the same name in the same form are one Tab stop
const sameGroup = (a: Element, b: Element) => isRadio(a) && isRadio(b) && a.name !== '' && a.name === b.name && a.form === b.form;

// The `tabWithin` control after `from` (before it with `back`), or undefined when Tab should leave
function tabNeighbor(panel: HTMLElement, from: HTMLElement, back: boolean): HTMLElement | undefined {
  const usable = Array.from(panel.querySelectorAll<HTMLElement>(TAB_STOPS)).filter(
    (el) =>
      // Chrome reports tabIndex -1 for editable text that has no tabindex attribute, though Tab stops on it
      (el.tabIndex >= 0 || (el.isContentEditable && !el.parentElement?.isContentEditable && !el.hasAttribute('tabindex'))) &&
      !el.matches(':disabled') &&
      !el.closest('[inert]') &&
      // False under `content-visibility: hidden`, which keeps client rects
      el.checkVisibility?.() !== false &&
      // A closed details keeps client rects for its content in Chrome
      !el.closest('details:not([open]) > :not(summary:first-of-type)') &&
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== 'hidden',
  );
  // A group's stop is its checked radio; with none checked, the first, or the last going back
  const stops = usable.filter((el) => {
    if (!isRadio(el)) return true;
    const group = usable.filter((other) => other === el || sameGroup(other, el));
    return el === (group.find((other) => (other as HTMLInputElement).checked) ?? group[back ? group.length - 1 : 0]);
  });
  const index = stops.findIndex((el) => el === from || sameGroup(el, from));
  return index < 0 ? undefined : stops[index + (back ? -1 : 1)];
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

export default function Popover({
  id,
  anchorEl,
  open,
  onClose,
  children,
  returnFocus = false,
  tabWithin = false,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
}: PopoverProps) {
  const [popoverElement, setPopoverElement] = useState<HTMLDivElement | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const { mounted, visible } = useOverlayTransition(open);

  // Initialize Popper.js
  // A click comes while its button is still pressed in, so Popper gets the button's box at rest
  const reference = useMemo(
    () => (typeof Element !== 'undefined' && anchorEl instanceof Element ? { getBoundingClientRect: () => restingBox(anchorEl), contextElement: anchorEl } : anchorEl),
    [anchorEl],
  );
  const { styles, attributes } = usePopper(reference, popoverElement, {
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
      if (popoverElement && !popoverElement.contains(target) && anchorEl && !(anchorEl instanceof Element && anchorEl.contains(target))) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Under a Modal or Drawer opened after it, the Escape belongs to that overlay
        // A virtual anchor is in no panel itself, so its contextElement answers for it
        if (!isInTopOverlay(anchorEl && !(anchorEl instanceof Element) ? anchorEl.contextElement : anchorEl)) return;
        // Close only the Popover: keep this Escape from reaching a Modal's window listener
        event.stopPropagation();
        onClose();
      } else if (event.key === 'Tab' && returnFocus && anchorEl instanceof Element && popoverElement?.contains(event.target as Node)) {
        if (tabWithin) {
          if (event.defaultPrevented) return;
          const next = tabNeighbor(popoverElement, event.target as HTMLElement, event.shiftKey);
          if (next) {
            // Moved here, and stopped, so a Modal's Tab trap cannot take focus from the portaled Popover
            event.preventDefault();
            event.stopPropagation();
            next.focus();
            return;
          }
        }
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
  }, [open, anchorEl, popoverElement, onClose, returnFocus, tabWithin]);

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
    if (!closed || !returnFocus || !(target instanceof Element)) return;
    const timer = setTimeout(() => {
      const active = document.activeElement;
      if (!active || active === document.body || popoverElement?.contains(active)) target.focus();
    }, 0);
    return () => clearTimeout(timer);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Grow from the point pressed on the anchor, or the anchor's center when a key or the app opened it. The scale's
  // origin is measured from the panel's unscaled box, so the Popover comes out of the button whichever side Popper put
  // it on. The point is kept while it is open, so the Popover goes back where it came from.
  const panelRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef<{ x: number; y: number } | null>(null);
  useIsomorphicLayoutEffect(() => {
    if (open) openedAt.current = anchorEl instanceof Element ? pressPoint(anchorEl) : null;
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useIsomorphicLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel || !popoverElement || !anchorEl) return;
    const from = anchorEl instanceof Element ? restingBox(anchorEl) : anchorEl.getBoundingClientRect();
    const box = popoverElement.getBoundingClientRect();
    const { x, y } = openedAt.current ?? { x: from.width / 2, y: from.height / 2 };
    panel.style.transformOrigin = `${from.left + x - box.left}px ${from.top + y - box.top}px`;
  }, [styles.popper, anchorEl, popoverElement, visible]);

  // Ensure popover is only rendered after the component mounts
  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!mounted || !hasMounted || !anchorEl) return null;

  // A Menu brings its own surface (4px inset, container corners), so the
  // popover adds none around it rather than doubling the padding and edges.
  const isMenu = isValidElement(children) && children.type === Menu;
  const dialogLabel = ariaLabelledby ? undefined : ariaLabel;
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
        ref={panelRef}
        className={`${panelClass} origin-top-left
          ${anchoredTransition} ${visible ? overlayVisible : anchoredHidden}`}
      >
        {children}
      </div>
    </div>,
    document.body // Mounting the popover in the document body for isolation
  );
}