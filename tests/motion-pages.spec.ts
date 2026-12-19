// Pages and sections: Pager, Lightbox, TabbedPanels, Calendar and OpenFrom, in Chromium and in WebKit, the engine of Safari.
// Needs storybook-static: npm run build-storybook. Run: npm run test:motion
import { test, expect, type Locator, type Page } from '@playwright/test';
import { offline } from './offline';
import { letGo, swipe } from './motion-touch';

const open = async (page: Page, id: string, args = '') => {
  await offline(page);
  await page.goto(`/iframe.html?id=motionpages--${id}&viewMode=story${args && `&args=${args}`}`);
  await expect(page.locator('#storybook-root button').first()).toBeAttached();
};
const box = async (el: Locator) => (await el.boundingBox())!;

/** Does something in the page, then reads a value on each frame for a while */
const frames = <T>(page: Page, act: string, read: string, count = 40): Promise<T[]> =>
  page.evaluate(
    async ([act, read, count]) => {
      const out: unknown[] = [];
      const value = new Function(`return (${read})`);
      new Function(act as string)();
      for (let i = 0; i < (count as number); i++) {
        await new Promise((r) => requestAnimationFrame(r));
        out.push(value());
      }
      return out as never;
    },
    [act, read, count] as const,
  );
const press = (name: string) => `[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === '${name}').click()`;

