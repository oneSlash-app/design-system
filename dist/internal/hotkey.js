// useHotkey's pure helpers, kept out of the public API (index.ts and the package exports do not reach internal/)
// True for Cmd+key or Ctrl+key and nothing more: not with Shift or Alt, not while an input method
// composes, and not for a key held down.
export function isHotkey(e, key) {
    if (e.altKey || e.shiftKey || e.isComposing || e.repeat)
        return false;
    if (!(e.metaKey || e.ctrlKey))
        return false;
    return e.key.toLowerCase() === key.toLowerCase();
}
// True when the target takes typed text, where a shortcut could be meant as text editing.
export function isTypingTarget(target) {
    if (!target)
        return false;
    return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}
