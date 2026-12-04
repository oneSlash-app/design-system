type Overlay = {
    id: string;
    panel?: {
        contains(node: unknown): boolean;
    } | null;
};
export declare function pushOverlay(id: string, panel?: Overlay['panel']): void;
export declare function popOverlay(id: string): void;
export declare function isTopOverlay(id: string): boolean;
export declare function isInTopOverlay(node: unknown): boolean;
export declare function isInOpenOverlay(node: unknown): boolean;
export declare function claimEvent(event: object): boolean;
export declare function lockScroll(): void;
export declare function unlockScroll(): void;
export declare const PICKABLE: string;
type Focusable = {
    focus(): void;
};
export declare function trapTab(panel: {
    querySelectorAll(selector: string): ArrayLike<Focusable> | Iterable<Focusable>;
}, event: {
    shiftKey: boolean;
    preventDefault(): void;
}): void;
export {};
