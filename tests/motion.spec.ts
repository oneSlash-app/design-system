// How parts move under a pointer and a key, in Chromium and in WebKit, the engine of Safari.
// Needs storybook-static: npm run build-storybook. Run: npm run test:motion
import { test, expect, type Locator, type Page } from '@playwright/test';
import { offline } from './offline';

const open = async (page: Page, id: string, args = '') => {
  await offline(page);
  await page.goto(`/iframe.html?id=motion--${id}&viewMode=story${args && `&args=${args}`}`);
};
const box = async (el: Locator) => (await el.boundingBox())!;
const widthNow = (el: Locator) => el.evaluate((e) => e.getBoundingClientRect().width);
const moving = (el: Locator) => el.evaluate((e) => e.getAnimations({ subtree: true }).some((a) => a.playState !== 'finished'));
// Press in takes about a tenth of a second
const pressedIn = (page: Page) => page.waitForTimeout(220);

test.describe('Press', () => {
  test.beforeEach(({ page }) => open(page, 'press-probe'));
  const button = (page: Page, name: string) => page.getByRole('button', { name });

  test('a button gives way around the point pressed, and is at rest again after', async ({ page }) => {
    const save = button(page, 'Save');
    const before = await box(save);
    await page.mouse.move(before.x + 10, before.y + before.height / 2);
    await page.mouse.down();
    await pressedIn(page);
    const held = await box(save);
    expect(held.width / before.width).toBeCloseTo(0.93, 2);
    // The point pressed is 10px in: the left edge moved 7% of that, the right edge 7% of the rest
    expect(held.x - before.x).toBeCloseTo(0.7, 0);
    expect(before.x + before.width - held.x - held.width).toBeCloseTo((before.width - 10) * 0.07, 0);
    await page.mouse.up();
    await expect.poll(() => moving(save)).toBe(false);
    expect(await box(save)).toEqual(before);
    await expect(page.getByTestId('clicks')).toHaveText('1');
  });

  test('it leans with the pointer, by 9px at most', async ({ page }) => {
    const save = button(page, 'Save');
    const before = await box(save);
    const [x, y] = [before.x + before.width / 2, before.y + before.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await pressedIn(page);
    await page.mouse.move(x + 20, y);
    let now = await box(save);
    expect(now.x + now.width / 2 - x).toBeCloseTo(3.6, 0);
    await page.mouse.move(x + 400, y + 300);
    now = await box(save);
    expect(now.x + now.width / 2 - x).toBeCloseTo(9, 0);
    expect(now.y + now.height / 2 - y).toBeCloseTo(9, 0);
    await page.mouse.up();
    await expect.poll(() => moving(save)).toBe(false);
    expect(await box(save)).toEqual(before);
  });

  for (const name of ['By transform', 'By translate']) {
    test(`a button the app placed keeps its place: ${name}`, async ({ page }) => {
      const el = button(page, name);
      const before = await box(el);
      const x = before.x + before.width / 2;
      await page.mouse.move(x, before.y + before.height / 2);
      await page.mouse.down();
      await pressedIn(page);
      const held = await box(el);
      expect(held.width).toBeLessThan(before.width);
      expect(Math.abs(held.x + held.width / 2 - x)).toBeLessThan(0.5);
      await page.mouse.up();
    });
  }

  for (const name of ['Stuck', 'Waiting']) {
    test(`a disabled or loading button does not move: ${name}`, async ({ page }) => {
      const el = button(page, name);
      const before = await box(el);
      await page.mouse.move(before.x + 10, before.y + 10);
      await page.mouse.down();
      await pressedIn(page);
      expect(await box(el)).toEqual(before);
      await page.mouse.up();
    });
  }

  test('a wide row and a linked card give way a little and do not lean; a plain card does nothing', async ({ page }) => {
    const held = async (el: Locator) => {
      await el.scrollIntoViewIfNeeded();
      const before = await box(el);
      const [x, y] = [before.x + before.width / 2, before.y + before.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await pressedIn(page);
      await page.mouse.move(x + 4, y);
      const now = await box(el);
      await page.mouse.up();
      return { scale: now.width / before.width, moved: now.x + now.width / 2 - x };
    };
    const row = await held(page.getByRole('menuitem', { name: 'Wide row' }));
    expect(row.scale).toBeCloseTo(0.98, 2);
    expect(Math.abs(row.moved)).toBeLessThan(0.5);
    expect((await held(page.locator('article', { hasText: 'Plain card' }))).scale).toBe(1);
    expect((await held(page.locator('article', { hasText: 'Linked card' }))).scale).toBeCloseTo(0.98, 2);
    for (const el of [button(page, 'Add'), button(page, 'Design'), page.getByRole('link', { name: 'Link card' }), page.getByRole('link', { name: 'Notes' })]) {
      const { scale } = await held(el);
      expect(scale).toBeLessThan(0.985);
      expect(scale).toBeGreaterThan(0.925);
    }
  });

  test('a link that the browser drags away lets go', async ({ page }) => {
    const link = page.getByRole('link', { name: 'Linked button' });
    await link.scrollIntoViewIfNeeded();
    const before = await box(link);
    await page.mouse.move(before.x + 20, before.y + 20);
    await page.mouse.down();
    await page.mouse.move(before.x + 60, before.y + 30, { steps: 5 });
    await page.mouse.move(before.x + 200, before.y + 60, { steps: 5 });
    await page.mouse.up();
    await page.mouse.move(before.x + 300, before.y + 60, { steps: 5 });
    await expect.poll(() => moving(link)).toBe(false);
    expect(await box(link)).toEqual(before);
  });

  test("a key on a link inside a row does not press the row", async ({ page }) => {
    const row = page.getByRole('menuitem', { name: 'Row with a link' });
    const before = await widthNow(row);
    await page.getByRole('link', { name: 'Own link' }).focus();
    await page.keyboard.down('Enter');
    await pressedIn(page);
    expect(await widthNow(row)).toBe(before);
    await page.keyboard.up('Enter');
  });

  test('a very quick tap still shows', async ({ page }) => {
    const save = button(page, 'Save');
    const smallest = await save.evaluate(async (el) => {
      const rest = el.getBoundingClientRect();
      const send = (type: string) =>
        el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: 'touch', clientX: rest.x + 20, clientY: rest.y + 20 }));
      send('pointerdown');
      send('pointerup');
      let least = 1;
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        least = Math.min(least, el.getBoundingClientRect().width / rest.width);
      }
      return least;
    });
    expect(smallest).toBeLessThan(0.96);
  });

  test('a key on a linked row or card presses it', async ({ page }) => {
    for (const [link, el] of [
      [page.getByRole('link', { name: 'Linked row' }), page.getByRole('link', { name: 'Linked row' }).locator('> *')],
      [page.getByRole('link', { name: 'Linked card' }), page.locator('article', { hasText: 'Linked card' })],
    ]) {
      await link.focus();
      const before = await widthNow(el);
      await page.keyboard.down('Enter');
      await pressedIn(page);
      expect(await widthNow(el)).toBeLessThan(before);
      await page.keyboard.up('Enter');
      await expect.poll(() => moving(el)).toBe(false);
      expect(await widthNow(el)).toBe(before);
    }
  });

  test('when the browser takes the pointer to scroll, the press lets go', async ({ page }) => {
    const save = button(page, 'Save');
    const before = await box(save);
    await page.mouse.move(before.x + 10, before.y + 10);
    await page.mouse.down();
    await pressedIn(page);
    expect(await widthNow(save)).toBeLessThan(before.width);
    await save.evaluate((e) => e.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 })));
    await expect.poll(() => moving(save)).toBe(false);
    expect(await box(save)).toEqual(before);
    await page.mouse.up();
  });

  test('a finger that lands on a button and scrolls moves the page, and presses nothing', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can be sent a real touch scroll');
    const save = button(page, 'Save');
    const before = await box(save);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: string, y?: number) =>
      cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: y === undefined ? [] : [{ x: before.x + 20, y }] });
    await page.mouse.wheel(0, 0);
    await touch('touchStart', before.y + 20);
    for (let i = 1; i <= 10; i++) await touch('touchMove', before.y + 20 - i * 8);
    await expect.poll(() => moving(save)).toBe(false);
    await touch('touchEnd');
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(20);
    await expect(page.getByTestId('clicks')).toHaveText('0');
  });

  for (const key of ['Space', 'Enter']) {
    test(`${key} presses around the center`, async ({ page }) => {
      const save = button(page, 'Save');
      await save.focus();
      const before = await box(save);
      await page.keyboard.down(key);
      await pressedIn(page);
      const held = await box(save);
      expect(held.width).toBeLessThan(before.width);
      expect(held.x + held.width / 2).toBeCloseTo(before.x + before.width / 2, 0);
      await page.keyboard.up(key);
      await expect.poll(() => moving(save)).toBe(false);
      expect(await box(save)).toEqual(before);
    });
  }

  test('pressed again on its way back, it goes on from where it is', async ({ page }) => {
    const save = button(page, 'Save');
    const before = await box(save);
    await page.mouse.move(before.x + 20, before.y + 20);
    for (let i = 0; i < 4; i++) {
      await page.mouse.down();
      await page.waitForTimeout(40);
      await page.mouse.up();
    }
    await expect(page.getByTestId('clicks')).toHaveText('4');
    await expect.poll(() => moving(save)).toBe(false);
    expect(await box(save)).toEqual(before);
  });

  test('under reduced motion it dips and comes back at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const save = button(page, 'Save');
    const before = await box(save);
    await page.mouse.move(before.x + 10, before.y + 10);
    await page.mouse.down();
    expect((await widthNow(save)) / before.width).toBeCloseTo(0.93, 2);
    await page.mouse.move(before.x + 60, before.y + 10);
    expect((await box(save)).x - before.x).toBeLessThan(1.5);
    await page.mouse.up();
    expect(await box(save)).toEqual(before);
  });
});

