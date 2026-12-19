'use client';
import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import IconButton from './iconButton';
import { shouldAutoDismiss } from '../internal/alert';
var bgClassMap = {
    error: 'bg-error-alertBg',
    warning: 'bg-warning-alertBg',
    info: 'bg-info-alertBg',
    success: 'bg-success-alertBg',
    default: 'bg-secondary-main',
};
var AUTO_DISMISS_MS = 5000;
var EXIT_MS = 150;
// Toasts slide in from the top edge (position + opacity only), overshooting once, and leave quickly
var motionClasses = {
    enter: 'duration-[var(--os-duration-pop)] ease-spring',
    exit: 'duration-[var(--os-duration-fast)] ease-in',
};
export default function Alert(_a) {
    var _b;
    var id = _a.id, _c = _a.open, open = _c === void 0 ? true : _c, type = _a.type, message = _a.message, secondMessage = _a.secondMessage, onClose = _a.onClose, _d = _a.showCloseButton, showCloseButton = _d === void 0 ? false : _d, _e = _a.closeLabel, closeLabel = _e === void 0 ? 'Dismiss' : _e, _f = _a.variant, variant = _f === void 0 ? 'toast' : _f, autoDismiss = _a.autoDismiss, _g = _a.announce, announce = _g === void 0 ? true : _g, action = _a.action;
    var showAction = action && variant === 'inline';
    var _h = useState(false), isVisible = _h[0], setIsVisible = _h[1];
    var _j = useState(false), shouldRender = _j[0], setShouldRender = _j[1];
    // Auto-dismiss pauses while the toast is hovered or focused
    var _k = useState(false), isPaused = _k[0], setIsPaused = _k[1];
    var remainingMs = useRef(AUTO_DISMISS_MS);
    var closeTimer = useRef();
    useEffect(function () {
        if (open) {
            setShouldRender(true);
            remainingMs.current = AUTO_DISMISS_MS;
            // Small delay to trigger the animation
            var showTimer_1 = setTimeout(function () { return setIsVisible(true); }, 10);
            return function () { return clearTimeout(showTimer_1); };
        }
        else if (shouldRender) {
            // When open becomes false, trigger fade out
            setIsVisible(false);
            var hideTimer_1 = setTimeout(function () {
                setShouldRender(false);
            }, EXIT_MS);
            return function () { return clearTimeout(hideTimer_1); };
        }
    }, [open, showCloseButton, shouldRender]);
    // Auto-dismiss unless autoDismiss says otherwise; by default only an alert with no close button
    var autoDismissOn = shouldAutoDismiss({ autoDismiss: autoDismiss, showCloseButton: showCloseButton });
    useEffect(function () {
        if (!open || !shouldRender || !autoDismissOn || isPaused)
            return;
        var startedAt = Date.now();
        var dismissTimer = setTimeout(function () { return handleClose(); }, remainingMs.current);
        return function () {
            clearTimeout(dismissTimer);
            remainingMs.current -= Date.now() - startedAt;
        };
    }, [open, shouldRender, autoDismissOn, isPaused]); // eslint-disable-line react-hooks/exhaustive-deps
    var handleClose = function () {
        setIsVisible(false);
        // Wait for animation to complete before unmounting
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(function () {
            setShouldRender(false);
            onClose === null || onClose === void 0 ? void 0 : onClose();
        }, EXIT_MS);
    };
    // An alert taken away while it is closing does not call onClose afterwards
    useEffect(function () { return function () { return clearTimeout(closeTimer.current); }; }, []);
    if (!shouldRender)
        return null;
    var bgClasses = (_b = bgClassMap[type]) !== null && _b !== void 0 ? _b : bgClassMap.default;
    // The default alert sits on secondary.main, whose label is secondary.contrast; the status backgrounds take text.primary
    var textClasses = bgClasses === bgClassMap.default ? 'text-secondary-contrast' : 'text-fg-primary';
    var alertContent = (<div id={id} 
    // Errors interrupt screen readers; everything else is announced politely
    role={announce ? (type === 'error' ? 'alert' : 'status') : undefined} onMouseEnter={function () { return setIsPaused(true); }} onMouseLeave={function () { return setIsPaused(false); }} onFocus={function () { return setIsPaused(true); }} onBlur={function () { return setIsPaused(false); }} className={"flex ".concat(secondMessage ? 'items-start' : 'items-center', " justify-between w-full p-2 rounded-control transition-[opacity,transform] ").concat(isVisible ? motionClasses.enter : motionClasses.exit, " motion-reduce:transition-none ").concat(bgClasses, " ").concat(isVisible ? 'opacity-100 translate-y-0' : variant === 'toast' ? 'opacity-0 -translate-y-[calc(100%+1rem)]' : 'opacity-0', " ").concat(variant === 'toast' ? 'max-w-md pointer-events-auto' : '')}>
      <div className={"flex items-start gap-2 ".concat(textClasses)}>
        {/* With two lines, nudge the text so its first line centers on the close button */}
        <div className={"flex flex-col text-left ".concat(secondMessage && (showCloseButton || showAction) ? 'pt-[3px]' : '')}>
          <span className="text-body2">{message}</span>
          {secondMessage && (<span className="text-body2 opacity-70">{secondMessage}</span>)}
        </div>
      </div>
      {(showAction || showCloseButton) && (<div className={showAction ? 'ml-4 flex flex-shrink-0 items-center gap-2' : 'ml-4'}>
          {showAction && action}
          {showCloseButton && (<IconButton color="iconOnly" state="enabled" size="small" icon={X} ariaLabel={closeLabel} onClick={handleClose}/>)}
        </div>)}
    </div>);
    if (variant === 'inline') {
        return alertContent;
    }
    return (<div className="fixed top-4 inset-x-0 z-[var(--os-z-overlay)] flex justify-center pointer-events-none">
      {alertContent}
    </div>);
}
