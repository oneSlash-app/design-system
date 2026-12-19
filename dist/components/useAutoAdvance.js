'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import useReducedMotion from './useReducedMotion';
const SHORTEST = 6000;
/**
 * Moves through `count` steps on a timer, for a product demo that plays by itself.
 * It starts stopped on the server, while hydrating and with reduced motion, so it never moves before the browser says it may.
 * Pointer over or focus inside the area with `holdProps` holds the timer without changing `playing`.
 * `setIndex` picks a step and pauses, and `toggle` is for the 'Pause'/'Play' Button, which comes first.
 */
export default function useAutoAdvance(count, options = {}) {
    const wait = Math.max(options.interval ?? SHORTEST, SHORTEST);
    const reduced = useReducedMotion();
    const [step, setStep] = useState(0);
    // null until the visitor presses 'Pause', 'Play' or a step; their choice then stands
    const [choice, setChoice] = useState(null);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    // Bumped to wait one more step while focus is still inside
    const [rearm, setRearm] = useState(0);
    const area = useRef(null);
    // Fewer steps than before: stay on the last one
    if (step > 0 && step >= count)
        setStep(Math.max(count - 1, 0));
    const index = Math.min(step, Math.max(count - 1, 0));
    const playing = choice ?? (!options.paused && !reduced);
    // Focus is checked when the step is due, not trusted from the last blur: a focused element that is
    // removed from the page sends no blur, and the hold would never end.
    useEffect(() => {
        if (!playing || hovered || count < 2)
            return;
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
    const setIndex = useCallback((i) => {
        setStep(i);
        setChoice(false);
    }, []);
    const toggle = useCallback(() => setChoice(!playing), [playing]);
    const holdProps = {
        onPointerEnter: () => setHovered(true),
        onPointerLeave: () => setHovered(false),
        onFocus: (e) => {
            area.current = e.currentTarget;
            setFocused(true);
        },
        onBlur: (e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
                setFocused(false);
        },
    };
    return { index, setIndex, playing, toggle, holdProps };
}