test.describe('Pager', () => {
  const at = (page: Page, i: number) => page.locator(`[data-page="${i}"]`);
  const calls = (page: Page) => page.getByTestId('calls');
  const x = (i: number) => `document.querySelector('[data-page="${i}"]')?.getBoundingClientRect().x ?? null`;
  const only = async (page: Page, i: number) => {
    await expect(page.locator('[data-page]')).toHaveCount(1);
    await expect(at(page, i)).toBeVisible();
    await expect.poll(() => at(page, i).evaluate((e) => e.parentElement!.style.cssText + e.parentElement!.parentElement!.style.cssText)).toBe('');
  };

  test('Next slides the new page in from the end side, and focus and buttons stay', async ({ page }) => {
    await open(page, 'pager-probe');
    const next = page.getByRole('button', { name: 'Next' });
    await next.focus();
    const before = await box(next);
    const seen = await frames<number[]>(page, press('Next'), `[${x(1)}, ${x(2)}, document.querySelector('#after').getBoundingClientRect().y]`);
    const moving = seen.filter(([old]) => old !== null);
    expect(moving.length).toBeGreaterThan(4);
    for (const [old, now, after] of moving) {
      expect(now - old).toBeCloseTo(330, 0);
      // As tall as the taller page until it is done
      expect(after).toBeCloseTo(moving[0][2], 0);
    }
    expect(moving[0][1]).toBeGreaterThan(280);
    expect(seen.at(-1)![1]).toBe(31);
    await only(page, 2);
    await expect(next).toBeFocused();
    expect(await box(next)).toEqual(before);
    await expect(page.getByText('Field Notes, 3 of 4')).toBeAttached();
    await expect(calls(page)).toHaveText('');
  });

  test('Next twice goes on from where it is', async ({ page }) => {
    await open(page, 'pager-probe');
    const seen = await frames<(number | null)[]>(page, `${press('Next')}; setTimeout(() => { ${press('Next')} }, 90)`, `[${x(2)}, ${x(3)}]`, 60);
    const places = seen.map(([a]) => a).filter((a): a is number => a !== null);
    // Page 2 never jumps: it comes in from the right, and leaves to the left
    for (let i = 1; i < places.length; i++) expect(places[i]).toBeLessThanOrEqual(places[i - 1] + 1);
    await only(page, 3);
  });

  test('Next twice leaves no gap where the first page was', async ({ page }) => {
    await open(page, 'pager-probe');
    const view = `document.querySelector('[data-page]').parentElement.parentElement`;
    const gaps = await frames<number>(
      page,
      `${press('Next')}; setTimeout(() => { ${press('Next')} }, 60)`,
      `Math.min(...[...${view}.children].map((e) => e.getBoundingClientRect().x)) - ${view}.getBoundingClientRect().x`,
      60,
    );
    expect(Math.max(...gaps)).toBeLessThan(1);
    await only(page, 3);
  });

  test('a swipe past 42% goes one page, a short one goes back, and a flick goes', async ({ page }) => {
    await open(page, 'pager-probe');
    await swipe(at(page, 1), { at: { x: 180, y: 250 }, dx: -100, pause: 150, letGo: false });
    expect((await box(at(page, 1))).x).toBeLessThan(31 - 85);
    expect((await box(at(page, 2))).x - (await box(at(page, 1))).x).toBeCloseTo(330, 0);
    await expect(at(page, 2).locator('..')).toHaveAttribute('inert', '');
    await letGo(page);
    await only(page, 1);
    await expect(calls(page)).toHaveText('');
    await swipe(at(page, 1), { at: { x: 280, y: 250 }, dx: -200, pause: 150 });
    await only(page, 2);
    await expect(calls(page)).toHaveText('2');
    await swipe(at(page, 2), { at: { x: 100, y: 200 }, dx: 70, steps: 3 });
    await only(page, 1);
    await expect(calls(page)).toHaveText('2 1');
  });

  test('a page caught as it comes in and pushed on goes on, or on to the next', async ({ page }) => {
    await open(page, 'pager-probe');
    // Page 2 comes in from the right. A push to the left is never a step back to page 1.
    await page.getByRole('button', { name: 'Next' }).evaluate((b) => (b as HTMLElement).click());
    await swipe(page.locator('[data-page]').first().locator('../..'), { at: { x: 200, y: 250 }, dx: -24, steps: 3, pause: 150 });
    await only(page, 2);
    await expect(calls(page)).toHaveText('');
    await page.getByRole('button', { name: 'Previous' }).click();
    await only(page, 1);
    await page.getByRole('button', { name: 'Next' }).evaluate((b) => (b as HTMLElement).click());
    await swipe(page.locator('[data-page]').first().locator('../..'), { at: { x: 250, y: 250 }, dx: -120, steps: 3 });
    await only(page, 3);
    await expect(calls(page)).toHaveText('3');
  });

  test('it follows the finger back past where it began', async ({ page }) => {
    await open(page, 'pager-probe');
    await swipe(at(page, 1), { at: { x: 180, y: 250 }, dx: -80, pause: 20, letGo: false });
    await page.evaluate(async () => {
      for (const x of [195, 260, 300]) {
        window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 7, pointerType: 'touch', clientX: x, clientY: 300 }));
        await new Promise((r) => requestAnimationFrame(r));
      }
    });
    await expect(page.locator('[data-page]')).toHaveCount(2);
    expect((await box(at(page, 0))).x).toBeLessThan((await box(at(page, 1))).x);
    await letGo(page);
    await expect(page.locator('[data-page]')).toHaveCount(1);
  });

  test('past the last page it gives a little and comes back', async ({ page }) => {
    await open(page, 'pager-probe');
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await only(page, 3);
    await swipe(at(page, 3), { at: { x: 250, y: 190 }, dx: -200, pause: 150, letGo: false });
    const pulled = 31 - (await box(at(page, 3))).x;
    expect(pulled).toBeGreaterThan(40);
    expect(pulled).toBeLessThan(75);
    await letGo(page);
    await only(page, 3);
    await expect(calls(page)).toHaveText('');
  });

  test('a step the app refuses goes back, and one it takes later still slides', async ({ page }) => {
    await open(page, 'pager-probe', 'answer:never');
    await swipe(at(page, 1), { at: { x: 280, y: 250 }, dx: -200, pause: 150 });
    await expect(calls(page)).toHaveText('2');
    await only(page, 1);
    await open(page, 'pager-probe', 'answer:late');
    await swipe(at(page, 1), { at: { x: 280, y: 250 }, dx: -200, pause: 150 });
    await page.waitForTimeout(420);
    await expect(at(page, 1)).toBeVisible();
    await only(page, 2);
  });

  test('a strip, a field and a mouse keep their own sideways drags', async ({ page }) => {
    await open(page, 'pager-probe');
    await swipe(page.getByTestId('strip-1'), { at: { x: 250, y: 8 }, dx: -200, pause: 100 });
    await swipe(page.getByLabel('Field 1'), { at: { x: 120, y: 8 }, dx: -100, pause: 100 });
    await swipe(at(page, 1), { at: { x: 280, y: 250 }, dx: -200, pause: 100, type: 'mouse' });
    await expect(calls(page)).toHaveText('');
    await only(page, 1);
  });

  test('a swipe on a button does not press it, and focus in a page that leaves goes to the new one', async ({ page }) => {
    await open(page, 'pager-probe');
    const inside = page.getByRole('button', { name: 'In Front Desk' });
    await inside.focus();
    await swipe(inside, { at: { x: 70, y: 8 }, dx: 180, pause: 150 });
    await only(page, 0);
    await expect(page.getByTestId('on')).toHaveText('0');
    await expect(at(page, 0).locator('..')).toBeFocused();
  });

  test('under reduced motion a press swaps at once and a finger is still followed', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'pager-probe');
    const seen = await frames<(number | null)[]>(page, press('Next'), `[${x(1)}, ${x(2)}]`, 6);
    expect(seen.at(-1)).toEqual([null, 31]);
    for (const [, now] of seen) expect([null, 31]).toContain(now);
    await swipe(at(page, 2), { at: { x: 180, y: 200 }, dx: -80, pause: 100, letGo: false });
    expect((await box(at(page, 2))).x).toBeLessThan(-40);
    await letGo(page);
    await only(page, 2);
  });
});

