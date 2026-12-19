'use client';
import { useEffect, useRef } from 'react';
import { isHotkey, isTypingTarget } from '../internal/hotkey';
export default function useHotkey(key, onPress, options = {}) {
    const shift = options.shift ?? false;
    // The newest callback is read at press time, so the listener is added once
    const latest = useRef(onPress);
    latest.current = onPress;
    useEffect(() => {
        const handle = (e) => {
            if (!isHotkey(e, key, shift) || isTypingTarget(e.target))
                return;
            e.preventDefault();
            latest.current();
        };
        window.addEventListener('keydown', handle);
        return () => window.removeEventListener('keydown', handle);
    }, [key, shift]);
}
