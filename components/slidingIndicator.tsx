'use client';
// What TabsContainer and SegmentedControl share: the track classes, the sliding pill behind the
// selected item, and the item classes and sizes. Not exported from the package index. It lives in
// components/ like sharedStyles, so the class names in it are found by the Tailwind scan.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { focusRing, pressFeedbackAny, stateTransition } from './sharedStyles';

// useLayoutEffect warns on a server render, where it cannot run; useEffect is the same there and silent
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// animate is false for the first placement so the pill doesn't slide in from 0,0
type IndicatorRect = { x: number; y: number; width: number; height: number; animate: boolean };

/** The track around the items. `filled` is false for an empty track, which stays transparent. */
export function segmentTrackClasses(fill: boolean, filled: boolean): string {
  return `
          relative flex gap-0.5 p-1 rounded-container overflow-x-auto${fill ? ' w-full' : ''}
          ${filled ? 'bg-background-accent100' : 'bg-transparent'}
        `;
}

export const segmentTrackStyle = {
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',
} as React.CSSProperties;

/** The classes every item has, selected or not */
export function segmentItemClasses(fill: boolean, sizeClass: string, selectedClasses: string, disabled = false): string {
  if (disabled) {
    return `
        relative flex items-center space-x-1 rounded-control cursor-not-allowed ${fill ? 'flex-1 justify-center' : 'justify-start'}
        ${sizeClass}
        ${selectedClasses}
      `;
  }
  return `
        relative flex items-center space-x-1 rounded-control cursor-pointer ${fill ? 'flex-1 justify-center' : 'justify-start'} ${stateTransition} ${pressFeedbackAny} ${focusRing}
        ${sizeClass}
        ${selectedClasses}
      `;
}

/** Item text and icon sizes. Items use `data-tab-selected="true"` on the selected one. */
export const segmentSizes = {
  medium: { tab: 'py-1 px-[6px]', label: 'px-[6px] text-body1', secondLabel: 'text-body2', icon: 'w-6 h-6' },
  small: { tab: 'py-1 px-[6px]', label: 'px-1 text-body2', secondLabel: 'text-caption', icon: 'w-5 h-5' },
  tiny: { tab: 'py-0.5 px-1', label: 'px-1 text-caption', secondLabel: 'text-caption', icon: 'w-4 h-4' },
};

export const segmentSelectedClasses = 'text-primary-contrast';
export const segmentIdleClasses = 'text-fg-primary hover:bg-background-accent200';
export const segmentDisabledSelectedClasses = 'text-fg-contrast';
export const segmentDisabledIdleClasses = 'text-fg-disabled';

export const prefersReducedMotion = () => (window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false);

// Glides the container sideways until the item is in view. With reduced motion it jumps; 'instant' also ignores a
// `scroll-behavior: smooth` from the page
const glideTo = (container: HTMLElement, item: HTMLElement) => {
  const behavior = prefersReducedMotion() ? ('instant' as ScrollBehavior) : 'smooth';
  const left = item.offsetLeft;
  const right = left + item.offsetWidth;
  if (left < container.scrollLeft) {
    container.scrollTo({ left: left - 4, behavior });
  } else if (right > container.scrollLeft + container.clientWidth) {
    container.scrollTo({ left: right - container.clientWidth + 4, behavior });
  }
};

/**
 * Places a pill behind the item marked `data-tab-selected="true"` inside the container, keeps it
 * there as items resize, and scrolls a newly selected item into view. Pass the container's `ref`
 * and `children` (the effect runs again when they change). `reveal` replaces how a newly
 * selected item is scrolled into view.
 */
export function useSlidingIndicator(children: unknown, reveal: (container: HTMLElement, item: HTMLElement) => void = glideTo) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLElement | null>(null);
  const [indicator, setIndicator] = useState<IndicatorRect | null>(null);

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const selected = container.querySelector<HTMLElement>('[data-tab-selected="true"]');
      if (!selected) {
        selectedRef.current = null;
        setIndicator(null);
        return;
      }
      setIndicator((prev) => ({
        animate: prev !== null,
        x: selected.offsetLeft,
        y: selected.offsetTop,
        width: selected.offsetWidth,
        height: selected.offsetHeight,
      }));
      // Items scroll horizontally instead of wrapping; keep a newly selected item in view
      if (selected !== selectedRef.current) {
        selectedRef.current = selected;
        reveal(container, selected);
      }
    };

    update();
    // Item widths change once web fonts load
    document.fonts?.ready.then(update);
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(container);
    Array.from(container.children).forEach((child) => resizeObserver.observe(child));
    const mutationObserver = new MutationObserver(update);
    mutationObserver.observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-tab-selected'],
    });
    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [children]);

  return { containerRef, indicator };
}

/** The pill itself. Render it first inside the track. */
export function SlidingPill({ indicator, disabled = false }: { indicator: IndicatorRect | null; disabled?: boolean }) {
  if (!indicator) return null;
  return (
    <span
      aria-hidden
      className={`absolute rounded-control pointer-events-none ${disabled ? 'bg-fg-disabled' : 'bg-primary-dark'}
              ${indicator.animate ? 'transition-[transform,width,height] duration-[var(--os-duration-slide)] ease-emphasized motion-reduce:transition-none' : ''}`}
      style={{
        top: 0,
        left: 0,
        transform: `translate(${indicator.x}px, ${indicator.y}px)`,
        width: indicator.width,
        height: indicator.height,
      }}
    />
  );
}