test.describe('Lightbox', () => {
  test('a picture follows the finger with the next beside it, and 40px steps', async ({ page }) => {
    await open(page, 'lightbox-probe');
    const dialog = page.getByRole('dialog', { name: 'Image viewer' });
    const picture = dialog.getByRole('img', { name: 'A teal field' });
    const view = picture.locator('../..');
    await expect(picture).toBeVisible();
    const next = dialog.getByRole('button', { name: 'Next image' });
    await page.waitForTimeout(400);
    const [before, button] = [await box(picture), await box(next)];
    await swipe(view, { dx: -30, pause: 150, letGo: false });
    expect((await box(picture)).x).toBeLessThan(before.x - 15);
    await letGo(page);
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    await swipe(view, { dx: -46, pause: 150 });
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await expect(dialog.locator('figure img')).toHaveCount(1);
    expect(await box(next)).toEqual(button);
    expect(await box(dialog.getByRole('img', { name: 'A coral field' }))).toEqual(before);
  });
});

test.describe('TabbedPanels', () => {
  const read = `[...document.querySelectorAll('[role=tabpanel]')].filter((p) => !p.hidden).map((p) => [p.id, Math.round(p.getBoundingClientRect().x)])`;
  const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true });

  test('a tab picked slides its panel in, and only it is left', async ({ page }) => {
    await open(page, 'tabs-probe');
    const seen = await frames<[string, number][][]>(page, `document.querySelector('#t-two-tab').click()`, read);
    expect(seen.filter((s) => s.length === 2).length).toBeGreaterThan(4);
    expect(seen.at(-1)).toEqual([['t-two-panel', 31]]);
    const back = await frames<[string, number][][]>(page, `document.querySelector('#t-one-tab').click()`, read);
    expect(back[1].find(([id]) => id === 't-one-panel')![1]).toBeLessThan(0);
    await tab(page, 'one').focus();
    await page.keyboard.press('ArrowRight');
    await expect(tab(page, 'two')).toBeFocused();
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
  });

  test('a panel can be swiped, and it swaps when it steps by itself or has its tabs at the side', async ({ page }) => {
    await open(page, 'tabs-probe');
    await swipe(page.getByRole('tabpanel'), { dx: -100, pause: 150 });
    await swipe(page.getByRole('tabpanel'), { at: { x: 250, y: 60 }, dx: -180, pause: 150 });
    await expect(tab(page, 'two')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#t-one-panel')).toBeHidden();
    await expect(page.locator('#t-two-panel')).toBeVisible();
    const seen = await frames<[string, number][][]>(page, `document.querySelector('#by-itself').click()`, read);
    for (const s of seen) expect(s).toHaveLength(1);
    expect(seen.at(-1)).toEqual([['t-three-panel', 31]]);
    await open(page, 'tabs-probe', 'layout:side');
    for (const s of await frames<[string, number][][]>(page, `document.querySelector('#t-two-tab').click()`, read)) expect(s).toHaveLength(1);
  });
});

