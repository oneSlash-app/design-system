// What a hand can hold: sheets, toasts and rows, in Chromium and in WebKit, the engine of Safari.
// Needs storybook-static: npm run build-storybook. Run: npm run test:motion
import { test, expect, type Locator, type Page } from '@playwright/test';
import { offline } from './offline';
import { letGo, swipe } from './motion-touch';

const open = async (page: Page, id: string, args = '') => {
  await offline(page);
  await page.goto(`/iframe.html?id=motionhold--${id}&viewMode=story${args && `&args=${args}`}`);
};
const box = async (el: Locator) => (await el.boundingBox())!;
const calls = (page: Page) => page.getByTestId('calls');
const phone = (page: Page) => page.setViewportSize({ width: 390, height: 700 });

test.describe('Drawer', () => {
  const drawer = (page: Page) => page.getByRole('dialog', { name: 'Assign Task' });
  const header = (page: Page) => drawer(page).locator('> div').first();
  const openIt = async (page: Page) => {
    // Safari does not focus a button on a click
    await page.getByRole('button', { name: 'Open' }).focus();
    await page.keyboard.press('Enter');
    await atRest(page);
  };
  const atRest = (page: Page) => expect.poll(() => drawer(page).evaluate((e) => e.style.transform)).toBe('none');

  test('a bottom sheet follows the finger and closes past 45%', async ({ page }) => {
    await phone(page);
    await open(page, 'drawer-probe');
    await openIt(page);
    const before = await box(drawer(page));
    expect(before.y + before.height).toBeCloseTo(700, 0);
    await swipe(header(page), { dy: 60, pause: 120, letGo: false });
    // The drag takes hold a few px in
    expect((await box(drawer(page))).y - before.y).toBeGreaterThan(50);
    await letGo(page);
    await atRest(page);
    await expect(calls(page)).toHaveText('0');
    await swipe(header(page), { dy: before.height * 0.6, pause: 120 });
    await expect(drawer(page)).toHaveCount(0);
    await expect(calls(page)).toHaveText('1');
    await expect(page.getByRole('button', { name: 'Open' })).toBeFocused();
  });

  test('a flick closes it, and a pull up gives a little and comes back', async ({ page }) => {
    await phone(page);
    await open(page, 'drawer-probe');
    await openIt(page);
    const before = await box(drawer(page));
    await swipe(header(page), { dy: -60, pause: 120, letGo: false });
    const pulled = before.y - (await box(drawer(page))).y;
    expect(pulled).toBeGreaterThan(8);
    expect(pulled).toBeLessThan(25);
    await letGo(page);
    await atRest(page);
    await swipe(header(page), { dy: 70, steps: 3 });
    await expect(drawer(page)).toHaveCount(0);
  });

  for (const [side, dx] of [['start', -260], ['end', 260]] as const) {
    test(`from md a ${side} Drawer is dragged to its side with a mouse`, async ({ page }) => {
      await open(page, 'drawer-probe', `side:${side}`);
      await openIt(page);
      const b = await box(header(page));
      await page.mouse.move(b.x + 120, b.y + 20);
      await page.mouse.down();
      await page.mouse.move(b.x + 120 + dx, b.y + 24, { steps: 8 });
      await page.mouse.up();
      await expect(drawer(page)).toHaveCount(0);
      await expect(calls(page)).toHaveText('1');
    });
  }

  test('a close that the app refuses brings it back, and a later one still closes it', async ({ page }) => {
    await phone(page);
    await open(page, 'drawer-probe', 'answer:never');
    await openIt(page);
    await swipe(header(page), { dy: 260, pause: 120 });
    await expect(calls(page)).toHaveText('1');
    await atRest(page);
    await open(page, 'drawer-probe', 'answer:late');
    await openIt(page);
    await swipe(header(page), { dy: 260, pause: 120 });
    await page.waitForTimeout(350);
    await expect(drawer(page)).toBeVisible();
    await expect(drawer(page)).toHaveCount(0);
  });

  test('opened again while it leaves, it comes back', async ({ page }) => {
    await open(page, 'drawer-probe');
    await openIt(page);
    await page.evaluate(async () => {
      const button = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Open')!;
      document.querySelector<HTMLElement>('[aria-label="Close"]')!.click();
      await new Promise((r) => setTimeout(r, 80));
      button.click();
    });
    await atRest(page);
    await page.waitForTimeout(400);
    await expect(drawer(page)).toBeVisible();
    await expect(drawer(page).getByRole('button', { name: 'Close' })).toBeFocused();
  });

  test('a Modal in it covers the window, and the header cannot be dragged under it', async ({ page }) => {
    await open(page, 'drawer-probe');
    await openIt(page);
    await page.getByRole('button', { name: 'Ask' }).click();
    const modal = page.getByRole('dialog', { name: 'Sure?' });
    expect(await modal.locator('..').boundingBox()).toEqual({ x: 0, y: 0, width: 1024, height: 768 });
    await header(page).evaluate((e) => {
      const send = (type: string, x: number) => e.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 3, pointerType: 'touch', clientX: x, clientY: 20 }));
      send('pointerdown', 700);
      send('pointermove', 720);
      send('pointermove', 1000);
      send('pointerup', 1000);
    });
    await expect(calls(page)).toHaveText('0');
  });

  test('the grab bar is only on a bottom sheet, and the window never scrolls sideways', async ({ page }) => {
    await open(page, 'drawer-probe');
    await openIt(page);
    const bar = header(page).locator('> span[aria-hidden]');
    await expect(bar).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1024);
    await phone(page);
    await expect(bar).toBeVisible();
  });

  test('under reduced motion it follows the finger and lands at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await phone(page);
    await open(page, 'drawer-probe');
    await page.getByRole('button', { name: 'Open' }).click();
    expect(await drawer(page).evaluate((e) => e.style.transform)).toBe('none');
    await swipe(header(page), { dy: 60, pause: 120, letGo: false });
    expect(await drawer(page).evaluate((e) => e.style.transform)).toContain('translateY(');
    await letGo(page);
    expect(await drawer(page).evaluate((e) => e.style.transform)).toBe('none');
  });
});

