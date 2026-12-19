/** `lean` also follows the pointer a little. `flat` is for a card or a wide row: always a small, even press. */
type PressKind = 'lean' | 'flat';
/** Attributes for an element that gives way when it is pressed. Leave them off while it is disabled or loading. */
export declare function pressable(kind?: PressKind): Record<string, string>;
/** The element's box as it is at rest, whatever press it or a part around it is in. For placing something beside it. */
export declare function restingBox(el: Element): DOMRect;
/** Where the last pointer press landed, from the top left of `within`. Null when it was elsewhere or a key came after it. */
export declare function pressPoint(within: Element): {
    x: number;
    y: number;
} | null;
export {};
