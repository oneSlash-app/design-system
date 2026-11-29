'use client';
import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import IconButton from './iconButton';
import { useOverlayTransition } from './useOverlayTransition';
import { initialFocusCandidates } from '../internal/modal';
import { PICKABLE, claimEvent, isTopOverlay, lockScroll, popOverlay, pushOverlay, trapTab, unlockScroll } from '../internal/overlayStack';

interface DrawerProps {
  isOpen: boolean;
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

// Class strings are written out whole so the app's Tailwind finds them
const widths = {
  start: { small: 'w-[20rem]', medium: 'w-[24rem]', large: 'w-[32rem]' },
  end: { small: 'md:w-[20rem]', medium: 'md:w-[24rem]', large: 'md:w-[32rem]' },
};

// A start Drawer is a full-height panel on the left at every width. An end Drawer is a bottom sheet
// below md, padded above a phone's home indicator, and a full-height panel on the right from md.
const placement = {
  start: 'top-0 bottom-0 left-0 max-w-[85vw]',
  end: 'bottom-0 left-0 right-0 max-h-[90dvh] rounded-t-container pb-[env(safe-area-inset-bottom)] md:pb-0 md:top-0 md:left-auto md:max-h-none md:max-w-[85vw] md:rounded-none',
};

// Hidden off its side. Open it has no transform at all, so a Modal inside the panel is fixed to the
// window and not to the panel.
const hidden = {
  start: '[transform:translateX(-100%)]',
  end: '[transform:translateY(100%)] md:[transform:translateX(100%)]',
};

/**
 * A panel that slides in over a scrim. Focus moves in on open and back to the opener on close; Tab
 * stays inside. Escape and a scrim click close it while it is the top overlay, so a Modal opened from
 * inside it closes first.
 */
export default function Drawer({
  isOpen,
  onClose,
  title,
  'aria-label': ariaLabel,
  side = 'start',
  size = 'medium',
  actions,
  children,
  initialFocus = 'first',
  closeLabel = 'Close',
  id,
  closeFrom,
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const { mounted, visible } = useOverlayTransition(isOpen);

  // Keep onClose in a ref so a new function each render doesn't re-run the focus effect
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Tailwind's md breakpoint
  useEffect(() => {
    if (!isOpen || !closeFrom) return;
    const wide = window.matchMedia('(min-width: 768px)');
    const closeIfWide = () => {
      if (wide.matches) onCloseRef.current();
    };
    closeIfWide();
    wide.addEventListener('change', closeIfWide);
    return () => wide.removeEventListener('change', closeIfWide);
  }, [isOpen, closeFrom]);

  useEffect(() => {
    if (!isOpen || !mounted) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const candidates = initialFocusCandidates(
      Array.from(panel?.querySelectorAll<HTMLElement>(PICKABLE) ?? []),
      Array.from(bodyRef.current?.querySelectorAll<HTMLElement>(PICKABLE) ?? []),
      initialFocus,
    );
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
      // Focus can fall to the page body, when a Modal in the panel gives it back to a menu item
      // that is gone. Tab from there would leave the panel: start again at its first control.
      if (document.activeElement === document.body) {
        e.preventDefault();
        panel.querySelector<HTMLElement>(PICKABLE)?.focus();
        return;
      }
      trapTab(panel, e);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      popOverlay(titleId);
      unlockScroll();
      previouslyFocused?.focus?.();
    };
  }, [isOpen, mounted]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) return null;

  const handleScrimClick = () => {
    if (isTopOverlay(titleId)) onClose();
  };

  // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
  return (
    <div className="fixed inset-0 z-[var(--os-z-overlay)]">
      <div
        aria-hidden="true"
        onClick={handleScrimClick}
        className={`absolute inset-0 bg-misc-scrim/40 transition-opacity duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ${visible ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : ariaLabel}
        tabIndex={-1}
        className={`absolute flex flex-col bg-background-elevated shadow-overlay dark:ring-1 dark:ring-misc-divider outline-none
          ${placement[side]} ${widths[side][size]}
          transition-[transform] duration-[var(--os-duration-fast)] ease-emphasized motion-reduce:transition-none
          ${visible ? '[transform:none]' : hidden[side]}`}
      >
        <div className="flex shrink-0 items-center gap-2 border-b border-misc-divider py-2 pl-4 pr-2">
          {title ? (
            <h2 id={titleId} className="min-w-0 flex-1 text-h5 text-fg-primary">
              {title}
            </h2>
          ) : (
            <div className="flex-1" />
          )}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
          <IconButton color="iconOnly" state="enabled" size="medium" icon={X} ariaLabel={closeLabel} onClick={onClose} />
        </div>
        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4 text-body1 text-fg-primary" style={{ scrollbarWidth: 'thin' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export { Drawer };
