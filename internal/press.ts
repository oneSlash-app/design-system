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
/** A quick tap still goes in for this long, in ms, so it shows */
const SHORTEST = 90;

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
  began: number;
  run?: { stop(): void };
  timer?: ReturnType<typeof setTimeout>;
}

interface Shared {
  presses: WeakMap<Element, Press>;
  lastPoint: { target: Node; x: number; y: number } | null;
}

// On the window, so that two copies of the package on a page share one set of listeners and what they know
const KEY = '__osPress';
const shared = (): Shared => ((window as unknown as Record<string, Shared>)[KEY] ??= { presses: new WeakMap(), lastPoint: null });

let current: { press: Press; focus?: Element; pointerId?: number; x: number; y: number; lean: boolean; leaned: boolean } | null = null;

const draw = (press: Press) => {
  const [pressed, x, y] = press.at;
  const scale = 1 - (1 - press.depth) * pressed;
  // Shrinking around the point pressed, said as a move and a scale so the element keeps its own transform origin
  const dx = x + press.point[0] * (1 - scale);
  const dy = y + press.point[1] * (1 - scale);
  press.held.set(`translate(${dx}px, ${dy}px) scale(${scale})`);
};

const start = (el: HTMLElement, at: { x: number; y: number } | null, by: { pointerId?: number; focus?: Element }) => {
  release();
  const { presses } = shared();
  const before = presses.get(el);
  before?.run?.stop();
  clearTimeout(before?.timer);
  before?.held.clear();
  const box = el.getBoundingClientRect();
  // The app may have scaled the element: the layer works in its own px, not the window's
  const zoom = box.width / el.offsetWidth || 1;
  const x = at ? at.x : box.left + box.width / 2;
  const y = at ? at.y : box.top + box.height / 2;
  const [originX, originY] = getComputedStyle(el).transformOrigin.split(' ').map(parseFloat);
  const kind = el.getAttribute(ATTRIBUTE);
  const press: Press = {
    el,
    at: [0, 0, 0],
    speed: before?.speed ?? [0, 0, 0],
    depth: kind === 'flat' ? SHALLOWEST : Math.min(SHALLOWEST, Math.max(DEEPEST, 1 - INSET / el.offsetWidth)),
    point: [(x - box.left) / zoom - originX, (y - box.top) / zoom - originY],
    held: layer(el),
    began: performance.now(),
  };
  if (before) {
    // Caught on its way back: start where it is seen, though the point pressed is a new one
    const [pressed, leanX, leanY] = before.at;
    const lost = (1 - press.depth) * pressed;
    press.at = [pressed, leanX + (before.point[0] - press.point[0]) * lost, leanY + (before.point[1] - press.point[1]) * lost];
  }
  presses.set(el, press);
  const hold = { press, ...by, x, y, lean: kind === 'lean' && !!at, leaned: false };
  current = hold;
  press.run = runSpring({
    from: press.at,
    velocity: press.speed,
    to: [1, 0, 0],
    spring: 'open',
    precision: 0.004,
    onFrame: (now, speed) => {
      // Once the pointer moves, it sets the lean
      press.at = hold.leaned ? [now[0], press.at[1], press.at[2]] : now;
      press.speed = hold.leaned ? [speed[0], 0, 0] : speed;
      draw(press);
    },
  });
};

const springBack = (press: Press) => {
  press.run?.stop();
  const end = () => {
    press.held.clear();
    shared().presses.delete(press.el);
  };
  // A part taken out of the page while it was held has nothing left to show
  if (!press.el.isConnected) {
    end();
    return;
  }
  press.run = runSpring({
    from: press.at,
    velocity: press.speed,
    to: [0, 0, 0],
    spring: 'press',
    precision: 0.004,
    onFrame: (at, speed) => {
      if (!press.el.isConnected) {
        press.run?.stop();
        end();
        return;
      }
      press.at = at;
      press.speed = speed;
      draw(press);
    },
    onEnd: end,
  });
};

