// What a Switch press asks its parent for. Kept out of the public API.

// The value to pass to onChange, or undefined when the press must do nothing:
// a busy switch is waiting for its parent and a disabled one is off.
export function nextSwitchValue({
  checked,
  busy = false,
  disabled = false,
}: {
  checked: boolean;
  busy?: boolean;
  disabled?: boolean;
}): boolean | undefined {
  if (busy || disabled) return undefined;
  return !checked;
}
