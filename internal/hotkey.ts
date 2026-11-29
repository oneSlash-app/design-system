// useHotkey's pure helpers, kept out of the public API (index.ts and the package exports do not reach internal/)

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

// True for Cmd+key or Ctrl+key and nothing more: not with Shift or Alt, not while an input method
// composes, and not for a key held down. A single letter also matches its physical key (e.code 'KeyK'),
// so the shortcut works with a non-Latin layout, where e.key is 'л' or 'ㅏ'.
export function isHotkey(e: HotkeyEvent, key: string): boolean {
  if (e.altKey || e.shiftKey || e.isComposing || e.repeat) return false;
  if (!(e.metaKey || e.ctrlKey)) return false;
  if (e.key.toLowerCase() === key.toLowerCase()) return true;
  return /^[a-z]$/i.test(key) && e.code === `Key${key.toUpperCase()}`;
}

// True when the target takes typed text, where a shortcut could be meant as text editing.
export function isTypingTarget(target: { tagName: string; isContentEditable: boolean } | null): boolean {
  if (!target) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}
