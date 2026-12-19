'use client';
import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, isValidElement } from 'react';
import { createPortal } from 'react-dom';
import { usePopper } from 'react-popper';
import { anchoredHidden, anchoredTransition, overlayVisible } from './sharedStyles';
import { useOverlayTransition } from './useOverlayTransition';
import Menu from './menu';
import { PICKABLE, isInTopOverlay } from '../internal/overlayStack';
import { pressPoint, restingBox } from '../internal/press';
// useLayoutEffect warns during server rendering on React 18
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// PICKABLE plus the other things a browser stops on with Tab
var TAB_STOPS = "".concat(PICKABLE, ", details > summary:first-of-type, [contenteditable]:not([contenteditable=\"false\"]), iframe");
var isRadio = function (el) { return el instanceof HTMLInputElement && el.type === 'radio'; };
// Radios with the same name in the same form are one Tab stop
var sameGroup = function (a, b) { return isRadio(a) && isRadio(b) && a.name !== '' && a.name === b.name && a.form === b.form; };
// The `tabWithin` control after `from` (before it with `back`), or undefined when Tab should leave
function tabNeighbor(panel, from, back) {
    var usable = Array.from(panel.querySelectorAll(TAB_STOPS)).filter(function (el) {
        var _a, _b;
        // Chrome reports tabIndex -1 for editable text that has no tabindex attribute, though Tab stops on it
        return (el.tabIndex >= 0 || (el.isContentEditable && !((_a = el.parentElement) === null || _a === void 0 ? void 0 : _a.isContentEditable) && !el.hasAttribute('tabindex'))) &&
            !el.matches(':disabled') &&
            !el.closest('[inert]') &&
            // False under `content-visibility: hidden`, which keeps client rects
            ((_b = el.checkVisibility) === null || _b === void 0 ? void 0 : _b.call(el)) !== false &&
            // A closed details keeps client rects for its content in Chrome
            !el.closest('details:not([open]) > :not(summary:first-of-type)') &&
            el.getClientRects().length > 0 &&
            getComputedStyle(el).visibility !== 'hidden';
    });
    // A group's stop is its checked radio; with none checked, the first, or the last going back
    var stops = usable.filter(function (el) {
        var _a;
        if (!isRadio(el))
            return true;
        var group = usable.filter(function (other) { return other === el || sameGroup(other, el); });
        return el === ((_a = group.find(function (other) { return other.checked; })) !== null && _a !== void 0 ? _a : group[back ? group.length - 1 : 0]);
    });
    var index = stops.findIndex(function (el) { return el === from || sameGroup(el, from); });
    return index < 0 ? undefined : stops[index + (back ? -1 : 1)];
}
export default function Popover(_a) {
    var id = _a.id, anchorEl = _a.anchorEl, open = _a.open, onClose = _a.onClose, children = _a.children, _b = _a.returnFocus, returnFocus = _b === void 0 ? false : _b, _c = _a.tabWithin, tabWithin = _c === void 0 ? false : _c, ariaLabel = _a["aria-label"], ariaLabelledby = _a["aria-labelledby"];
    var _d = useState(null), popoverElement = _d[0], setPopoverElement = _d[1];
    var _e = useState(false), hasMounted = _e[0], setHasMounted = _e[1];
    var _f = useOverlayTransition(open), mounted = _f.mounted, visible = _f.visible;
    // Initialize Popper.js
    // A click comes while its button is still pressed in, so Popper gets the button's box at rest
    var reference = useMemo(function () { return (typeof Element !== 'undefined' && anchorEl instanceof Element ? { getBoundingClientRect: function () { return restingBox(anchorEl); }, contextElement: anchorEl } : anchorEl); }, [anchorEl]);
    var _g = usePopper(reference, popoverElement, {
        placement: 'bottom-start', // Default placement, can be customized
        modifiers: [
            { name: 'offset', options: { offset: [0, 4] } }, // Same 4px gap as the Select menu and Tooltip
        ],
    }), styles = _g.styles, attributes = _g.attributes;
    // Close on outside clicks and Escape. Clicks on the anchor are left to the
    // anchor's own toggle, otherwise the popover would close and reopen.
    useEffect(function () {
        var handleClickOutside = function (event) {
            var target = event.target;
            if (popoverElement && !popoverElement.contains(target) && anchorEl && !(anchorEl instanceof Element && anchorEl.contains(target))) {
                onClose();
            }
        };
        var handleKeyDown = function (event) {
            if (event.key === 'Escape') {
                // Under a Modal or Drawer opened after it, the Escape belongs to that overlay
                // A virtual anchor is in no panel itself, so its contextElement answers for it
                if (!isInTopOverlay(anchorEl && !(anchorEl instanceof Element) ? anchorEl.contextElement : anchorEl))
                    return;
                // Close only the Popover: keep this Escape from reaching a Modal's window listener
                event.stopPropagation();
                onClose();
            }
            else if (event.key === 'Tab' && returnFocus && anchorEl instanceof Element && (popoverElement === null || popoverElement === void 0 ? void 0 : popoverElement.contains(event.target))) {
                if (tabWithin) {
                    if (event.defaultPrevented)
                        return;
                    var next = tabNeighbor(popoverElement, event.target, event.shiftKey);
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
        return function () {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, anchorEl, popoverElement, onClose, returnFocus, tabWithin]);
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
        if (!closed || !returnFocus || !(target instanceof Element))
            return;
        var timer = setTimeout(function () {
            var active = document.activeElement;
            if (!active || active === document.body || (popoverElement === null || popoverElement === void 0 ? void 0 : popoverElement.contains(active)))
                target.focus();
        }, 0);
        return function () { return clearTimeout(timer); };
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
    // Grow from the point pressed on the anchor, or the anchor's center when a key or the app opened it. The scale's
    // origin is measured from the panel's unscaled box, so the Popover comes out of the button whichever side Popper put
    // it on. The point is kept while it is open, so the Popover goes back where it came from.
    var panelRef = useRef(null);
    var openedAt = useRef(null);
    useIsomorphicLayoutEffect(function () {
        if (open)
            openedAt.current = anchorEl instanceof Element ? pressPoint(anchorEl) : null;
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
    useIsomorphicLayoutEffect(function () {
        var _a;
        var panel = panelRef.current;
        if (!panel || !popoverElement || !anchorEl)
            return;
        var from = anchorEl instanceof Element ? restingBox(anchorEl) : anchorEl.getBoundingClientRect();
        var box = popoverElement.getBoundingClientRect();
        var _b = (_a = openedAt.current) !== null && _a !== void 0 ? _a : { x: from.width / 2, y: from.height / 2 }, x = _b.x, y = _b.y;
        panel.style.transformOrigin = "".concat(from.left + x - box.left, "px ").concat(from.top + y - box.top, "px");
    }, [styles.popper, anchorEl, popoverElement, visible]);
    // Ensure popover is only rendered after the component mounts
    useEffect(function () {
        setHasMounted(true);
    }, []);
    if (!mounted || !hasMounted || !anchorEl)
        return null;
    // A Menu brings its own surface (4px inset, container corners), so the
    // popover adds none around it rather than doubling the padding and edges.
    var isMenu = isValidElement(children) && children.type === Menu;
    var dialogLabel = ariaLabelledby ? undefined : ariaLabel;
    var panelClass = isMenu
        ? ''
        : 'bg-background-overlay dark:ring-1 dark:ring-misc-divider rounded-control shadow-overlay p-2';
    // Render popover in a portal to prevent layout shifts and positioning issues
    // dark-only edge: a ring only in dark mode, so it keeps a dark: variant (it follows whatever dark variant the app's preset/@theme defines, class-only or OS-aware)
    return createPortal(<div id={id} ref={setPopoverElement} style={styles.popper} {...attributes.popper} className="z-[var(--os-z-overlay)]" role="dialog" aria-label={dialogLabel} aria-labelledby={ariaLabelledby}>
      {/* Popper owns the outer transform, so the fade and scale go on this inner panel */}
      <div ref={panelRef} className={"".concat(panelClass, " origin-top-left\n          ").concat(anchoredTransition, " ").concat(visible ? overlayVisible : anchoredHidden)}>
        {children}
      </div>
    </div>, document.body // Mounting the popover in the document body for isolation
    );
}
