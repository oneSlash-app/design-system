interface HotkeyEvent {
    key: string;
    code?: string;
    metaKey: boolean;
    ctrlKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
    isComposing: boolean;
    repeat: boolean;
}
export declare function isHotkey(e: HotkeyEvent, key: string, shift?: boolean): boolean;
export declare function isTypingTarget(target: {
    tagName: string;
    isContentEditable: boolean;
} | null): boolean;
export {};
