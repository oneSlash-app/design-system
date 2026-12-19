import React from 'react';
type IndicatorRect = {
    x: number;
    y: number;
    width: number;
    height: number;
    animate: boolean;
};
/** The track around the items. `filled` is false for an empty track, which stays transparent. */
export declare function segmentTrackClasses(fill: boolean, filled: boolean): string;
export declare const segmentTrackStyle: React.CSSProperties;
/** The classes every item has, selected or not */
export declare function segmentItemClasses(fill: boolean, sizeClass: string, selectedClasses: string, disabled?: boolean): string;
/** Item text and icon sizes. Items use `data-tab-selected="true"` on the selected one. */
export declare const segmentSizes: {
    medium: {
        tab: string;
        label: string;
        secondLabel: string;
        icon: string;
    };
    small: {
        tab: string;
        label: string;
        secondLabel: string;
        icon: string;
    };
    tiny: {
        tab: string;
        label: string;
        secondLabel: string;
        icon: string;
    };
};
export declare const segmentSelectedClasses = "text-primary-contrast";
export declare const segmentIdleClasses = "text-fg-primary hover:bg-background-accent200";
export declare const segmentDisabledSelectedClasses = "text-fg-contrast";
export declare const segmentDisabledIdleClasses = "text-fg-disabled";
export declare const prefersReducedMotion: () => boolean;
/**
 * Places a pill behind the item marked `data-tab-selected="true"` inside the container, keeps it
 * there as items resize, and scrolls a newly selected item into view. Pass the container's `ref`
 * and `children` (the effect runs again when they change). `reveal` replaces how a newly
 * selected item is scrolled into view.
 */
export declare function useSlidingIndicator(children: unknown, reveal?: (container: HTMLElement, item: HTMLElement) => void): {
    containerRef: React.RefObject<HTMLDivElement>;
    indicator: IndicatorRect | null;
};
/** The pill itself. Render it first inside the track. */
export declare function SlidingPill({ indicator, disabled }: {
    indicator: IndicatorRect | null;
    disabled?: boolean;
}): React.JSX.Element | null;
export {};
