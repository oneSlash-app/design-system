import type { FocusEvent } from 'react';
/** Spread on the area that moves: pointer over it or focus inside it holds the timer. */
export interface AutoAdvanceHold {
    onPointerEnter: () => void;
    onPointerLeave: () => void;
    onFocus: (e: FocusEvent<HTMLElement>) => void;
    onBlur: (e: FocusEvent<HTMLElement>) => void;
}
export interface AutoAdvanceOptions {
    /** Time on each step in ms. Default 6000, and anything lower is raised to 6000, the shortest a reader gets. */
    interval?: number;
    /** Start stopped. The visitor's 'Play' still starts it. */
    paused?: boolean;
}
/**
 * Moves through `count` steps on a timer, for a product demo that plays by itself.
 * It starts stopped on the server, while hydrating and with reduced motion, so it never moves before the browser says it may.
 * Pointer over or focus inside the area with `holdProps` holds the timer without changing `playing`.
 * `setIndex` picks a step and pauses, and `toggle` is for the 'Pause'/'Play' Button, which comes first.
 */
export default function useAutoAdvance(count: number, options?: AutoAdvanceOptions): {
    index: number;
    setIndex: (i: number) => void;
    playing: boolean;
    toggle: () => void;
    holdProps: AutoAdvanceHold;
};
