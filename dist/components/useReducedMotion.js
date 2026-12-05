'use client';
import { useSyncExternalStore } from 'react';
var QUERY = '(prefers-reduced-motion: reduce)';
var subscribe = function (onChange) {
    var mq = window.matchMedia ? window.matchMedia(QUERY) : null;
    mq === null || mq === void 0 ? void 0 : mq.addEventListener('change', onChange);
    return function () { return mq === null || mq === void 0 ? void 0 : mq.removeEventListener('change', onChange); };
};
var fromBrowser = function () { return (window.matchMedia ? window.matchMedia(QUERY).matches : false); };
// A server cannot know, so it takes the safe side: nothing moves until the browser says it may
var onServer = function () { return true; };
/**
 * True when the visitor asks for reduced motion, and it follows the setting as it changes.
 * True on the server and while hydrating, so motion that starts by itself waits for the browser's answer.
 * CSS motion already stops with `motion-reduce:`; use this for motion a script starts, such as a demo that plays on open.
 */
export default function useReducedMotion() {
    return useSyncExternalStore(subscribe, fromBrowser, onServer);
}
