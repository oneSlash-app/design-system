export declare function isComposing({ composing, nativeIsComposing, keyCode }: {
    composing: boolean;
    nativeIsComposing: boolean;
    keyCode: number;
}): boolean;
export declare function shouldSubmit({ key, shiftKey, isComposing, value, disabled, sending, }: {
    key: string;
    shiftKey: boolean;
    isComposing: boolean;
    value: string;
    disabled: boolean;
    sending: boolean;
}): boolean;