test.describe('Switch', () => {
  const toggle = (page: Page) => page.getByRole('switch', { name: 'Email alerts' });
  const calls = (page: Page) => page.getByTestId('calls');
  // Where the knob is, in px from its place when off
  const knob = (page: Page) => toggle(page).evaluate((e) => e.firstElementChild!.getBoundingClientRect().x - e.getBoundingClientRect().x - 4);
  const pull = async (page: Page, from: number, distance: number, { let: go = true, steps = 12, pause = 120 } = {}) => {
    const b = await box(toggle(page));
    const [x, y] = [b.x + from, b.y + b.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= steps; i++) await page.mouse.move(x + (distance * i) / steps, y);
    // Let go from a standstill, so it is the place that counts and not the speed
    await page.waitForTimeout(pause);
    if (go) await page.mouse.up();
  };

  test('the knob follows, and a drag past half changes it once', async ({ page }) => {
    await open(page, 'switch-probe');
    await pull(page, 12, 24, { let: false });
    expect(await knob(page)).toBeGreaterThan(14);
    await expect(calls(page)).toHaveText('');
    await page.mouse.up();
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'true');
    await expect.poll(() => knob(page)).toBeCloseTo(16, 1);
    await expect(calls(page)).toHaveText('true');
    await pull(page, 28, -24);
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'false');
    await expect.poll(() => knob(page)).toBeCloseTo(0, 1);
    await expect(calls(page)).toHaveText('true false');
  });

  test('a flick so quick that it comes as one move changes it', async ({ page }) => {
    await open(page, 'switch-probe');
    await pull(page, 12, 18, { steps: 1, pause: 0 });
    await expect(calls(page)).toHaveText('true');
    await expect.poll(() => knob(page)).toBeCloseTo(16, 1);
  });

  test("a finger drags it, right up to the window's side", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await open(page, 'switch-probe');
    await toggle(page).click();
    await expect.poll(() => knob(page)).toBeCloseTo(16, 1);
    const b = await box(toggle(page));
    expect(375 - (b.x + b.width - 6)).toBeLessThan(40);
    await toggle(page).evaluate(async (el) => {
      const r = el.getBoundingClientRect();
      const send = (type: string, x: number) =>
        el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 5, pointerType: 'touch', clientX: x, clientY: r.y + 12 }));
      // The outer edge of the knob
      const x = r.right - 4;
      send('pointerdown', x);
      for (let i = 1; i <= 10; i++) {
        send('pointermove', x - i * 2.4);
        await new Promise((done) => requestAnimationFrame(done));
      }
      send('pointerup', x - 24);
    });
    await expect(calls(page)).toHaveText('true false');
    await expect.poll(() => knob(page)).toBeCloseTo(0, 1);
  });

  test('with a larger text size the knob still goes end to end', async ({ page }) => {
    await open(page, 'switch-probe');
    await page.addStyleTag({ content: 'html { font-size: 20px !important; }' });
    await pull(page, 14, 28, { let: false });
    expect(await knob(page)).toBeGreaterThan(18);
    await page.mouse.up();
    await expect(calls(page)).toHaveText('true');
    // The track's own padding has grown by half a px too
    await expect.poll(() => knob(page)).toBeCloseTo(20.5, 1);
  });

  test('a short drag goes back and calls nothing, and is not a click', async ({ page }) => {
    await open(page, 'switch-probe');
    await pull(page, 12, 10);
    await expect.poll(() => knob(page)).toBeCloseTo(0, 1);
    await expect(calls(page)).toHaveText('');
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'false');
  });

  test('a quick flick changes it before the middle', async ({ page }) => {
    await open(page, 'switch-probe');
    // Takes hold at 6px, then moves 7px: short of half the way, so only its speed can carry it
    await pull(page, 12, 13, { steps: 2, pause: 0 });
    await expect(calls(page)).toHaveText('true');
    await expect.poll(() => knob(page)).toBeCloseTo(16, 1);
  });

  test('a click and a key still change it, once each', async ({ page }) => {
    await open(page, 'switch-probe');
    await toggle(page).click();
    await expect.poll(() => knob(page)).toBeCloseTo(16, 1);
    await toggle(page).press('Space');
    await expect.poll(() => knob(page)).toBeCloseTo(0, 1);
    await expect(calls(page)).toHaveText('true false');
  });

  test('a change by the app during a small drag stays', async ({ page }) => {
    await open(page, 'switch-probe');
    await pull(page, 12, 10, { let: false });
    const seen = await knob(page);
    await page.locator('#by-app').evaluate((b) => (b as HTMLElement).click());
    expect(Math.abs((await knob(page)) - seen)).toBeLessThan(0.5);
    await page.mouse.up();
    await expect(calls(page)).toHaveText('');
    await expect.poll(() => knob(page)).toBeCloseTo(16, 1);
  });

  test('when the parent does not take the change, the knob goes back', async ({ page }) => {
    await open(page, 'switch-probe', 'answer:never');
    await pull(page, 12, 24);
    await expect(calls(page)).toHaveText('true');
    await expect.poll(() => knob(page)).toBeCloseTo(0, 1);
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'false');
  });

  test('when the parent takes the change late, the knob follows it then', async ({ page }) => {
    await open(page, 'switch-probe', 'answer:late');
    await pull(page, 12, 24);
    await page.waitForTimeout(350);
    expect(await knob(page)).toBeLessThan(6);
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'true');
    await expect.poll(() => knob(page)).toBeCloseTo(16, 1);
    await expect(calls(page)).toHaveText('true');
  });

  for (const off of ['disabled', 'busy']) test(`a ${off} switch does not move`, async ({ page }) => {
    await open(page, 'switch-probe', `${off}:!true`);
    await pull(page, 12, 24, { let: false });
    expect(await knob(page)).toBe(0);
    await page.mouse.up();
    await expect(calls(page)).toHaveText('');
  });

  test('under reduced motion it follows the pointer and lands at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'switch-probe');
    await pull(page, 12, 24, { let: false });
    expect(await knob(page)).toBeGreaterThan(14);
    await page.mouse.up();
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'true');
    expect(await knob(page)).toBe(16);
  });
});

