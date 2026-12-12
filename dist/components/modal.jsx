'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useEffect, useId, useRef } from 'react';
import { overlayHidden, overlayTransition, overlayVisible } from './sharedStyles';
import { useOverlayTransition } from './useOverlayTransition';
import { initialFocusCandidates } from '../internal/modal';
import { PICKABLE, claimEvent, isTopOverlay, lockScroll, popOverlay, pushOverlay, trapTab, unlockScroll } from '../internal/overlayStack';
export default function Modal(_a) {
    var isOpen = _a.isOpen, title = _a.title, secondTitle = _a.secondTitle, children = _a.children, onClose = _a.onClose, actions = _a.actions, top = _a.top, _b = _a.size, size = _b === void 0 ? 'medium' : _b, _c = _a.initialFocus, initialFocus = _c === void 0 ? 'first' : _c, ariaLabel = _a["aria-label"], _d = _a.placement, placement = _d === void 0 ? 'center' : _d, returnFocus = _a.returnFocus;
    var panelRef = useRef(null);
    var bodyRef = useRef(null);
    var topRef = useRef(null);
    var titleId = useId();
    var _e = useOverlayTransition(isOpen), mounted = _e.mounted, visible = _e.visible;
    // Keep onClose in a ref so a new function each render doesn't re-run the focus effect
    var onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;
    var returnFocusRef = useRef(returnFocus);
    returnFocusRef.current = returnFocus;
    // Move focus into the panel, trap Tab inside it, close on Escape,
    // lock page scroll, and give focus back to the trigger on close.
    // Escape and Tab act only while this Modal is the top overlay (see internal/overlayStack).
    useEffect(function () {
        var _a, _b, _c, _d, _e;
        // Wait for the panel to mount before moving focus into it
        if (!isOpen || !mounted)
            return;
        var previouslyFocused = document.activeElement;
        var panel = panelRef.current;
        var candidates = initialFocusCandidates(Array.from((_a = panel === null || panel === void 0 ? void 0 : panel.querySelectorAll(PICKABLE)) !== null && _a !== void 0 ? _a : []), __spreadArray(__spreadArray([], Array.from((_c = (_b = topRef.current) === null || _b === void 0 ? void 0 : _b.querySelectorAll(PICKABLE)) !== null && _c !== void 0 ? _c : []), true), Array.from((_e = (_d = bodyRef.current) === null || _d === void 0 ? void 0 : _d.querySelectorAll(PICKABLE)) !== null && _e !== void 0 ? _e : []), true), initialFocus);
        // An element that is hidden or display:none ignores focus(); try the next one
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
            if (!isTopOverlay(titleId))
                return;
            if (e.key === 'Escape') {
                if (claimEvent(e))
                    onCloseRef.current();
                return;
            }
            if (e.key !== 'Tab' || !panel)
                return;
            trapTab(panel, e);
        };
        window.addEventListener('keydown', handleKeyDown);
        return function () {
            var _a, _b, _c;
            window.removeEventListener('keydown', handleKeyDown);
            popOverlay(titleId);
            unlockScroll();
            if (previouslyFocused === null || previouslyFocused === void 0 ? void 0 : previouslyFocused.isConnected)
                (_a = previouslyFocused.focus) === null || _a === void 0 ? void 0 : _a.call(previouslyFocused);
            else
                (_c = (_b = returnFocusRef.current) === null || _b === void 0 ? void 0 : _b.call(returnFocusRef)) === null || _c === void 0 ? void 0 : _c.focus();
        };
    }, [isOpen, mounted]);
    // Determine width based on size prop
    var sizeConfig = {
        small: { width: 'w-[30rem]', maxWidth: '30rem' },
        medium: { width: 'w-[37.5rem]', maxWidth: '37.5rem' },
        large: { width: 'w-[64rem]', maxWidth: '64rem' },
    };
    var fill = size === 'fill';
    var _f = fill
        ? { width: 'w-[calc(100vw-16px)] h-[calc(100dvh-16px)] md:w-[calc(100vw-32px)] md:h-[calc(100dvh-32px)]', maxWidth: undefined }
        : sizeConfig[size], modalWidth = _f.width, maxWidth = _f.maxWidth;
    var panelStyle = fill
        ? { overflow: 'hidden' }
        : { maxWidth: maxWidth, width: 'calc(100vw - 64px)', maxHeight: '90vh', overflow: 'hidden' };
    var align = placement === 'top' ? 'items-start pt-2 sm:items-center sm:pt-0' : 'items-center';
    // close modal by clicking elsewhere
    var handleOverlayClick = function (e) {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };
    if (!mounted)
        return null;
    // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
    return (<div className={"fixed bg-misc-scrim/40 flex ".concat(align, " justify-center z-[var(--os-z-overlay)]\n        transition-opacity duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none ").concat(visible ? 'opacity-100' : 'opacity-0')} style={{ top: 0, left: 0, right: 0, bottom: 0 }} onClick={handleOverlayClick}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label={ariaLabel} aria-labelledby={title && !ariaLabel ? titleId : undefined} tabIndex={-1} className={"bg-background-elevated dark:ring-1 dark:ring-misc-divider rounded-control ".concat(modalWidth, " flex flex-col outline-none\n          ").concat(overlayTransition, " ").concat(visible ? overlayVisible : overlayHidden)} style={panelStyle}>
        {(title || actions) && (
        // Below sm the header wraps and the actions take their own line, end-aligned, so a long action is never cut off.
        // Each phone class is undone from sm up.
        <div className="px-6 py-3 border-b border-misc-divider flex justify-between items-start flex-wrap gap-y-2 sm:flex-nowrap sm:gap-y-0" style={{ flexShrink: 0 }}>
            {title && (<div className="flex flex-col">
                <h2 id={titleId} className="text-h5 text-fg-primary">
                  {title}
                </h2>
                {secondTitle && (<span className="text-body2 opacity-70 text-fg-primary">
                    {secondTitle}
                  </span>)}
              </div>)}
            {actions && (<div className="flex space-x-2 basis-full justify-end sm:basis-auto sm:justify-start">
                {actions}
              </div>)}
          </div>)}

        {top && (<div ref={topRef} className="text-body1 space-y-2 text-fg-primary px-6 pt-6" style={{ flexShrink: 0 }}>
            {top}
          </div>)}

        <div ref={bodyRef} className={"text-body1 space-y-4 text-fg-primary p-6".concat(top ? ' pt-4' : '')} style={{
            overflowY: 'auto',
            flexGrow: 1,
            minHeight: 0,
            // A thin scrollbar is the only cue that long content scrolls
            scrollbarWidth: 'thin',
        }}>
          {children}
        </div>

      </div>
    </div>);
}
