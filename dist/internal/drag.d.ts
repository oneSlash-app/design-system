interface DragOptions {
    axis: 'x' | 'y';
    /** Return false to leave this press alone */
    canStart?: (e: PointerEvent) => boolean;
    onStart?: () => void;
    /** `delta` is in px from where the drag took hold, `velocity` in px per second */
    onMove: (delta: number, velocity: number) => void;
    /** `cancelled`: the browser took the pointer, to scroll for example, so nothing should change */
    onEnd: (delta: number, velocity: number, cancelled: boolean) => void;
}
/** Returns a function that stops listening. The element needs a `touch-action` that leaves this axis to the page's code. */
export declare function drag(el: HTMLElement, { axis, canStart, onStart, onMove, onEnd }: DragOptions): () => void;
export {};