test.describe('Toaster', () => {
  const add = (page: Page) => page.locator('#add').click();
  const item = (page: Page, n: number) => page.locator('.pointer-events-auto', { hasText: `Toast ${n}` });

  test('a finger swipes one away and the others close the gap', async ({ page }) => {
    await open(page, 'toast-probe');
    for (let i = 0; i < 3; i++) await add(page);
    await expect(item(page, 1)).toHaveCount(0);
    await page.waitForTimeout(400);
    const before = await box(item(page, 2));
    await swipe(item(page, 3), { at: { x: 60, y: 20 }, dx: 260, pause: 120 });
    await expect(item(page, 3)).toHaveCount(0);
    const mid = await item(page, 2).evaluate((e) => (e as HTMLElement).style.transform);
    await expect.poll(async () => (await box(item(page, 2))).y).toBeCloseTo(before.y - 48, -1);
    expect(mid === '' || mid.startsWith('translateY')).toBe(true);
    await expect.poll(() => item(page, 2).evaluate((e) => (e as HTMLElement).style.transform)).toBe('');
  });

  test('a short swipe goes back, a flick leaves, and a mouse does not swipe', async ({ page }) => {
    await open(page, 'toast-probe');
    await add(page);
    await add(page);
    await swipe(item(page, 2), { at: { x: 60, y: 20 }, dx: 90, pause: 120 });
    await expect.poll(() => item(page, 2).evaluate((e) => (e as HTMLElement).style.translate)).toBe('');
    await swipe(item(page, 2), { at: { x: 60, y: 20 }, dx: 300, pause: 120, type: 'mouse' });
    await expect(item(page, 2)).toBeVisible();
    await swipe(item(page, 2), { at: { x: 200, y: 20 }, dx: -70, steps: 3 });
    await expect(item(page, 2)).toHaveCount(0);
  });

  test('its timer waits while it is held', async ({ page }) => {
    await open(page, 'toast-probe');
    await add(page);
    await swipe(item(page, 1), { at: { x: 60, y: 20 }, dx: 40, letGo: false });
    await page.waitForTimeout(1400);
    await expect(item(page, 1)).toBeVisible();
    await letGo(page);
    await expect(item(page, 1)).toHaveCount(0);
  });
});

test('a mouse button let go where the page cannot see it ends the drag', async ({ page }) => {
  await open(page, 'list-probe');
  const handle = page.locator('#tasks-budget-reorder');
  await swipe(handle, { dy: 60, letGo: false, type: 'mouse' });
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 7, pointerType: 'mouse', buttons: 0, clientX: 200, clientY: 300 })));
  await expect.poll(() => page.locator('#tasks-budget').evaluate((e) => e.closest('nav')!.querySelectorAll('.shadow-overlay').length)).toBe(0);
  await expect(calls(page)).toHaveText('');
});

