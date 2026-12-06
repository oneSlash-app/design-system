'use client';
import { useEffect, useRef } from 'react';
import { isHotkey, isTypingTarget } from '../internal/hotkey';

/**
 * Calls `onPress` when the person presses Cmd+`key` or Ctrl+`key` anywhere on the page, and stops when
 * the component goes away. The browser's own action for the key (Ctrl+K focuses the address bar in some
 * browsers) is stopped. It does nothing while the person is typing in a field, so a shortcut never
 * steals a key from text editing; a field that wants it says so by handling the key itself.
 */
export interface HotkeyOptions {
  /**
   * The shortcut also needs Shift: Cmd+Shift+`key` or Ctrl+Shift+`key`, such as Cmd+Shift+Z for Redo. Default false,
   * and then a press with Shift does not count. Give a letter: with Shift the letter matches in either case. A
   * symbol changes with Shift and with the keyboard layout, so it is not a safe key here.
   */
  shift?: boolean;
}

export default function useHotkey(key: string, onPress: () => void, options: HotkeyOptions = {}): void {
  const shift = options.shift ?? false;
  // The newest callback is read at press time, so the listener is added once
  const latest = useRef(onPress);
  latest.current = onPress;

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (!isHotkey(e, key, shift) || isTypingTarget(e.target as HTMLElement | null)) return;
      e.preventDefault();
      latest.current();
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [key, shift]);
}
