'use client';
import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import IconButton from './iconButton';
import { useOverlayTransition } from './useOverlayTransition';
import { initialFocusCandidates } from '../internal/modal';
import { PICKABLE, claimEvent, isTopOverlay, lockScroll, popOverlay, pushOverlay, trapTab, unlockScroll } from '../internal/overlayStack';
// Class strings are written out whole so the app's Tailwind finds them
var widths = {
    start: { small: 'w-[20rem]', medium: 'w-[24rem]', large: 'w-[32rem]' },
    end: { small: 'md:w-[20rem]', medium: 'md:w-[24rem]', large: 'md:w-[32rem]' },
};
// A start Drawer is a full-height panel on the left at every width. An end Drawer is a bottom sheet
// below md, padded above a phone's home indicator, and a full-height panel on the right from md.
var placement = {
    start: 'top-0 bottom-0 left-0 max-w-[85vw]',
    end: 'bottom-0 left-0 right-0 max-h-[90dvh] rounded-t-container pb-[env(safe-area-inset-bottom)] md:pb-0 md:top-0 md:left-auto md:max-h-none md:max-w-[85vw] md:rounded-none',
};
// Hidden off its side. Open it has no transform at all, so a Modal inside the panel is fixed to the
// window and not to the panel.
var hidden = {
    start: '[transform:translateX(-100%)]',
    end: '[transform:translateY(100%)] md:[transform:translateX(100%)]',
};
/**
 * A panel that slides in over a scrim. Focus moves in on open and back to the opener on close; Tab
 * stays inside. Escape and a scrim click close it while it is the top overlay, so a Modal opened from
 * inside it closes first.
 */
export default function Drawer(_a) {
    var isOpen = _a.isOpen, onClose = _a.onClose, title = _a.title, ariaLabel = _a["aria-label"], _b = _a.side, side = _b === void 0 ? 'start' : _b, _c = _a.size, size = _c === void 0 ? 'medium' : _c, actions = _a.actions, children = _a.children, _d = _a.initialFocus, initialFocus = _d === void 0 ? 'first' : _d, _e = _a.closeLabel, closeLabel = _e === void 0 ? 'Close' : _e, id = _a.id, closeFrom = _a.closeFrom;
    var panelRef = useRef(null);
    var bodyRef = useRef(null);
    var titleId = useId();
    var _f = useOverlayTransition(isOpen), mounted = _f.mounted, visible = _f.visible;
    // Keep onClose in a ref so a new function each render doesn't re-run the focus effect
    var onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;
    // Tailwind's md breakpoint
    useEffect(function () {
        if (!isOpen || !closeFrom)
            return;
        var wide = window.matchMedia('(min-width: 768px)');
        var closeIfWide = function () {
            if (wide.matches)
                onCloseRef.current();
        };
        closeIfWide();
        wide.addEventListener('change', closeIfWide);
        return function () { return wide.removeEventListener('change', closeIfWide); };
    }, [isOpen, closeFrom]);
    useEffect(function () {
        var _a, _b, _c;
        if (!isOpen || !mounted)
            return;
        var previouslyFocused = document.activeElement;
        var panel = panelRef.current;
        var candidates = initialFocusCandidates(Array.from((_a = panel === null || panel === void 0 ? void 0 : panel.querySelectorAll(PICKABLE)) !== null && _a !== void 0 ? _a : []), Array.from((_c = (_b = bodyRef.current) === null || _b === void 0 ? void 0 : _b.querySelectorAll(PICKABLE)) !== null && _c !== void 0 ? _c : []), initialFocus);
        for (var _i = 0, candidates_1 = candidates; _i < candidates_1.length; _i++) {
            var candidate = candidates_1[_i];
            candidate.focus();
            if (panel === null || panel === void 0 ? void 0 : panel.contains(document.activeElement))
                break;
        }
        if (panel && !panel.contains(document.activeElement))
            panel.focus();
        pushOverlay(titleId, panel);
        lockScroll();
        var handleKeyDown = function (e) {
            var _a;
            if (!isTopOverlay(titleId))
                return;
            if (e.key === 'Escape') {
                if (claimEvent(e))
                    onCloseRef.current();
                return;
            }
            if (e.key !== 'Tab' || !panel)
                return;
            // Focus can fall to the page body, when a Modal in the panel gives it back to a menu item
            // that is gone. Tab from there would leave the panel: start again at its first control.
            if (document.activeElement === document.body) {
                e.preventDefault();
                (_a = panel.querySelector(PICKABLE)) === null || _a === void 0 ? void 0 : _a.focus();
                return;
            }
            trapTab(panel, e);
        };
        window.addEventListener('keydown', handleKeyDown);
        return function () {
            var _a;
            window.removeEventListener('keydown', handleKeyDown);
            popOverlay(titleId);
            unlockScroll();
            (_a = previouslyFocused === null || previouslyFocused === void 0 ? void 0 : previouslyFocused.focus) === null || _a === void 0 ? void 0 : _a.call(previouslyFocused);
        };
    }, [isOpen, mounted]); // eslint-disable-line react-hooks/exhaustive-deps
    if (!mounted)
        return null;
    var handleScrimClick = function () {
        if (isTopOverlay(titleId))
            onClose();
    };
    // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
    return (<div className="fixed inset-0 z-[var(--os-z-overlay)]">
      <div aria-hidden="true" onClick={handleScrimClick} className={"absolute inset-0 bg-misc-scrim/40 transition-opacity duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ".concat(visible ? 'opacity-100' : 'opacity-0')}/>
      <div ref={panelRef} id={id} role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : ariaLabel} tabIndex={-1} className={"absolute flex flex-col bg-background-elevated shadow-overlay dark:ring-1 dark:ring-misc-divider outline-none\n          ".concat(placement[side], " ").concat(widths[side][size], "\n          transition-[transform] duration-[var(--os-duration-fast)] ease-emphasized motion-reduce:transition-none\n          ").concat(visible ? '[transform:none]' : hidden[side])}>
        <div className="flex shrink-0 items-center gap-2 border-b border-misc-divider py-2 pl-4 pr-2">
          {title ? (<h2 id={titleId} className="min-w-0 flex-1 text-h5 text-fg-primary">
              {title}
            </h2>) : (<div className="flex-1"/>)}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
          <IconButton color="iconOnly" state="enabled" size="medium" icon={X} ariaLabel={closeLabel} onClick={onClose}/>
        </div>
        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4 text-body1 text-fg-primary" style={{ scrollbarWidth: 'thin' }}>
          {children}
        </div>
      </div>
    </div>);
}
export { Drawer };