test.describe('ItemList', () => {
  const row = (page: Page, id: string) => page.locator(`#tasks-${id}`);
  const grip = (page: Page, id: string) => page.locator(`#tasks-${id}-reorder`);
  const order = (page: Page) => page.locator('nav [role="button"][id]').evaluateAll((els) => els.map((e) => e.id.slice(6)).join(' '));
  const still = (page: Page) =>
    expect.poll(() => page.locator('nav > div').evaluateAll((els) => els.filter((e) => (e as HTMLElement).style.transform || e.classList.contains('shadow-overlay')).length)).toBe(0);

  for (const type of ['mouse', 'touch'] as const) {
    test(`a row dragged by its handle with a ${type}: the others make room, and it lands once`, async ({ page }) => {
      await open(page, 'list-probe');
      const [a, b] = [await box(row(page, 'hiring')), await box(row(page, 'launch'))];
      const by = b.y - (await box(row(page, 'budget'))).y;
      if (type === 'mouse') {
        const g = await box(grip(page, 'budget'));
        await page.mouse.move(g.x + 10, g.y + 10);
        await page.mouse.down();
        await page.mouse.move(g.x + 10, g.y + 18);
        await page.mouse.move(g.x + 14, g.y + 18 + by, { steps: 8 });
      } else {
        await swipe(grip(page, 'budget'), { dy: by + 8, letGo: false });
      }
      await page.waitForTimeout(400);
      expect((await box(row(page, 'hiring'))).y).toBeLessThan(a.y - 20);
      expect((await box(row(page, 'launch'))).y).toBeLessThan(b.y - 20);
      await expect(calls(page)).toHaveText('');
      if (type === 'mouse') await page.mouse.up();
      else await letGo(page);
      await expect(calls(page)).toHaveText('budget>2');
      expect(await order(page)).toBe('hiring launch budget critique');
      await still(page);
      // A drag is not a press: the row is not opened, nor lifted for the keyboard
      await expect(grip(page, 'budget')).toHaveAttribute('aria-pressed', 'false');
      await expect(page.getByTestId('open')).toHaveText('');
    });
  }

  test('a move the app refuses goes back', async ({ page }) => {
    await open(page, 'list-probe', 'answer:never');
    const before = await box(row(page, 'critique'));
    await swipe(grip(page, 'critique'), { dy: -160, pause: 120 });
    await expect(calls(page)).toHaveText('critique>0');
    await still(page);
    expect(await box(row(page, 'critique'))).toEqual(before);
  });

  test('Escape puts a held row back', async ({ page }) => {
    await open(page, 'list-probe');
    await swipe(grip(page, 'budget'), { dy: 120, letGo: false });
    await page.keyboard.press('Escape');
    await letGo(page);
    await still(page);
    await expect(calls(page)).toHaveText('');
  });

  test('a list that changes while a row is held ends the drag and moves nothing', async ({ page }) => {
    await open(page, 'list-probe');
    await swipe(grip(page, 'launch'), { dy: 70, letGo: false });
    await page.locator('#server').evaluate((b) => (b as HTMLElement).click());
    await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 7, pointerType: 'touch', clientX: 200, clientY: 20 })));
    await letGo(page);
    await still(page);
    await expect(calls(page)).toHaveText('');
    expect(await order(page)).toBe('hiring launch critique');
  });

  test('a list that shrinks to one row while it is held lets it go', async ({ page }) => {
    await open(page, 'list-probe', 'few:!true');
    await page.setViewportSize({ width: 1000, height: 160 });
    await swipe(grip(page, 'hiring'), { dy: 60, letGo: false });
    await page.locator('#server').evaluate((b) => (b as HTMLElement).click());
    await letGo(page);
    await still(page);
    const at = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.scrollY)).toBe(at);
    await expect(calls(page)).toHaveText('');
  });

  test('the last row archived leaves too', async ({ page }) => {
    await open(page, 'list-probe', 'few:!true;action:!true');
    for (const name of ['Archive Budget review', 'Archive Hiring plan']) {
      await page.getByRole('button', { name }).evaluate((b) => (b as HTMLElement).click());
      await expect(page.locator('[inert][aria-hidden="true"] [data-ods-face]')).toHaveCount(1);
      await expect(page.locator('[inert][aria-hidden="true"] [data-ods-face]')).toHaveCount(0);
    }
  });

  test('near the edge of what scrolls, the list scrolls under the held row', async ({ page }) => {
    await open(page, 'list-probe', 'many:!true');
    await swipe(grip(page, 'r1'), { dy: 220, letGo: false });
    await expect.poll(() => page.locator('#scroller').evaluate((e) => e.scrollTop)).toBeGreaterThan(400);
    await letGo(page);
    const to = Number((await calls(page).textContent())!.split('>')[1]);
    expect(to).toBeGreaterThan(8);
    await still(page);
    expect((await order(page)).split(' ')[to]).toBe('r1');
    // And it ends at the end
    expect(await page.locator('#scroller').evaluate((e) => e.scrollHeight)).toBeLessThan(30 * 60);
  });

  test('a move with the arrow keys slides', async ({ page }) => {
    await open(page, 'list-probe');
    await grip(page, 'budget').focus();
    await page.keyboard.press('Space');
    const at = await grip(page, 'budget').evaluate(async (e) => {
      const before = e.getBoundingClientRect().y;
      e.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
      const seen: number[] = [];
      for (let i = 0; i < 60; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        seen.push(e.getBoundingClientRect().y - before);
      }
      return seen;
    });
    expect(at[1]).toBeLessThan(30);
    expect(at.at(-1)).toBeGreaterThan(40);
    await expect(grip(page, 'budget')).toBeFocused();
  });

  test('dragged by its body with a mouse, a row still drops on a folder; by its handle it does not', async ({ page }) => {
    await open(page, 'list-probe');
    await row(page, 'budget').dragTo(page.locator('#folder'));
    await expect(calls(page)).toHaveText('folder budget');
    await grip(page, 'hiring').dragTo(page.locator('#folder'));
    await still(page);
    await expect(calls(page)).toHaveText('folder budget');
  });

  test('a swipe acts on the row, it leaves, and the others close the gap', async ({ page }) => {
    await open(page, 'list-probe', 'action:!true');
    const to = await box(row(page, 'budget'));
    await swipe(row(page, 'budget'), { at: { x: 60, y: 20 }, dx: 160, pause: 120 });
    await expect(calls(page)).toHaveText('archive budget');
    await expect.poll(async () => (await box(row(page, 'hiring'))).y).toBeCloseTo(to.y, 0);
    await still(page);
    // The copy that left is gone too
    await expect(page.locator('nav [inert]')).toHaveCount(0);
    await expect(page.getByTestId('open')).toHaveText('');
  });

  test('a swipe the app refuses goes back, a short one does nothing, and a mouse does not swipe', async ({ page }) => {
    await open(page, 'list-probe', 'action:!true;answer:never');
    const before = await box(row(page, 'hiring'));
    await swipe(row(page, 'hiring'), { at: { x: 60, y: 20 }, dx: 60, pause: 120 });
    await expect(calls(page)).toHaveText('');
    await swipe(row(page, 'hiring'), { at: { x: 60, y: 20 }, dx: 200, pause: 120, type: 'mouse' });
    await expect(calls(page)).toHaveText('');
    await swipe(row(page, 'hiring'), { at: { x: 240, y: 20 }, dx: -90, steps: 3 });
    await expect(calls(page)).toHaveText('archive hiring');
    await expect.poll(async () => await box(row(page, 'hiring'))).toEqual(before);
  });

  test('the button does the same, and focus goes to the next one', async ({ page }) => {
    await open(page, 'list-probe', 'action:!true');
    await page.getByRole('button', { name: 'Archive Hiring plan' }).focus();
    await page.keyboard.press('Enter');
    await expect(calls(page)).toHaveText('archive hiring');
    await expect(page.getByRole('button', { name: 'Archive Launch checklist' })).toBeFocused();
    await expect(page.locator('nav [inert]')).toHaveCount(0);
    await expect(page.getByTestId('open')).toHaveText('');
  });
});

test('files held over a DropZone make it swell by 1%', async ({ page }) => {
  await open(page, 'drop-probe');
  const zone = page.locator('#files');
  const before = await box(zone);
  const send = (type: string) =>
    zone.evaluate((e, t) => {
      const data = new DataTransfer();
      data.items.add(new File(['x'], 'a.png'));
      e.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: data }));
    }, type);
  await send('dragenter');
  await expect.poll(async () => (await box(zone)).width / before.width).toBeCloseTo(1.01, 3);
  await send('dragleave');
  await expect.poll(async () => (await box(zone)).width).toBeCloseTo(before.width, 1);
});
