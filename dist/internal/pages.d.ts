interface Pages {
    index: number;
    count: number;
    /** The box the pages are in */
    view: () => HTMLElement | null;
    page: (index: number) => HTMLElement | null;
    /** Asks for the page beside to be drawn, or with null says it is no longer needed. Not for pages that are always there. */
    show?: (beside: number | null) => void;
    /** Called once, when a swipe is let go */
    onStep: (to: number) => void;
    /** A swipe this far in px steps, however fast. Default 42% of the width, or a flick. */
    past?: number;
    /** Whether the pages follow a finger. Default true. */
    canSwipe?: (e: PointerEvent) => boolean;
    /** Whether this change of index slides. Default true. */
    slides?: () => boolean;
    /** The pages are always there, and the ones not shown are `hidden` */
    hides?: boolean;
}
export declare function usePages(props: Pages): void;
export {};
