'use client';
import React, { useState, useEffect, useRef, isValidElement } from 'react';
import { createPortal } from 'react-dom';
import { usePopper } from 'react-popper';
import { overlayHidden, overlayTransition, overlayVisible } from './sharedStyles';
import { useOverlayTransition } from './useOverlayTransition';
import Menu from './menu';
import { isInTopOverlay } from '../internal/overlayStack';
export default function Popover(_a) {
    var id = _a.id, anchorEl = _a.anchorEl, open = _a.open, onClose = _a.onClose, children = _a.children, _b = _a.returnFocus, returnFocus = _b === void 0 ? false : _b, ariaLabel = _a["aria-label"], ariaLabelledby = _a["aria-labelledby"];
    var _c = useState(null), popoverElement = _c[0], setPopoverElement = _c[1];
    var _d = useState(false), hasMounted = _d[0], setHasMounted = _d[1];
    var _e = useOverlayTransition(open), mounted = _e.mounted, visible = _e.visible;
    // Initialize Popper.js
    var _f = usePopper(anchorEl, popoverElement, {
        placement: 'bottom-start', // Default placement, can be customized
        modifiers: [
            { name: 'offset', options: { offset: [0, 4] } }, // Same 4px gap as the Select menu and Tooltip
        ],
    }), styles = _f.styles, attributes = _f.attributes;
    // Close on outside clicks and Escape. Clicks on the anchor are left to the
    // anchor's own toggle, otherwise the popover would close and reopen.
    useEffect(function () {
        var handleClickOutside = function (event) {
            var target = event.target;
            if (popoverElement && !popoverElement.contains(target) && anchorEl && !anchorEl.contains(target)) {
                onClose();
            }
        };
        var handleKeyDown = function (event) {
            if (event.key === 'Escape') {
                // Under a Modal or Drawer opened after it, the Escape belongs to that overlay
                if (!isInTopOverlay(anchorEl))
                    return;
                // Close only the Popover: keep this Escape from reaching a Modal's window listener
                event.stopPropagation();
                onClose();
            }
            else if (event.key === 'Tab' && returnFocus && anchorEl && (popoverElement === null || popoverElement === void 0 ? void 0 : popoverElement.contains(event.target))) {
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
        return function () {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, anchorEl, popoverElement, onClose, returnFocus]);
    // On close, wait one task so a click outside has moved focus first: a click on something
    // focusable keeps it there; a click on nothing leaves it on the body, and then the anchor takes it.
    // A caller may clear `anchorEl` in the same render that closes it, so the last one set is kept.
    var wasOpen = useRef(open);
    var lastAnchor = useRef(anchorEl);
    if (anchorEl)
        lastAnchor.current = anchorEl;
    useEffect(function () {
        var closed = wasOpen.current && !open;
        wasOpen.current = open;
        var target = lastAnchor.current;
        if (!closed || !returnFocus || !target)
            return;
        var timer = setTimeout(function () {
            var active = document.activeElement;
            if (!active || active === document.body || (popoverElement === null || popoverElement === void 0 ? void 0 : popoverElement.contains(active)))
                target.focus();
        }, 0);
        return function () { return clearTimeout(timer); };
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
    // Ensure popover is only rendered after the component mounts
    useEffect(function () {
        setHasMounted(true);
    }, []);
    if (!mounted || !hasMounted || !anchorEl)
        return null;
    // A Menu brings its own surface (4px inset, container corners), so the
    // popover adds none around it rather than doubling the padding and edges.
    var isMenu = isValidElement(children) && children.type === Menu;
    // A Popover with no name of its own takes the Menu's, so a dialog around a Menu is never unnamed
    var menuLabel = isMenu ? children.props['aria-label'] : undefined;
    var dialogLabel = ariaLabelledby ? undefined : ariaLabel !== null && ariaLabel !== void 0 ? ariaLabel : menuLabel;
    var panelClass = isMenu
        ? ''
        : 'bg-background-overlay dark:ring-1 dark:ring-misc-divider rounded-control shadow-overlay p-2';
    // Render popover in a portal to prevent layout shifts and positioning issues
    // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
    return createPortal(<div id={id} ref={setPopoverElement} style={styles.popper} {...attributes.popper} className="z-[var(--os-z-overlay)]" role="dialog" aria-label={dialogLabel} aria-labelledby={ariaLabelledby}>
      {/* Popper owns the outer transform, so the fade and scale go on this inner panel */}
      <div className={"".concat(panelClass, " origin-top-left\n          ").concat(overlayTransition, " ").concat(visible ? overlayVisible : overlayHidden)}>
        {children}
      </div>
    </div>, document.body // Mounting the popover in the document body for isolation
    );
}
