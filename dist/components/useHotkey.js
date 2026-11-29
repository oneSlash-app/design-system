'use client';
import { useEffect, useRef } from 'react';
import { isHotkey, isTypingTarget } from '../internal/hotkey';
/**
 * Calls `onPress` when the person presses Cmd+`key` or Ctrl+`key` anywhere on the page, and stops when
 * the component goes away. The browser's own action for the key (Ctrl+K focuses the address bar in some
 * browsers) is stopped. It does nothing while the person is typing in a field, so a shortcut never
 * steals a key from text editing; a field that wants it says so by handling the key itself.
 */
export default function useHotkey(key, onPress) {
    // The newest callback is read at press time, so the listener is added once
    var latest = useRef(onPress);
    latest.current = onPress;
    useEffect(function () {
        var handle = function (e) {
            if (!isHotkey(e, key) || isTypingTarget(e.target))
                return;
            e.preventDefault();
            latest.current();
        };
        window.addEventListener('keydown', handle);
        return function () { return window.removeEventListener('keydown', handle); };
    }, [key]);
}