test.describe('Open', () => {
  const trigger = (page: Page) => page.getByRole('button', { name: 'More actions here' });
  // The Popover's scale origin, in the window
  const origin = (page: Page) =>
    page.getByRole('dialog', { name: 'Actions' }).evaluate((e) => {
      const b = e.getBoundingClientRect();
      const [x, y] = getComputedStyle(e.firstElementChild!).transformOrigin.split(' ').map(parseFloat);
      return { x: b.x + x, y: b.y + y };
    });
  const near = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    expect(Math.abs(a.x - b.x)).toBeLessThan(1.5);
    expect(Math.abs(a.y - b.y)).toBeLessThan(1.5);
  };

  test('a Popover grows out of the point pressed, and keeps it', async ({ page }) => {
    await open(page, 'open-probe');
    const b = await box(trigger(page));
    const at = { x: b.x + 30, y: b.y + 8 };
    await page.mouse.click(at.x, at.y);
    near(await origin(page), at);
    await page.getByText('Content').click();
    near(await origin(page), at);
  });

  test('from a key, or by code after an old press, it grows out of the center', async ({ page }) => {
    await open(page, 'open-probe');
    const b = await box(trigger(page));
    const center = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    await trigger(page).press('Enter');
    near(await origin(page), center);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.mouse.click(b.x + 10, b.y + 8);
    await page.mouse.click(b.x + 10, b.y + 8);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.locator('#by-code').click();
    await expect(page.getByRole('dialog')).toHaveCount(1);
    near(await origin(page), center);
  });

  test('a menu rests in line with its button, wherever it was pressed', async ({ page }) => {
    await open(page, 'open-probe');
    const b = await box(trigger(page));
    await page.mouse.move(b.x + b.width - 6, b.y + 10);
    await page.mouse.down();
    await pressedIn(page);
    await page.mouse.move(b.x + b.width + 40, b.y + 10, { steps: 3 });
    await page.mouse.move(b.x + b.width - 2, b.y + 30, { steps: 3 });
    await page.mouse.up();
    const panel = page.getByRole('dialog', { name: 'Actions' });
    await page.waitForTimeout(400);
    const at = await box(panel);
    expect(Math.abs(at.x - b.x)).toBeLessThan(1);
    expect(Math.abs(at.y - b.y - b.height - 4)).toBeLessThan(1);
  });

  test('a menu that opens above its button grows out of the point pressed too', async ({ page }) => {
    await open(page, 'open-probe');
    await page.setViewportSize({ width: 800, height: 260 });
    await trigger(page).evaluate((e) => { (e.parentElement as HTMLElement).style.paddingTop = '200px'; });
    const b = await box(trigger(page));
    const at = { x: b.x + 30, y: b.y + 8 };
    await page.mouse.click(at.x, at.y);
    await page.waitForTimeout(400);
    expect((await box(page.getByRole('dialog', { name: 'Actions' }))).y).toBeLessThan(b.y);
    near(await origin(page), at);
  });

  test('a menu starts small and is in place 0.2 seconds later', async ({ page }) => {
    await open(page, 'open-probe');
    const seen = await trigger(page).evaluate(async (el) => {
      const out: { t: number; w: number }[] = [];
      (el as HTMLElement).click();
      const start = performance.now();
      while (performance.now() - start < 400) {
        await new Promise((r) => requestAnimationFrame(r));
        const panel = document.querySelector('[role="dialog"] > div');
        if (panel) out.push({ t: performance.now() - start, w: panel.getBoundingClientRect().width / (panel as HTMLElement).offsetWidth });
      }
      return out;
    });
    expect(seen[0].w).toBeLessThan(0.85);
    expect(Math.max(...seen.map((s) => s.w))).toBeLessThan(1.01);
    const late = seen.filter((s) => s.t - seen[0].t > 200);
    expect(late.length).toBeGreaterThan(0);
    for (const s of late) expect(s.w).toBeCloseTo(1, 2);
  });

  test("a Select's list grows in height only", async ({ page }) => {
    await open(page, 'open-probe');
    const seen = await page.getByRole('combobox', { name: 'Letter' }).evaluate(async (el) => {
      const out: number[][] = [];
      (el as HTMLElement).click();
      for (let i = 0; i < 30; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        const panel = document.querySelector<HTMLElement>('[role="listbox"] > div');
        if (panel) out.push([panel.getBoundingClientRect().width / panel.offsetWidth, panel.getBoundingClientRect().height / panel.offsetHeight]);
      }
      return out;
    });
    expect(Math.min(...seen.map(([, height]) => height))).toBeLessThan(0.9);
    for (const [width] of seen) expect(width).toBeCloseTo(1, 3);
    expect(seen.at(-1)![1]).toBeCloseTo(1, 2);
  });

  test("PeoplePicker's list uses the same motion as Select's", async ({ page }) => {
    await open(page, 'open-probe');
    await page.locator('#people').fill('Ada');
    const list = page.getByRole('listbox', { name: 'People' });
    await expect(list).toBeVisible();
    const style = await list.evaluate((e) => getComputedStyle(e.closest('[data-popper-placement]')!.firstElementChild!).transitionDuration);
    expect(style).toBe('0.184s');
    await expect.poll(() => list.evaluate((e) => e.getBoundingClientRect().width === (e as HTMLElement).offsetWidth)).toBe(true);
  });
});