test.describe('What a panel holds', () => {
  const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true });
  for (const [button, name] of [['Modal', 'Rename'], ['Drawer', 'Filters']]) {
    test(`a swipe on a ${button} opened in it stays with the ${button}`, async ({ page }) => {
      await open(page, 'nested-probe');
      await page.getByRole('button', { name: button, exact: true }).click();
      const dialog = page.getByRole('dialog', { name });
      await expect(dialog).toBeVisible();
      await page.waitForTimeout(1000);
      const before = await box(dialog);
      // Not so far that the Drawer itself would close
      await swipe(dialog.getByText('Words.'), { dx: -200, pause: 150, letGo: false });
      expect(await box(dialog)).toEqual(before);
      await letGo(page);
      await swipe(dialog.getByRole('heading', { name }), { dx: -200, pause: 150 });
      await expect(tab(page, 'one')).toHaveAttribute('aria-selected', 'true');
      await expect(dialog).toBeVisible();
    });
  }

  test('a part with its own touches keeps them, and a box that scrolls up and down lets a swipe through', async ({ page }) => {
    await open(page, 'nested-probe');
    await swipe(page.getByTestId('map-one'), { at: { x: 280, y: 40 }, dx: -200, pause: 150 });
    await page.waitForTimeout(200);
    await expect(tab(page, 'one')).toHaveAttribute('aria-selected', 'true');
    await swipe(page.getByTestId('box-one'), { at: { x: 280, y: 40 }, dx: -200, pause: 150 });
    await expect(tab(page, 'two')).toHaveAttribute('aria-selected', 'true');
  });

  test('a line that sticks to the top stays there during a swipe', async ({ page }) => {
    await open(page, 'nested-probe');
    await page.evaluate(() => window.scrollTo(0, 500));
    const line = page.getByTestId('sticky-one');
    expect((await box(line)).y).toBe(0);
    await swipe(page.locator('[data-panel="one"]'), { at: { x: 280, y: 700 }, dx: -100, pause: 100, letGo: false });
    expect((await box(line)).y).toBe(0);
    expect((await box(line)).x).toBeLessThan(0);
    await letGo(page);
  });
});

test.describe('Calendar', () => {
  test('the days slide, and the month, the arrows and the weekdays stay still', async ({ page }) => {
    await open(page, 'calendar-probe');
    const still = ['#cal-heading', '#cal-prev', '#cal-next', '#cal table:not([aria-hidden]) th'];
    const read = `[document.querySelector('#cal table:not([aria-hidden]) tbody td:nth-child(4) button')?.getBoundingClientRect().x, document.querySelectorAll('#cal table').length, ${still.map((s) => `document.querySelector('${s}').getBoundingClientRect().y`).join()}, document.querySelector('#cal-next').getBoundingClientRect().x]`;
    await page.locator('#cal-next').focus();
    const seen = await frames<number[]>(page, `document.querySelector('#cal-next').click()`, read);
    const end = seen.at(-1)!;
    expect(seen[1][0]).toBeGreaterThan(end[0] + 100);
    expect(seen[1][1]).toBe(2);
    expect(end[1]).toBe(1);
    for (const s of seen) expect(s.slice(2)).toEqual(end.slice(2));
    await expect(page.locator('#cal-next')).toBeFocused();
    await expect(page.locator('#cal-heading')).toHaveText('November 2026');
    expect(await page.locator('#cal table').locator('..').getAttribute('style')).toBeFalsy();
    const back = await frames<number[]>(page, `document.querySelector('#cal-prev').click()`, read);
    expect(back[1][0]).toBeLessThan(end[0] - 100);
  });

  test('Page Down twice ends on one month with focus on its day', async ({ page }) => {
    await open(page, 'calendar-probe');
    await page.locator('#cal-2026-10-14').focus();
    await page.keyboard.press('PageDown');
    await page.keyboard.press('PageDown');
    await expect(page.locator('#cal-2026-12-14')).toBeFocused();
    await expect(page.locator('#cal table')).toHaveCount(1);
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#cal-2026-12-15')).toBeFocused();
    await expect(page.locator('#cal table')).toHaveCount(1);
  });
});

test.describe('OpenFrom under a header', () => {
  test('the page opens below a header that stays at the top, and only the first link opens it', async ({ page }) => {
    await offline(page);
    await page.goto('/iframe.html?id=motionpages--header-probe&viewMode=story');
    await page.getByRole('link', { name: 'Item a' }).waitFor();
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.getByRole('link', { name: 'More c' }).click();
    expect(await page.evaluate(() => location.hash)).toBe('#more-c');
    await page.getByRole('link', { name: 'Item c' }).click();
    const heading = page.getByRole('heading', { name: 'Page c' });
    await expect(heading).toBeFocused();
    const { y } = await box(heading);
    expect(y).toBeGreaterThanOrEqual(59);
    expect(y).toBeLessThan(110);
  });
});

