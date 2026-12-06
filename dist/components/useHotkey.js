'use client';
import { useEffect, useRef } from 'react';
import { isHotkey, isTypingTarget } from '../internal/hotkey';
export default function useHotkey(key, onPress, options) {
    var _a;
    if (options === void 0) { options = {}; }
    var shift = (_a = options.shift) !== null && _a !== void 0 ? _a : false;
    // The newest callback is read at press time, so the listener is added once
    var latest = useRef(onPress);
    latest.current = onPress;
    useEffect(function () {
        var handle = function (e) {
            if (!isHotkey(e, key, shift) || isTypingTarget(e.target))
                return;
            e.preventDefault();
            latest.current();
        };
        window.addEventListener('keydown', handle);
        return function () { return window.removeEventListener('keydown', handle); };
    }, [key, shift]);
}
