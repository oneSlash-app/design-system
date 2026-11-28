// Composer's pure helpers, kept out of the public API (index.ts and the package exports do not reach internal/)

// Whether an input method (Korean, Japanese, Chinese) is composing text, so Enter confirms the
// text and must not send. Any one sign is enough: the composition events, the event's own flag,
// and keyCode 229, which Safari gives the Enter that ends a composition after compositionend
// has fired and while isComposing is already false.
export function isComposing({ composing, nativeIsComposing, keyCode }: { composing: boolean; nativeIsComposing: boolean; keyCode: number }) {
  return composing || nativeIsComposing || keyCode === 229;
}

// Whether this key press sends the message: Enter without Shift, with text, while the Composer
// can send and no input method is composing
export function shouldSubmit({
  key,
  shiftKey,
  isComposing,
  value,
  disabled,
  sending,
}: {
  key: string;
  shiftKey: boolean;
  isComposing: boolean;
  value: string;
  disabled: boolean;
  sending: boolean;
}): boolean {
  return key === 'Enter' && !shiftKey && !isComposing && value.trim() !== '' && !disabled && !sending;
}