// `now` when the browser took the pointer, so the press should not show as one
const release = (now = false) => {
  if (!current) return;
  const { press } = current;
  current = null;
  const left = SHORTEST - (performance.now() - press.began);
  if (now || left <= 0 || prefersReducedMotion()) springBack(press);
  else press.timer = setTimeout(springBack, left, press);
};

const pressed = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return null;
  const el = target.closest<HTMLElement>(`[${ATTRIBUTE}]`);
  // A disabled control inside a linked card does not press the card
  const off = target.closest(':disabled, [aria-disabled="true"]');
  return el && !(off && el.contains(off)) ? el : null;
};

// The part a key presses: the focused one, or the one around or just inside a focused link (a linked Card or MenuItem).
// A key typed in something else inside a part is not a press of the part.
const pressedByKey = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return null;
  if (target.hasAttribute(ATTRIBUTE)) return pressed(target);
  if (target.tagName !== 'A') return null;
  const inside = target.firstElementChild;
  if (inside?.hasAttribute(ATTRIBUTE)) return pressed(inside);
  // Only a card is pressed by the link in it. A link at the end of a row is its own thing.
  const around = pressed(target);
  return around?.getAttribute(ATTRIBUTE) === 'flat' ? around : null;
};

/** The element's box as it is at rest, whatever press it or a part around it is in. For placing something beside it. */
export function restingBox(el: Element): DOMRect {
  const { presses } = shared();
  const held: Press[] = [];
  for (let part = el.closest(`[${ATTRIBUTE}]`); part; part = part.parentElement?.closest(`[${ATTRIBUTE}]`) ?? null) {
    const press = presses.get(part);
    if (press) held.push(press);
  }
  held.forEach((press) => press.held.clear());
  const box = el.getBoundingClientRect();
  held.forEach(draw);
  return box;
}

/** Where the last pointer press landed, from the top left of `within`. Null when it was elsewhere or a key came after it. */
export function pressPoint(within: Element): { x: number; y: number } | null {
  const { lastPoint } = shared();
  if (!lastPoint || !within.contains(lastPoint.target)) return null;
  const box = restingBox(within);
  return { x: lastPoint.x - box.left, y: lastPoint.y - box.top };
}

const listen = () => {
  const on = <K extends keyof WindowEventMap>(type: K, handler: (e: WindowEventMap[K]) => void) =>
    window.addEventListener(type, handler, { capture: true, passive: true });

  on('pointerdown', (e) => {
    if (e.button !== 0) return;
    shared().lastPoint = { target: e.target as Node, x: e.clientX, y: e.clientY };
    const el = pressed(e.target);
    if (el) start(el, { x: e.clientX, y: e.clientY }, { pointerId: e.pointerId });
  });
  on('pointermove', (e) => {
    if (!current || e.pointerId !== current.pointerId) return;
    // The button went up where the page could not see it
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      release();
      return;
    }
    if (!current.lean || prefersReducedMotion()) return;
    const follow = (moved: number) => Math.max(-LEAN_MAX, Math.min(LEAN_MAX, moved * LEAN));
    current.leaned = true;
    current.press.at = [current.press.at[0], follow(e.clientX - current.x), follow(e.clientY - current.y)];
    draw(current.press);
  });
  const lift = (e: PointerEvent) => {
    if (e.pointerId === current?.pointerId) release();
  };
  on('pointerup', lift);
  // The browser took the pointer, to scroll or to drag a link. Safari sends no pointercancel for a link, only dragstart.
  on('pointercancel', (e) => {
    if (e.pointerId === current?.pointerId) release(true);
  });
  on('dragstart', () => release(true));
  on('contextmenu', () => release());

  on('keydown', (e) => {
    shared().lastPoint = null;
    if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return;
    const el = pressedByKey(e.target);
    if (el) start(el, null, { focus: e.target as Element });
  });
  on('keyup', () => {
    if (current?.pointerId === undefined) release();
  });
  on('blur', (e) => {
    // Focus leaves a part held by a key, or the window itself loses it
    if (e.target === window || (current?.pointerId === undefined && e.target === current?.focus)) release();
  });
};

if (typeof window !== 'undefined' && !(KEY in window)) {
  shared();
  listen();
}
