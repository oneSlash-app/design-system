import { layer } from './layer';
import { prefersReducedMotion } from './reducedMotion';
import { runSpring } from './spring';

// Press feedback for every part that spreads `pressable()` on its element. One set of listeners on the window does it, so
// a part needs no handlers of its own, a consumer's handlers are never in the way, and the part can stay free of hooks.

/** `lean` also follows the pointer a little. `flat` is for a card or a wide row: always a small, even press. */
type PressKind = 'lean' | 'flat';

const ATTRIBUTE = 'data-os-press';
/** A press takes about this much off the width, so a small button gives way clearly and a wide one does not lurch */
const INSET = 8.4;
const DEEPEST = 0.93;
const SHALLOWEST = 0.98;
/** How much of the pointer's move the part follows, and the most it goes, in px */
const LEAN = 0.18;
const LEAN_MAX = 9;

/** Attributes for an element that gives way when it is pressed. Leave them off while it is disabled or loading. */
export function pressable(kind?: PressKind): Record<string, string> {
  return { [ATTRIBUTE]: kind ?? '' };
}

interface Press {
  el: HTMLElement;
  /** How far in it is, from 0 to 1 and a little past both, and how far it leans in px */
  at: number[];
  speed: number[];
  depth: number;
  /** The point pressed, from the element's transform origin */
  point: [number, number];
  held: ReturnType<typeof layer>;
  run?: { stop(): void };
}

const presses = new WeakMap<HTMLElement, Press>();
let current: { press: Press; pointerId?: number; x: number; y: number; lean: boolean } | null = null;
let lastPoint: { target: Node; x: number; y: number } | null = null;

const draw = (press: Press) => {
  const [pressed, x, y] = press.at;
  const scale = 1 - (1 - press.depth) * pressed;
  // Shrinking around the point pressed, said as a move and a scale so the element keeps its own transform origin
  const dx = x + press.point[0] * (1 - scale);
  const dy = y + press.point[1] * (1 - scale);
  press.held.set(`translate(${dx}px, ${dy}px) scale(${scale})`);
};

const start = (el: HTMLElement, at: { x: number; y: number } | null, pointerId?: number) => {
  release();
  const before = presses.get(el);
  before?.run?.stop();
  before?.held.clear();
  const box = el.getBoundingClientRect();
  const x = at ? at.x : box.left + box.width / 2;
  const y = at ? at.y : box.top + box.height / 2;
  const [originX, originY] = getComputedStyle(el).transformOrigin.split(' ').map(parseFloat);
  const kind = el.getAttribute(ATTRIBUTE);
  const press: Press = {
    el,
    at: before?.at ?? [0, 0, 0],
    speed: before?.speed ?? [0, 0, 0],
    depth: kind === 'flat' ? SHALLOWEST : Math.min(SHALLOWEST, Math.max(DEEPEST, 1 - INSET / box.width)),
    point: [x - box.left - originX, y - box.top - originY],
    held: layer(el),
  };
  presses.set(el, press);
  current = { press, pointerId, x, y, lean: kind === 'lean' && !!at };
  // The lean is left out: the pointer sets it
  press.run = runSpring({
    from: [press.at[0]],
    to: [1],
    spring: 'open',
    precision: 0.004,
    onFrame: ([value], [speed]) => {
      press.at[0] = value;
      press.speed[0] = speed;
      draw(press);
    },
  });
};

const release = () => {
  if (!current) return;
  const { press } = current;
  current = null;
  press.run?.stop();
  press.run = runSpring({
    from: press.at,
    velocity: press.speed,
    to: [0, 0, 0],
    spring: 'press',
    precision: 0.004,
    onFrame: (at, speed) => {
      press.at = at;
      press.speed = speed;
      draw(press);
    },
    onEnd: () => {
      press.held.clear();
      presses.delete(press.el);
    },
  });
};

const pressed = (target: EventTarget | null) => {
  const el = target instanceof Element ? target.closest<HTMLElement>(`[${ATTRIBUTE}]`) : null;
  return el && !el.matches(':disabled') ? el : null;
};

/** Where the last pointer press landed, from the top left of `within`. Null when it was elsewhere or a key came after it. */
export function pressPoint(within: Element): { x: number; y: number } | null {
  if (!lastPoint || !within.contains(lastPoint.target)) return null;
  const box = within.getBoundingClientRect();
  return { x: lastPoint.x - box.left, y: lastPoint.y - box.top };
}

const listen = () => {
  const on = <K extends keyof WindowEventMap>(type: K, handler: (e: WindowEventMap[K]) => void) =>
    window.addEventListener(type, handler, { capture: true, passive: true });

  on('pointerdown', (e) => {
    if (e.button !== 0) return;
    lastPoint = { target: e.target as Node, x: e.clientX, y: e.clientY };
    const el = pressed(e.target);
    if (el) start(el, { x: e.clientX, y: e.clientY }, e.pointerId);
  });
  on('pointermove', (e) => {
    if (!current?.lean || e.pointerId !== current.pointerId || prefersReducedMotion()) return;
    const follow = (moved: number) => Math.max(-LEAN_MAX, Math.min(LEAN_MAX, moved * LEAN));
    current.press.at[1] = follow(e.clientX - current.x);
    current.press.at[2] = follow(e.clientY - current.y);
    draw(current.press);
  });
  const lift = (e: PointerEvent) => {
    if (e.pointerId === current?.pointerId) release();
  };
  on('pointerup', lift);
  // The browser took the pointer, to scroll or to drag a link
  on('pointercancel', lift);
  on('contextmenu', release);

  on('keydown', (e) => {
    lastPoint = null;
    if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return;
    const el = pressed(e.target);
    // A key typed in something inside the part is not a press of the part
    if (el && el === e.target) start(el, null);
  });
  on('keyup', () => {
    if (current?.pointerId === undefined) release();
  });
  on('blur', (e) => {
    // Focus leaves a part held by a key, or the window itself loses it
    if (e.target === window || (current?.pointerId === undefined && e.target === current?.press.el)) release();
  });
};

// Once for the page, even with two copies of the package on it
const FLAG = '__osPress';
if (typeof window !== 'undefined' && !(FLAG in window)) {
  Object.defineProperty(window, FLAG, { value: true });
  listen();
}
