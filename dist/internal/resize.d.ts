/** One arrow key press moves the edge this far */
export declare const KEY_STEP = 16;
export declare function clampWidth(width: number, min: number, max: number): number;
export declare function paneLimits(minWidth: number, maxWidth: number | undefined, windowWidth: number): {
    min: number;
    max: number;
};
export declare function keyWidth(key: string, width: number, min: number, max: number): number | null;
export declare function dragWidth(startWidth: number, startX: number, x: number, min: number, max: number): number;
