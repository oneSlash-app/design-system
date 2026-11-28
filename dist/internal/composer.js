// Composer's pure helpers, kept out of the public API (index.ts and the package exports do not reach internal/)
// Whether an input method (Korean, Japanese, Chinese) is composing text, so Enter confirms the
// text and must not send. Any one sign is enough: the composition events, the event's own flag,
// and keyCode 229, which Safari gives the Enter that ends a composition after compositionend
// has fired and while isComposing is already false.
export function isComposing(_a) {
    var composing = _a.composing, nativeIsComposing = _a.nativeIsComposing, keyCode = _a.keyCode;
    return composing || nativeIsComposing || keyCode === 229;
}
// Whether this key press sends the message. Cmd+Enter and Ctrl+Enter always do; plain Enter does
// when `submitOnEnter` is on and Shift is not held. Never while an input method is composing, when
// there is nothing to send (`canSubmit` false), or while the Composer is disabled or sending.
export function shouldSubmit(_a) {
    var key = _a.key, shiftKey = _a.shiftKey, metaKey = _a.metaKey, ctrlKey = _a.ctrlKey, isComposing = _a.isComposing, canSubmit = _a.canSubmit, disabled = _a.disabled, sending = _a.sending, submitOnEnter = _a.submitOnEnter;
    if (key !== 'Enter' || isComposing || !canSubmit || disabled || sending)
        return false;
    return metaKey || ctrlKey || (submitOnEnter && !shiftKey);
}
