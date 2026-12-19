'use client';
// What TabsContainer and SegmentedControl share: the track classes, the sliding pill behind the
// selected item, and the item classes and sizes. Not exported from the package index. It lives in
// components/ like sharedStyles, so the class names in it are found by the Tailwind scan.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { focusRing, pressFeedbackAny, stateTransition } from './sharedStyles';
// useLayoutEffect warns on a server render, where it cannot run; useEffect is the same there and silent
var useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
/** The track around the items. `filled` is false for an empty track, which stays transparent. */
export function segmentTrackClasses(fill, filled) {
    return "\n          relative flex gap-0.5 p-1 rounded-container overflow-x-auto".concat(fill ? ' w-full' : '', "\n          ").concat(filled ? 'bg-background-accent100' : 'bg-transparent', "\n        ");
}
export var segmentTrackStyle = {
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
};
/** The classes every item has, selected or not */
export function segmentItemClasses(fill, sizeClass, selectedClasses, disabled) {
    if (disabled === void 0) { disabled = false; }
    if (disabled) {
        return "\n        relative flex items-center space-x-1 rounded-control cursor-not-allowed ".concat(fill ? 'flex-1 justify-center' : 'justify-start', "\n        ").concat(sizeClass, "\n        ").concat(selectedClasses, "\n      ");
    }
    return "\n        relative flex items-center space-x-1 rounded-control cursor-pointer ".concat(fill ? 'flex-1 justify-center' : 'justify-start', " ").concat(stateTransition, " ").concat(pressFeedbackAny, " ").concat(focusRing, "\n        ").concat(sizeClass, "\n        ").concat(selectedClasses, "\n      ");
}
/** Item text and icon sizes. Items use `data-tab-selected="true"` on the selected one. */
export var segmentSizes = {
    medium: { tab: 'py-1 px-[6px]', label: 'px-[6px] text-body1', secondLabel: 'text-body2', icon: 'w-6 h-6' },
    small: { tab: 'py-1 px-[6px]', label: 'px-1 text-body2', secondLabel: 'text-caption', icon: 'w-5 h-5' },
    tiny: { tab: 'py-0.5 px-1', label: 'px-1 text-caption', secondLabel: 'text-caption', icon: 'w-4 h-4' },
};
export var segmentSelectedClasses = 'text-primary-contrast';
export var segmentIdleClasses = 'text-fg-primary hover:bg-background-accent200';
export var segmentDisabledSelectedClasses = 'text-fg-contrast';
export var segmentDisabledIdleClasses = 'text-fg-disabled';
export var prefersReducedMotion = function () { return (window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false); };
// Glides the container sideways until the item is in view. With reduced motion it jumps; 'instant' also ignores a
// `scroll-behavior: smooth` from the page
var glideTo = function (container, item) {
    var behavior = prefersReducedMotion() ? 'instant' : 'smooth';
    var left = item.offsetLeft;
    var right = left + item.offsetWidth;
    if (left < container.scrollLeft) {
        container.scrollTo({ left: left - 4, behavior: behavior });
    }
    else if (right > container.scrollLeft + container.clientWidth) {
        container.scrollTo({ left: right - container.clientWidth + 4, behavior: behavior });
    }
};
/**
 * Places a pill behind the item marked `data-tab-selected="true"` inside the container, keeps it
 * there as items resize, and scrolls a newly selected item into view. Pass the container's `ref`
 * and `children` (the effect runs again when they change). `reveal` replaces how a newly
 * selected item is scrolled into view.
 */
export function useSlidingIndicator(children, reveal) {
    if (reveal === void 0) { reveal = glideTo; }
    var containerRef = useRef(null);
    var selectedRef = useRef(null);
    var _a = useState(null), indicator = _a[0], setIndicator = _a[1];
    useIsomorphicLayoutEffect(function () {
        var _a;
        var container = containerRef.current;
        if (!container)
            return;
        var update = function () {
            var selected = container.querySelector('[data-tab-selected="true"]');
            if (!selected) {
                selectedRef.current = null;
                setIndicator(null);
                return;
            }
            setIndicator(function (prev) { return ({
                animate: prev !== null,
                x: selected.offsetLeft,
                y: selected.offsetTop,
                width: selected.offsetWidth,
                height: selected.offsetHeight,
            }); });
            // Items scroll horizontally instead of wrapping; keep a newly selected item in view
            if (selected !== selectedRef.current) {
                selectedRef.current = selected;
                reveal(container, selected);
            }
        };
        update();
        // Item widths change once web fonts load
        (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(update);
        var resizeObserver = new ResizeObserver(update);
        resizeObserver.observe(container);
        Array.from(container.children).forEach(function (child) { return resizeObserver.observe(child); });
        var mutationObserver = new MutationObserver(update);
        mutationObserver.observe(container, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['data-tab-selected'],
        });
        return function () {
            resizeObserver.disconnect();
            mutationObserver.disconnect();
        };
    }, [children]);
    return { containerRef: containerRef, indicator: indicator };
}
/** The pill itself. Render it first inside the track. */
export function SlidingPill(_a) {
    var indicator = _a.indicator, _b = _a.disabled, disabled = _b === void 0 ? false : _b;
    if (!indicator)
        return null;
    return (<span aria-hidden className={"absolute rounded-control pointer-events-none ".concat(disabled ? 'bg-fg-disabled' : 'bg-primary-dark', "\n              ").concat(indicator.animate ? 'transition-[transform,width,height] duration-[var(--os-duration-slide)] ease-emphasized motion-reduce:transition-none' : '')} style={{
            top: 0,
            left: 0,
            transform: "translate(".concat(indicator.x, "px, ").concat(indicator.y, "px)"),
            width: indicator.width,
            height: indicator.height,
        }}/>);
}
