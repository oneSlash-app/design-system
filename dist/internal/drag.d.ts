/**
 * Whether a sideways swipe that starts on `target` belongs to something inside `root`: a field, a slider, a player, a strip
 * that scrolls, a part that takes sideways touches itself (a map, a drawing, a carousel), or a Modal over the page
 */
export declare function ownsSwipe(target: EventTarget | null, root: Element): boolean;
interface DragOptions {
    axis: 'x' | 'y';
    /** A small control has no swipe to mix up with the phone's, so it can be dragged at the window's side too */
    atEdge?: boolean;
    /** Return false to leave this press alone */
    canStart?: (e: PointerEvent) => boolean;
    onStart?: () => void;
    /** `delta` is in px from where the drag took hold, `velocity` in px per second, `at` is the pointer's place in the window */
    onMove: (delta: number, velocity: number, at: number) => void;
    /** `cancelled`: the browser took the pointer, to scroll for example, so nothing should change */
    onEnd: (delta: number, velocity: number, cancelled: boolean) => void;
}
/** Returns a function that stops listening. The element needs a `touch-action` that leaves this axis to the page's code. */
export declare function drag(el: HTMLElement, { axis, atEdge, canStart, onStart, onMove, onEnd }: DragOptions): () => void;
export {};
