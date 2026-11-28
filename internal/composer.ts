// Composer's pure helpers, kept out of the public API (index.ts and the package exports do not reach internal/)

// Whether an input method (Korean, Japanese, Chinese) is composing text, so Enter confirms the
// text and must not send. Any one sign is enough: the composition events, the event's own flag,
// and keyCode 229, which Safari gives the Enter that ends a composition after compositionend
// has fired and while isComposing is already false.
export function isComposing({ composing, nativeIsComposing, keyCode }: { composing: boolean; nativeIsComposing: boolean; keyCode: number }) {
  return composing || nativeIsComposing || keyCode === 229;
}

// Whether this key press sends the message. Cmd+Enter and Ctrl+Enter always do; plain Enter does
// when `submitOnEnter` is on and Shift is not held. Never while an input method is composing, when
// there is nothing to send (`canSubmit` false), or while the Composer is disabled or sending.
export function shouldSubmit({
  key,
  shiftKey,
  metaKey,
  ctrlKey,
  isComposing,
  canSubmit,
  disabled,
  sending,
  submitOnEnter,
}: {
  key: string;
  shiftKey: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
  isComposing: boolean;
  canSubmit: boolean;
  disabled: boolean;
  sending: boolean;
  submitOnEnter: boolean;
}): boolean {
  if (key !== 'Enter' || isComposing || !canSubmit || disabled || sending) return false;
  return metaKey || ctrlKey || (submitOnEnter && !shiftKey);
}
