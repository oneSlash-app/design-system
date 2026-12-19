'use client';
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import IconButton from './iconButton';
import { drag } from '../internal/drag';
import { initialFocusCandidates } from '../internal/modal';
import { mover } from '../internal/mover';
import { PICKABLE, claimEvent, isTopOverlay, lockScroll, popOverlay, pushOverlay, trapTab, unlockScroll } from '../internal/overlayStack';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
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
// The sheet spring goes a few px past its stop, so the panel's fill reaches past the window's edge
var bleed = {
    start: 'before:inset-y-0 before:right-full before:w-16',
    end: 'before:inset-x-0 before:top-full before:h-16 md:before:inset-y-0 md:before:left-full md:before:right-auto md:before:h-auto md:before:w-16',
};
// Off its side until the script places it. Open it has no transform at all, so a Modal inside the panel is fixed to the
// window and not to the panel.
var hidden = {
    start: '[transform:translateX(-100%)]',
    end: '[transform:translateY(100%)] md:[transform:translateX(100%)]',
};
/** Let go past this much of the panel, read this many seconds ahead, and it closes */
var CLOSE_AT = 0.45;
var AHEAD = 0.18;
/** How much of a pull past its open place the panel follows */
var STRETCH = 0.35;
/** How long the parent has to close it before the panel goes back, in ms */
var ANSWER = 100;
// The panel's place, in px from open toward the side it came from. It is written to the elements, not to state, so a drag
// renders nothing. It stays mounted until the panel has left.
function useSheet(isOpen, side, canDrag, onClose) {
    var _a;
    var _b = useState(isOpen), mounted = _b[0], setMounted = _b[1];
    var panel = useRef(null);
    var scrim = useRef(null);
    var handle = useRef(null);
    var placed = useRef(false);
    var held = useRef(false);
    var timer = useRef();
    var latest = useRef({ isOpen: isOpen, canDrag: canDrag, onClose: onClose });
    latest.current = { isOpen: isOpen, canDrag: canDrag, onClose: onClose };
    // An end Drawer is a bottom sheet below Tailwind's md breakpoint
    var isSheet = function () { return side === 'end' && !window.matchMedia('(min-width: 768px)').matches; };
    var size = function () { var _a, _b, _c; return (_c = (isSheet() ? (_a = panel.current) === null || _a === void 0 ? void 0 : _a.offsetHeight : (_b = panel.current) === null || _b === void 0 ? void 0 : _b.offsetWidth)) !== null && _c !== void 0 ? _c : 0; };
    var way = side === 'start' ? -1 : 1;
    var draw = function (at) {
        if (!panel.current)
            return;
        panel.current.style.transform = at === 0 ? 'none' : "translate".concat(isSheet() ? 'Y' : 'X', "(").concat(way * at, "px)");
        if (scrim.current)
            scrim.current.style.opacity = String(Math.min(1, Math.max(0, 1 - at / (size() || 1))));
    };
    var place = useRef();
    (_a = place.current) !== null && _a !== void 0 ? _a : (place.current = mover(function (at) { return drawRef.current(at); }));
    var drawRef = useRef(draw);
    drawRef.current = draw;
    useIsomorphicLayoutEffect(function () {
        if (isOpen)
            setMounted(true);
    }, [isOpen]);
    useIsomorphicLayoutEffect(function () {
        if (!mounted)
            return;
        var m = place.current;
        held.current = false;
        clearTimeout(timer.current);
        if (isOpen) {
            if (!placed.current)
                m.put(size());
            placed.current = true;
            m.go(0, 'sheet');
        }
        else {
            var gone = function () {
                placed.current = false;
                setMounted(false);
            };
            m.go(size(), 'sheet', { past: true, onEnd: gone });
        }
        return function () { return m.stop(); };
    }, [isOpen, mounted]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(function () {
        if (!mounted || !handle.current)
            return;
        var m = place.current;
        var el = handle.current;
        var from = 0;
        var along = function (axis) {
            return drag(el, {
                axis: axis,
                canStart: function (e) { return latest.current.isOpen && isSheet() === (axis === 'y') && latest.current.canDrag(e); },
                onStart: function () {
                    clearTimeout(timer.current);
                    m.stop();
                    held.current = true;
                    from = m.at;
                },
                onMove: function (delta) {
                    if (!held.current)
                        return;
                    var at = from + way * delta;
                    m.put(at < 0 ? at * STRETCH : at);
                },
                onEnd: function (_, velocity, cancelled) {
                    if (!held.current)
                        return;
                    held.current = false;
                    var speed = way * velocity;
                    var closes = !cancelled && m.at + speed * AHEAD > size() * CLOSE_AT;
                    m.speed = m.at < 0 ? speed * STRETCH : speed;
                    if (!closes) {
                        m.go(0, 'sheet');
                        return;
                    }
                    timer.current = setTimeout(function () { return m.go(0, 'sheet', { velocity: 0 }); }, ANSWER);
                    latest.current.onClose();
                },
            });
        };
        var stops = [along('x'), along('y')];
        return function () {
            stops.forEach(function (stop) { return stop(); });
            clearTimeout(timer.current);
        };
    }, [mounted, side]); // eslint-disable-line react-hooks/exhaustive-deps
    return { mounted: mounted, panel: panel, scrim: scrim, handle: handle };
}
/**
 * A panel that slides in over a scrim. It can be dragged back by its header, toward the side it came from. Focus moves in on open and back to the opener on close; Tab
 * stays inside. Escape and a scrim click close it while it is the top overlay, so a Modal opened from
 * inside it closes first.
 */
export default function Drawer(_a) {
    var isOpen = _a.isOpen, onClose = _a.onClose, title = _a.title, ariaLabel = _a["aria-label"], _b = _a.side, side = _b === void 0 ? 'start' : _b, _c = _a.size, size = _c === void 0 ? 'medium' : _c, actions = _a.actions, children = _a.children, _d = _a.initialFocus, initialFocus = _d === void 0 ? 'first' : _d, _e = _a.closeLabel, closeLabel = _e === void 0 ? 'Close' : _e, id = _a.id, closeFrom = _a.closeFrom;
    var bodyRef = useRef(null);
    var titleId = useId();
    // A field in the header keeps its own drag
    var canDrag = function (e) { return isTopOverlay(titleId) && !e.target.closest('input, textarea, select, [contenteditable]'); };
    var _f = useSheet(isOpen, side, canDrag, onClose), mounted = _f.mounted, panelRef = _f.panel, scrimRef = _f.scrim, handleRef = _f.handle;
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
      <div ref={scrimRef} aria-hidden="true" onClick={handleScrimClick} className="absolute inset-0 bg-misc-scrim/40 opacity-0"/>
      <div ref={panelRef} id={id} role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : ariaLabel} tabIndex={-1} className={"absolute flex flex-col bg-background-elevated shadow-overlay dark:ring-1 dark:ring-misc-divider outline-none\n          ".concat(placement[side], " ").concat(widths[side][size], "\n          before:absolute before:bg-background-elevated ").concat(bleed[side], "\n          ").concat(hidden[side])}>
        <div ref={handleRef} className={"relative flex shrink-0 select-none items-center gap-2 border-b border-misc-divider py-2 pl-4 pr-2 touch-pinch-zoom ".concat(side === 'end' ? 'md:touch-pan-y' : 'touch-pan-y')}>
          {side === 'end' && <span aria-hidden="true" className="absolute left-1/2 top-1 h-1 w-9 -translate-x-1/2 rounded-full bg-fg-disabled md:hidden"/>}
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
