'use client';
import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia ? window.matchMedia(QUERY) : null;
  mq?.addEventListener('change', onChange);
  return () => mq?.removeEventListener('change', onChange);
};
const fromBrowser = () => (window.matchMedia ? window.matchMedia(QUERY).matches : false);
// A server cannot know, so it takes the safe side: nothing moves until the browser says it may
const onServer = () => true;

/**
 * True when the visitor asks for reduced motion, and it follows the setting as it changes.
 * True on the server and while hydrating, so motion that starts by itself waits for the browser's answer.
 * CSS motion already stops with `motion-reduce:`; use this for motion a script starts, such as a demo that plays on open.
 */
export default function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, fromBrowser, onServer);
}
