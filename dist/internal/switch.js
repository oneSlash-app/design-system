// What a Switch press asks its parent for. Kept out of the public API.
// The value to pass to onChange, or undefined when the press must do nothing:
// a busy switch is waiting for its parent and a disabled one is off.
export function nextSwitchValue(_a) {
    var checked = _a.checked, _b = _a.busy, busy = _b === void 0 ? false : _b, _c = _a.disabled, disabled = _c === void 0 ? false : _c;
    if (busy || disabled)
        return undefined;
    return !checked;
}
