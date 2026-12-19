import { prefersReducedMotion } from './reducedMotion';

// The same numbers as motion.spring in designTokens.js. CSS has them as --os-spring-*, for motion that starts from rest;
// this file is for motion that starts from a drag or is caught on its way. scripts/motion-core.test.js keeps them equal.
export const SPRINGS = {
  press: { stiffness: 420, damping: 17 },
  switch: { stiffness: 520, damping: 30 },
  settle: { stiffness: 380, damping: 27 },
  sheet: { stiffness: 260, damping: 26 },
  slide: { stiffness: 420, damping: 39 },
  zoom: { stiffness: 900, damping: 57 },
  open: { stiffness: 2200, damping: 84 },
};

export type SpringName = keyof typeof SPRINGS;

/** Where a spring is, measured from its stop, and how fast it goes, `seconds` after it was let go. */
export function springAt(offset: number, velocity: number, name: SpringName, seconds: number): [number, number] {
  const { stiffness, damping } = SPRINGS[name];
  const decay = damping / 2;
  const swing = Math.sqrt(stiffness - decay * decay);
  const side = (velocity + decay * offset) / swing;
  const fade = Math.exp(-decay * seconds);
  const cos = Math.cos(swing * seconds);
  const sin = Math.sin(swing * seconds);
  const x = fade * (offset * cos + side * sin);
  return [x, fade * swing * (side * cos - offset * sin) - decay * x];
}

interface SpringRun {
  from: number[];
  /** Per second. Default at rest. */
  velocity?: number[];
  to: number[];
  spring: SpringName;
  /** How near its stop a value counts as there. Default 0.3, for pixels. */
  precision?: number;
  onFrame: (values: number[], velocities: number[]) => void;
  onEnd?: () => void;
}

/** Runs values to their stops from any place and speed. Under reduced motion they are there at once. */
export function runSpring({ from, velocity = from.map(() => 0), to, spring, precision = 0.3, onFrame, onEnd }: SpringRun) {
  let frame = 0;
  const land = () => {
    onFrame(to, to.map(() => 0));
    onEnd?.();
  };
  if (prefersReducedMotion()) {
    land();
    return { stop() {} };
  }
  let start: number | undefined;
  const step = (now: number) => {
    start ??= now;
    const seconds = (now - start) / 1000;
    const at = from.map((value, i) => springAt(value - to[i], velocity[i], spring, seconds));
    if (at.every(([x, v]) => Math.abs(x) < precision && Math.abs(v) < precision * 12)) {
      land();
      return;
    }
    onFrame(at.map(([x], i) => x + to[i]), at.map(([, v]) => v));
    // A frame may have stopped the run
    if (frame) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return {
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
