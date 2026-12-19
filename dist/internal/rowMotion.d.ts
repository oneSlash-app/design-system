/** Marks on a row's parts: its handle, the face that a swipe moves, and what shows behind the face */
export declare const GRIP = "data-ods-grip";
export declare const FACE = "data-ods-face";
export declare const UNDER = "data-ods-under";
/** How long a row that was acted on is remembered, in ms: time to confirm, and no more */
export declare const REMEMBER = 60000;
interface RowMotion {
    ids: string[];
    /** The row at `id` was dropped at place `to` */
    onMove?: (id: string, to: number) => void;
    /** The row was swiped away */
    onAway?: (id: string) => void;
}
export declare function useRowMotion({ ids, onMove, onAway }: RowMotion): {
    /** The same function for a row id on every render, so React does not detach and attach each row's ref each time */
    rowRef: (id: string) => (el: HTMLElement | null) => void;
    /** The row's button was pressed: if the app takes the row out, it leaves to the end side */
    press: (id: string) => void;
};
export {};
