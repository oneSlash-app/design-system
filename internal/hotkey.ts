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

// True for Cmd+key or Ctrl+key and nothing more (Cmd+Shift+key or Ctrl+Shift+key when `shift`): not with Alt, not with Shift unless asked, not while an input method
// composes, and not for a key held down. When e.key is not a Latin letter (a non-Latin layout, where it is
// 'л' or 'ㅏ'), a single letter also matches its physical key (e.code 'KeyK'). A Latin e.key always wins, so
// Dvorak's Cmd+T (physical KeyK) and AZERTY's Cmd+A (physical KeyQ) do not fire the K or Q shortcut.
export function isHotkey(e: HotkeyEvent, key: string, shift = false): boolean {
  if (e.altKey || e.shiftKey !== shift || e.isComposing || e.repeat) return false;
  if (!(e.metaKey || e.ctrlKey)) return false;
  if (e.key.toLowerCase() === key.toLowerCase()) return true;
  return !/^[a-z]$/i.test(e.key) && /^[a-z]$/i.test(key) && e.code === `Key${key.toUpperCase()}`;
}

// True when the target takes typed text, where a shortcut could be meant as text editing.
export function isTypingTarget(target: { tagName: string; isContentEditable: boolean } | null): boolean {
  if (!target) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}
