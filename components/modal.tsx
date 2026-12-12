'use client';
import React, { useEffect, useId, useRef } from 'react';
import { overlayHidden, overlayTransition, overlayVisible } from './sharedStyles';
import { useOverlayTransition } from './useOverlayTransition';
import { initialFocusCandidates } from '../internal/modal';
import { PICKABLE, claimEvent, isTopOverlay, lockScroll, popOverlay, pushOverlay, trapTab, unlockScroll } from '../internal/overlayStack';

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
  // 'first' focuses the first focusable element in the panel (the header actions come first);
  // 'body' focuses the first one inside the children, for a form dialog.
  // Only children present when the Modal opens are considered, not ones mounted later.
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

export default function Modal({
  isOpen,
  title,
  secondTitle,
  children,
  onClose,
  actions,
  top,
  size = 'medium',
  initialFocus = 'first',
  'aria-label': ariaLabel,
  placement = 'center',
  returnFocus,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const { mounted, visible } = useOverlayTransition(isOpen);

  // Keep onClose in a ref so a new function each render doesn't re-run the focus effect
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const returnFocusRef = useRef(returnFocus);
  returnFocusRef.current = returnFocus;

  // Move focus into the panel, trap Tab inside it, close on Escape,
  // lock page scroll, and give focus back to the trigger on close.
  // Escape and Tab act only while this Modal is the top overlay (see internal/overlayStack).
  useEffect(() => {
    // Wait for the panel to mount before moving focus into it
    if (!isOpen || !mounted) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const candidates = initialFocusCandidates(
      Array.from(panel?.querySelectorAll<HTMLElement>(PICKABLE) ?? []),
      // The top row comes before the body, so a search field there is the first body candidate
      [
        ...Array.from(topRef.current?.querySelectorAll<HTMLElement>(PICKABLE) ?? []),
        ...Array.from(bodyRef.current?.querySelectorAll<HTMLElement>(PICKABLE) ?? []),
      ],
      initialFocus,
    );
    // An element that is hidden or display:none ignores focus(); try the next one
    for (const candidate of candidates) {
      candidate.focus();
      if (panel?.contains(document.activeElement)) break;
    }
    if (panel && !panel.contains(document.activeElement)) panel.focus();

    pushOverlay(titleId, panel);
    lockScroll();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isTopOverlay(titleId)) return;
      if (e.key === 'Escape') {
        if (claimEvent(e)) onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      trapTab(panel, e);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      popOverlay(titleId);
      unlockScroll();
      if (previouslyFocused?.isConnected) previouslyFocused.focus?.();
      else returnFocusRef.current?.()?.focus();
    };
  }, [isOpen, mounted]);

  // Determine width based on size prop
  const sizeConfig = {
    small: { width: 'w-[30rem]', maxWidth: '30rem' },
    medium: { width: 'w-[37.5rem]', maxWidth: '37.5rem' },
    large: { width: 'w-[64rem]', maxWidth: '64rem' },
  };
  const fill = size === 'fill';
  const { width: modalWidth, maxWidth } = fill
    ? { width: 'w-[calc(100vw-16px)] h-[calc(100dvh-16px)] md:w-[calc(100vw-32px)] md:h-[calc(100dvh-32px)]', maxWidth: undefined }
    : sizeConfig[size];
  const panelStyle = fill
    ? { overflow: 'hidden' as const }
    : { maxWidth, width: 'calc(100vw - 64px)', maxHeight: '90vh', overflow: 'hidden' as const };
  const align = placement === 'top' ? 'items-start pt-2 sm:items-center sm:pt-0' : 'items-center';

  // close modal by clicking elsewhere
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!mounted) return null;

  // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
  return (
    <div
      className={`fixed bg-misc-scrim/40 flex ${align} justify-center z-[var(--os-z-overlay)]
        transition-opacity duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ${visible ? 'opacity-100' : 'opacity-0'}`}
      style={{ top: 0, left: 0, right: 0, bottom: 0 }}
      onClick={handleOverlayClick}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={title && !ariaLabel ? titleId : undefined}
        tabIndex={-1}
        className={`bg-background-elevated dark:ring-1 dark:ring-misc-divider rounded-control ${modalWidth} flex flex-col outline-none
          ${overlayTransition} ${visible ? overlayVisible : overlayHidden}`}
        style={panelStyle}
      >
        {(title || actions) && (
          // Below sm the header wraps and the actions take their own line, end-aligned, so a long action is never cut off.
          // Each phone class is undone from sm up.
          <div className="px-6 py-3 border-b border-misc-divider flex justify-between items-start flex-wrap gap-y-2 sm:flex-nowrap sm:gap-y-0" style={{ flexShrink: 0 }}>
            {title && (
              <div className="flex flex-col">
                <h2 id={titleId} className="text-h5 text-fg-primary">
                  {title}
                </h2>
                {secondTitle && (
                  <span className="text-body2 opacity-70 text-fg-primary">
                    {secondTitle}
                  </span>
                )}
              </div>
            )}
            {actions && (
              <div className="flex space-x-2 basis-full justify-end sm:basis-auto sm:justify-start">
                {actions}
              </div>
            )}
          </div>
        )}

        {top && (
          <div ref={topRef} className="text-body1 space-y-2 text-fg-primary px-6 pt-6" style={{ flexShrink: 0 }}>
            {top}
          </div>
        )}

        <div
          ref={bodyRef}
          className={`text-body1 space-y-4 text-fg-primary p-6${top ? ' pt-4' : ''}`}
          style={{
            overflowY: 'auto',
            flexGrow: 1,
            minHeight: 0,
            // A thin scrollbar is the only cue that long content scrolls
            scrollbarWidth: 'thin',
          }}
        >
          {children}
        </div>

      </div>
    </div>
  );
}
