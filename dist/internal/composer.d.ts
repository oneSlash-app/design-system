export declare function isComposing({ composing, nativeIsComposing, keyCode }: {
    composing: boolean;
    nativeIsComposing: boolean;
    keyCode: number;
}): boolean;
export declare function shouldSubmit({ key, shiftKey, metaKey, ctrlKey, isComposing, canSubmit, disabled, sending, submitOnEnter, }: {
    key: string;
    shiftKey: boolean;
    metaKey: boolean;
    ctrlKey: boolean;
    isComposing: boolean;
    canSubmit: boolean;
    disabled: boolean;
    sending: boolean;
    submitOnEnter: boolean;
}): boolean;
