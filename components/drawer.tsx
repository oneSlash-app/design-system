'use client';
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import IconButton from './iconButton';
import { drag } from '../internal/drag';
import { initialFocusCandidates } from '../internal/modal';
import { mover, type Mover } from '../internal/mover';
import { PICKABLE, claimEvent, isTopOverlay, lockScroll, popOverlay, pushOverlay, trapTab, unlockScroll } from '../internal/overlayStack';

// useLayoutEffect warns during server rendering on React 18
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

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

// The sheet spring goes a few px past its stop, so the panel's fill reaches past the window's edge
const bleed = {
  start: 'before:inset-y-0 before:right-full before:w-16',
  end: 'before:inset-x-0 before:top-full before:h-16 md:before:inset-y-0 md:before:left-full md:before:right-auto md:before:h-auto md:before:w-16',
};

// Off its side until the script places it. Open it has no transform at all, so a Modal inside the panel is fixed to the
// window and not to the panel.
const hidden = {
  start: '[transform:translateX(-100%)]',
  end: '[transform:translateY(100%)] md:[transform:translateX(100%)]',
};

/** Let go past this much of the panel, read this many seconds ahead, and it closes */
const CLOSE_AT = 0.45;
const AHEAD = 0.18;
/** How much of a pull past its open place the panel follows */
const STRETCH = 0.35;
/** How long the parent has to close it before the panel goes back, in ms */
const ANSWER = 100;

// The panel's place, in px from open toward the side it came from. It is written to the elements, not to state, so a drag
// renders nothing. It stays mounted until the panel has left.
function useSheet(isOpen: boolean, side: 'start' | 'end', canDrag: (e: PointerEvent) => boolean, onClose: () => void) {
  const [mounted, setMounted] = useState(isOpen);
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  const held = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const latest = useRef({ isOpen, canDrag, onClose });
  latest.current = { isOpen, canDrag, onClose };

  // An end Drawer is a bottom sheet below Tailwind's md breakpoint
  const isSheet = () => side === 'end' && !window.matchMedia('(min-width: 768px)').matches;
  const size = () => (isSheet() ? panel.current?.offsetHeight : panel.current?.offsetWidth) ?? 0;
  const way = side === 'start' ? -1 : 1;
  const draw = (at: number) => {
    if (!panel.current) return;
    panel.current.style.transform = at === 0 ? 'none' : `translate${isSheet() ? 'Y' : 'X'}(${way * at}px)`;
    if (scrim.current) scrim.current.style.opacity = String(Math.min(1, Math.max(0, 1 - at / (size() || 1))));
  };
  const place = useRef<Mover>();
  place.current ??= mover((at) => drawRef.current(at));
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useIsomorphicLayoutEffect(() => {
    if (isOpen) setMounted(true);
  }, [isOpen]);

  useIsomorphicLayoutEffect(() => {
    if (!mounted) return;
    const m = place.current!;
    held.current = false;
    clearTimeout(timer.current);
    if (isOpen) {
      if (!placed.current) m.put(size());
      placed.current = true;
      m.go(0, 'sheet');
    } else {
      const gone = () => {
        placed.current = false;
        setMounted(false);
      };
      m.go(size(), 'sheet', { past: true, onEnd: gone });
    }
    return () => m.stop();
  }, [isOpen, mounted]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mounted || !handle.current) return;
    const m = place.current!;
    const el = handle.current;
    let from = 0;
    const along = (axis: 'x' | 'y') =>
      drag(el, {
        axis,
        canStart: (e) => latest.current.isOpen && isSheet() === (axis === 'y') && latest.current.canDrag(e),
        onStart: () => {
          clearTimeout(timer.current);
          m.stop();
          held.current = true;
          from = m.at;
        },
        onMove: (delta) => {
          if (!held.current) return;
          const at = from + way * delta;
          m.put(at < 0 ? at * STRETCH : at);
        },
        onEnd: (_, velocity, cancelled) => {
          if (!held.current) return;
          held.current = false;
          const speed = way * velocity;
          const closes = !cancelled && m.at + speed * AHEAD > size() * CLOSE_AT;
          m.speed = m.at < 0 ? speed * STRETCH : speed;
          if (!closes) {
            m.go(0, 'sheet');
            return;
          }
          timer.current = setTimeout(() => m.go(0, 'sheet', { velocity: 0 }), ANSWER);
          latest.current.onClose();
        },
      });
    const stops = [along('x'), along('y')];
    return () => {
      stops.forEach((stop) => stop());
      clearTimeout(timer.current);
    };
  }, [mounted, side]); // eslint-disable-line react-hooks/exhaustive-deps

  return { mounted, panel, scrim, handle };
}

/**
 * A panel that slides in over a scrim. It can be dragged back by its header, toward the side it came from. Focus moves in on open and back to the opener on close; Tab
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
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // A field in the header keeps its own drag
  const canDrag = (e: PointerEvent) => isTopOverlay(titleId) && !(e.target as Element).closest('input, textarea, select, [contenteditable]');
  const { mounted, panel: panelRef, scrim: scrimRef, handle: handleRef } = useSheet(isOpen, side, canDrag, onClose);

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
        ref={scrimRef}
        aria-hidden="true"
        onClick={handleScrimClick}
        className="absolute inset-0 bg-misc-scrim/40 opacity-0"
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
          before:absolute before:bg-background-elevated ${bleed[side]}
          ${hidden[side]}`}
      >
        <div
          ref={handleRef}
          className={`relative flex shrink-0 select-none items-center gap-2 border-b border-misc-divider py-2 pl-4 pr-2 touch-pinch-zoom ${side === 'end' ? 'md:touch-pan-y' : 'touch-pan-y'}`}
        >
          {side === 'end' && <span aria-hidden="true" className="absolute left-1/2 top-1 h-1 w-9 -translate-x-1/2 rounded-full bg-fg-disabled md:hidden" />}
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
