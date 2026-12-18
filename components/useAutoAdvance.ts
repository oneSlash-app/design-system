'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import type { FocusEvent } from 'react';
import useReducedMotion from './useReducedMotion';

/** Spread on the area that moves: pointer over it or focus inside it holds the timer. */
export interface AutoAdvanceHold {
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  onFocus: (e: FocusEvent<HTMLElement>) => void;
  onBlur: (e: FocusEvent<HTMLElement>) => void;
}

export interface AutoAdvanceOptions {
  /** Time on each step in ms. Default 6000, and anything lower is raised to 6000, the shortest a reader gets. */
  interval?: number;
  /** Start stopped. The visitor's 'Play' still starts it. */
  paused?: boolean;
}

const SHORTEST = 6000;

/**
 * Moves through `count` steps on a timer, for a product demo that plays by itself.
 * It starts stopped on the server, while hydrating and with reduced motion, so it never moves before the browser says it may.
 * Pointer over or focus inside the area with `holdProps` holds the timer without changing `playing`.
 * `setIndex` picks a step and pauses, and `toggle` is for the 'Pause'/'Play' Button, which comes first.
 */
export default function useAutoAdvance(count: number, options: AutoAdvanceOptions = {}) {
  const wait = Math.max(options.interval ?? SHORTEST, SHORTEST);
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  // null until the visitor presses 'Pause', 'Play' or a step; their choice then stands
  const [choice, setChoice] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Bumped to wait one more step while focus is still inside
  const [rearm, setRearm] = useState(0);
  const area = useRef<HTMLElement | null>(null);

  // Fewer steps than before: stay on the last one
  if (step > 0 && step >= count) setStep(Math.max(count - 1, 0));
  const index = Math.min(step, Math.max(count - 1, 0));
  const playing = choice ?? (!options.paused && !reduced);

  // Focus is checked when the step is due, not trusted from the last blur: a focused element that is
  // removed from the page sends no blur, and the hold would never end.
  useEffect(() => {
    if (!playing || hovered || count < 2) return;
    const timer = setTimeout(() => {
      if (focused && area.current?.contains(document.activeElement)) {
        setRearm((n) => n + 1);
        return;
      }
      setFocused(false);
      setStep((i) => (i + 1) % count);
    }, wait);
    return () => clearTimeout(timer);
  }, [playing, hovered, focused, rearm, count, wait, index]);

  const setIndex = useCallback((i: number) => {
    setStep(i);
    setChoice(false);
  }, []);
  const toggle = useCallback(() => setChoice(!playing), [playing]);

  const holdProps: AutoAdvanceHold = {
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
    onFocus: (e) => {
      area.current = e.currentTarget;
      setFocused(true);
    },
    onBlur: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
    },
  };

  return { index, setIndex, playing, toggle, holdProps };
}
