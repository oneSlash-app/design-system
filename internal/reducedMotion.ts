// Whether the reader asked for less motion, read when a motion starts. `useReducedMotion` is the hook for a render.
export const prefersReducedMotion = () => (window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false);
