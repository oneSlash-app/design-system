import { type Mover } from './mover';
interface Row {
    el: HTMLElement;
    /** Where the page puts it, in px from its offset parent. Null while it is not shown. */
    top: number | null;
    y: Mover;
}
/**
 * Rows that slide to their new places. Call `place` after each render with the rows in order: when the order changed, each
 * row starts from where it was last seen and settles where the render put it.
 */
export declare function flip(draw: (id: string, el: HTMLElement, y: number) => void): {
    rows: Map<string, Row>;
    /** Returns whether the order changed, and the rows that are gone */
    place(entries: [id: string, el: HTMLElement][]): {
        changed: boolean;
        gone: (Row & {
            id: string;
        })[];
    };
    stop(): void;
};
export {};