test.describe('OpenFrom', () => {
  const top = (page: Page, el = 'document.scrollingElement') => page.evaluate(`${el}.scrollTop`);
  const shown = (page: Page) => page.getByTestId('page');
  const item = (page: Page, i: number) => page.locator(`[data-open-id="p${i}"]`);
  const atRest = (page: Page) => expect.poll(() => shown(page).evaluate((e) => [e.parentElement!.style.cssText, e.parentElement!.parentElement!.style.cssText])).toEqual(['', '']);

  for (const panel of [false, true]) {
    test(`the page grows from its item and closes back into it, in ${panel ? 'a panel' : 'the window'}`, async ({ page }) => {
      const scroller = panel ? `document.querySelector('#panel')` : 'document.scrollingElement';
      await open(page, 'open-probe', panel ? 'panel:!true' : '');
      await page.getByLabel('Filter').fill('kept');
      await page.evaluate(`${scroller}.scrollTop = 500`);
      const was = await item(page, 7).boundingBox();
      // What can be seen of the page on each frame
      const read = `(() => { const e = document.querySelector('[data-testid=page]'); if (!e) return null; const p = e.parentElement; const c = p.style.clipPath.match(/-?[\\d.]+(?=px)/g); const r = p.getBoundingClientRect(); return c ? [r.top + +c[0], r.right - +c[1], r.left + +c[3]] : 'rest'; })()`;
      const seen = await frames<[number, number, number] | 'rest' | null>(page, `document.querySelector('[data-open-id=p7]').click()`, read);
      const first = seen.find((s) => Array.isArray(s)) as [number, number, number];
      expect(first[0]).toBeGreaterThan(was!.y * 0.4);
      expect(first[0]).toBeLessThanOrEqual(was!.y + 1);
      expect(first[2]).toBeGreaterThan(was!.x * 0.4);
      expect(seen.at(-1)).toBe('rest');
      // 95% there within 0.2 seconds
      expect(seen.findIndex((s) => Array.isArray(s) && s[2] < was!.x * 0.06)).toBeLessThan(13);
      await atRest(page);
      await expect(page.getByRole('heading', { name: 'Page p7' })).toBeFocused();
      await expect(item(page, 7)).toBeHidden();
      // It opens at its top
      expect((await box(shown(page))).y).toBeCloseTo(panel ? 16 : 0, 0);
      await page.evaluate(`${scroller}.scrollTop += 300`);
      await page.getByRole('button', { name: 'All Items' }).evaluate((b) => (b as HTMLElement).click());
      await expect(shown(page)).toHaveCount(0);
      expect(await top(page, scroller)).toBe(500);
      expect(await item(page, 7).boundingBox()).toEqual(was);
      await expect(item(page, 7)).toBeFocused();
      await expect(page.getByLabel('Filter')).toHaveValue('kept');
    });
  }

  test('closed while it opens, it goes back from where it is', async ({ page }) => {
    await open(page, 'open-probe');
    const read = `+(document.querySelector('[data-testid=page]')?.parentElement.style.clipPath.match(/-?[\\d.]+(?=px)/g)?.[1] ?? -1)`;
    const seen = await frames<number>(page, `document.querySelector('[data-open-id=p0]').click(); setTimeout(() => { ${press('All Items')} }, 70)`, read);
    const moving = seen.filter((s) => s >= 0);
    for (let i = 1; i < moving.length; i++) expect(Math.abs(moving[i] - moving[i - 1])).toBeLessThan(300);
    await expect(shown(page)).toHaveCount(0);
    await expect(item(page, 0)).toBeFocused();
    await expect(item(page, 0)).toBeVisible();
  });

  test('one page to another swaps, and closing finds the last one', async ({ page }) => {
    await open(page, 'open-probe');
    await item(page, 0).click();
    await atRest(page);
    await page.getByRole('button', { name: 'Last one' }).click();
    await expect(page.getByRole('heading', { name: 'Page p23' })).toBeFocused();
    await page.getByRole('button', { name: 'All Items' }).click();
    await expect(shown(page)).toHaveCount(0);
    await expect(item(page, 23)).toBeFocused();
  });

  test('a page open from the start is drawn by the server, and closing shows its item', async ({ page }) => {
    await open(page, 'open-probe', 'start:p20');
    await expect(shown(page)).toBeVisible();
    await expect(item(page, 20)).toBeHidden();
    await page.getByRole('button', { name: 'All Items' }).click();
    await expect(shown(page)).toHaveCount(0);
    await expect(item(page, 20)).toBeFocused();
    await expect(item(page, 20)).toBeInViewport();
  });

  test('under reduced motion it swaps at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'open-probe');
    await item(page, 3).click();
    await expect(page.getByRole('heading', { name: 'Page p3' })).toBeFocused();
    expect(await shown(page).evaluate((e) => e.parentElement!.style.cssText)).toBe('');
    await page.getByRole('button', { name: 'All Items' }).click();
    await expect(item(page, 3)).toBeFocused();
  });
});
