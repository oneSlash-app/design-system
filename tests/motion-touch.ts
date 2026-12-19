// A finger for the motion tests. Playwright's own touch is only a tap, and WebKit has no other, so the pointer events a
// finger makes are sent by hand.
import type { Locator, Page } from '@playwright/test';

interface Swipe {
  /** Where it starts, from the element's top left. Default its middle. */
  at?: { x: number; y: number };
  dx?: number;
  dy?: number;
  steps?: number;
  /** Wait before letting go, in ms, so the place counts and not the speed. Default 0. */
  pause?: number;
  /** Let go at the end. Default true. */
  letGo?: boolean;
  type?: 'touch' | 'pen' | 'mouse';
}

export const swipe = (el: Locator, { at, dx = 0, dy = 0, steps = 10, pause = 0, letGo = true, type = 'touch' }: Swipe) =>
  el.evaluate(
    async (e, o) => {
      const r = e.getBoundingClientRect();
      const x = r.left + (o.at?.x ?? r.width / 2);
      const y = r.top + (o.at?.y ?? r.height / 2);
      const target = document.elementFromPoint(x, y) ?? e;
      const send = (kind: string, px: number, py: number) =>
        target.dispatchEvent(new PointerEvent(kind, { bubbles: true, cancelable: true, pointerId: 7, pointerType: o.type, buttons: kind === 'pointerup' ? 0 : 1, clientX: px, clientY: py }));
      send('pointerdown', x, y);
      for (let i = 1; i <= o.steps; i++) {
        await new Promise((done) => requestAnimationFrame(done));
        send('pointermove', x + (o.dx * i) / o.steps, y + (o.dy * i) / o.steps);
      }
      if (o.pause) await new Promise((done) => setTimeout(done, o.pause));
      if (o.letGo) send('pointerup', x + o.dx, y + o.dy);
    },
    { at, dx, dy, steps, pause, letGo, type },
  );

export const letGo = (page: Page, type = 'touch') =>
  page.evaluate((t) => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, pointerType: t })), type);
