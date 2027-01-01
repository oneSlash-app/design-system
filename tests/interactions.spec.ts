// Keyboard, pointer and focus checks on the built Storybook, in Chromium. Same config as stories.spec.ts.
// Run: npm run build-storybook, then npm run test:interactions
import { test, expect, type Locator, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
import { offline } from './offline';
import { swipe as fingerSwipe } from './motion-touch';

// These tests run against storybook-static, so a build older than the sources would test old code
const root = path.resolve(__dirname, '..');
const built = path.join(root, 'storybook-static', 'index.json');
const newest = (dir: string): number =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce((max, e) => {
    const p = path.join(dir, e.name);
    return Math.max(max, e.isDirectory() ? newest(p) : fs.statSync(p).mtimeMs);
  }, 0);
if (!fs.existsSync(built)) throw new Error(`${built} not found. Run "npm run build-storybook" first.`);
const sources = ['components', 'internal', 'stories', 'cases', '.storybook'].map((d) => path.join(root, d));
if (Math.max(...sources.map(newest)) > fs.statSync(built).mtimeMs) {
  throw new Error('storybook-static is older than components/, internal/, stories/, cases/ or .storybook/. Run "npm run build-storybook" first.');
}

// No test may wait on the network or measure text before a web font swaps in
test.beforeEach(async ({ page }) => {
  await offline(page);
});

// Composer/Probe counts submits and stops on screen; args come from the URL (`key:!true`)
const probe = async (page: Page, args: Record<string, boolean> = {}) => {
  const list = Object.entries(args).map(([k, v]) => `${k}:!${v}`).join(';');
  await page.goto(`/iframe.html?id=components-composer--probe&viewMode=story${list ? `&args=${list}` : ''}`);
  const field = page.getByRole('textbox', { name: 'Probe' });
  await field.waitFor();
  return field;
};
const submits = (page: Page) => page.getByTestId('submits');

// A toast is an Alert in a fixed layer at the top of the window. One helper for every test: the test that reads
// the toast 'Code editor revoked.' through it proves the selector for the tests that expect no toast.
const toasts = (page: Page) => page.locator('.fixed.top-4');

// Waits until no CSS transition or animation is running. A Popover scales in from 0.85, so a click
// aimed at an item mid-scale can hit the item above it; Playwright then scrolls the window to retry,
// and a Popover inside a fixed Drawer lags one frame behind that scroll, so the retried click misses too.
// An endless animation (a spinner, a skeleton's pulse) never ends, so it is not waited for.
const settled = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(() =>
        document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity).length,
      ),
    )
    .toBe(0);

// Dispatches composition and keydown events on the field in the order an engine sends them
const fire = (page: Page, steps: { type: string; isComposing?: boolean; keyCode?: number }[]) =>
  page.locator('#probe').evaluate((t, steps) => {
    for (const s of steps) {
      if (s.type.startsWith('composition')) t.dispatchEvent(new CompositionEvent(s.type, { bubbles: true, data: '한' }));
      else t.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'Enter', keyCode: s.keyCode ?? 13, isComposing: !!s.isComposing } as KeyboardEventInit));
    }
  }, steps);

test.describe('Composer', () => {
  test('Enter sends and adds no line', async ({ page }) => {
    const field = await probe(page);
    await field.fill('Hello');
    await field.press('Enter');
    await expect(submits(page)).toHaveText('1');
    await expect(field).toHaveValue('Hello');
  });

  test('Shift+Enter adds a line and does not send', async ({ page }) => {
    const field = await probe(page);
    await field.fill('Hello');
    await field.press('Shift+Enter');
    await expect(field).toHaveValue('Hello\n');
    await expect(submits(page)).toHaveText('0');
  });

  test('Enter on whitespace does nothing', async ({ page }) => {
    const field = await probe(page);
    await field.fill('   ');
    await field.press('Enter');
    await expect(field).toHaveValue('   ');
    await expect(submits(page)).toHaveText('0');
    await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled();
  });

  test('Enter that ends an input method composition does not send, in each engine order', async ({ page }) => {
    const field = await probe(page);
    await field.fill('안녕');
    // Between compositionstart and compositionend, with isComposing false and keyCode 13
    await fire(page, [{ type: 'compositionstart' }, { type: 'keydown' }]);
    // Chrome and Firefox: isComposing true (keyCode 229), then compositionend
    await fire(page, [{ type: 'keydown', isComposing: true, keyCode: 229 }, { type: 'compositionend' }]);
    // Safari: compositionend first, then Enter with isComposing false and keyCode 229
    await fire(page, [{ type: 'compositionstart' }, { type: 'compositionend' }, { type: 'keydown', keyCode: 229 }]);
    await expect(submits(page)).toHaveText('0');
    // The next plain Enter sends
    await fire(page, [{ type: 'keydown' }]);
    await expect(submits(page)).toHaveText('1');
  });

  test("a caller's onKeyDown runs first, and its preventDefault on Enter blocks the send and the line", async ({ page }) => {
    const field = await probe(page, { takeEnter: true });
    await field.fill('Pick');
    await field.press('Enter');
    await expect(field).toHaveValue('Pick');
    await expect(submits(page)).toHaveText('0');
    await expect(page.getByTestId('log')).toHaveText('key:Enter');
  });

  test('submitOnEnter false: Enter adds a line, Cmd+Enter and Ctrl+Enter send', async ({ page }) => {
    const field = await probe(page, { submitOnEnter: false });
    await field.fill('Hello');
    await field.press('Enter');
    await expect(field).toHaveValue('Hello\n');
    await expect(submits(page)).toHaveText('0');
    await field.press('Meta+Enter');
    await expect(submits(page)).toHaveText('1');
    await field.press('Control+Enter');
    await expect(submits(page)).toHaveText('2');
    await expect(field).toHaveValue('Hello\n');
  });

  test('canSubmit true sends with empty text', async ({ page }) => {
    const field = await probe(page, { canSubmit: true });
    await expect(page.getByRole('button', { name: 'Send' })).toBeEnabled();
    await field.press('Enter');
    await expect(submits(page)).toHaveText('1');
  });

  test('a click on send sends and gives focus back to the text area', async ({ page }) => {
    const field = await probe(page);
    await field.fill('Hello');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(submits(page)).toHaveText('1');
    await expect(field).toBeFocused();
  });

  test('while sending the send control keeps its name', async ({ page }) => {
    await probe(page, { sending: true });
    await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Loading' })).toHaveCount(0);
  });

  test("a press on the box's padding or the empty part of the bottom row focuses the text area", async ({ page }) => {
    const field = await probe(page);
    const box = field.locator('xpath=..');
    await box.click({ position: { x: 3, y: 3 } });
    await expect(field).toBeFocused();
    await field.blur();
    const row = page.locator('#probe ~ div');
    const r = (await row.boundingBox())!;
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
    await expect(field).toBeFocused();
  });

  test('the box shows the focus outline only while the text area has focus', async ({ page }) => {
    const field = await probe(page, { canSubmit: true });
    const box = field.locator('xpath=..');
    await expect(box).not.toHaveClass(/(^|\s)outline(\s|$)/);
    await field.focus();
    await expect(box).toHaveClass(/(^|\s)outline(\s|$)/);
    await page.getByRole('button', { name: 'Send' }).focus();
    await expect(box).not.toHaveClass(/(^|\s)outline(\s|$)/);
  });

  test('Stop is enabled while disabled', async ({ page }) => {
    const field = await probe(page, { disabled: true, stop: true });
    await expect(field).toBeDisabled();
    const stop = page.getByRole('button', { name: 'Stop' });
    await expect(stop).toBeEnabled();
    await stop.click();
    await expect(page.getByTestId('stops')).toHaveText('1');
  });

  test('actions replace the send control; Enter still sends', async ({ page }) => {
    const field = await probe(page, { withActions: true });
    await expect(page.getByRole('button', { name: 'Send' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Save' })).toBeVisible();
    await field.fill('Edited');
    await field.press('Enter');
    await expect(submits(page)).toHaveText('1');
  });

  test('the ref reaches the text area: focus and setSelectionRange', async ({ page }) => {
    const field = await probe(page);
    await field.fill('Hello there');
    await field.blur();
    await page.getByRole('button', { name: 'Focus End' }).click();
    await expect(field).toBeFocused();
    expect(await field.evaluate((t: HTMLTextAreaElement) => t.selectionStart)).toBe(11);
  });

  test('a press on a suggestion row in above keeps focus in the text area, and the click lands', async ({ page }) => {
    const field = await probe(page, { withAbove: true });
    await field.focus();
    await page.getByRole('option', { name: 'Ada Brown' }).click();
    await expect(field).toBeFocused();
    await expect(page.getByTestId('log')).toHaveText('picked:Ada');
  });

  test('a drag over a notice in above selects its text', async ({ page }) => {
    await probe(page, { withAbove: true });
    const notice = page.getByText('Acme Agent is reading the sheet.');
    const r = (await notice.boundingBox())!;
    await page.mouse.move(r.x + 1, r.y + r.height / 2);
    await page.mouse.down();
    await page.mouse.move(r.x + r.width - 1, r.y + r.height / 2, { steps: 5 });
    await page.mouse.up();
    expect(await page.evaluate(() => window.getSelection()?.toString())).toContain('reading the sheet');
  });

  test('with onStop and not sending, Enter still sends', async ({ page }) => {
    const field = await probe(page, { stop: true });
    await field.fill('Hello');
    await field.press('Enter');
    await expect(submits(page)).toHaveText('1');
    await field.press('Alt+Enter');
    await expect(submits(page)).toHaveText('2');
  });

  test('grows from one line to maxRows, then scrolls', async ({ page }) => {
    const field = await probe(page);
    const size = () => field.evaluate((t) => [t.offsetHeight, getComputedStyle(t).overflowY]);
    expect(await size()).toEqual([22, 'hidden']);
    await field.fill('a\nb\nc');
    expect(await size()).toEqual([66, 'hidden']);
    await field.fill(Array.from({ length: 12 }, (_, i) => i).join('\n'));
    expect(await size()).toEqual([132, 'scroll']);
  });
});

// Menu/Navigable: a Button opens a navigable Menu in a Popover with returnFocus; `inModal` puts it in an open Modal
const navigable = async (page: Page, inModal = false) => {
  await page.goto(`/iframe.html?id=components-menu--navigable&viewMode=story${inModal ? '&args=inModal:!true' : ''}`);
  const trigger = page.getByRole('button', { name: 'Actions' });
  await trigger.waitFor();
  return trigger;
};
const item = (page: Page, name: string) => page.getByRole('menuitem', { name });

test.describe('Menu navigable', () => {
  test('the menu grows out of the center of its trigger', async ({ page }) => {
    const trigger = await navigable(page);
    await trigger.click();
    await settled(page);
    const from = (await trigger.boundingBox())!;
    const origin = await page.locator('[role="dialog"] > div').evaluate((panel) => {
      const box = panel.parentElement!.getBoundingClientRect();
      const [x, y] = getComputedStyle(panel).transformOrigin.split(' ').map(parseFloat);
      return { x: box.left + x, y: box.top + y };
    });
    expect(Math.abs(origin.x - (from.x + from.width / 2))).toBeLessThan(1);
    expect(Math.abs(origin.y - (from.y + from.height / 2))).toBeLessThan(1);
  });

  test('opening focuses the first item; the list is a named menu', async ({ page }) => {
    const trigger = await navigable(page);
    await trigger.click();
    await expect(page.getByRole('menu', { name: 'Actions' })).toBeVisible();
    await expect(item(page, 'React')).toBeFocused();
  });

  test('ArrowDown and ArrowUp move and wrap; Home and End go to the ends', async ({ page }) => {
    const trigger = await navigable(page);
    await trigger.click();
    await expect(item(page, 'React')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(item(page, 'Copy')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(item(page, 'React')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(item(page, 'Delete')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(item(page, 'React')).toBeFocused();
    await page.keyboard.press('End');
    await expect(item(page, 'Delete')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(item(page, 'React')).toBeFocused();
  });

  test('a letter moves to the next item whose label starts with it', async ({ page }) => {
    const trigger = await navigable(page);
    await trigger.click();
    await expect(item(page, 'React')).toBeFocused();
    await page.keyboard.press('c');
    await expect(item(page, 'Copy')).toBeFocused();
    await page.keyboard.press('c');
    await expect(item(page, 'Create Task')).toBeFocused();
    await page.keyboard.press('c');
    await expect(item(page, 'Copy')).toBeFocused();
    await page.keyboard.press('x');
    await expect(item(page, 'Copy')).toBeFocused();
  });

  test('Escape closes the menu and focus is back on the Button', async ({ page }) => {
    const trigger = await navigable(page);
    await trigger.click();
    await expect(item(page, 'React')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('choosing an item closes the menu and focus is back on the Button', async ({ page }) => {
    const trigger = await navigable(page);
    await trigger.click();
    await item(page, 'Edit').click();
    await expect(page.getByTestId('chosen')).toHaveText('Edit');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    // From the keyboard too
    await trigger.press('Enter');
    await expect(item(page, 'React')).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('chosen')).toHaveText('Delete');
    await expect(trigger).toBeFocused();
  });

  test('Escape in a Popover inside a Modal closes only the Popover', async ({ page }) => {
    const trigger = await navigable(page, true);
    await trigger.click();
    await expect(item(page, 'React')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Probe Modal' })).toBeVisible();
    await expect(page.getByTestId('chosen')).toHaveText('');
    await expect(trigger).toBeFocused();
    // The next Escape reaches the Modal
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('chosen')).toHaveText('modal closed');
  });

  test('Tab from the last item closes the menu and focus is on the opener inside the Modal', async ({ page }) => {
    const trigger = await navigable(page, true);
    await trigger.click();
    await page.keyboard.press('End');
    await expect(item(page, 'Delete')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Probe Modal' })).toBeVisible();
    await expect(trigger).toBeFocused();
    // Shift+Tab too
    await trigger.press('Enter');
    await expect(item(page, 'React')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(page.getByTestId('chosen')).toHaveText('');
  });

  test('a click outside on nothing focusable closes the menu and focus is back on the Button', async ({ page }) => {
    const trigger = await navigable(page);
    await trigger.click();
    await expect(item(page, 'React')).toBeFocused();
    await page.mouse.click(900, 700);
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
});

test.describe('Composer focus events', () => {
  const events = (page: Page) => page.getByTestId('events');

  test("the caller's onFocus and onBlur run, and the outline still follows focus", async ({ page }) => {
    const field = await probe(page);
    await field.focus();
    await expect(events(page)).toHaveText('focus');
    await field.blur();
    await expect(events(page)).toHaveText(/^focus .*blur$/);
    await expect(page.locator('#probe').locator('..')).not.toHaveClass(/outline-1/);
  });

  test('onSelect runs when the caret moves with ArrowLeft and with a click, and reports where it is', async ({ page }) => {
    const field = await probe(page);
    await field.fill('Hello');
    await field.press('End');
    await expect(events(page)).toHaveText(/select:5-5$/);
    await field.press('ArrowLeft');
    await expect(events(page)).toHaveText(/select:5-5 select:4-4$/);
    // A key that leaves the caret where it is reports nothing new
    await field.press('ArrowRight');
    await field.press('ArrowRight');
    await expect(events(page)).toHaveText(/select:5-5 select:4-4 select:5-5$/);
    // A click at the start of the text puts the caret at 0
    const box = await field.boundingBox();
    if (!box) throw new Error('no box');
    await page.mouse.click(box.x + 2, box.y + box.height / 2);
    await expect(events(page)).toHaveText(/select:5-5 select:0-0$/);
    // A selection
    await field.press('Shift+End');
    await expect(events(page)).toHaveText(/select:0-0 select:0-5$/);
  });
});

test.describe('IconButton', () => {
  test('a ref reaches the button and the link, so a page can move focus to them', async ({ page }) => {
    await page.goto('/iframe.html?id=components-iconbutton--focus-from-outside&viewMode=story');
    await page.getByRole('button', { name: 'Focus Button' }).click();
    await expect(page.getByRole('button', { name: 'Open settings' })).toBeFocused();
    await page.getByRole('button', { name: 'Focus Link' }).click();
    await expect(page.getByRole('link', { name: 'New project' })).toBeFocused();
  });
});

test.describe('RadioGroup card', () => {
  const card = (page: Page, name: string) => page.locator('label', { has: page.getByRole('radio', { name }) });
  const ring = (page: Page, name: string) => card(page, name).locator('span[aria-hidden="true"].absolute');

  test('arrow keys move the selection; the selected card keeps its accent border while focused', async ({ page }) => {
    await page.goto('/iframe.html?id=components-radiogroup--cards&viewMode=story');
    const team = page.getByRole('radio', { name: /Team/ });
    await team.waitFor({ state: 'attached' });
    const accent = await card(page, 'Team').evaluate((l) => getComputedStyle(l).borderTopColor);
    await page.keyboard.press('Tab');
    await expect(team).toBeFocused();
    await expect(card(page, 'Team')).toHaveCSS('border-top-color', accent);
    await expect(ring(page, 'Team')).toHaveCSS('outline-style', 'solid');
    // Enterprise is disabled, so ArrowDown wraps to Starter
    await page.keyboard.press('ArrowDown');
    const starter = page.getByRole('radio', { name: /Starter/ });
    await expect(starter).toBeFocused();
    await expect(starter).toBeChecked();
    await expect(card(page, 'Starter')).toHaveCSS('border-top-color', accent);
    await expect(card(page, 'Team')).not.toHaveCSS('border-top-color', accent);
    await page.keyboard.press('ArrowUp');
    await expect(team).toBeChecked();
  });

  test('a click selects a card without the keyboard focus ring', async ({ page }) => {
    await page.goto('/iframe.html?id=components-radiogroup--cards&viewMode=story');
    await card(page, 'Starter').click();
    await expect(page.getByRole('radio', { name: /Starter/ })).toBeChecked();
    await expect(page.getByRole('radio', { name: /Starter/ })).toBeFocused();
    await expect(ring(page, 'Starter')).toHaveCSS('outline-style', 'none');
  });
});

test.describe('Message actions', () => {
  test('the actions become visible when a control inside the row has focus', async ({ page }) => {
    await page.goto('/iframe.html?id=components-message--with-actions&viewMode=story');
    await page.mouse.move(1000, 760);
    const copies = page.getByRole('button', { name: 'Copy message' });
    const actions = (i: number) => copies.nth(i).locator('xpath=..');
    // The story focuses the first row's first action
    await expect(copies.nth(0)).toBeFocused();
    await expect(actions(0)).toHaveCSS('opacity', '1');
    await expect(actions(1)).toHaveCSS('opacity', '0');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(copies.nth(1)).toBeFocused();
    await expect(actions(1)).toHaveCSS('opacity', '1');
    await expect(actions(0)).toHaveCSS('opacity', '0');
  });
});

test.describe('Checkbox', () => {
  test('an indeterminate checkbox is mixed, and Space checks it and clears the mixed state', async ({ page }) => {
    await page.goto('/iframe.html?id=components-checkbox--indeterminate&viewMode=story');
    const box = page.getByRole('checkbox', { name: /Select all members/ });
    await expect(box).toBeAttached();
    expect(await box.evaluate((el: HTMLInputElement) => el.indeterminate)).toBe(true);
    await expect(box).toBeChecked({ indeterminate: true });
    await box.focus();
    await page.keyboard.press('Space');
    await expect(box).toBeChecked();
    expect(await box.evaluate((el: HTMLInputElement) => el.indeterminate)).toBe(false);
    await expect(box).not.toBeChecked({ indeterminate: true });
  });

  test('a press on a mixed checkbox whose parent keeps it mixed leaves it mixed, not checked', async ({ page }) => {
    await page.goto('/iframe.html?id=components-checkbox--stays-mixed&viewMode=story');
    const box = page.getByRole('checkbox', { name: /Select all members/ });
    await expect(box).toBeChecked({ indeterminate: true });
    await box.focus();
    await page.keyboard.press('Space');
    await expect(page.getByText('Pressed 1 times')).toBeVisible();
    await expect(box).toBeChecked({ indeterminate: true });
    expect(await box.evaluate((el: HTMLInputElement) => ({ checked: el.checked, indeterminate: el.indeterminate }))).toEqual({ checked: false, indeterminate: true });
    // The dash is still drawn, not the tick
    await expect(page.locator('svg path')).toHaveAttribute('d', 'M2 6h8');
  });
});

test.describe('FileChip', () => {
  test('the remove button calls onRemove', async ({ page }) => {
    await page.goto('/iframe.html?id=components-filechip--remove-probe&viewMode=story');
    await page.getByRole('button', { name: 'Remove notes.txt' }).click();
    await expect(page.getByText('notes.txt')).toHaveCount(0);
    await expect(page.getByText('plan.pdf')).toBeVisible();
  });
});

test.describe('Button', () => {
  test('a ref reaches the button and the link, so a page can move focus to them', async ({ page }) => {
    await page.goto('/iframe.html?id=components-button--focus-from-outside&viewMode=story');
    await page.getByRole('button', { name: 'Focus Button' }).click();
    await expect(page.getByRole('button', { name: 'Stop' })).toBeFocused();
    await page.getByRole('button', { name: 'Focus Link' }).click();
    await expect(page.getByRole('link', { name: 'New Project' })).toBeFocused();
  });

  test('fullWidth stretches a button and a link to the column; without it a link keeps its label width', async ({ page }) => {
    await page.goto('/iframe.html?id=components-button--full-width&viewMode=story');
    const column = (await page.getByTestId('column').boundingBox())!.width;
    expect(column).toBe(320);
    expect((await page.getByRole('button', { name: 'Continue' }).boundingBox())!.width).toBe(column);
    expect((await page.getByRole('link', { name: 'Link, full width' }).boundingBox())!.width).toBe(column);
    expect((await page.getByRole('link', { name: 'Link, fits content' }).boundingBox())!.width).toBeLessThan(column - 100);
  });

  test('focusableWhenDisabled: a Save that turns disabled keeps focus, and ignores presses', async ({ page }) => {
    await page.goto('/iframe.html?id=components-button--disable-on-press&viewMode=story');
    const save = page.getByRole('button', { name: 'Save', exact: true });
    const submits = page.getByTestId('submits');
    await save.click();
    await expect(submits).toHaveText('1');
    await expect(save).toHaveAttribute('aria-disabled', 'true');
    await expect(save).not.toHaveAttribute('disabled', /.*/);
    await expect(save).toBeFocused();
    await save.click({ force: true });
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    await expect(save).toBeFocused();
    await expect(submits).toHaveText('1');
    // It is still a Tab stop
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(save).toBeFocused();
  });

  test('a loading Save keeps focus and its exact name, and the form does not submit again', async ({ page }) => {
    await page.goto('/iframe.html?id=components-button--submit-while-loading&viewMode=story');
    const save = page.getByRole('button', { name: 'Save', exact: true });
    const submits = page.getByTestId('submits');
    await save.click();
    await expect(submits).toHaveText('1');
    await expect(save).toHaveAttribute('aria-busy', 'true');
    await expect(save).toHaveAttribute('aria-disabled', 'true');
    await expect(save).not.toHaveAttribute('disabled', /.*/);
    await expect(save).toBeFocused();
    await expect(page.getByRole('button', { name: 'Loading' })).toHaveCount(0);
    // A second press, Space and Enter on the button, and Enter in the field all do nothing
    // force: Playwright waits for an aria-disabled element to be enabled before a plain click
    await save.click({ force: true });
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    await expect(save).toBeFocused();
    await page.getByRole('textbox', { name: 'Name' }).press('Enter');
    await expect(submits).toHaveText('1');
  });
});

// Switch/Probe: the parent sets busy, then keeps the new value or, with `fails`, puts it back and sets the error
test.describe('Switch', () => {
  const open = async (page: Page, fails = false) => {
    await page.goto(`/iframe.html?id=components-switch--probe&viewMode=story${fails ? '&args=fails:!true' : ''}`);
    const toggle = page.getByRole('switch', { name: 'Email alerts' });
    await toggle.waitFor();
    return toggle;
  };

  test('Space and Enter toggle it', async ({ page }) => {
    const toggle = await open(page);
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(toggle).not.toHaveAttribute('aria-busy', 'true');
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
  });

  test('while busy it keeps its new position and ignores presses', async ({ page }) => {
    const toggle = await open(page);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-busy', 'true');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await toggle.click();
    await page.keyboard.press('Space');
    await expect(page.getByTestId('calls')).toHaveText('1');
    await expect(toggle).not.toHaveAttribute('aria-busy', 'true');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  test('a failed change returns to the old state and shows the error tied to the switch', async ({ page }) => {
    const toggle = await open(page, true);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    const error = page.getByText('Could not save. Try again.');
    await expect(error).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-invalid', 'true');
    await expect(toggle).toHaveAccessibleDescription('Could not save. Try again.');
    await expect(page.getByTestId('calls')).toHaveText('1');
  });
});

// A row of tabs or options wider than its track scrolls a newly picked item into view
test.describe('Picked item scrolls into view', () => {
  // Picks the last item from script, since a Playwright click scrolls first, and returns where the track is on each frame
  const pickLast = (page: Page, role: string) =>
    page.evaluate(async (r) => {
      const track = document.querySelector<HTMLElement>(`[role="${r}"]`)!;
      // Options that fit get a track they do not fit
      if (track.scrollWidth <= track.clientWidth) track.style.width = '100px';
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      track.scrollLeft = 0;
      (track.querySelector('[role]:last-of-type') as HTMLElement).click();
      const seen: number[] = [];
      for (let i = 0; i < 60; i++) {
        await new Promise((done) => requestAnimationFrame(done));
        seen.push(track.scrollLeft);
      }
      return { seen, max: track.scrollWidth - track.clientWidth };
    }, role);

  for (const [name, story, role] of [
    ['TabsContainer', 'components-tabscontainer--overflowing', 'tablist'],
    ['SegmentedControl', 'components-segmentedcontrol--default', 'radiogroup'],
  ] as const) {
    test(`${name}: with reduced motion it jumps`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/iframe.html?id=${story}&viewMode=story`);
      await page.locator(`[role="${role}"]`).waitFor();
      const { seen, max } = await pickLast(page, role);
      expect(max).toBeGreaterThan(20);
      expect(seen[seen.length - 1]).toBeGreaterThan(max - 2);
      // There by the second frame, and no frame in between
      expect(seen[1]).toBe(seen[seen.length - 1]);
    });

    test(`${name}: without it the track glides`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(`/iframe.html?id=${story}&viewMode=story`);
      await page.locator(`[role="${role}"]`).waitFor();
      const { seen, max } = await pickLast(page, role);
      expect(seen[seen.length - 1]).toBeGreaterThan(max - 2);
      expect(seen.some((x) => x > 1 && x < max - 2)).toBe(true);
    });
  }
});

test.describe('SegmentedControl', () => {
  test('arrow keys move and select; only the selected option is in the tab order', async ({ page }) => {
    await page.goto('/iframe.html?id=components-segmentedcontrol--default&viewMode=story');
    const group = page.getByRole('radiogroup', { name: 'Range' });
    await group.waitFor();
    const week = page.getByRole('radio', { name: 'Week' });
    const month = page.getByRole('radio', { name: 'Month' });
    const year = page.getByRole('radio', { name: 'Year' });
    await expect(month).toHaveAttribute('aria-checked', 'true');
    await expect(week).toHaveAttribute('tabindex', '-1');
    await page.keyboard.press('Tab');
    await expect(month).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(year).toBeFocused();
    await expect(year).toHaveAttribute('aria-checked', 'true');
    await expect(month).toHaveAttribute('aria-checked', 'false');
    await expect(year).toHaveAttribute('tabindex', '0');
    await expect(month).toHaveAttribute('tabindex', '-1');
    // Wraps from the last to the first, and Home and End jump
    await page.keyboard.press('ArrowRight');
    await expect(week).toBeFocused();
    await expect(week).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('End');
    await expect(year).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('ArrowUp');
    await expect(month).toBeFocused();
    await page.keyboard.press('Home');
    await expect(week).toHaveAttribute('aria-checked', 'true');
  });

  test('clicking an option selects it', async ({ page }) => {
    await page.goto('/iframe.html?id=components-segmentedcontrol--default&viewMode=story');
    await page.getByRole('radio', { name: 'Year' }).click();
    await expect(page.getByRole('radio', { name: 'Year' })).toHaveAttribute('aria-checked', 'true');
  });
});

// CopyField/Probe stubs navigator.clipboard: `refuse` rejects, `missing` removes it, `accept` resolves
test.describe('CopyField', () => {
  const open = async (page: Page, clipboard: string) => {
    await page.goto(`/iframe.html?id=components-copyfield--probe&viewMode=story&args=clipboard:${clipboard}`);
    const button = page.getByRole('button', { name: 'Copy API key' });
    await button.waitFor();
    return button;
  };
  const blocked = (page: Page) => page.getByText('Copying is blocked here. Select the text and copy it.');

  test('a refused clipboard shows the blocked line and never "Copied"', async ({ page }) => {
    const button = await open(page, 'refuse');
    await button.click();
    await expect(blocked(page)).toBeVisible();
    await expect(page.getByRole('button', { name: /Copied/ })).toHaveCount(0);
    await expect(button).toContainText('Copy');
    await expect(page.getByTestId('writes')).toHaveText('0');
  });

  test('a missing clipboard shows the blocked line and never "Copied"', async ({ page }) => {
    const button = await open(page, 'missing');
    await button.click();
    await expect(blocked(page)).toBeVisible();
    await expect(page.getByRole('button', { name: /Copied/ })).toHaveCount(0);
  });

  test('a write that works says Copied for 2 seconds, then Copy again', async ({ page }) => {
    const button = await open(page, 'accept');
    await button.click();
    await expect(page.getByRole('button', { name: 'Copied API key' })).toBeVisible();
    await expect(blocked(page)).toHaveCount(0);
    await expect(page.getByTestId('writes')).toHaveText('1');
    await expect(page.getByRole('button', { name: 'Copy API key' })).toBeVisible({ timeout: 4000 });
  });

  test('focusing the read-only field selects its text', async ({ page }) => {
    await open(page, 'accept');
    const field = page.getByLabel('API key', { exact: true });
    await field.focus();
    const selected = await field.evaluate((el: HTMLInputElement) => el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0));
    expect(selected).toBe('ak_live_7Hq2xW9mT4vB');
  });
});

test.describe('Accordion', () => {
  const faqUrl = (story: string) => `/iframe.html?id=components-accordion--${story}&viewMode=story`;

  test('one item still renders a heading with an expandable Button', async ({ page }) => {
    await page.goto(faqUrl('single'));
    const button = page.getByRole('heading', { level: 3 }).getByRole('button', { name: 'What is the difference between the plans?' });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveAttribute('aria-controls');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText('Free is for trying Acme')).toBeVisible();
  });

  test('Enter and Space toggle, and Up, Down, Home and End move between headings', async ({ page }) => {
    await page.goto(faqUrl('faq'));
    const buttons = page.getByRole('heading', { level: 3 }).getByRole('button');
    await buttons.nth(1).focus();
    await page.keyboard.press('Enter');
    await expect(buttons.nth(1)).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Space');
    await expect(buttons.nth(1)).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('ArrowDown');
    await expect(buttons.nth(2)).toBeFocused();
    await page.keyboard.press('End');
    await expect(buttons.nth(3)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(buttons.nth(0)).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(buttons.nth(3)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(buttons.nth(0)).toBeFocused();
  });

  test('in one-open mode opening an item closes the other without moving focus', async ({ page }) => {
    await page.goto(faqUrl('one-open'));
    const refunds = page.getByRole('button', { name: 'Can I get a refund?' });
    const members = page.getByRole('button', { name: 'How do I add a member?' });
    await expect(refunds).toHaveAttribute('aria-expanded', 'true');
    await members.click();
    await expect(members).toHaveAttribute('aria-expanded', 'true');
    await expect(refunds).toHaveAttribute('aria-expanded', 'false');
    await expect(members).toBeFocused();
    await expect(page.getByText('Write to hello@acme.example')).toBeHidden();
  });

  test('closed panels are in the page, hidden', async ({ page }) => {
    await page.goto(faqUrl('faq'));
    await expect(page.locator('[id^="accordion-faq-"][id$="-panel"][hidden]')).toHaveCount(3);
  });

  test('a client-only page opened at a #hash with no jump scrolls the heading under the bar', async ({ page }) => {
    await page.goto(`${faqUrl('deep-link')}#faq-refunds`);
    await expect(page.getByRole('button', { name: 'Can I get a refund?' })).toHaveAttribute('aria-expanded', 'true');
    const barHeight = await page.locator('header').first().evaluate((el) => el.getBoundingClientRect().height);
    await expect.poll(async () => (await page.locator('#faq-refunds').boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(barHeight - 2);
    await expect.poll(async () => (await page.locator('#faq-refunds').boundingBox())?.y ?? -1).toBeLessThan(barHeight + 40);
  });

  test('after the browser jumped to the #hash, the heading ends under the bar', async ({ page }) => {
    await page.goto(`${faqUrl('deep-link-jumped')}#faq-refunds`);
    await expect(page.getByRole('button', { name: 'Can I get a refund?' })).toHaveAttribute('aria-expanded', 'true');
    const barHeight = await page.locator('header').first().evaluate((el) => el.getBoundingClientRect().height);
    await expect.poll(async () => (await page.locator('#faq-refunds').boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(barHeight - 2);
    await expect.poll(async () => (await page.locator('#faq-refunds').boundingBox())?.y ?? -1).toBeLessThan(barHeight + 40);
  });

  test('a restored scroll far from the heading stays put, and the item still opens', async ({ page }) => {
    await page.goto(`${faqUrl('deep-link-scrolled-on')}#faq-refunds`);
    await expect(page.getByRole('button', { name: 'Can I get a refund?' })).toHaveAttribute('aria-expanded', 'true');
    const before = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    expect(before).toBeGreaterThan(1500);
  });

  test('a hashchange opens another item and closes the first in one-open mode', async ({ page }) => {
    await page.goto(`${faqUrl('deep-link')}#faq-refunds`);
    await expect(page.getByRole('button', { name: 'Can I get a refund?' })).toHaveAttribute('aria-expanded', 'true');
    await page.evaluate(() => { window.location.hash = '#faq-export'; });
    await expect(page.getByRole('button', { name: 'Can I export my data?' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'Can I get a refund?' })).toHaveAttribute('aria-expanded', 'false');
  });

  test('with grow, a hashchange to an item under an open one lands the heading under the bar once the open one has shrunk', async ({ page }) => {
    await page.goto(`${faqUrl('deep-link-grow')}#faq-plans`);
    // Chromium's scroll anchoring would hide the shrink above; a browser without it (Safari) would not
    await page.addStyleTag({ content: 'html, body, main { overflow-anchor: none !important; }' });
    await expect(page.getByRole('button', { name: 'What is the difference between the plans?' })).toHaveAttribute('aria-expanded', 'true');
    // Let the first answer finish growing
    await page.waitForTimeout(1000);
    await page.evaluate(() => { window.location.hash = '#faq-export'; });
    await expect(page.getByRole('button', { name: 'Can I export my data?' })).toHaveAttribute('aria-expanded', 'true');
    // Past the shrink of the 600px answer above it
    await page.waitForTimeout(1200);
    const { top, margin } = await page.locator('#faq-export').evaluate((el) => ({
      top: el.getBoundingClientRect().top,
      margin: parseFloat(getComputedStyle(el).scrollMarginTop),
    }));
    expect(margin).toBeGreaterThan(0);
    expect(Math.abs(top - margin)).toBeLessThanOrEqual(2);
  });

  test('a #hash that names no item opens nothing', async ({ page }) => {
    await page.goto(`${faqUrl('deep-link')}#faq-nope`);
    await page.getByRole('button', { name: 'Can I get a refund?' }).waitFor();
    await expect(page.locator('[aria-expanded="true"]')).toHaveCount(0);
  });
});

test.describe('CodeBlock', () => {
  const open = async (page: Page, args: string, width = 375) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto(`/iframe.html?id=components-codeblock--probe&viewMode=story&args=${args}`);
    const button = page.getByRole('button', { name: 'Copy Install command' });
    await button.waitFor();
    return button;
  };
  const blocked = (page: Page) => page.getByText('Copying is blocked here. Select the text and copy it.');

  test('a 300-character line at 375px scrolls inside a named region, never the page', async ({ page }) => {
    await open(page, 'clipboard:accept');
    const region = page.getByRole('region', { name: 'Install command' });
    const m = await region.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(m.scroll).toBeGreaterThan(m.client);
    const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(doc.scroll).toBeLessThanOrEqual(doc.client);
    // Tab reaches it and the arrow keys scroll it
    await page.getByRole('button', { name: 'Copy Install command' }).focus();
    await page.keyboard.press('Tab');
    await expect(region).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test('wrap wraps the line instead of scrolling it', async ({ page }) => {
    await open(page, 'clipboard:accept;wrap:!true');
    const region = page.getByRole('region', { name: 'Install command' });
    const m = await region.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(m.scroll).toBeLessThanOrEqual(m.client);
  });

  test('a write that works says Copied for 2 seconds, then Copy again', async ({ page }) => {
    const button = await open(page, 'clipboard:accept');
    await button.click();
    await expect(page.getByRole('button', { name: 'Copied Install command' })).toBeVisible();
    await expect(blocked(page)).toHaveCount(0);
    await expect(page.getByTestId('writes')).toHaveText('1');
    await expect(page.getByRole('button', { name: 'Copy Install command' })).toBeVisible({ timeout: 4000 });
  });

  for (const clipboard of ['refuse', 'missing']) {
    test(`a ${clipboard === 'refuse' ? 'refused' : 'missing'} clipboard shows the line to copy by hand and never "Copied"`, async ({ page }) => {
      const button = await open(page, `clipboard:${clipboard}`);
      await button.click();
      await expect(blocked(page)).toBeVisible();
      await expect(page.getByRole('button', { name: /Copied/ })).toHaveCount(0);
      await expect(page.getByTestId('writes')).toHaveText('0');
    });
  }
});

test.describe('SettingsLayout', () => {
  // The same drill-in is checked on the component's story and on the settings page case that uses it
  for (const id of ['components-settingssection--layout', 'cases--settings-page-side-nav']) {
    test(`${id}: at 375px the nav is the page and an item opens its area alone`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(`/iframe.html?id=${id}&viewMode=story`);
      const nav = page.getByRole('navigation', { name: 'Settings' });
      const back = page.getByRole('button', { name: 'Back to Settings' });
      await expect(nav).toBeVisible();
      await expect(back).toBeHidden();
      await expect(page.getByRole('heading', { name: 'Profile', level: 2 })).toBeHidden();
      await nav.getByRole('link', { name: 'Profile' }).or(nav.getByRole('button', { name: 'Profile' })).click();
      await expect(nav).toBeHidden();
      await expect(back).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Profile', level: 2 })).toBeVisible();
      // Focus follows: to the back Button on open, to the open item on return
      await expect(back).toBeFocused();
      await back.click();
      await expect(nav).toBeVisible();
      await expect(back).toBeHidden();
      await expect(nav.getByRole('link', { name: 'Profile' }).or(nav.getByRole('button', { name: 'Profile' }))).toBeFocused();
    });

    test(`${id}: from 768px the nav and the area sit side by side with no back Button`, async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto(`/iframe.html?id=${id}&viewMode=story`);
      await expect(page.getByRole('navigation', { name: 'Settings' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Profile', level: 2 })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Back to Settings' })).toBeHidden();
      // At this width nothing hides, so focus stays on the item that was chosen
      const nav = page.getByRole('navigation', { name: 'Settings' });
      const item = id === 'cases--settings-page-side-nav' ? nav.getByRole('link', { name: 'Notifications' }) : nav.getByRole('button', { name: 'Profile' });
      await item.click();
      await expect(item).toBeFocused();
    });
  }

  test('the settings page tabs fit at 375px without scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--settings-page-top-tabs&viewMode=story');
    const list = page.getByRole('tablist');
    await expect(list.getByRole('tab')).toHaveCount(3);
    const { scroll, client } = await list.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(scroll).toBeLessThanOrEqual(client);
  });

  // StrictMode runs the mount effect twice; a load must still leave focus alone, on the nav and on a deep link
  for (const open of [false, true]) {
    test(`under StrictMode at 375px nothing is focused after load (${open ? 'content' : 'nav'} showing)`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(`/iframe.html?id=components-settingssection--layout-strict-mode&viewMode=story${open ? '&args=initialOpen:!true' : ''}`);
      const shown = open ? page.getByRole('button', { name: 'Back to Settings' }) : page.getByRole('navigation', { name: 'Settings' });
      await expect(shown).toBeVisible();
      await page.waitForTimeout(300);
      expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    });
  }
});

test.describe('Settings cases', () => {
  test('settings top tabs: each tab controls a panel named by it, and only the selected panel shows', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--settings-page-top-tabs&viewMode=story');
    await expect(page.getByRole('tab').first()).toBeVisible();
    const tabs = await page.getByRole('tab').all();
    expect(tabs.length).toBeGreaterThan(1);
    for (const tab of tabs) {
      const id = await tab.getAttribute('aria-controls');
      expect(id).toBeTruthy();
      const panel = page.locator(`[id="${id}"]`);
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute('role', 'tabpanel');
      await expect(panel).toHaveAttribute('aria-labelledby', (await tab.getAttribute('id'))!);
    }
    await expect(page.getByRole('tabpanel', { includeHidden: true })).toHaveCount(tabs.length);
    await expect(page.locator('[role="tabpanel"]:not([hidden])')).toHaveCount(1);
    await expect(page.locator('#settings-page-tabs-panel-profile')).toBeVisible();
    await page.getByRole('tab', { name: 'Billing' }).click();
    await expect(page.locator('#settings-page-tabs-panel-billing')).toBeVisible();
    await expect(page.locator('#settings-page-tabs-panel-profile')).toBeHidden();
    await expect(page.locator('[role="tabpanel"]:not([hidden])')).toHaveCount(1);
    await page.getByRole('tab', { name: 'Billing' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#settings-page-tabs-panel-billing')).toBeFocused();
  });

  test('a switch that fails to save goes back and says why next to itself', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--on-off-settings-list&viewMode=story');
    const slack = page.getByRole('switch', { name: 'Slack digest' });
    await expect(slack).toHaveAttribute('aria-checked', 'false');
    await slack.click();
    await expect(slack).toHaveAttribute('aria-checked', 'true');
    await expect(slack).toHaveAttribute('aria-busy', 'true');
    await expect(slack).toHaveAttribute('aria-checked', 'false', { timeout: 3000 });
    await expect(page.getByText('Could not save. Try again.')).toBeVisible();
    // A switch that works keeps its new value and shows nothing
    const digest = page.getByRole('switch', { name: 'Weekly digest' });
    await digest.click();
    await expect(digest).toHaveAttribute('aria-checked', 'true');
    await expect(digest).not.toHaveAttribute('aria-busy', 'true', { timeout: 3000 });
    await expect(digest).toHaveAttribute('aria-checked', 'true');
  });

  test('the name Save Button is disabled until the name changes, then reads Saved for 2 seconds', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--profile-form-form&viewMode=story');
    const save = page.getByRole('button', { name: 'Save', exact: true });
    await expect(save).toBeDisabled();
    await page.getByRole('textbox', { name: 'Name' }).fill('Dana L. Lee');
    await expect(save).toBeEnabled();
    await save.click();
    // While it saves the Button is loading and keeps its label. Then 'Saved', disabled because nothing has changed.
    await expect(page.getByRole('button', { name: 'Saved' })).toBeDisabled({ timeout: 3000 });
    await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled({ timeout: 4000 });
  });

  test('a role that failed to save is described by its error Alert', async ({ page }) => {
    // The rows example opens with Omar Reyes's role save failed
    await page.goto('/iframe.html?id=cases--members-list-rows&viewMode=story');
    await expect(page.getByRole('combobox', { name: 'Role for Omar Reyes' })).toHaveAccessibleDescription('Could not save. Try again.');
    await expect(page.getByRole('combobox', { name: 'Role for Ben Carter' })).not.toHaveAttribute('aria-describedby');
  });
});

test.describe('Menu cases', () => {
  test('a filter menu marks the current choice, names it on the button and gives focus back', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--filter-menu-presets&viewMode=story');
    const trigger = page.getByRole('button', { name: 'Filter by date: Last 7 days' });
    await trigger.click();
    const menu = page.getByRole('menu', { name: 'Filter by date' });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('menuitemradio', { name: 'Last 7 Days' })).toHaveAttribute('aria-checked', 'true');
    await expect(menu.getByRole('menuitemradio', { name: 'Last 30 Days' })).toHaveAttribute('aria-checked', 'false');
    await expect(menu.getByRole('menuitemradio', { name: 'Last 24 Hours' })).toBeFocused();
    // Arrow keys reach menuitemradio items: ArrowDown twice from the first, End goes to the last, Home back
    await page.keyboard.press('End');
    await expect(menu.getByRole('menuitemradio', { name: 'All Time' })).toBeFocused();
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(menu).toBeHidden();
    const next = page.getByRole('button', { name: 'Filter by date: Last 30 days' });
    await expect(next).toBeFocused();
  });

  test('Clear Filter shows only while a filter is on and turns it off', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--filter-menu-with-clear&viewMode=story');
    await page.getByRole('button', { name: 'Filter messages: Unread' }).click();
    await page.getByRole('menuitem', { name: 'Clear Filter' }).click();
    const trigger = page.getByRole('button', { name: 'Filter messages', exact: true });
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(page.getByRole('menuitem', { name: 'Clear Filter' })).toHaveCount(0);
  });

  test('a click on the scope picker chevron opens the menu', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--scope-picker-menu&viewMode=story');
    const trigger = page.getByRole('button', { name: 'All Workspaces, change where to search' });
    // The chevron is the Button's action icon, the span after the label
    await trigger.locator(':scope > span.cursor-pointer').click();
    await expect(page.getByRole('menu')).toBeVisible();
  });

  test('the scope picker button says the scope and the menu has a line after All Workspaces', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--scope-picker-menu&viewMode=story');
    await page.getByRole('button', { name: 'All Workspaces, change where to search' }).click();
    await page.getByRole('menuitemradio', { name: 'Acme Design' }).click();
    await expect(page.getByRole('button', { name: 'Acme Design, change where to search' })).toBeFocused();
    await expect(page.getByText('Answers use only Acme Design.')).toBeVisible();
  });

  test('a notification choice that fails to save goes back and says so in a toast', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--notification-menu-menu&viewMode=story');
    const bell = page.getByRole('button', { name: 'Notifications: All messages' });
    await bell.click();
    // A choice that works keeps its value and shows nothing
    await page.getByRole('menuitemradio', { name: 'Mentions Only' }).click();
    await expect(page.getByRole('button', { name: 'Notifications: Mentions only' })).toHaveAttribute('aria-busy', 'false', { timeout: 3000 });
    await expect(page.getByText('Could not save your notification setting. Try again.')).toHaveCount(0);
    await page.getByRole('button', { name: 'Notifications: Mentions only' }).click();
    await page.getByRole('menuitemradio', { name: 'Muted' }).click();
    // The toast's own line; the Toaster's hidden live region holds the same words
    await expect(page.locator('span', { hasText: 'Could not save your notification setting. Try again.' })).toBeVisible({ timeout: 3000 });
    await expect(page.getByRole('button', { name: 'Notifications: Mentions only' })).toBeVisible();
  });

  test('the range switch changes the numbers with the arrow keys', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--range-switch-segmented&viewMode=story');
    const group = page.getByRole('radiogroup', { name: 'Range' });
    await group.getByRole('radio', { name: 'Week' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(group.getByRole('radio', { name: 'Month' })).toBeChecked();
    // Fit width: the control sits beside the heading on one row
    const heading = await page.getByRole('heading', { name: 'Overview' }).boundingBox();
    const box = await group.boundingBox();
    expect(Math.abs((heading!.y + heading!.height / 2) - (box!.y + box!.height / 2))).toBeLessThan(20);
    await expect(page.getByText('64', { exact: true })).toBeVisible();
    await expect(page.getByText('Up 23% from last month')).toBeVisible();
  });
});

test.describe('Menu cases, part 2', () => {
  test('Cmd or Ctrl+K opens the quick switcher, the arrows and Enter go to a place, and Escape gives focus back', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--quick-switcher-modal&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Go to' });
    await expect(dialog).toBeVisible();
    const field = dialog.getByRole('combobox', { name: 'Go to' });
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    // The first match is highlighted; the field keeps focus and points at it.
    await expect(field).toHaveAttribute('aria-activedescendant', 'quick-switcher-option-launch-plan');
    await page.keyboard.press('ArrowDown');
    await expect(field).toHaveAttribute('aria-activedescendant', 'quick-switcher-option-launch-checklist');
    await expect(dialog.getByRole('option', { name: /Launch checklist/ })).toHaveAttribute('aria-selected', 'true');
    await expect(field).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Launch checklist' })).toBeVisible();
    // Escape closes it, and focus returns to the Button it was opened from.
    const goTo = page.getByRole('button', { name: 'Go to' });
    await goTo.click();
    await expect(dialog).toBeVisible();
    await expect(field).toHaveValue('');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(goTo).toBeFocused();
    // The shortcut opens it from the Button's place, with Ctrl or Cmd.
    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    await expect(field).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(goTo).toBeFocused();
    await page.keyboard.press('Meta+k');
    await expect(dialog).toBeVisible();
    // The shortcut leaves a text field alone: inside the switcher's own field it does nothing
    await field.fill('hir');
    await page.keyboard.press('Control+k');
    await expect(dialog).toHaveCount(1);
    await expect(field).toHaveValue('hir');
    await expect(field).toBeFocused();
  });

  test('a quick switcher search with no match shows the words and Clear Search puts focus back in the field', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--quick-switcher-modal&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Go to' });
    const field = dialog.getByRole('combobox', { name: 'Go to' });
    await field.fill('zzz');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    await expect(dialog.getByText('No places match "zzz"')).toBeVisible();
    await dialog.getByRole('button', { name: 'Clear Search' }).click();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('');
    await expect(dialog.getByRole('option').first()).toBeVisible();
  });

  test('collapsible search: Escape clears and closes, any other close keeps the filter and the button says so', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--collapsible-search-popover&viewMode=story');
    const trigger = page.getByRole('button', { name: 'Search: plum' });
    await expect(trigger).toBeVisible();
    await expect(page.getByText('2 of 5 invoices match "plum".')).toBeVisible();
    await trigger.click();
    const field = page.getByRole('searchbox', { name: 'Search invoices' });
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('plum');
    // Enter closes and keeps the filter
    await page.keyboard.press('Enter');
    await expect(field).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.getByText('2 of 5 invoices match "plum".')).toBeVisible();
    // A click outside closes and keeps it too
    await trigger.click();
    await page.getByRole('heading', { name: 'Invoices' }).click();
    await expect(field).toBeHidden();
    await expect(trigger).toBeVisible();
    // Escape clears the search and closes
    await trigger.click();
    await page.keyboard.press('Escape');
    await expect(field).toBeHidden();
    await expect(page.getByRole('button', { name: 'Search', exact: true })).toBeFocused();
    await expect(page.getByText('All 5 invoices.')).toBeVisible();
  });

  test('tag filter: rename in place, then a delete says where the items go', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tag-filter-tags&viewMode=story');
    await expect(page.getByRole('button', { name: 'Design', exact: true })).toHaveAttribute('aria-pressed', 'true');
    const more = page.getByRole('button', { name: 'More actions for tag Design' });
    await more.click();
    await page.getByRole('menuitem', { name: 'Rename' }).click();
    const field = page.getByRole('textbox', { name: 'Rename tag Design' });
    await expect(field).toBeFocused();
    // A taken name stays in the field with the error
    await field.fill('Research');
    await page.keyboard.press('Enter');
    await expect(page.getByText('A tag with this name already exists.')).toBeVisible();
    await field.fill('Visual');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Visual', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'More actions for tag Visual' })).toBeFocused();
    // Escape cancels a rename
    await page.keyboard.press('Enter');
    await page.getByRole('menuitem', { name: 'Rename' }).click();
    await page.getByRole('textbox', { name: 'Rename tag Visual' }).fill('Other');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Visual', exact: true })).toBeVisible();
    // Delete asks first and says where the items go
    await page.getByRole('button', { name: 'More actions for tag Visual' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    const dialog = page.getByRole('dialog', { name: 'Delete Tag' });
    await expect(dialog.getByText('Its 2 items stay in All, with no tag.')).toBeVisible();
    await dialog.getByRole('button', { name: 'Delete' }).click();
    // The toast's own line; the Toaster's hidden live region holds the same words
    await expect(page.locator('span', { hasText: 'Visual tag deleted.' })).toBeVisible({ timeout: 4000 });
    await expect(page.getByRole('button', { name: 'All', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Add Tag' })).toBeFocused();
    await expect(page.getByText('Color tokens for dark mode')).toBeVisible();
  });

  test('tag filter: Add Tag turns the row into a field and chooses the new tag', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tag-filter-tags&viewMode=story');
    await page.getByRole('button', { name: 'Add Tag' }).click();
    await page.keyboard.type('Reading');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Reading', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText("No items tagged 'Reading'")).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add Tag' })).toBeFocused();
  });

  test('the account menu button shows the avatar and name, opens a menu and Log Out asks first', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--account-menu-menu&viewMode=story');
    const trigger = page.getByRole('button', { name: 'Dana Lee, account menu' });
    await trigger.click();
    const menu = page.getByRole('menu', { name: 'Account' });
    await expect(menu.getByRole('menuitem', { name: 'Settings' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await page.keyboard.press('End');
    await expect(menu.getByRole('menuitem', { name: 'Log Out' })).toBeFocused();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Log Out' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('a More menu on a row names its row, confirms a delete in the row and moves focus on', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--overflow-menu-on-a-row&viewMode=story');
    await page.getByRole('button', { name: 'More actions for Q3 report' }).click();
    const menu = page.getByRole('menu', { name: 'Actions for Q3 report' });
    await expect(menu.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();
    await page.keyboard.press('End');
    await expect(menu.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Cancel deleting Q3 report' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'More actions for Q3 report' })).toBeFocused();
    // Wait for the first menu to finish fading before opening it again
    await expect(menu).toBeHidden();
    await page.getByRole('button', { name: 'More actions for Q3 report' }).click();
    await expect(menu.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Delete Q3 report' }).click();
    // The toast's own line; the Toaster's hidden live region holds the same words
    await expect(page.locator('span', { hasText: 'Q3 report deleted.' })).toBeVisible({ timeout: 4000 });
    await expect(page.getByRole('button', { name: 'More actions for Budget review' })).toBeFocused();
  });

  test('a More menu in a header confirms a delete in a small Modal', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--overflow-menu-in-a-header&viewMode=story');
    const more = page.getByRole('button', { name: 'More actions for Q3 report' });
    await more.click();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Delete Report' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(more).toBeFocused();
    await more.click();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await dialog.getByRole('button', { name: 'Delete' }).click();
    // The toast's own line; the Toaster's hidden live region holds the same words
    await expect(page.locator('span', { hasText: 'Q3 report deleted.' })).toBeVisible({ timeout: 4000 });
  });
});

test.describe('Menu cases, review fixes', () => {
  test('Add Tag refuses a name that is taken, even while a tag is selected', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tag-filter-tags&viewMode=story');
    await page.getByRole('button', { name: 'Add Tag' }).click();
    await page.keyboard.type('design');
    await page.keyboard.press('Enter');
    await expect(page.getByText('A tag with this name already exists.')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'New tag name' })).toHaveValue('design');
  });

  test('Copy Link says to copy by hand when the clipboard is missing', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }));
    await page.goto('/iframe.html?id=cases--overflow-menu-in-a-header&viewMode=story');
    await page.getByRole('button', { name: 'More actions for Q3 report' }).click();
    await page.getByRole('menuitem', { name: 'Copy Link' }).click();
    // The toast's own line; the Toaster's hidden live region holds the same words
    await expect(page.locator('span', { hasText: 'Copying is blocked here. Select the link and copy it: https://example.com/reports/q3' })).toBeVisible();
  });

  test('Duplicate on a row shows the copy under it, with no toast, and focuses its More button', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--overflow-menu-on-a-row&viewMode=story');
    await page.getByRole('button', { name: 'More actions for Q3 report' }).click();
    await page.getByRole('menuitem', { name: 'Duplicate' }).click();
    await expect(page.getByRole('button', { name: 'More actions for Q3 report copy' })).toBeFocused();
    await page.waitForTimeout(500);
    await expect(page.getByRole('button', { name: 'More actions for Q3 report copy' })).toBeFocused();
    await expect(page.getByText('Q3 report duplicated.')).toHaveCount(0);
  });
});

test.describe('Profile password', () => {
  test('Update Password needs both fields, and a wrong current password shows under that field', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--profile-form-form&viewMode=story');
    const update = page.getByRole('button', { name: 'Update Password' });
    const current = page.getByLabel('Current password');
    const next = page.getByLabel('New password');
    await expect(update).toBeDisabled();
    await next.fill('a-long-new-one');
    await expect(update).toBeDisabled();
    await current.fill('incorrect');
    await expect(update).toBeEnabled();
    await update.click();
    await expect(current).toHaveAccessibleDescription('This is not your current password. Enter it again.', { timeout: 3000 });
    await expect(next).toHaveValue('a-long-new-one');
    await current.fill('the-right-one');
    await update.click();
    await expect(page.getByRole('button', { name: 'Saved' }).last()).toBeVisible({ timeout: 3000 });
    await expect(current).toHaveValue('');
    await expect(next).toHaveValue('');
  });
});

test.describe('Drawer and the overlay stack', () => {
  const open = async (page: Page) => {
    await page.goto('/iframe.html?id=components-drawer--probe&viewMode=story');
    const menu = page.getByRole('button', { name: 'Menu', exact: true });
    await menu.click();
    const drawer = page.getByRole('dialog', { name: 'Navigation' });
    await expect(drawer).toBeVisible();
    return { menu, drawer, account: page.getByRole('button', { name: 'Dana Lee, account menu' }) };
  };
  const askToLogOut = async (page: Page, account: ReturnType<Page['getByRole']>) => {
    await account.click();
    await expect(page.getByRole('menu', { name: 'Account' }).getByRole('menuitem', { name: 'Settings' })).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Log Out' });
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    return dialog;
  };

  test('opening moves focus to Close; Escape closes it and focus is back on the Menu IconButton', async ({ page }) => {
    const { menu, drawer } = await open(page);
    await expect(drawer.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test('Tab and Shift+Tab stay inside the Drawer', async ({ page }) => {
    const { drawer, account } = await open(page);
    const close = drawer.getByRole('button', { name: 'Close' });
    await expect(close).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(account).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
  });

  test('a Modal from the account menu in a Drawer: Escape closes only the Modal, then the Drawer', async ({ page }) => {
    const { menu, drawer, account } = await open(page);
    let dialog = await askToLogOut(page, account);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(drawer).toBeVisible();
    await expect(account).toBeFocused();
    // Cancel gives focus back to the account Button inside the Drawer
    dialog = await askToLogOut(page, account);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(drawer).toBeVisible();
    await expect(account).toBeFocused();
    // The next Escape reaches the Drawer
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test('Escape with the account menu open closes only the menu', async ({ page }) => {
    const { drawer, account } = await open(page);
    await account.click();
    await expect(page.getByRole('menu', { name: 'Account' }).getByRole('menuitem', { name: 'Settings' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(drawer).toBeVisible();
    await expect(account).toBeFocused();
  });

  test('a Modal inside the Drawer covers the window, and its scrim closes only the Modal', async ({ page }) => {
    const { drawer, account } = await open(page);
    const dialog = await askToLogOut(page, account);
    const scrim = dialog.locator('..');
    expect(await scrim.boundingBox()).toEqual({ x: 0, y: 0, width: 1024, height: 768 });
    await page.mouse.click(1000, 20);
    await expect(dialog).toBeHidden();
    await expect(drawer).toBeVisible();
    // With nothing above it, a scrim click closes the Drawer
    await page.mouse.click(1000, 20);
    await expect(drawer).toBeHidden();
  });

  test('a Drawer and a Modal over it lock body scroll once and restore it once, in order', async ({ page }) => {
    await page.goto('/iframe.html?id=components-drawer--probe&viewMode=story');
    await page.getByRole('button', { name: 'Menu', exact: true }).waitFor();
    // Record every value body overflow takes from here on
    await page.evaluate(() => {
      document.body.style.overflow = 'auto';
      const seen: string[] = [];
      (window as any).overflows = seen;
      new MutationObserver(() => {
        const now = document.body.style.overflow;
        if (seen[seen.length - 1] !== now) seen.push(now);
      }).observe(document.body, { attributes: true, attributeFilter: ['style'] });
    });
    const overflows = () => page.evaluate(() => (window as any).overflows as string[]);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const drawer = page.getByRole('dialog', { name: 'Navigation' });
    const account = page.getByRole('button', { name: 'Dana Lee, account menu' });
    const dialog = await askToLogOut(page, account);
    expect(await overflows()).toEqual(['hidden']);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(drawer).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    expect(await overflows()).toEqual(['hidden', 'auto']);
  });

  test('at 375px an end Drawer is a bottom sheet and a start Drawer keeps a strip of the page', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-drawer--phone-sheet&viewMode=story');
    const sheet = page.getByRole('dialog', { name: 'Filters' });
    await expect(sheet).toBeVisible();
    await page.waitForTimeout(300);
    const box = (await sheet.boundingBox())!;
    expect(box.x).toBe(0);
    expect(box.width).toBe(375);
    // It settles on a spring
    await expect.poll(async () => { const b = (await sheet.boundingBox())!; return b.y + b.height; }).toBe(812);
    expect(box.height).toBeLessThanOrEqual(812 * 0.9);
    await page.goto('/iframe.html?id=components-drawer--start&viewMode=story');
    const start = page.getByRole('dialog', { name: 'Acme' });
    await expect(start).toBeVisible();
    await page.waitForTimeout(300);
    await expect.poll(async () => (await start.boundingBox())!.x).toBe(0);
    const s = (await start.boundingBox())!;
    expect(s.height).toBe(812);
    expect(s.width).toBeLessThanOrEqual(375 * 0.85);
  });
});

test.describe('AppShell and the phone sidebar', () => {
  const goto = async (page: Page, width: number, height: number) => {
    await page.setViewportSize({ width, height });
    await page.goto('/iframe.html?id=components-appshell--probe&viewMode=story');
    await page.getByRole('main').waitFor({ state: 'attached' });
  };

  test('widening past md with the phone sidebar open closes it and never leaves the page locked', async ({ page }) => {
    await goto(page, 375, 812);
    const menu = page.getByRole('button', { name: 'Menu', exact: true });
    // Record every value body overflow takes from here on
    await page.evaluate(() => {
      document.body.style.overflow = 'auto';
      const seen: string[] = [];
      (window as any).overflows = seen;
      new MutationObserver(() => {
        const now = document.body.style.overflow;
        if (seen[seen.length - 1] !== now) seen.push(now);
      }).observe(document.body, { attributes: true, attributeFilter: ['style'] });
    });
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer).toBeVisible();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    expect(await drawer.getAttribute('id')).toBe(await menu.getAttribute('aria-controls'));
    await expect(drawer.getByRole('navigation', { name: 'Main' })).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(drawer).toBeHidden();
    // Hidden from md up, so found by its label, not its role
    await expect(page.locator('button[aria-label="Menu"]')).toHaveAttribute('aria-expanded', 'false');
    expect(await page.evaluate(() => (window as any).overflows)).toEqual(['hidden', 'auto']);
    // The same sidebar now sits in its column, and the top bar is gone
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(menu).toBeHidden();
    // Focus was in the Drawer: it goes to the current item in the column, not to the body
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('menuitem', { name: 'Inbox' })).toBeFocused();
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(false);
  });

  test('with the phone menu open the sidebar is mounted once', async ({ page }) => {
    await goto(page, 375, 812);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await expect(page.locator('nav[aria-label="Main"]')).toHaveCount(1);
    await expect(page.locator('[id="appshell-account"]')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('nav[aria-label="Main"]')).toHaveCount(1);
  });

  test('a choice in the phone sidebar closes it and focus goes back to Menu', async ({ page }) => {
    await goto(page, 375, 812);
    const menu = page.getByRole('button', { name: 'Menu', exact: true });
    await menu.click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    // The count is part of the item's name
    await drawer.getByRole('menuitem', { name: 'Mentions, 3 unread' }).click();
    await expect(drawer).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Mentions', level: 2 })).toBeVisible();
    await expect(menu).toBeFocused();
  });

  test('the skip link comes first and moves focus to main', async ({ page }) => {
    await goto(page, 1024, 768);
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('with a pane, the skip link goes to the pane below lg, where main is hidden, and to main from lg', async ({ page }) => {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto('/iframe.html?id=components-appshell--with-pane&viewMode=story');
      await page.getByRole('heading', { name: 'Members' }).waitFor();
      // Only the skip link for this width is shown, so it is the only one with the role
      const skip = page.getByRole('link', { name: 'Skip to content' });
      await expect(skip).toHaveCount(1);
      await skip.focus();
      await expect(skip).toBeVisible();
      await page.keyboard.press('Enter');
      if (width >= 1024) await expect(page.getByRole('main')).toBeFocused();
      else {
        await expect(page.getByRole('main')).toBeHidden();
        const focused = await page.evaluate(() => ({
          id: document.activeElement?.id,
          hasPane: !!document.activeElement?.textContent?.includes('Members'),
        }));
        expect(`#${focused.id}`).toBe(await skip.getAttribute('href'));
        expect(focused.hasPane).toBe(true);
      }
    }
  });

  test('after a Modal in the phone sidebar gives focus back to a menu item that is gone, Tab stays in the Drawer', async ({ page }) => {
    await goto(page, 375, 812);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await drawer.getByRole('button', { name: 'Dana Lee, account menu' }).click();
    await expect(page.getByRole('menu', { name: 'Account' }).getByRole('menuitem', { name: 'Settings' })).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Log Out' });
    await expect(dialog).toBeVisible();
    // Modal gives focus back to what had it on open: the Log Out item, or the account Button when the
    // menu's own return got there first. Either way make that target gone, as when a row unmounts.
    await page.evaluate(() => {
      const account = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Menu"] [aria-label="Dana Lee, account menu"]')!;
      account.style.display = 'none';
    });
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(drawer).toBeVisible();
    // Nothing has focus now
    await expect.poll(() => page.evaluate(() => document.activeElement === document.body)).toBe(true);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"][aria-label="Menu"]'))).toBe(true);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"][aria-label="Menu"]'))).toBe(true);
  });
});

test.describe('SidePane', () => {
  const open = async (page: Page, width = 1280, height = 800) => {
    await page.setViewportSize({ width, height });
    await page.goto('/iframe.html?id=components-appshell--probe&viewMode=story');
    const opener = page.getByRole('button', { name: 'Members', exact: true });
    await opener.click();
    const pane = page.getByRole('complementary', { name: 'Members' });
    await expect(pane).toBeVisible();
    return { opener, pane, title: pane.getByRole('heading', { name: 'Members', level: 2 }) };
  };

  test('opening moves focus to the title; Close gives it back to the opener', async ({ page }) => {
    const { opener, pane, title } = await open(page);
    await expect(title).toBeFocused();
    await expect(opener).toHaveAttribute('aria-expanded', 'true');
    await pane.getByRole('button', { name: 'Close Members' }).click();
    await expect(pane).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('Escape closes it while focus is inside; outside the pane Escape leaves it open', async ({ page }) => {
    const { opener, pane } = await open(page);
    await page.getByRole('button', { name: 'New Message' }).focus();
    await page.keyboard.press('Escape');
    await expect(pane).toBeVisible();
    await pane.getByRole('button', { name: 'Remove Ben Carter' }).focus();
    await page.keyboard.press('Escape');
    await expect(pane).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('pressing the opener again brings the open pane forward, not a second one', async ({ page }) => {
    const { opener, title } = await open(page);
    await opener.click();
    await expect(page.getByRole('complementary')).toHaveCount(1);
    await expect(title).toBeFocused();
  });

  test('Escape in a Modal or a menu over the pane closes only that', async ({ page }) => {
    const { opener, pane } = await open(page);
    const remove = pane.getByRole('button', { name: 'Remove Ben Carter' });
    await remove.click();
    const dialog = page.getByRole('dialog', { name: 'Remove Member' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(pane).toBeVisible();
    const more = pane.getByRole('button', { name: 'More' });
    await more.click();
    await expect(page.getByRole('menu', { name: 'Members actions' }).getByRole('menuitem').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(pane).toBeVisible();
    await expect(more).toBeFocused();
    // Nothing above it now: the next Escape closes the pane
    await page.keyboard.press('Escape');
    await expect(pane).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('the separator moves 16px per arrow key, Home and End go to the limits, and the width stays inside them', async ({ page }) => {
    const { pane } = await open(page);
    const handle = page.getByRole('separator', { name: 'Resize Members' });
    await expect(handle).toHaveAttribute('aria-orientation', 'vertical');
    await expect(handle).toHaveAttribute('aria-valuenow', '384');
    await expect(handle).toHaveAttribute('aria-valuemin', '320');
    // 60% of the 1280px window
    await expect(handle).toHaveAttribute('aria-valuemax', '768');
    const width = async () => (await pane.boundingBox())!.width;
    expect(await width()).toBe(384);
    await handle.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(handle).toHaveAttribute('aria-valuenow', '400');
    expect(await width()).toBe(400);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(handle).toHaveAttribute('aria-valuenow', '368');
    await page.keyboard.press('Home');
    await expect(handle).toHaveAttribute('aria-valuenow', '320');
    await page.keyboard.press('ArrowRight');
    await expect(handle).toHaveAttribute('aria-valuenow', '320');
    expect(await width()).toBe(320);
    await page.keyboard.press('End');
    await expect(handle).toHaveAttribute('aria-valuenow', '768');
    await page.keyboard.press('ArrowLeft');
    await expect(handle).toHaveAttribute('aria-valuenow', '768');
    expect(await width()).toBe(768);
  });

  test('dragging the edge resizes the pane, inside its limits', async ({ page }) => {
    const { pane } = await open(page);
    const handle = page.getByRole('separator', { name: 'Resize Members' });
    const box = (await handle.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 100, y, { steps: 5 });
    await expect(handle).toHaveAttribute('aria-valuenow', '484');
    await page.mouse.move(x - 1000, y, { steps: 5 });
    await expect(handle).toHaveAttribute('aria-valuenow', '768');
    await page.mouse.move(x + 1000, y, { steps: 5 });
    await expect(handle).toHaveAttribute('aria-valuenow', '320');
    await page.mouse.up();
    expect((await pane.boundingBox())!.width).toBe(320);
  });

  test('below lg the pane takes the place of main, without a handle, and Close gives focus back to the opener', async ({ page }) => {
    const { opener, pane, title } = await open(page, 768, 1024);
    await expect(title).toBeFocused();
    await expect(page.getByRole('main')).toBeHidden();
    await expect(page.getByRole('separator', { name: 'Resize Members' })).toBeHidden();
    await pane.getByRole('button', { name: 'Close Members' }).click();
    await expect(page.getByRole('main')).toBeVisible();
    await expect(opener).toBeFocused();
  });
});

test.describe('SiteHeader', () => {
  const goto = async (page: Page, width: number) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/iframe.html?id=components-siteheader--probe&viewMode=story');
    await page.getByRole('banner').waitFor({ state: 'attached' });
  };
  const noSideways = (page: Page) =>
    page.evaluate(() => ({
      page: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      header: (() => {
        const bar = document.querySelector('header')!;
        return bar.scrollWidth <= bar.clientWidth;
      })(),
    }));

  test('at 375px five links and two actions: the brand, Menu and one action stay in the bar, with no sideways scroll', async ({ page }) => {
    await goto(page, 375);
    const bar = page.getByRole('banner');
    await expect(bar.getByRole('link', { name: 'Acme' })).toBeVisible();
    await expect(bar.getByRole('button', { name: 'Menu', exact: true })).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Sign Up' })).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Log In' })).toBeHidden();
    await expect(bar.getByRole('navigation', { name: 'Main' })).toBeHidden();
    expect(await noSideways(page)).toEqual({ page: true, header: true });
  });

  test('at 768px long labels all fit in the bar, with no sideways scroll and no Menu', async ({ page }) => {
    await goto(page, 768);
    const bar = page.getByRole('banner');
    const nav = bar.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link')).toHaveCount(5);
    for (const link of await nav.getByRole('link').all()) await expect(link).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Log In' })).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Sign Up' })).toBeVisible();
    await expect(bar.locator('button[aria-label="Menu"]')).toBeHidden();
    expect(await noSideways(page)).toEqual({ page: true, header: true });
    // The links stay inside the bar's width
    const box = await bar.boundingBox();
    for (const link of await nav.getByRole('link').all()) {
      const b = (await link.boundingBox())!;
      expect(b.x + b.width).toBeLessThanOrEqual(box!.x + box!.width);
    }
  });

  test('the menu holds the links and the other action; Escape, the scrim and a choice close it and focus goes back to Menu', async ({ page }) => {
    await goto(page, 375);
    const menu = page.getByRole('button', { name: 'Menu', exact: true });
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await menu.click();
    await expect(drawer).toBeVisible();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    expect(await drawer.getAttribute('id')).toBe(await menu.getAttribute('aria-controls'));
    await expect(drawer.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveCount(5);
    await expect(drawer.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Product Features' })).toHaveAttribute('aria-current', 'page');
    await expect(drawer.getByRole('link', { name: 'Log In' })).toBeVisible();
    // The main action stays in the bar and is not repeated in the menu
    await expect(drawer.getByRole('link', { name: 'Sign Up' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Sign Up' })).toHaveCount(1);
    // The links are mounted once
    await expect(page.locator('nav[aria-label="Main"]')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');

    await menu.click();
    await expect(drawer).toBeVisible();
    await page.mouse.click(370, 400);
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();

    await menu.click();
    await drawer.getByRole('link', { name: 'Documentation' }).click();
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test('the skip link shows on focus and moves focus to main', async ({ page }) => {
    await goto(page, 1024);
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    const box = (await skip.boundingBox())!;
    expect(box.width).toBeGreaterThan(20);
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
  });

  test('widening past md with the menu open closes it, unlocks the page and focuses the current link', async ({ page }) => {
    await goto(page, 375);
    const menu = page.getByRole('button', { name: 'Menu', exact: true });
    await menu.click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await page.setViewportSize({ width: 1024, height: 812 });
    await expect(drawer).toBeHidden();
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
    await expect(page.getByRole('banner').getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Product Features' })).toBeFocused();
  });

  const story = async (page: Page, id: string, width: number) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto(`/iframe.html?id=components-siteheader--${id}&viewMode=story`);
    await page.getByRole('banner').waitFor({ state: 'attached' });
  };

  test('below md the menu holds the section pages under the main links, titled, with the current page marked', async ({ page }) => {
    await story(page, 'section-links', 375);
    const menu = page.getByRole('button', { name: 'Menu', exact: true });
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await menu.click();
    await expect(drawer).toBeVisible();
    const navs = await drawer.getByRole('navigation').evaluateAll((els) =>
      els.map((n) => n.getAttribute('aria-label') ?? document.getElementById(n.getAttribute('aria-labelledby') ?? '')?.textContent),
    );
    expect(navs).toEqual(['Main', 'Components']);
    const section = drawer.getByRole('navigation', { name: 'Components' });
    await expect(section.getByRole('heading', { name: 'Components' })).toBeVisible();
    await expect(section.getByRole('link')).toHaveText(['Button', 'Tag', 'Tooltip']);
    await expect(section.getByRole('link', { name: 'Tag' })).toHaveAttribute('aria-current', 'page');
    expect(await noSideways(page)).toEqual({ page: true, header: true });
    await section.getByRole('link', { name: 'Tooltip' }).click();
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
    expect(await noSideways(page)).toEqual({ page: true, header: true });
  });

  test('from md the section links are not in the bar and the bar matches the one without them', async ({ page }) => {
    await story(page, 'section-links', 1024);
    const bar = page.getByRole('banner');
    await expect(bar.locator('button[aria-label="Menu"]')).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Components' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Tag' })).toHaveCount(0);
    await expect(bar.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveText(['Features', 'Pricing', 'Documentation']);
    expect(await noSideways(page)).toEqual({ page: true, header: true });
    // No sideways scroll on a phone either, with the menu shut
    await page.setViewportSize({ width: 375, height: 812 });
    expect(await noSideways(page)).toEqual({ page: true, header: true });
  });

  test('with only section links the menu holds one titled nav', async ({ page }) => {
    await story(page, 'sections-only-probe', 375);
    await expect(page.getByRole('banner').getByRole('tab', { name: 'Components' })).toBeVisible();
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('navigation')).toHaveCount(1);
    await expect(drawer.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
    await expect(drawer.getByRole('navigation', { name: 'Components' }).getByRole('link')).toHaveCount(3);
    expect(await noSideways(page)).toEqual({ page: true, header: true });
  });

  test('a section with no pages leaves the menu as without it: the Main nav, then the action', async ({ page }) => {
    await story(page, 'empty-section-probe', 375);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('navigation')).toHaveCount(1);
    await expect(drawer.getByRole('navigation', { name: 'Main' })).toHaveCount(1);
    await expect(drawer.getByRole('heading', { name: 'Components' })).toHaveCount(0);
    await expect(drawer.getByRole('link', { name: 'Log In' })).toBeVisible();
  });
});

test.describe('OnThisPage', () => {
  const url = '/iframe.html?id=components-onthispage--probe&viewMode=story';
  const nav = (page: Page) => page.getByRole('navigation', { name: 'On this page' });
  const current = (page: Page) => nav(page).locator('[aria-current="location"]');
  const goto = async (page: Page, hash = '') => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`${url}${hash}`);
    await page.locator('#overview').waitFor();
  };

  test('is in the aside from xl and hidden below it', async ({ page }) => {
    await goto(page);
    await expect(nav(page)).toBeVisible();
    await expect(current(page)).toHaveText('Overview');
    await page.setViewportSize({ width: 1024, height: 720 });
    await expect(nav(page)).toBeHidden();
  });

  test('aside at the start: left of the page at 1440, hidden at 1024', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 720 });
    await page.goto('/iframe.html?id=components-onthispage--aside-start-probe&viewMode=story');
    await page.locator('#overview').waitFor();
    const aside = await nav(page).boundingBox();
    const heading = await page.locator('#overview').boundingBox();
    expect(aside!.x + aside!.width).toBeLessThanOrEqual(heading!.x);
    // Still centered together: the same space on the left of the aside and the right of the page. The left side is measured
    // from the aside's outer edge, its margin included; the right side from the page column's edge to the window's.
    const column = await page.locator('main > div > div').nth(1).boundingBox();
    const margin = await nav(page).evaluate((el) => parseFloat(getComputedStyle(el.closest('main > div > div')!).marginLeft));
    expect(Math.abs(aside!.x - margin - (1440 - (column!.x + column!.width)))).toBeLessThan(20);
    await page.setViewportSize({ width: 1024, height: 720 });
    await expect(nav(page)).toBeHidden();
  });

  test('follows the last heading above the offset, and the last item at the bottom of a page whose last sections are short', async ({ page }) => {
    await goto(page);
    await page.evaluate(() => document.getElementById('set-up')!.scrollIntoView());
    await expect(current(page)).toHaveText('Set up');
    await page.evaluate(() => window.scrollBy(0, -100));
    await expect(current(page)).toHaveText('Overview');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(current(page)).toHaveText('Close your account');
    // The heading of the last section is still well below the offset
    expect(await page.evaluate(() => document.getElementById('close-account')!.getBoundingClientRect().top)).toBeGreaterThan(40);
    await page.evaluate(() => window.scrollBy(0, -200));
    await expect(current(page)).not.toHaveText('Close your account');
  });

  test('opened with a #hash, that item is current on load, until the reader scrolls', async ({ page }) => {
    await goto(page, '#billing');
    await expect(current(page)).toHaveText('Billing');
    // The story renders after load, so the browser has not scrolled to the hash: do what it does
    await page.evaluate(() => document.getElementById('billing')!.scrollIntoView());
    // The page is at its end, where the last item would be current without the hash
    expect(await page.evaluate(() => Math.abs(window.scrollY + window.innerHeight - document.documentElement.scrollHeight) <= 2)).toBe(true);
    await page.waitForTimeout(1300);
    await expect(current(page)).toHaveText('Billing');
    await page.mouse.move(400, 300);
    await page.mouse.wheel(0, 40);
    await expect(current(page)).toHaveText('Close your account');
  });

  test('a clicked item stays current while the smooth scroll runs', async ({ page }) => {
    await goto(page);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(current(page)).toHaveText('Close your account');
    await page.evaluate(() => {
      const seen: string[] = [];
      (window as any).seen = seen;
      new MutationObserver(() => {
        const now = document.querySelector('nav[aria-label="On this page"] [aria-current]')?.textContent ?? '';
        if (seen[seen.length - 1] !== now) seen.push(now);
      }).observe(document.querySelector('nav[aria-label="On this page"]')!, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
    });
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await expect(current(page)).toHaveText('Set up');
    // Still moving: the heading is not at the top yet
    expect(Math.abs(await page.evaluate(() => document.getElementById('set-up')!.getBoundingClientRect().top))).toBeGreaterThan(50);
    await page.waitForTimeout(1500);
    await expect(current(page)).toHaveText('Set up');
    expect(await page.evaluate(() => (window as any).seen)).toEqual(['Set up']);
    expect(await page.evaluate(() => location.hash)).toBe('#set-up');
    expect(Math.abs(await page.evaluate(() => document.getElementById('set-up')!.getBoundingClientRect().top))).toBeLessThan(5);
  });

  test('with reduced motion a click jumps at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await goto(page);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    expect(Math.abs(await page.evaluate(() => document.getElementById('set-up')!.getBoundingClientRect().top))).toBeLessThan(5);
    await expect(current(page)).toHaveText('Set up');
  });
});

test.describe('OnThisPage with history="replace" and keepInView', () => {
  const nav = (page: Page) => page.getByRole('navigation', { name: 'On this page' });
  const current = (page: Page) => nav(page).locator('[aria-current="location"]');
  const goto = async (page: Page, story = 'keep-probe') => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/iframe.html?id=components-onthispage--${story}&viewMode=story`);
    await page.locator('#overview').waitFor();
  };
  const top = (page: Page) => page.evaluate(() => document.getElementById('set-up')!.getBoundingClientRect().top);
  // What an image above the section does when it loads
  const growAbove = (page: Page) =>
    page.evaluate(() => {
      const block = document.createElement('div');
      block.style.height = '300px';
      document.getElementById('overview')!.parentElement!.before(block);
    });

  test('a click replaces the address, and by default adds a history entry', async ({ page }) => {
    await goto(page);
    const before = await page.evaluate(() => history.length);
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#set-up');
    expect(await page.evaluate(() => history.length)).toBe(before);

    await goto(page, 'probe');
    const start = await page.evaluate(() => history.length);
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await expect.poll(() => page.evaluate(() => history.length)).toBe(start + 1);
  });

  test('the heading stays in place when something loads above it after the jump', async ({ page }) => {
    await goto(page);
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await page.waitForTimeout(1200);
    await growAbove(page);
    await expect.poll(async () => Math.abs(await top(page))).toBeLessThan(5);
    await expect(current(page)).toHaveText('Set up');
  });

  test('the jump still ends on the heading when something loads above it on the way', async ({ page }) => {
    await goto(page);
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await page.waitForTimeout(80);
    await growAbove(page);
    await page.waitForTimeout(1500);
    expect(Math.abs(await top(page))).toBeLessThan(5);
    await expect(current(page)).toHaveText('Set up');
  });

  test('lets go when the reader scrolls', async ({ page }) => {
    await goto(page);
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await page.waitForTimeout(1200);
    await page.mouse.move(400, 300);
    await page.mouse.wheel(0, 100);
    await expect.poll(() => top(page)).toBeLessThan(-50);
    await growAbove(page);
    await page.waitForTimeout(500);
    expect(await top(page)).toBeGreaterThan(150);
  });

  test('lets go after 3 seconds', async ({ page }) => {
    await goto(page);
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await page.waitForTimeout(3500);
    await growAbove(page);
    await page.waitForTimeout(500);
    expect(await top(page)).toBeGreaterThan(250);
  });

  test('a click lands the heading at its scroll margin, as a #hash link does, and that section is current', async ({ page }) => {
    await goto(page, 'probe');
    await page.addStyleTag({ content: 'h2[id], h3[id] { scroll-margin-top: 96px !important; }' });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await page.waitForTimeout(1500);
    expect(Math.abs((await top(page)) - 96)).toBeLessThan(5);
    await expect(current(page)).toHaveText('Set up');
  });

  test('with keepInView a heading with a scroll margin is held at it', async ({ page }) => {
    await goto(page);
    await page.addStyleTag({ content: 'h2[id], h3[id] { scroll-margin-top: 96px !important; }' });
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await page.waitForTimeout(1200);
    await growAbove(page);
    await expect.poll(async () => Math.abs((await top(page)) - 96)).toBeLessThan(5);
    await expect(current(page)).toHaveText('Set up');
  });

  test('without keepInView the heading moves with the page', async ({ page }) => {
    await goto(page, 'probe');
    await page.addStyleTag({ content: 'html, body { overflow-anchor: none; }' });
    await nav(page).getByRole('link', { name: 'Set up' }).click();
    await page.waitForTimeout(1200);
    await growAbove(page);
    await page.waitForTimeout(500);
    expect(await top(page)).toBeGreaterThan(250);
  });
});

test.describe('SiteFooter rolling links', () => {
  const url = '/iframe.html?id=components-sitefooter--closing&viewMode=story';
  // Hovers a letter, not the link: Playwright's actionability check times out on the inline <a> whose only in-flow
  // child is inline-flex (plus an absolute sr-only child), though real pointer events do hit the link (checked with
  // elementFromPoint and a real click). Do not change this back to link.hover().
  const letterTransform = async (page: Page) => {
    const link = page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Features' });
    const letter = link.locator('[data-roll-letter]').first();
    await letter.hover();
    await page.waitForTimeout(700);
    return letter.evaluate((el) => getComputedStyle(el).transform);
  };

  test('the letters of a hovered link move up', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    const transform = await letterTransform(page);
    expect(transform).not.toBe('none');
    expect(transform).not.toBe('matrix(1, 0, 0, 1, 0, 0)');
  });

  test('with reduced motion the letters stay where they are', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(await letterTransform(page));
  });

  // Tabs from the top of the page to the Features link, then reads its first letter
  const tabbedTransform = async (page: Page) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    await page.getByRole('navigation', { name: 'Footer' }).waitFor();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => document.activeElement?.textContent?.includes('Features'))) break;
    }
    const link = page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Features' });
    await expect(link).toBeFocused();
    await page.waitForTimeout(700);
    return link.locator('[data-roll-letter]').first().evaluate((el) => getComputedStyle(el).transform);
  };

  test('tabbing to a link rolls its letters', async ({ page }) => {
    const transform = await tabbedTransform(page);
    expect(transform).not.toBe('none');
    expect(transform).not.toBe('matrix(1, 0, 0, 1, 0, 0)');
  });

  test('with reduced motion tabbing to a link leaves the letters still', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(await tabbedTransform(page));
  });

  test('a long one-word brand name does not make the page scroll sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(url);
    await page.getByRole('navigation', { name: 'Footer' }).waitFor();
    await page.locator('p[class*="clamp"]').evaluate((el) => (el.textContent = 'Mountainviewss'));
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(client);
  });
});

test.describe('SiteHeader surfaces', () => {
  const url = (surface: string, hash = '') => `/iframe.html?id=components-siteheader--surfaces&viewMode=story&args=surface:${surface}${hash}`;
  const scrollTo = (page: Page, y: number) => page.evaluate((top) => window.scrollTo(0, top), y);

  test('clear-until-scrolled turns to glass after 8px and back', async ({ page }) => {
    await page.goto(url('clear-until-scrolled'));
    const bar = page.getByRole('banner');
    await expect(bar).toHaveAttribute('data-scrolled', 'false');
    await scrollTo(page, 20);
    await expect(bar).toHaveAttribute('data-scrolled', 'true');
    await scrollTo(page, 0);
    await expect(bar).toHaveAttribute('data-scrolled', 'false');
  });

  test('clear-until-scrolled is glass at once when the page opens scrolled', async ({ page }) => {
    await page.goto(url('clear-until-scrolled', '#far-heading'));
    await expect(page.getByRole('banner')).toHaveAttribute('data-scrolled', 'true');
  });

  test('clear-until-scrolled opened scrolled paints glass in its first frame, with no fade', async ({ page }) => {
    // Sample the bar on every frame from the page's start. The first frame it exists, it must already be glass.
    await page.addInitScript(() => {
      const w = window as unknown as { __frames: { scrolled: string | null; bg: string; transition: string }[] };
      w.__frames = [];
      const sample = () => {
        const bar = document.querySelector('header');
        if (bar) {
          const style = getComputedStyle(bar);
          w.__frames.push({ scrolled: bar.getAttribute('data-scrolled'), bg: style.backgroundColor, transition: style.transitionProperty });
        }
        if (w.__frames.length < 40) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.goto(url('clear-until-scrolled', '#far-heading'));
    await expect(page.getByRole('banner')).toHaveAttribute('data-first-read', 'false');
    const frames = await page.evaluate(() => (window as unknown as { __frames: { scrolled: string | null; bg: string; transition: string }[] }).__frames);
    expect(frames.length).toBeGreaterThan(0);
    // Every frame the bar was on screen shows it scrolled and already glass (alpha 0.8), never clear and fading in
    for (const frame of frames) {
      expect(frame.scrolled).toBe('true');
      expect(frame.bg).toMatch(/^(rgba\(.+, 0\.8\)|color\(.+ \/ 0\.8\))$/);
    }
    // After the first frames the transition is on again: scrolling back up fades
    await scrollTo(page, 0);
    await expect(page.getByRole('banner')).toHaveAttribute('data-scrolled', 'false');
    expect(await page.getByRole('banner').evaluate((el) => getComputedStyle(el).transitionProperty)).toContain('background-color');
  });

  test('linksAlign center: at 1280px the brand link is as wide as its content and the links sit in the middle', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url('clear-until-scrolled;linksAlign:center'));
    const bar = page.getByRole('banner');
    const brandLink = bar.getByRole('link', { name: 'Acme' });
    const wrapper = (await brandLink.evaluate((el) => el.parentElement!.getBoundingClientRect().width));
    const link = (await brandLink.boundingBox())!;
    expect(link.width).toBeLessThan(150);
    expect(wrapper).toBeGreaterThan(link.width * 2);
    const nav = (await bar.getByRole('navigation', { name: 'Main' }).boundingBox())!;
    expect(Math.abs(nav.x + nav.width / 2 - 640)).toBeLessThan(2);
  });

  test('reduced motion: the bar changes at once, with no transition', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url('clear-until-scrolled'));
    const bar = page.getByRole('banner');
    await expect(bar).toHaveCSS('transition-property', 'none');
    await scrollTo(page, 20);
    await expect(bar).toHaveAttribute('data-scrolled', 'true');
    await expect(bar).toHaveCSS('backdrop-filter', /blur/);
  });

  test('glass: the page shows through blurred', async ({ page }) => {
    await page.goto(url('glass'));
    const bar = page.getByRole('banner');
    await expect(bar).toHaveCSS('backdrop-filter', /blur/);
    const color = await bar.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(color).toMatch(/0\.8\)|\/ 0\.8/);
  });
});

test.describe('SiteHeader with a page and OnThisPage', () => {
  test('the header publishes its height; the aside and a clicked heading sit below it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/iframe.html?id=components-onthispage--header-probe&viewMode=story');
    const toc = page.getByRole('navigation', { name: 'On this page' });
    await toc.waitFor();
    const header = await page.evaluate(() => ({
      height: document.querySelector('header')!.getBoundingClientRect().height,
      offset: parseFloat(document.documentElement.style.getPropertyValue('--os-header-offset')),
    }));
    expect(header.offset).toBeCloseTo(header.height, 0);
    // Scrolled down, the sticky list is below the header, not under it
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect.poll(() => toc.evaluate((n) => n.getBoundingClientRect().top)).toBeGreaterThanOrEqual(header.height);
    await toc.getByRole('link', { name: 'Set up' }).click();
    await expect(toc.locator('[aria-current="location"]')).toHaveText('Set up');
    await page.waitForTimeout(1300);
    const top = await page.evaluate(() => document.getElementById('set-up')!.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(header.height - 1);
    expect(top).toBeLessThan(header.height + 40);
    await expect(toc.locator('[aria-current="location"]')).toHaveText('Set up');
  });

  test('the property is removed with the header', async ({ page }) => {
    await page.goto('/iframe.html?id=components-siteheader--unmount-probe&viewMode=story');
    await page.getByRole('banner').waitFor();
    const offset = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--os-header-offset'));
    expect(await offset()).toMatch(/px$/);
    await page.getByRole('button', { name: 'Remove Header' }).click();
    await expect(page.getByRole('banner')).toHaveCount(0);
    expect(await offset()).toBe('');
  });

  test('a page opened with a #hash, scrolled there before the header published, lands the heading below the header', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/iframe.html?id=components-onthispage--hash-probe&viewMode=story#set-up');
    await page.getByRole('navigation', { name: 'On this page' }).waitFor();
    const bottom = await page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().bottom);
    await expect.poll(() => page.evaluate(() => document.getElementById('set-up')!.getBoundingClientRect().top)).toBeGreaterThanOrEqual(bottom - 1);
    const top = await page.evaluate(() => document.getElementById('set-up')!.getBoundingClientRect().top);
    expect(top).toBeLessThan(bottom + 40);
  });

  test('a #hash heading far above the window, after the person scrolled on, is left where it is', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/iframe.html?id=components-onthispage--hash-scrolled-probe&viewMode=story#set-up');
    await page.getByRole('navigation', { name: 'On this page' }).waitFor();
    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--os-header-offset'))).toMatch(/px$/);
    await page.waitForTimeout(300);
    const at = await page.evaluate(() => ({
      end: Math.abs(window.scrollY + window.innerHeight - document.documentElement.scrollHeight) <= 2,
      top: document.getElementById('set-up')!.getBoundingClientRect().top,
    }));
    expect(at.end).toBe(true);
    expect(at.top).toBeLessThan(-100);
  });
});

test.describe('OnThisPage in a row', () => {
  const nav = (page: Page) => page.getByRole('navigation', { name: 'Months' });
  const link = (page: Page, name: string) => nav(page).getByRole('link', { name });
  const current = (page: Page) => nav(page).locator('[aria-current="location"]');
  const goto = async (page: Page, { args = '', hash = '', width = 1280 } = {}) => {
    await page.setViewportSize({ width, height: 720 });
    await page.goto(`/iframe.html?id=components-onthispage--row-probe&viewMode=story${args ? `&args=${args}` : ''}${hash}`);
    await nav(page).waitFor();
  };
  const top = (page: Page, id: string) => page.evaluate((i) => document.getElementById(i)!.getBoundingClientRect().top, id);
  const navBottom = (page: Page) => nav(page).evaluate((n) => n.getBoundingClientRect().bottom);
  const headerHeight = (page: Page) => page.evaluate(() => document.querySelector('header')?.getBoundingClientRect().height ?? 0);
  // 16px below the row, which is itself stuck under the header
  const expectLanded = async (page: Page, id: string) => {
    await expect.poll(async () => Math.abs((await top(page, id)) - (await navBottom(page)) - 16)).toBeLessThan(2);
    expect(Math.abs((await nav(page).evaluate((n) => n.getBoundingClientRect().top)) - (await headerHeight(page)))).toBeLessThan(1);
  };
  const inside = (page: Page) =>
    nav(page).evaluate((n) => {
      const row = n.getBoundingClientRect();
      const a = n.querySelector('[aria-current]')!.getBoundingClientRect();
      return a.left >= row.left && a.right <= row.right;
    });
  const margin = (page: Page, id: string) =>
    page.evaluate((i) => {
      const el = document.getElementById(i)!;
      return { inline: el.style.scrollMarginTop, px: parseFloat(getComputedStyle(el).scrollMarginTop) };
    }, id);

  test('row: a click puts the heading below the header and the row', async ({ page }) => {
    await goto(page);
    await link(page, 'September 2026').click();
    await expectLanded(page, 'september');
    await expect(current(page)).toHaveText('September 2026');
    expect(await page.evaluate(() => location.hash)).toBe('#september');
    // And back up
    await link(page, 'October 2026').click();
    await expectLanded(page, 'october');
    await expect(current(page)).toHaveText('October 2026');
  });

  for (const args of ['jump:!true', 'jump:!true;strict:!true', 'jump:!true;header:absent', 'jump:!true;aside:!true']) {
    test(`row: opening with a #hash does the same (${args})`, async ({ page }) => {
      await goto(page, { args, hash: '#september' });
      await expectLanded(page, 'september');
      await expect(current(page)).toHaveText('September 2026');
      // Once only: a reader who then scrolls back to where the browser's own jump left the page is left alone, also when
      // the list changes
      const jumpedTo = args.includes('aside') ? await headerHeight(page) : 0;
      await page.evaluate((to) => window.scrollBy({ top: document.getElementById('september')!.getBoundingClientRect().top - to, behavior: 'instant' }), jumpedTo);
      const y = await page.evaluate(() => window.scrollY);
      await page.getByRole('button', { name: 'Fewer months' }).click();
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => window.scrollY)).toBe(y);
    });
  }

  test('row: an entry under a month is not a link in the row, but its #hash lands below the row, in its month', async ({ page }) => {
    await goto(page, { args: 'jump:!true', hash: '#filters' });
    await expect(nav(page).getByRole('link')).toHaveCount(5);
    await expectLanded(page, 'filters');
    await expect(current(page)).toHaveText('September 2026');
  });

  test('row: opened with a #hash that is not one of the items, the page stays at the top', async ({ page }) => {
    await goto(page, { args: 'jump:!true', hash: '#main' });
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(80);
    await expect(current(page)).toHaveText('November 2026');
  });

  // 60px keeps the heading near the header, where a wide guess would take the reader back
  for (const scrolledOn of [-30, 60, 400]) {
    test(`row: opened with a #hash, a reader who has scrolled on by ${scrolledOn}px is not pulled back`, async ({ page }) => {
      await goto(page, { args: `jump:!true;header:absent;scrolledOn:${scrolledOn}`, hash: '#september' });
      await page.waitForTimeout(300);
      expect(Math.abs((await top(page, 'september')) + scrolledOn)).toBeLessThan(2);
    });
  }

  test('row: Back to a page with a #hash leaves the position the browser restored', async ({ page }) => {
    await goto(page, { args: 'jump:!true;header:absent', hash: '#september' });
    await expectLanded(page, 'september');
    await page.goto('/iframe.html?id=components-onthispage--long-page&viewMode=story');
    await page.goBack();
    await nav(page).waitFor();
    test.skip((await page.evaluate(() => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).type)) !== 'back_forward', 'restored from the back/forward cache');
    // The story puts the heading at the very top, as a restored position could; the row must not move it
    await page.waitForTimeout(300);
    expect(Math.abs(await top(page, 'september'))).toBeLessThan(2);
  });

  test('row: the heading margin follows a header that arrives, grows and goes', async ({ page }) => {
    await goto(page, { args: 'header:late' });
    const row = await nav(page).evaluate((n) => n.getBoundingClientRect().height);
    const expectMargin = async () => {
      await expect.poll(async () => Math.abs((await margin(page, 'october')).px - (await headerHeight(page)) - row - 16)).toBeLessThan(1);
    };
    await expectMargin();
    await page.getByRole('button', { name: 'Add header' }).click();
    await expect(page.getByRole('banner')).toBeVisible();
    await expectMargin();
    const before = await headerHeight(page);
    await page.getByRole('button', { name: 'Grow header' }).click();
    await expect.poll(() => headerHeight(page)).toBeGreaterThan(before + 30);
    await expectMargin();
    await link(page, 'October 2026').click();
    await expectLanded(page, 'october');
    await page.getByRole('button', { name: 'Remove header' }).click();
    await expect(page.getByRole('banner')).toHaveCount(0);
    await expectMargin();
  });

  test('row: the margin beats the one PageShell sets with an aside, and follows the height of the row', async ({ page }) => {
    await goto(page, { args: 'aside:!true' });
    const height = () => nav(page).evaluate((n) => n.getBoundingClientRect().height);
    const header = await headerHeight(page);
    expect((await margin(page, 'october')).px).toBeCloseTo(header + (await height()) + 16, 0);
    const before = await height();
    await page.addStyleTag({ content: 'nav[aria-label="Months"] a { font-size: 32px; line-height: 40px; }' });
    expect(await height()).toBeGreaterThan(before + 10);
    await expect.poll(async () => Math.abs((await margin(page, 'october')).px - header - (await height()) - 16)).toBeLessThan(1);
  });

  for (const strict of [false, true]) {
    test(`row: a heading gets its own inline margin back${strict ? ' under StrictMode' : ''}`, async ({ page }) => {
      await goto(page, { args: `ownMargin:7px${strict ? ';strict:!true' : ''}` });
      expect((await margin(page, 'july')).inline).not.toBe('7px');
      await page.getByRole('button', { name: 'Fewer months' }).click();
      await expect(nav(page).getByRole('link')).toHaveCount(3);
      expect((await margin(page, 'july')).inline).toBe('7px');
      expect((await margin(page, 'october')).inline).not.toBe('7px');
      await page.getByRole('button', { name: 'Remove row' }).click();
      await expect(nav(page)).toHaveCount(0);
      for (const id of ['november', 'october', 'september']) expect((await margin(page, id)).inline).toBe('7px');
    });
  }

  test('row: a heading that comes to the page later gets the margin too', async ({ page }) => {
    await goto(page);
    await page.evaluate(() => {
      const old = document.getElementById('october')!;
      const late = old.cloneNode(true) as HTMLElement;
      late.style.scrollMarginTop = '';
      old.replaceWith(late, Object.assign(document.createElement('p'), { style: 'height: 120vh' }));
    });
    await expect.poll(async () => (await margin(page, 'october')).inline).not.toBe('');
  });

  for (const reduced of [false, true]) {
    test(`row: scrolling moves aria-current and keeps that link inside the row at 375${reduced ? ' with reduced motion' : ''}`, async ({ page }) => {
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      await goto(page, { width: 375 });
      expect(await nav(page).evaluate((n) => n.scrollWidth > n.clientWidth)).toBe(true);
      for (const [id, name] of [['october', 'October 2026'], ['september', 'September 2026'], ['august', 'August 2026'], ['november', 'November 2026']]) {
        await page.evaluate((i) => document.getElementById(i)!.scrollIntoView({ behavior: 'instant' }), id);
        const y = await page.evaluate(() => window.scrollY);
        await expect(current(page)).toHaveText(name);
        if (!reduced) await expect.poll(() => inside(page)).toBe(true);
        else {
          // It jumps: the link is in view two frames later, with no glide
          await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
          expect(await inside(page)).toBe(true);
        }
        await page.waitForTimeout(400);
        // Only the row moved, sideways
        expect(await page.evaluate(() => window.scrollY)).toBe(y);
      }
      // The last month is too short to reach the row: the end of the page marks it
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      await expect(current(page)).toHaveText('July 2026');
      await expect.poll(() => inside(page)).toBe(true);
      expect(await top(page, 'july')).toBeGreaterThan((await navBottom(page)) + 40);
    });
  }

  test('row: a fast scroll on to another month leaves that month in view, not the one before it', async ({ page }) => {
    await goto(page, { width: 375 });
    await page.evaluate(async () => {
      for (const id of ['july', 'october']) {
        document.getElementById(id)!.scrollIntoView({ behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    await expect(current(page)).toHaveText('October 2026');
    await page.waitForTimeout(800);
    expect(await inside(page)).toBe(true);
  });

  test('row: the page does not scroll sideways at 375', async ({ page }) => {
    await goto(page, { width: 375 });
    const size = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(size.scroll).toBeLessThanOrEqual(size.client);
  });

  test('row: with reduced motion a click jumps', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await goto(page);
    await link(page, 'August 2026').click();
    expect(Math.abs((await top(page, 'august')) - (await navBottom(page)) - 16)).toBeLessThan(2);
    await expect(current(page)).toHaveText('August 2026');
  });

  test('row: Tab reaches each link and Enter follows it', async ({ page }) => {
    await goto(page, { width: 375 });
    await page.evaluate(() => document.getElementById('october')!.scrollIntoView({ behavior: 'instant' }));
    await link(page, 'November 2026').focus();
    const y = await page.evaluate(() => window.scrollY);
    for (const name of ['November 2026', 'October 2026', 'September 2026', 'August 2026', 'July 2026']) {
      await expect(link(page, name)).toBeFocused();
      // The ring is 2px, 2px outside the link: none of it may fall outside the part of the row that shows
      await expect
        .poll(() =>
          link(page, name).evaluate((a) => {
            const n = a.closest('nav')!;
            const row = n.getBoundingClientRect();
            const box = a.getBoundingClientRect();
            return Math.min(box.left - row.left, row.left + n.clientWidth - box.right, box.top - row.top, row.top + n.clientHeight - box.bottom);
          }),
        )
        .toBeGreaterThanOrEqual(4);
      expect(await page.evaluate(() => window.scrollY)).toBe(y);
      if (name !== 'July 2026') await page.keyboard.press('Tab');
    }
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await expectLanded(page, 'august');
    await expect(link(page, 'August 2026')).toBeFocused();
  });

  test('row: a click on a link that is partly out of view follows it, and brings it into view', async ({ page }) => {
    await goto(page, { width: 375 });
    const box = (await link(page, 'September 2026').boundingBox())!;
    expect(box.x + box.width).toBeGreaterThan(375 - 24);
    await page.mouse.move(box.x + 20, box.y + box.height / 2);
    await page.mouse.down();
    // It takes focus, but does not move from under the pointer before the click
    await expect(link(page, 'September 2026')).toBeFocused();
    expect((await link(page, 'September 2026').boundingBox())!.x).toBe(box.x);
    await page.mouse.up();
    await expectLanded(page, 'september');
    await expect(current(page)).toHaveText('September 2026');
    await expect.poll(() => inside(page)).toBe(true);
  });

  test('row: it covers the page and stays under the header and its menu', async ({ page }) => {
    await goto(page, { width: 375 });
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
    const z = await nav(page).evaluate((n) => Number(getComputedStyle(n).zIndex));
    const header = await page.getByRole('banner').evaluate((n) => Number(getComputedStyle(n).zIndex));
    expect(z).toBeGreaterThan(1);
    expect(z).toBeLessThan(header);
    const background = await nav(page).evaluate((n) => [getComputedStyle(n).backgroundColor, getComputedStyle(document.body).backgroundColor]);
    expect(background[0]).toBe(background[1]);
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('dialog').waitFor();
    const covered = await nav(page).evaluate((n) => {
      const r = n.getBoundingClientRect();
      return !n.contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2));
    });
    expect(covered).toBe(true);
  });

  test('row: inside a root it sticks to the top of it, and a click lands below the row', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/iframe.html?id=components-onthispage--row-root-probe&viewMode=story');
    await link(page, 'September 2026').click();
    await expect.poll(async () => Math.abs((await top(page, 'september')) - (await navBottom(page)) - 16)).toBeLessThan(2);
    await expect(current(page)).toHaveText('September 2026');
    const offset = await nav(page).evaluate((n) => n.getBoundingClientRect().top - document.getElementById('pane')!.getBoundingClientRect().top);
    expect(Math.abs(offset)).toBeLessThan(1);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

test.describe('Shell cases', () => {
  test('app-shell top tabs: each tab controls a panel named by it, and only the selected panel shows', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--app-shell-top-tabs&viewMode=story');
    await expect(page.getByRole('tab').first()).toBeVisible();
    const tabs = await page.getByRole('tab').all();
    expect(tabs.length).toBeGreaterThan(1);
    for (const tab of tabs) {
      const id = await tab.getAttribute('aria-controls');
      expect(id).toBeTruthy();
      const panel = page.locator(`[id="${id}"]`);
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute('role', 'tabpanel');
      await expect(panel).toHaveAttribute('aria-labelledby', (await tab.getAttribute('id'))!);
    }
    await expect(page.getByRole('tabpanel', { includeHidden: true })).toHaveCount(tabs.length);
    await expect(page.locator('[role="tabpanel"]:not([hidden])')).toHaveCount(1);
    await expect(page.locator('#app-shell-panel-inbox')).toBeVisible();
    await page.getByRole('tab', { name: 'Tasks' }).click();
    await expect(page.locator('#app-shell-panel-tasks')).toBeVisible();
    await expect(page.locator('#app-shell-panel-inbox')).toBeHidden();
    await expect(page.locator('[role="tabpanel"]:not([hidden])')).toHaveCount(1);
    await page.getByRole('tab', { name: 'Tasks' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#app-shell-panel-tasks')).toBeFocused();
  });

  test('app shell: Cmd or Ctrl+B and the Hide sidebar button hide the column, and focus goes to the twin button', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--app-shell-sidebar&viewMode=story');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav).toBeVisible();
    await page.keyboard.press('Control+b');
    await expect(nav).toHaveCount(0);
    await page.getByRole('button', { name: 'Show sidebar' }).click();
    await expect(nav).toBeVisible();
    await expect(page.getByRole('button', { name: 'Hide sidebar' })).toBeFocused();
    await page.getByRole('button', { name: 'Hide sidebar' }).click();
    await expect(nav).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Show sidebar' })).toBeFocused();
  });

  test('app shell at 375px: the Drawer has no hide control, and Cmd or Ctrl+B is ignored while the Log Out confirm is open', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--app-shell-sidebar&viewMode=story');
    await page.getByRole('button', { name: 'Menu' }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer.getByRole('button', { name: 'Hide sidebar' })).toHaveCount(0);
    await drawer.getByRole('button', { name: 'Dana Lee, account menu' }).click();
    await settled(page);
    await page.getByRole('menuitem', { name: 'Log Out' }).click();
    await expect(page.getByRole('dialog', { name: 'Log Out' })).toBeVisible();
    await page.keyboard.press('Control+b');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(page.getByRole('button', { name: 'Hide sidebar' })).toBeVisible();
  });

  test('app shell at 375px: Log Out from the menu in the Drawer, Escape closes the Modal first, Cancel gives focus back', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--app-shell-sidebar&viewMode=story');
    const menu = page.getByRole('button', { name: 'Menu' });
    await menu.click();
    const account = page.getByRole('button', { name: 'Dana Lee, account menu' });
    await account.click();
    await settled(page);
    await page.getByRole('menuitem', { name: 'Log Out' }).click();
    await expect(page.getByRole('dialog', { name: 'Log Out' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Log Out' })).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await expect(account).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(menu).toBeFocused();
  });

  test('side pane beside: Escape and Close give focus back to the opener, and only the Brief can be resized', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--side-pane-beside&viewMode=story');
    const members = page.getByRole('button', { name: 'Members', exact: true });
    await members.click();
    await expect(page.getByRole('heading', { name: 'Members', level: 2 })).toBeFocused();
    await expect(page.getByRole('separator')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('complementary')).toHaveCount(0);
    await expect(members).toBeFocused();
    await page.getByRole('button', { name: 'Brief', exact: true }).click();
    await expect(page.getByRole('separator', { name: 'Resize Brief' })).toBeVisible();
    // Another opener replaces the pane: one at a time
    await members.click();
    await expect(page.getByRole('complementary')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Members', level: 2 })).toBeVisible();
  });

  test('side pane over: the Drawer opens on the first control, ignores Escape while it saves, then shows the result on the page', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--side-pane-over&viewMode=story');
    const opener = page.getByRole('button', { name: 'Assign', exact: true });
    await opener.click();
    const drawer = page.getByRole('dialog', { name: 'Assign Task' });
    await expect(drawer.getByRole('radio', { name: 'Dana Lee' })).toBeFocused();
    await drawer.getByText('Ben Carter').click();
    await drawer.getByRole('button', { name: 'Assign' }).click();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeVisible();
    await expect(drawer).toHaveCount(0, { timeout: 4000 });
    await expect(page.getByText('Assigned to Ben Carter.')).toBeVisible();
    await expect(opener).toBeFocused();
  });

  test('sidebar nav: a count names the row and goes at zero, and a hidden group stays hidden after a reload', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--sidebar-nav-flat&viewMode=story');
    await expect(page.getByRole('link', { name: 'Mentions, 1 unread' })).toBeVisible();
    await page.getByRole('link', { name: 'Mentions, 1 unread' }).click();
    await expect(page.getByRole('link', { name: 'Mentions', exact: true })).toBeVisible();
    await page.goto('/iframe.html?id=cases--sidebar-nav-nested&viewMode=story');
    const group = page.getByRole('button', { name: 'Acme', exact: true });
    await expect(group).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'New task in Acme' })).toBeVisible();
    await group.click();
    await expect(page.getByRole('link', { name: 'Launch plan' })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Acme, 2 unread' })).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('link', { name: 'Launch plan' })).toHaveCount(0);
  });

  test('list and detail at 375px: the list first, the detail alone with a named Back, and focus returns to the row', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--master-detail-split&viewMode=story');
    const list = page.getByRole('navigation', { name: 'Messages' });
    await expect(list).toBeVisible();
    await expect(page.getByRole('button', { name: 'Back to Inbox' })).toBeHidden();
    await list.getByRole('button', { name: /New screens for Friday/ }).click();
    await expect(list).toBeHidden();
    await expect(page.getByRole('button', { name: 'Back to Inbox' })).toBeFocused();
    await page.getByRole('button', { name: 'Back to Inbox' }).click();
    await expect(list.getByRole('button', { name: /New screens for Friday/ })).toBeFocused();
  });

  test('page header: the phone More menu holds Search and Filter, the wide one does not', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--page-header-actions&viewMode=story');
    await page.getByRole('button', { name: 'More actions for Home page' }).locator('visible=true').click();
    await expect(page.getByRole('menuitem', { name: 'Search' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'More actions for Home page' }).locator('visible=true')).toBeFocused();
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.getByRole('button', { name: 'More actions for Home page' }).locator('visible=true').click();
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Search' })).toHaveCount(0);
  });

  test('no shell case scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['app-shell-sidebar', 'app-shell-top-tabs', 'sidebar-nav-flat', 'sidebar-nav-nested', 'side-pane-beside', 'side-pane-over', 'master-detail-split', 'master-detail-list-then-page', 'page-header-actions', 'page-header-sub-page', 'site-header-links', 'site-header-sections', 'site-footer-simple', 'site-footer-columns', 'mobile-menu-links', 'mobile-menu-sections', 'on-this-page-aside', 'theme-switcher-menu', 'theme-switcher-segmented', 'artifact-card-card', 'error-page-in-shell', 'not-found-page-in-shell', 'route-loading-region']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      await page.waitForTimeout(150);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('no dashboard case scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['dashboard-numbers-first', 'dashboard-work-first', 'stat-row-tiles', 'stat-row-featured', 'breakdown-list-bars', 'breakdown-list-table', 'paged-card-pager', 'paged-card-see-all', 'data-table-page-paged', 'data-table-page-all-rows', 'status-label-dot', 'status-label-text', 'invoice-list-table', 'invoice-list-with-upcoming', 'billing-page-self-serve', 'billing-page-billed-elsewhere', 'plan-picker-cards', 'plan-picker-list', 'plan-change-confirm-upgrade', 'plan-change-confirm-downgrade', 'plan-change-confirm-blocked', 'usage-meters-meters', 'usage-meters-by-person', 'usage-meters-with-cap', 'payment-method-on-file', 'payment-method-none', 'members-list-table', 'upgrade-prompt-inline', 'range-switch-segmented']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      await page.waitForTimeout(150);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('no content or marketing case scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['landing-hero-centered', 'landing-hero-split', 'landing-hero-centered-words', 'landing-hero-window', 'section-statement-stacked', 'section-statement-beside', 'section-statement-centered', 'feature-grid-cards', 'feature-grid-rows', 'feature-grid-points', 'feature-grid-pictures', 'product-cards-grid', 'product-cards-staggered', 'works-with-wrap', 'works-with-boxed', 'works-with-ruled', 'page-end-cta-band', 'page-end-next-link', 'pricing-section-cards', 'pricing-section-columns', 'faq-accordion', 'faq-open-list', 'faq-boxed', 'own-agent-setup-step-cards', 'own-agent-setup-flow', 'tabbed-panels-tabs', 'long-form-page-article', 'long-form-page-with-contents', 'long-form-page-case-study', 'work-index-grid', 'work-index-masonry', 'legal-page-sections', 'blog-index-list', 'blog-index-cards', 'changelog-one-page', 'changelog-by-month', 'docs-component-page-reference', 'section-index-cards', 'section-index-list', 'code-sample-block', 'code-sample-command', 'site-search-dialog', 'image-viewer-gallery', 'image-viewer-single', 'about-page-profile', 'contact-page-form', 'contact-page-links', 'password-gate-page', 'password-gate-inline', 'password-gate-modal', 'admin-inbox-list', 'admin-inbox-split', 'breadcrumb-trail', 'breadcrumb-back-link', 'image-viewer-with-video']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      await page.waitForTimeout(150);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('no settings or chat case of batch 8 scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['date-field-calendar', 'date-field-typed', 'file-upload-picture', 'file-upload-files', 'people-row-stack', 'people-row-names', 'message-reactions-picker']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      // The story rendered: a missing story shows Storybook's error page, which never scrolls sideways
      await page.locator('#storybook-root > *').first().waitFor({ timeout: 5000 });
      await page.waitForTimeout(150);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('no case of batch 9 scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['task-header-people-change-status', 'task-header-agent-sets-status', 'plan-sign-off-one-approver', 'plan-sign-off-team', 'activity-timeline-activity', 'activity-timeline-versions', 'comment-thread-card', 'comment-thread-thread', 'onboarding-steps', 'onboarding-checklist', 'ask-page-first-visit', 'ask-page-answered', 'chart-bars', 'chart-lines', 'chart-stacked', 'leaderboard-ranked', 'leaderboard-table']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      // The story rendered: a missing story shows Storybook's error page, which never scrolls sideways
      await page.locator('#storybook-root > *').first().waitFor({ timeout: 5000 });
      await page.waitForTimeout(150);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('comment thread: Mark Done and Reopen are said in a polite status line, from the thread and from the card menu', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--comment-thread-thread&viewMode=story');
    await page.getByRole('button', { name: 'Mark Done' }).click();
    await expect(page.getByRole('button', { name: 'Reopen' })).toBeFocused();
    await expect(page.getByRole('status')).toHaveText('Marked done.');
    await page.getByRole('button', { name: 'Reopen' }).click();
    await expect(page.getByRole('status')).toHaveText('Reopened.');

    await page.goto('/iframe.html?id=cases--comment-thread-card&viewMode=story');
    const more = page.getByRole('button', { name: 'More actions for comment from Mia Park' });
    await more.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('menuitem', { name: 'Mark Done' }).click();
    await expect(more).toBeFocused();
    await expect(page.getByRole('status')).toHaveText('Marked done.');
    await expect(page.getByRole('article', { name: 'Comment from Mia Park' }).getByText('Done', { exact: true })).toBeVisible();
  });

  test('versions: the current version offers no Restore, and Restore keeps the current plan as a version', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--activity-timeline-versions&viewMode=story');
    const list = page.getByRole('list', { name: 'Versions of the plan for Launch checklist' });
    const rows = list.getByRole('button');
    await expect(rows).toHaveCount(5);
    const current = rows.filter({ hasText: 'Moved the launch to Nov 20, 2026' });
    await current.click();
    await expect(current).toHaveAttribute('aria-current', 'true');
    await expect(page.getByRole('button', { name: 'Restore This Version' })).toHaveCount(0);

    const older = rows.filter({ hasText: 'Gave the copy to Omar Reyes' });
    await older.click();
    await expect(older).toHaveAttribute('aria-current', 'true');
    await expect(older).toBeFocused();

    const restoreThis = page.getByRole('button', { name: 'Restore This Version' });
    await restoreThis.click();
    const dialog = page.getByRole('dialog', { name: 'Restore Version' });
    await expect(dialog).toContainText('everyone signs it off again');
    await dialog.getByRole('button', { name: 'Restore', exact: true }).click();
    await expect(dialog).toBeHidden();

    await expect(rows).toHaveCount(6);
    await expect(rows.first()).toContainText('Restored the version from Nov 15, 2026, 5:45 PM');
    await expect(rows.first()).toContainText('Current');
    await expect(rows.nth(1)).toContainText('Moved the launch to Nov 20, 2026');
    await expect(rows.nth(1)).not.toContainText('Current');
    await expect(restoreThis).toBeFocused();
  });

  test('one approver: Cancel marks the plan cancelled and moves focus to the pane', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--plan-sign-off-one-approver&viewMode=story');
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Cancelled. Nothing was changed.' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Approve' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Request Changes' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Plan', level: 2 })).toBeFocused();
  });

  test('team sign-off: Request Changes rewrites the plan, clears the sign-offs and says so', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--plan-sign-off-team&viewMode=story');
    await page.getByRole('button', { name: 'Request Changes' }).click();
    const field = page.getByLabel('What should change?');
    await expect(field).toBeFocused();
    await field.fill('Give the press kit an owner.');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByText('The plan changed, so the 2 sign-offs were removed. Each person signs off again.')).toBeVisible({ timeout: 3000 });
    await expect(page.getByText('0 of 3 people')).toBeVisible();
    await expect(page.getByText('Waiting for Ben Carter, Omar Reyes and Dana Lee.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Plan', level: 2 })).toBeFocused();
    // The rewrite closed the gaps, so Sign Off signs at once and Withdraw takes its place
    await page.getByRole('button', { name: 'Sign Off' }).click();
    await expect(page.getByRole('button', { name: 'Withdraw Sign-Off' })).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('1 of 3 people')).toBeVisible();
  });

  test('the pricing section: three plan links, Pro primary, the sign-up address names the plan', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--pricing-section-cards&viewMode=story');
    for (const [name, plan] of [['Sign Up for Free', 'free'], ['Sign Up for Pro', 'pro'], ['Sign Up for Business', 'business']]) {
      const link = page.getByRole('link', { name });
      await expect(link).toHaveAttribute('href', `https://acme.example/sign-up?plan=${plan}`);
      await expect(link).not.toHaveAttribute('target', '_blank');
      // Pro is the one primary Button; the other two are secondary
      if (plan === 'pro') await expect(link).toHaveClass(/bg-accent-main/);
      else await expect(link).not.toHaveClass(/bg-accent-main/);
    }
    await expect(page.getByText('Prices in USD. Pro and Business bill each member monthly.')).toBeVisible();
  });

  test('the pricing section: every plan label stays inside its Button, with its padding, at 375, 768 and 1024', async ({ page }) => {
    for (const width of [375, 768, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/iframe.html?id=cases--pricing-section-cards&viewMode=story');
      for (const name of ['Sign Up for Free', 'Sign Up for Pro', 'Sign Up for Business']) {
        const room = await page.getByRole('link', { name }).evaluate((a) => {
          const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
          let node = walker.nextNode();
          while (node && !node.textContent!.trim()) node = walker.nextNode();
          const range = document.createRange();
          range.selectNodeContents(node!);
          const text = range.getBoundingClientRect();
          const box = a.getBoundingClientRect();
          return Math.min(text.left - box.left, box.right - text.right);
        });
        // The Button's own side padding is 8px
        expect(room, `${name} at ${width}`).toBeGreaterThanOrEqual(8);
      }
    }
  });

  test('the FAQ: an item opens by keyboard', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--faq-accordion&viewMode=story');
    const members = page.getByRole('heading', { level: 3 }).getByRole('button', { name: 'Who can join a workspace?' });
    await expect(members).toHaveAttribute('aria-expanded', 'false');
    await members.focus();
    await page.keyboard.press('Enter');
    await expect(members).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText('Anyone you invite by email. A workspace on Free')).toBeVisible();
  });

  test('the FAQ: a #hash in the address opens its item and no other', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--faq-accordion&viewMode=story#faq-refunds');
    await expect(page.getByRole('button', { name: 'Can I get a refund?' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'Who can join a workspace?' })).toHaveAttribute('aria-expanded', 'false');
  });

  test('the open FAQ shows every answer under an h3', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--faq-open-list&viewMode=story');
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(4);
    await expect(page.getByText('Yes, within 30 days of a payment.')).toBeVisible();
  });

  test('tabbed panels: arrow keys move between the tabs and show each panel', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tabbed-panels-tabs&viewMode=story');
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(4);
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('heading', { level: 3, name: 'One place for each subject' })).toBeVisible();
    await tabs.nth(0).focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('heading', { level: 3, name: 'A task and its talk together' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'One place for each subject' })).toBeHidden();
    await page.keyboard.press('End');
    await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowLeft');
    await expect(tabs.nth(2)).toBeFocused();
    await expect(page.getByRole('heading', { level: 3, name: 'Notes the whole team can search' })).toBeVisible();
  });

  test('tabbed panels: Tab from the selected tab lands on its panel, every panel is in the page and every aria-controls resolves', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tabbed-panels-tabs&viewMode=story');
    const panels = page.getByRole('tabpanel', { includeHidden: true });
    await expect(panels).toHaveCount(4);
    await expect(page.locator('[role="tabpanel"]:not([hidden])')).toHaveCount(1);
    for (const tab of await page.getByRole('tab').all()) {
      const id = await tab.getAttribute('aria-controls');
      expect(id).toBeTruthy();
      const panel = page.locator(`[id="${id}"]`);
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute('aria-labelledby', (await tab.getAttribute('id'))!);
    }
    await expect(page.getByRole('tablist')).toHaveAttribute('aria-labelledby', 'how-it-works');
    await page.getByRole('tab').first().focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#tabbed-panels-panel-channels')).toBeFocused();
  });

  test('five tabs at 375px scroll inside their row, not the page', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-tabpanel--five-tabs&viewMode=story');
    const row = page.getByRole('tablist');
    const { scroll, client } = await row.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(scroll).toBeGreaterThan(client);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  });

  test('long-form page: the list of sections beside the page names five sections and every link has a heading', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/iframe.html?id=cases--long-form-page-with-contents&viewMode=story');
    const nav = page.getByRole('navigation', { name: 'On this page' });
    const links = nav.getByRole('link');
    await expect(links).toHaveCount(5);
    for (const link of await links.all()) {
      const id = (await link.getAttribute('href'))!.slice(1);
      await expect(page.locator(`h2[id="${id}"]`)).toHaveCount(1);
    }
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    // at 375px the list is not shown and the page reads in order
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(nav).toBeHidden();
  });

  test('long-form page: the article ends on the next-page link and has facts, one h1 and a hero with alt text', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--long-form-page-article&viewMode=story');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByText('Dana Lee')).toBeVisible();
    await expect(page.getByRole('figure').getByRole('img')).toHaveAttribute('alt', /.+/);
    const last = page.getByRole('link', { name: /^Task threads/ });
    await expect(last).toContainText('Next: Task threads');
    await expect(page.locator('main a').last()).toContainText('Next: Task threads');
  });

  test('long-form page: the case study has a label, five facts, figures with captions, demo cards that are not links, and ends on the next project', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/iframe.html?id=cases--long-form-page-case-study&viewMode=story');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Invoice agent');
    await expect(page.getByText('Agents', { exact: true })).toBeVisible();
    // Five facts, one row from md
    const facts = page.locator('main dl > div');
    await expect(facts).toHaveCount(5);
    const tops = await facts.evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size);
    expect(tops).toBe(1);
    // Every figure has a caption and every picture alt text
    const figures = page.getByRole('figure');
    await expect(figures).toHaveCount(4);
    for (const f of await figures.all()) {
      await expect(f.locator('figcaption')).not.toBeEmpty();
      await expect(f.getByRole('img')).toHaveAttribute('alt', /.+/);
    }
    // The two pictures of a section sit side by side
    const [a, b] = await page.getByRole('figure').nth(2).locator('..').getByRole('figure').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
    expect(Math.round(a.top)).toBe(Math.round(b.top));
    expect(b.left).toBeGreaterThan(a.right);
    // Two demo cards, each a heading and no link
    await expect(page.getByRole('heading', { level: 3, name: 'It matches an invoice to its order' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'It says why it stopped' })).toBeVisible();
    const demo = page.getByRole('list').filter({ has: page.getByRole('heading', { name: 'It matches an invoice to its order' }) });
    await expect(demo.getByRole('listitem')).toHaveCount(2);
    await expect(demo.getByRole('link')).toHaveCount(0);
    // Three numbered decisions
    await expect(page.getByText(/^0[1-3]$/)).toHaveCount(3);
    // Outside links open in a new tab; the page ends on the next project
    await expect(page.getByRole('link', { name: /^Acme Invoices/ })).toHaveAttribute('target', '_blank');
    await expect(page.locator('main a').last()).toContainText('Schedule agent');
    await expect(page.locator('main a').last()).toContainText('Next: Schedule agent');
  });

  for (const option of ['grid', 'masonry']) {
    test(`work index ${option}: tabs filter the cards, each card is one link named by its title, and the order is the list order`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`/iframe.html?id=cases--work-index-${option}&viewMode=story`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work');
      await expect(page.getByRole('tab')).toHaveText(['All', 'Agents', 'Products', 'Systems', 'Studies']);
      const count = page.getByRole('status');
      await expect(count).toHaveText('Showing 9 of 9');
      const all = page.getByRole('tabpanel', { name: 'All' });
      const links = all.getByRole('link');
      await expect(links).toHaveCount(9);
      await expect(links.first()).toHaveAccessibleName('Invoice agent');
      // One Tab stop per card: the picture and the lock tag are not controls
      await expect(all.locator('a, button, [tabindex="0"]')).toHaveCount(9);
      await expect(all.getByText('Password')).toHaveCount(2);
      // Three columns, and the first three cards are the top row, left to right
      const boxes = await all.getByRole('listitem').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
      expect(new Set(boxes.map((b) => Math.round(b.left))).size).toBe(3);
      expect(boxes[0].left).toBeLessThan(boxes[1].left);
      expect(boxes[1].left).toBeLessThan(boxes[2].left);
      // No card overlaps another
      const noOverlap = (list: DOMRect[]) => {
        for (let i = 0; i < list.length; i++)
          for (let j = i + 1; j < list.length; j++) {
            const [p, q] = [list[i], list[j]];
            const overlap = p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1;
            expect(overlap, `${i} and ${j}`).toBe(false);
          }
      };
      noOverlap(boxes);
      // In the grid the cards of a row share a top and a height; in masonry the cards keep their own heights
      if (option === 'grid') {
        for (let row = 0; row < 3; row++) {
          const cells = boxes.slice(row * 3, row * 3 + 3);
          expect(new Set(cells.map((b) => Math.round(b.top))).size).toBe(1);
          expect(new Set(cells.map((b) => Math.round(b.height))).size).toBe(1);
        }
      } else expect(new Set(boxes.map((b) => Math.round(b.height))).size).toBeGreaterThan(2);
      await page.getByRole('tab', { name: 'Products' }).click();
      await expect(count).toHaveText('Showing 3 of 9');
      const products = page.getByRole('tabpanel', { name: 'Products' });
      await expect(products.getByRole('link')).toHaveText([/Support inbox/, /Work orders on a phone/, /Billing page/]);
      // This panel was laid out while hidden; once shown its cards are measured again and none overlaps
      await settled(page);
      const shown = await products.getByRole('listitem').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
      expect(shown.every((b) => b.height > 0)).toBe(true);
      noOverlap(shown);
      // On a phone nothing scrolls sideways
      await page.setViewportSize({ width: 375, height: 812 });
      await settled(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    });
  }

  test('legal page: the sample-text alert comes first, six numbered sections, no accordion', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/iframe.html?id=cases--legal-page-sections&viewMode=story');
    await expect(page.getByText('Sample text. This is not a real agreement.')).toBeVisible();
    await expect(page.getByText('Last updated')).toBeVisible();
    expect(await page.locator('main').evaluate((m) => m.querySelector('[role="status"]')!.compareDocumentPosition(m.querySelector('h1')!) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
    const headings = page.getByRole('heading', { level: 2 });
    await expect(headings).toHaveCount(6);
    await expect(headings.first()).toHaveText('1. Using Acme');
    await expect(page.locator('[aria-expanded]')).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'On this page' }).getByRole('link')).toHaveCount(6);
  });

  for (const name of ['list', 'cards']) {
    test(`blog index ${name}: 12 posts a page, Next is a link to the page, page 2 has the last two`, async ({ page }) => {
      await page.goto(`/iframe.html?id=cases--blog-index-${name}&viewMode=story`);
      const posts = page.locator('main a[href^="#"]:not([rel])');
      await expect(posts).toHaveCount(12);
      const next = page.getByRole('link', { name: 'Next page' });
      await expect(next).toHaveAttribute('href', '#page-2');
      await expect(next).toHaveAttribute('rel', 'next');
      await next.click();
      await expect(page.getByText('Page 2 of 2')).toBeVisible();
      await expect(posts).toHaveCount(2);
      await expect(page.getByRole('navigation', { name: 'Blog pages' })).toBeVisible();
    });
  }

  test('changelog on one page: newest first, every entry has an id, a kind and a date', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/iframe.html?id=cases--changelog-one-page&viewMode=story');
    const headings = page.getByRole('heading', { level: 2 });
    await expect(headings).toHaveCount(5);
    await expect(headings.first()).toHaveText('Pin a message to a channel');
    await expect(headings.first()).toHaveAttribute('id', 'changelog-pin-a-message');
    await expect(page.getByText('Nov 12, 2026')).toBeVisible();
    await expect(page.getByText('Fixed').first()).toBeVisible();
    // a link to an entry's id lands on it
    await page.goto('/iframe.html?id=cases--changelog-one-page&viewMode=story#changelog-invite-fix');
    await expect(page.locator('#changelog-invite-fix')).toBeInViewport();
  });

  test('changelog by month: one month shows, Next is the older month with its own address', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--changelog-by-month&viewMode=story');
    await expect(page.getByText('November 2026, newest first.')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);
    const next = page.getByRole('link', { name: 'Next page' });
    await expect(next).toHaveAttribute('href', '#month-2026-10');
    await next.click();
    await expect(page.getByText('October 2026, newest first.')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(3);
    await expect(page.getByText('Page 2 of 4')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Months' })).toBeVisible();
  });

  test('site search: the Button and Ctrl+K open it, typing shows marked results in groups, Enter follows the highlighted one', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--site-search-dialog&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Search' });
    const field = dialog.getByRole('combobox');
    await expect(dialog).toHaveCount(0);
    await page.getByRole('banner').getByRole('button', { name: 'Search' }).click();
    await expect(dialog).toBeVisible();
    await expect(field).toBeFocused();
    // Before anything is typed it lists recent places
    await expect(dialog.getByRole('group', { name: 'Recent' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    // The shortcut opens it from the page, and the page gets no Cmd+K of its own
    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    await field.fill('tab');
    await expect(dialog.getByRole('group', { name: 'Components' })).toBeVisible();
    await expect(dialog.getByRole('group', { name: 'Cases' })).toBeVisible();
    await expect(dialog.getByRole('status')).toHaveText('3 results');
    // The words typed are marked in the title
    await expect(dialog.getByRole('option', { name: /Tabs/ }).locator('mark').first()).toHaveText('Tab');
    await expect(field).toBeFocused();
    await page.keyboard.press('ArrowDown');
    const active = dialog.locator('[role="option"][aria-selected="true"]');
    await expect(active).toHaveAttribute('href', '#table');
    await expect(field).toHaveAttribute('aria-activedescendant', (await active.getAttribute('id'))!);
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    expect(new URL(page.url()).hash).toBe('#table');
  });

  test('site search: nothing found says the words and Clear Search empties the field and keeps focus in it', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--site-search-dialog&viewMode=story');
    await page.getByRole('banner').getByRole('button', { name: 'Search' }).click();
    const dialog = page.getByRole('dialog', { name: 'Search' });
    const field = dialog.getByRole('combobox');
    await field.fill('zzz');
    await expect(dialog.getByText('No results for "zzz"').first()).toBeVisible();
    await dialog.getByRole('button', { name: 'Clear Search' }).click();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('');
    await expect(dialog).toBeVisible();
  });

  test('image viewer: a thumbnail opens it, the arrows and ArrowRight step, the first has no Previous, Escape gives focus back to the thumbnail', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--image-viewer-gallery&viewMode=story');
    const thumbs = page.getByRole('button', { name: /^Open image: / });
    await expect(thumbs).toHaveCount(3);
    const second = thumbs.nth(1);
    await second.click();
    const dialog = page.getByRole('dialog', { name: 'Pictures' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await dialog.getByRole('button', { name: 'Previous image' }).click();
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Previous image' })).toBeDisabled();
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(second).toBeFocused();
  });

  test('image viewer: one image shows no arrows and no count', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--image-viewer-single&viewMode=story');
    const thumb = page.getByRole('button', { name: /^Open image: / });
    await thumb.click();
    const dialog = page.getByRole('dialog', { name: 'Decision picture' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Next image' })).toHaveCount(0);
    await expect(dialog.getByText(/ of \d/)).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(thumb).toBeFocused();
  });

  test('message attachments: a thumbnail opens the Lightbox, Escape closes it and gives focus back to the thumbnail', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--message-attachments-in-message&viewMode=story');
    const thumbs = page.getByRole('button', { name: /^Open image: / });
    await expect(thumbs).toHaveCount(2);
    const second = thumbs.nth(1);
    await second.click();
    const dialog = page.getByRole('dialog', { name: 'Launch images' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('2 of 2', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(second).toBeFocused();
  });

  test('code sample: the block is a named region with its Copy Button, the command is a read-only field', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--code-sample-block&viewMode=story');
    await expect(page.getByRole('region', { name: 'ask.ts' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy ask.ts' })).toBeVisible();
    await page.goto('/iframe.html?id=cases--code-sample-command&viewMode=story');
    await expect(page.getByRole('textbox', { name: 'Install command' })).toHaveValue('npm install @acme/sdk');
  });

  test('docs component page: the Code tab shows the code and keeps both panels in the page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/iframe.html?id=cases--docs-component-page-reference&viewMode=story');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('[role="tabpanel"]')).toHaveCount(2);
    await expect(page.getByRole('region', { name: 'Tag example' })).toBeHidden();
    await page.getByRole('tab', { name: 'Code' }).click();
    await expect(page.getByRole('region', { name: 'Tag example' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Tag props' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Prop', 'Type', 'Default', 'Description']);
  });

  test('contact form: empty fields show an error under each, Send keeps its label while sending, the confirmation stays until the next edit', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--contact-page-form&viewMode=story');
    const send = page.getByRole('button', { name: 'Send', exact: true });
    await send.click();
    await expect(page.getByText('Enter your name.')).toBeVisible();
    await expect(page.getByText('Enter your email.')).toBeVisible();
    await expect(page.getByText('Write a message.')).toBeVisible();
    await page.getByRole('textbox', { name: 'Email' }).fill('dana');
    await page.getByRole('textbox', { name: 'Name' }).fill('Ben Carter');
    await page.getByRole('textbox', { name: 'Message' }).fill('Do you give talks?');
    await send.click();
    await expect(page.getByText('Enter an email address, like name@example.com.')).toBeVisible();
    await page.getByRole('textbox', { name: 'Email' }).fill('ben@example.com');
    await send.click();
    // Loading keeps the label, and the Button stays focusable
    await expect(send).toHaveAttribute('aria-disabled', 'true');
    await expect(send).toHaveText('Send');
    const confirmation = page.getByText('Message sent. I reply within two days.');
    await expect(confirmation).toBeVisible();
    // It stays well past the 5 seconds a toast would, until the next edit
    await page.waitForTimeout(5500);
    await expect(confirmation).toBeVisible();
    await page.getByRole('textbox', { name: 'Name' }).fill('B');
    await expect(confirmation).toHaveCount(0);
  });

  test('password gate: a wrong password shows the error next to the field and keeps focus in it, the right one shows the work and moves focus to it', async ({ page }) => {
    for (const id of ['password-gate-page', 'password-gate-inline']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      const field = page.getByRole('textbox', { name: 'Password' });
      await field.fill('wrong');
      await page.getByRole('button', { name: 'View Work' }).click();
      // The field stays enabled while it checks
      await expect(page.getByRole('button', { name: 'View Work' })).toHaveAttribute('aria-busy', 'true');
      await expect(field).toBeEditable();
      await expect(page.getByText('That password is not right.')).toBeVisible();
      await expect(field).toBeFocused();
      await field.fill('acme-demo');
      await page.getByRole('button', { name: 'View Work' }).click();
      await expect(page.getByRole('button', { name: 'Lock Again' })).toBeFocused();
      await expect(field).toHaveCount(0);
    }
  });

  test('password gate modal: Cancel closes it, a wrong password stays in the field, the right one closes it', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--password-gate-modal&viewMode=story');
    await page.getByRole('button', { name: 'Read the Plan Changes Case Study' }).click();
    const dialog = page.getByRole('dialog', { name: 'View Work' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('textbox', { name: 'Password' })).toBeFocused();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toHaveCount(0);
    await page.getByRole('button', { name: 'Read the Plan Changes Case Study' }).click();
    const field = dialog.getByRole('textbox', { name: 'Password' });
    await field.fill('nope');
    await dialog.getByRole('button', { name: 'View Work' }).click();
    await expect(dialog.getByText('That password is not right.')).toBeVisible();
    await expect(field).toBeFocused();
    await field.fill('acme-demo');
    await field.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText('It is open for you now.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Read the Plan Changes Case Study' })).toBeFocused();
  });

  test('admin inbox list: marking a message read changes the count and the name, and a failed refresh offers Try Again', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--admin-inbox-list&viewMode=story');
    await expect(page.getByText('3 of 12 unread', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Mark message from Ben Carter as read' }).click();
    await expect(page.getByText('2 of 12 unread', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mark message from Ben Carter as unread' })).toBeVisible();
    await page.getByRole('button', { name: 'Mark message from Ben Carter as unread' }).click();
    await expect(page.getByText('3 of 12 unread', { exact: true })).toBeVisible();
    // The header stays while the list loads; the second refresh fails
    await page.getByRole('button', { name: 'Refresh' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Messages' })).toBeVisible();
    await expect(page.getByRole('status')).toHaveText('Loading messages');
    await expect(page.getByRole('button', { name: 'Refresh' })).toBeVisible({ timeout: 3000 });
    await page.getByRole('button', { name: 'Refresh' }).click();
    await expect(page.getByText('Could not load messages', { exact: true })).toBeVisible({ timeout: 3000 });
    await expect(page.getByText('No messages yet')).toHaveCount(0);
    await page.getByRole('button', { name: 'Try Again' }).click();
    await expect(page.getByRole('button', { name: 'Mark message from Ben Carter as read' })).toBeVisible({ timeout: 3000 });
  });

  test('admin inbox split: a message opens and is marked read', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/iframe.html?id=cases--admin-inbox-split&viewMode=story');
    await expect(page.getByText('3 of 6 unread', { exact: true })).toBeVisible();
    await page.getByRole('navigation', { name: 'Messages' }).getByRole('button', { name: /Omar Reyes/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Sharing the case study' })).toBeVisible();
    await page.getByRole('button', { name: 'Mark as Read' }).click();
    await expect(page.getByText('2 of 6 unread', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mark as Unread' })).toBeVisible();
  });

  test('at 375px site search with results and the docs page Code tab do not scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await page.goto('/iframe.html?id=cases--site-search-dialog&viewMode=story');
    await page.getByRole('banner').getByRole('button', { name: 'Search' }).click();
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await dialog.getByRole('combobox').fill('tab');
    await expect(dialog.getByRole('group', { name: 'Components' })).toBeVisible();
    expect(await wide()).toBe(false);
    await page.goto('/iframe.html?id=cases--docs-component-page-reference&viewMode=story');
    await page.getByRole('tab', { name: 'Code' }).click();
    await expect(page.getByRole('region', { name: 'Tag example' })).toBeVisible();
    expect(await wide()).toBe(false);
  });

  test('a hero with a long headline at 375px: one h1, every word inside the column, nothing scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-pageheader--long-headline-hero&viewMode=story');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveCount(1);
    const box = await h1.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(wide).toBe(false);
    for (const name of ['Sign Up', 'See How It Works']) {
      const b = await page.getByRole('link', { name }).boundingBox();
      expect(b!.x + b!.width).toBeLessThanOrEqual(375);
    }
  });

  test('dashboard numbers first at 1024px: every StatTile value is on one line', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto('/iframe.html?id=cases--dashboard-numbers-first&viewMode=story');
    const values = page.locator('dl dd > span.font-mono');
    await expect(values.first()).toBeVisible();
    expect(await values.count()).toBe(4);
    const lines = await values.evaluateAll((spans) =>
      spans.map((s) => ({ text: s.textContent, lines: Math.round(s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).lineHeight)) })),
    );
    for (const v of lines) expect(v.lines, v.text ?? '').toBe(1);
    await expect(page.getByText('2 h 24 min')).toBeVisible();
  });

  test('upgrade prompt inline: the limit meter is described by the notice while it shows', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--upgrade-prompt-inline&viewMode=story');
    const meter = page.getByRole('meter', { name: 'AI agent responses' });
    await expect(meter).toHaveAccessibleDescription(/You've used all 50 AI agent responses this month/);
    await page.getByRole('button', { name: 'Not Now' }).click();
    await expect(meter).toHaveAccessibleDescription('');
  });

  test('plan picker: Upgrade to Pro opens the confirm with its words, and Cancel closes it and returns focus to the Button', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--plan-picker-cards&viewMode=story');
    const upgrade = page.getByRole('button', { name: 'Upgrade to Pro', exact: true });
    await expect(page.getByText('Current plan', { exact: true })).toBeVisible();
    await upgrade.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Upgrade to Pro' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('You pay $12.00 today for the 15 days left in November, then $24.00 each month.')).toBeVisible();
    const buttons = dialog.getByRole('button');
    await expect(buttons.filter({ hasText: /^(Cancel|Upgrade to Pro)$/ })).toHaveText(['Cancel', 'Upgrade to Pro']);
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(upgrade).toBeFocused();
  });

  test('plan picker: Downgrade to Free says when it starts, and Cancel returns focus to the Button', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--plan-picker-list&viewMode=story');
    const downgrade = page.getByRole('button', { name: 'Downgrade to Free', exact: true });
    await downgrade.click();
    const dialog = page.getByRole('dialog', { name: 'Downgrade to Free' });
    await expect(dialog.getByText('Pro stays on until Dec 1, 2026.', { exact: false })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(downgrade).toBeFocused();
  });

  test('usage meters: a meter at its limit says Limit reached, the upgrade notice follows with Not Now first, and Not Now keeps the words', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--usage-meters-meters&viewMode=story');
    const meter = page.getByRole('meter', { name: 'AI agent responses' });
    await expect(meter).toHaveAttribute('aria-valuetext', '50 of 50 responses, at the limit');
    await expect(meter.getByText('Limit reached')).toBeVisible();
    await expect(page.getByText("You've used all 50 AI agent responses this month. They start again on Dec 1.")).toBeVisible();
    await expect(page.getByRole('button').filter({ hasText: /^(Not Now|Upgrade to Pro)$/ })).toHaveText(['Not Now', 'Upgrade to Pro']);
    await page.getByRole('button', { name: 'Not Now' }).click();
    await expect(page.getByText("You've used all 50 AI agent responses this month.")).toHaveCount(0);
    await expect(meter.getByText('Limit reached')).toBeVisible();
  });

  test('usage meters: a meter over its limit fills the bar, says over the limit and Limit reached, and the notice shows', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--usage-meters-by-person&viewMode=story');
    const meter = page.getByRole('meter', { name: 'AI agent responses' });
    await expect(meter).toHaveAttribute('aria-valuetext', '53 of 50 responses, over the limit');
    await expect(meter).toHaveAttribute('aria-valuenow', '50');
    await expect(meter).toHaveAttribute('aria-valuemax', '50');
    await expect(meter.getByText('Limit reached')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Upgrade to Pro' })).toBeVisible();
    const rows = page.getByRole('table', { name: 'Responses by person' }).getByRole('row');
    await expect(rows.nth(1)).toContainText('Dana Lee');
    await expect(rows.nth(1)).toContainText('21');
  });

  test('usage meters: a spend cap saves with one Button, and a cap under the spend says Limit reached and what is paused', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--usage-meters-with-cap&viewMode=story');
    const save = page.getByRole('button', { name: 'Save' });
    await expect(save).toBeDisabled();
    await page.getByLabel('Monthly spend cap (USD)').fill('18');
    await expect(save).toBeEnabled();
    await save.click();
    await expect(save).toHaveText('Save');
    await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();
    const meter = page.getByRole('meter', { name: 'Spend this month' });
    await expect(meter).toHaveAttribute('aria-valuetext', '$18.40 of $18.00, over the limit');
    await expect(meter.getByText('Limit reached')).toBeVisible();
    await expect(page.getByText('AI agent responses are paused.', { exact: false })).toBeVisible();
  });

  test('payment method: Remove asks in a small Modal, Cancel returns focus to Remove, and no card field is on the page', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--payment-method-on-file&viewMode=story');
    await expect(page.getByText('Visa ending in 4821', { exact: true })).toBeVisible();
    await expect(page.getByText('Expires 08/28')).toBeVisible();
    await expect(page.getByRole('textbox')).toHaveCount(0);
    const remove = page.getByRole('button', { name: 'Remove Visa ending in 4821' });
    await remove.click();
    const dialog = page.getByRole('dialog', { name: 'Remove Card' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('This removes Visa ending in 4821 from Acme. Your plan and invoices are not changed.')).toBeVisible();
    const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true });
    await expect(cancel).toBeFocused();
    await cancel.click();
    await expect(dialog).toHaveCount(0);
    await expect(remove).toBeFocused();
  });

  test('payment method: after Remove the empty state shows and focus is on Add Payment Method', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--payment-method-on-file&viewMode=story');
    await page.getByRole('button', { name: 'Remove Visa ending in 4821' }).click();
    const dialog = page.getByRole('dialog', { name: 'Remove Card' });
    await dialog.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText('No payment method.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Add payment method, opens in a new tab' })).toBeFocused();
  });

  test('document card: Open opens the pane and focuses its title, again brings it forward, Close returns focus to the card', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--artifact-card-card&viewMode=story');
    const card = page.getByRole('button', { name: /^Launch plan for March 3, Document/ });
    const pane = page.getByRole('complementary', { name: 'Launch plan for March 3' });
    await card.click();
    const title = pane.getByRole('heading', { name: 'Launch plan for March 3' });
    await expect(title).toBeFocused();
    await card.focus();
    await page.keyboard.press('Enter');
    await expect(title).toBeFocused();
    await expect(pane).toHaveCount(1);
    await pane.getByRole('button', { name: 'Close Launch plan for March 3' }).click();
    await expect(pane).toHaveCount(0);
    await expect(card).toBeFocused();
  });

  test('site header with sections: the tabs are in the bar, and a tab changes the page', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--site-header-sections&viewMode=story');
    await expect(page.getByRole('banner').getByRole('tab', { name: 'API' })).toBeVisible();
    await expect(page.getByRole('banner').getByRole('button', { name: 'Menu' })).toHaveCount(0);
    await page.getByRole('tab', { name: 'API' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('API reference');
  });

  test('menu on a phone, sections: tabs, a page closes it, focus returns, reopening shows the current page, widening closes it', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--mobile-menu-sections&viewMode=story');
    const menu = page.getByRole('button', { name: 'Menu' });
    await menu.click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer.getByRole('tab', { name: 'Guides' })).toHaveAttribute('aria-selected', 'true');
    await drawer.getByRole('tab', { name: 'API' }).click();
    await drawer.getByRole('link', { name: 'Endpoints' }).click();
    await expect(drawer).toHaveCount(0);
    await expect(menu).toBeFocused();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Endpoints');
    await menu.click();
    await expect(drawer.getByRole('tab', { name: 'API' })).toHaveAttribute('aria-selected', 'true');
    await expect(drawer.getByRole('link', { name: 'Endpoints' })).toHaveAttribute('aria-current', 'page');
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(drawer).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
  });

  test('menu on a phone, links: Log In is in the Drawer after the links, and choosing it closes the Drawer', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--mobile-menu-links&viewMode=story');
    await page.getByRole('button', { name: 'Menu' }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    const order = await drawer.getByRole('link').allTextContents();
    expect(order).toEqual(['Features', 'Pricing', 'Docs', 'Log In']);
    await drawer.getByRole('link', { name: 'Log In' }).click();
    await expect(drawer).toHaveCount(0);
  });

  test('theme switcher menu: named for the current choice, radio items, focus returns, arrows move', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--theme-switcher-menu&viewMode=story');
    const button = page.getByRole('button', { name: 'Theme: System' });
    await expect(button).toHaveAttribute('aria-haspopup', 'menu');
    await button.click();
    await expect(page.getByRole('menuitemradio', { name: 'System' })).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('menuitemradio', { name: 'Dark' }).click();
    await expect(page.getByRole('menu')).toHaveCount(0);
    const dark = page.getByRole('button', { name: 'Theme: Dark' });
    await expect(dark).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    const focused = await page.evaluate(() => document.activeElement?.textContent);
    await page.keyboard.press('ArrowDown');
    expect(await page.evaluate(() => document.activeElement?.textContent)).not.toBe(focused);
    await page.keyboard.press('ArrowUp');
    expect(await page.evaluate(() => document.activeElement?.textContent)).toBe(focused);
  });

  test('theme switcher segmented: arrow keys change the choice and show nothing', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--theme-switcher-segmented&viewMode=story');
    const group = page.getByRole('radiogroup', { name: 'Theme' });
    await group.getByRole('radio', { name: 'System' }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(group.getByRole('radio', { name: 'Dark' })).toBeChecked();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(page.getByRole('status')).toHaveCount(0);
  });

  test('on this page at 1440px: six links, the first current, and a #hash load lands below the header', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/iframe.html?id=cases--on-this-page-aside&viewMode=story');
    const nav = page.getByRole('navigation', { name: 'On this page' });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole('link')).toHaveCount(6);
    await expect(nav.getByRole('link').first()).toHaveAttribute('aria-current', 'location');
    await page.goto('/iframe.html?id=cases--on-this-page-aside&viewMode=story#on-this-page-limits');
    await expect(page.getByRole('navigation', { name: 'On this page' })).toBeVisible();
    await page.waitForTimeout(400);
    const { top, bottom } = await page.evaluate(() => ({
      top: document.getElementById('on-this-page-limits')!.getBoundingClientRect().top,
      bottom: document.querySelector('header')!.getBoundingClientRect().bottom,
    }));
    expect(top).toBeGreaterThanOrEqual(bottom - 1);
    // The margin is what puts it there: the header's height, on level 2 and 3 headings with an id
    const margin = await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('on-this-page-sharing')!).scrollMarginTop));
    expect(margin).toBeCloseTo(bottom, 0);
  });
});

test.describe('Onboarding case', () => {
  const heading = (page: Page, name: string) => page.getByRole('heading', { level: 1, name });

  test('Back keeps the typed workspace name and focus moves to each step heading', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--onboarding-steps&viewMode=story');
    await expect(page.getByText('Step 1 of 3')).toBeVisible();
    // Continue is never disabled: an empty name shows its error on submit
    const cont = page.getByRole('button', { name: 'Continue' });
    await expect(cont).toBeEnabled();
    await cont.click();
    await expect(page.getByText('Enter a name for your workspace.')).toBeVisible();
    const name = page.getByLabel('Workspace name');
    await name.fill('Acme Design');
    await cont.click();
    await expect(heading(page, 'Invite your team')).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('Step 2 of 3')).toBeVisible();
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(heading(page, 'Name your workspace')).toBeFocused();
    await expect(page.getByLabel('Workspace name')).toHaveValue('Acme Design');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading(page, 'Invite your team')).toBeFocused({ timeout: 3000 });
    await page.getByLabel('Email addresses').fill('ben@acme.example, omar@acme.example');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading(page, 'You are set')).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('Step 3 of 3')).toBeVisible();
    await expect(page.getByText('Invites went to 2 people.')).toBeVisible();
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(heading(page, 'Invite your team')).toBeFocused();
    await expect(page.getByLabel('Email addresses')).toHaveValue('ben@acme.example, omar@acme.example');
  });

  test('a failed step keeps its values and shows the error above the Buttons', async ({ page }) => {
    await page.goto('/iframe.html?id=onboarding--steps-probe&viewMode=story');
    await page.getByLabel('Workspace name').fill('Acme Design');
    const cont = page.getByRole('button', { name: 'Continue' });
    await cont.click();
    // The pressed Button is loading with its label, and stays focusable
    await expect(cont).toHaveAttribute('aria-busy', 'true');
    const alert = page.getByRole('alert').filter({ hasText: 'The workspace was not created. Try again.' });
    await expect(alert).toBeVisible({ timeout: 3000 });
    await expect(heading(page, 'Name your workspace')).toBeVisible();
    await expect(page.getByLabel('Workspace name')).toHaveValue('Acme Design');
    const alertBox = (await alert.boundingBox())!;
    const buttonBox = (await cont.boundingBox())!;
    expect(alertBox.y + alertBox.height).toBeLessThanOrEqual(buttonBox.y);
    // The request fails once, then goes through, and the next submit clears the old message
    await cont.click();
    await expect(heading(page, 'Invite your team')).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('The workspace was not created. Try again.')).toHaveCount(0);
  });

  test('Back and Continue again do not repeat a done step: no second workspace, no second invite', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--onboarding-steps&viewMode=story');
    await page.getByLabel('Workspace name').fill('Acme Design');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading(page, 'Invite your team')).toBeFocused({ timeout: 3000 });
    // The workspace exists: Back, then Continue with the same name goes on at once, with no request
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading(page, 'Invite your team')).toBeFocused({ timeout: 300 });
    await page.getByLabel('Email addresses').fill('ben@acme.example, omar@acme.example');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading(page, 'You are set')).toBeFocused({ timeout: 3000 });
    // The same addresses again send nothing
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading(page, 'You are set')).toBeFocused({ timeout: 300 });
    await expect(page.getByText('Invites went to 2 people.')).toBeVisible();
    // A new address is the only one sent
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByLabel('Email addresses').fill('ben@acme.example, omar@acme.example, mia@acme.example');
    const cont = page.getByRole('button', { name: 'Continue' });
    await cont.click();
    await expect(cont).toHaveAttribute('aria-busy', 'true');
    await expect(heading(page, 'You are set')).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('Invites went to 3 people.')).toBeVisible();
    // A changed name is a rename, sent as a request
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByLabel('Workspace name').fill('Acme Studio');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('button', { name: 'Continue' })).toHaveAttribute('aria-busy', 'true');
    await expect(heading(page, 'Invite your team')).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('Invite the people you work with to Acme Studio.')).toBeVisible();
  });

  test('Skip for Now after Back keeps the invites already sent', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--onboarding-steps&viewMode=story');
    await page.getByLabel('Workspace name').fill('Acme Design');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading(page, 'Invite your team')).toBeFocused({ timeout: 3000 });
    await page.getByLabel('Email addresses').fill('ben@acme.example, omar@acme.example');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading(page, 'You are set')).toBeFocused({ timeout: 3000 });
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Skip for Now' }).click();
    await expect(heading(page, 'You are set')).toBeFocused({ timeout: 300 });
    await expect(page.getByText('Invites went to 2 people.')).toBeVisible();
    await expect(page.getByText(/No invites were sent/)).toHaveCount(0);
  });

  test('Skip for Now goes on without sending', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--onboarding-steps&viewMode=story');
    await page.getByLabel('Workspace name').fill('Acme Design');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading(page, 'Invite your team')).toBeFocused({ timeout: 3000 });
    await page.getByLabel('Email addresses').fill('ben@acme.example');
    const skip = page.getByRole('button', { name: 'Skip for Now' });
    await skip.click();
    // Nothing is sent, so the step changes at once with no request
    await expect(heading(page, 'You are set')).toBeFocused({ timeout: 500 });
    await expect(page.getByText('No invites were sent. You can invite your team later in Settings, under Members.')).toBeVisible();
    await expect(page.getByText(/Invites went to/)).toHaveCount(0);
  });
});

test.describe('Ask page case', () => {
  test('the next question shows the progress row with Stop, then an answer that found nothing; Stop says it stopped', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--ask-page-answered&viewMode=story');
    const box = page.getByRole('textbox', { name: 'Ask Acme Agent' });
    await box.fill('What is the launch budget?');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Looking in the docs, chats and tasks of all 3 of your workspaces')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
    await expect(page.getByText('I found nothing about this in the docs, chats and tasks of all 3 of your workspaces. Try other words, or change where I look.')).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('button', { name: 'Stop' })).toHaveCount(0);

    await box.fill('Who signs off the launch?');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Stop' }).click();
    await expect(page.getByText('Stopped. Nothing was changed.')).toBeVisible({ timeout: 3000 });
    await expect(box).toBeFocused();
  });
});

test.describe('Chart case', () => {
  test('a month of lines at 375px labels four days, none of them cut', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--chart-lines&viewMode=story');
    const plot = page.getByRole('group', { name: 'Opened and done this month' });
    await plot.waitFor();
    const labels = await plot.locator('span[title]').evaluateAll((els) => els.map((el) => ({ text: el.textContent, cut: el.scrollWidth > el.clientWidth })));
    expect(labels.map((l) => l.text)).toEqual(['Oct 18', 'Oct 26', 'Nov 3', 'Nov 16']);
    expect(labels.filter((l) => l.cut)).toEqual([]);
  });
});

test.describe('Skeleton and Progress motion', () => {
  const animationName = (page: Page, selector: string) =>
    page.locator(selector).first().evaluate((el) => getComputedStyle(el).animationName);

  test('the skeleton pulses, and stops under reduced motion', async ({ page }) => {
    await page.goto('/iframe.html?id=components-skeleton--default&viewMode=story');
    await page.locator('[aria-hidden="true"] .animate-pulse').first().waitFor();
    expect(await animationName(page, '.animate-pulse')).toBe('pulse');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await animationName(page, '.animate-pulse')).toBe('none');
  });

  test('a skeleton with a label is one status and nothing else is read', async ({ page }) => {
    await page.goto('/iframe.html?id=components-skeleton--default&viewMode=story');
    await expect(page.getByRole('status')).toHaveCount(1);
    await expect(page.getByRole('status')).toHaveText('Loading invoices');
    await expect(page.locator('[aria-hidden="true"] .animate-pulse')).toHaveCount(1);
  });

  test('the meter bar does not animate its width under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/iframe.html?id=components-progress--default&viewMode=story');
    const bar = page.getByRole('meter', { name: 'Responses' }).locator('div.h-full');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    expect(await bar.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe('width');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await bar.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe('none');
  });

  test('the Levels story names four meters and the no-limit story has none', async ({ page }) => {
    await page.goto('/iframe.html?id=components-progress--levels&viewMode=story');
    await expect(page.getByRole('meter')).toHaveCount(4);
    await expect(page.getByRole('meter').nth(3)).toHaveAttribute('aria-valuetext', '1,240 of 1,000 responses, over the limit');
    await page.goto('/iframe.html?id=components-progress--no-limit&viewMode=story');
    await expect(page.getByText('340 responses, no limit')).toBeVisible();
    await expect(page.getByRole('meter')).toHaveCount(0);
  });
});

test.describe('StatTile, Pagination and named tables', () => {
  const noSideways = (page: Page) =>
    page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

  test('four tiles at their widest numbers sit two across at 375px and do not overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-stattile--row-phone&viewMode=story');
    const tiles = page.locator('dl');
    await expect(tiles).toHaveCount(4);
    expect(await noSideways(page)).toBe(true);
    const boxes = await tiles.evaluateAll((els) => els.map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, scroll: el.scrollWidth, client: el.clientWidth };
    }));
    for (const b of boxes) {
      expect(b.right).toBeLessThanOrEqual(375);
      expect(b.scroll).toBeLessThanOrEqual(b.client);
    }
    // Two across: the first two share a row, the third starts a new one
    expect(boxes[1].top).toBe(boxes[0].top);
    expect(boxes[2].top).toBeGreaterThan(boxes[0].top);
  });

  test('a tile reads its exact number to a screen reader and is not colored', async ({ page }) => {
    await page.goto('/iframe.html?id=components-stattile--states&viewMode=story');
    const huge = page.locator('#stattile-states-huge');
    await expect(huge).toContainText('1,234,567');
    await expect(huge.locator('[aria-hidden="true"]').first()).toHaveText('1.2M');
    await expect(page.locator('#stattile-states-loading')).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('#stattile-states-nodata')).toContainText('No data yet');
    await expect(page.locator('#stattile-states-new')).toContainText('New this week');
  });

  test('a data table at 375px scrolls inside its named region, by keyboard, with one sorted column', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-table--scrolls&viewMode=story');
    const region = page.getByRole('region', { name: 'Team members' });
    await expect(region).toBeVisible();
    expect(await noSideways(page)).toBe(true);
    expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    // Tab reaches the region, and the arrow keys scroll it
    await page.keyboard.press('Tab');
    await expect(region).toBeFocused();
    expect(await region.evaluate((el) => el.scrollLeft)).toBe(0);
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(await noSideways(page)).toBe(true);
    // The table has the same name; exactly one header carries aria-sort; the sort Button is named by its label alone
    await expect(page.getByRole('table', { name: 'Team members' })).toHaveCount(1);
    await expect(page.locator('[role="columnheader"][aria-sort]')).toHaveCount(1);
    const header = page.getByRole('columnheader', { name: 'Name' });
    await expect(header).toHaveAttribute('aria-sort', 'ascending');
    const sortButton = page.getByRole('button', { name: 'Name', exact: true });
    await expect(sortButton).toHaveCount(1);
    await sortButton.click();
    await expect(header).toHaveAttribute('aria-sort', 'descending');
    await expect(page.locator('[role="columnheader"][aria-sort]')).toHaveCount(1);
  });

  const paginationProbe = async (page: Page, args: string) => {
    await page.goto(`/iframe.html?id=components-pagination--probe&viewMode=story&args=${args}`);
    await page.getByRole('navigation', { name: 'Pages' }).waitFor();
  };

  test('Pagination with 500 pages says Page 1 of 500 in a polite live region, and one page renders nothing', async ({ page }) => {
    await paginationProbe(page, 'page:1;pageCount:500');
    await expect(page.getByText('Page 1 of 500')).toHaveAttribute('aria-live', 'polite');
    await expect(page.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    await page.goto('/iframe.html?id=components-pagination--probe&viewMode=story&args=page:1;pageCount:1');
    await expect(page.getByRole('button', { name: 'Before' })).toBeVisible();
    await expect(page.getByRole('navigation')).toHaveCount(0);
  });

  test('reaching the last page with Next moves focus to Previous, and the first with Previous moves it to Next', async ({ page }) => {
    await paginationProbe(page, 'page:2;pageCount:3');
    const next = page.getByRole('button', { name: 'Next page' });
    const previous = page.getByRole('button', { name: 'Previous page' });
    await next.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Page 3 of 3')).toBeVisible();
    await expect(next).toBeDisabled();
    await expect(previous).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Page 2 of 3')).toBeVisible();
    await expect(previous).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Page 1 of 3')).toBeVisible();
    await expect(previous).toBeDisabled();
    await expect(next).toBeFocused();
  });

  test('a filter that leaves 3 pages while on page 7 asks for page 3', async ({ page }) => {
    await paginationProbe(page, 'page:7;pageCount:3');
    await expect(page.getByTestId('calls')).toHaveText('3');
    await expect(page.getByText('Page 3 of 3')).toBeVisible();
  });

  const probeTop = (page: Page) =>
    page.locator('#pagination-probe-table').evaluate((el) => Math.round(el.getBoundingClientRect().top));

  test('a press scrolls the target to the top at once under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/iframe.html?id=components-pagination--scroll-probe&viewMode=story');
    expect(await probeTop(page)).toBeGreaterThan(1000);
    await page.getByRole('button', { name: 'Next page' }).click();
    // One frame later, not a poll: a smooth scroll would still be far away
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve(null))));
    expect(await probeTop(page)).toBeLessThan(5);
  });

  test('without reduced motion the smooth scroll ends with the target at the top', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/iframe.html?id=components-pagination--scroll-probe&viewMode=story');
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect.poll(() => probeTop(page)).toBeLessThan(5);
  });

  test('a page set from outside, a clamp and an out-of-range first render do not scroll', async ({ page }) => {
    await page.goto('/iframe.html?id=components-pagination--scroll-probe&viewMode=story&args=page:4;pageCount:5');
    await page.getByRole('button', { name: 'Reset page' }).click();
    await expect(page.getByText('Page 1 of 5')).toBeVisible();
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect.poll(() => probeTop(page)).toBeLessThan(5);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: 'Fewer pages' }).click();
    await expect(page.getByText('Page 2 of 2')).toBeVisible();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.getByRole('button', { name: 'Reset page' }).click();
    await expect(page.getByText('Page 1 of 2')).toBeVisible();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    // Mounted with a page past the count: it clamps to the last page and stays put
    await page.goto('/iframe.html?id=components-pagination--scroll-probe&viewMode=story&args=page:9;pageCount:5');
    await expect(page.getByText('Page 5 of 5')).toBeVisible();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('data table page: a sortable column flips aria-sort and focus stays on its Button', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--data-table-page-all-rows&viewMode=story');
    const sorted = page.locator('[role="columnheader"][aria-sort]');
    await expect(sorted).toHaveCount(1);
    await expect(page.getByRole('columnheader', { name: 'Date' })).toHaveAttribute('aria-sort', 'descending');
    const customer = page.getByRole('button', { name: 'Customer', exact: true });
    await customer.click();
    await expect(page.getByRole('columnheader', { name: 'Customer' })).toHaveAttribute('aria-sort', 'ascending');
    await expect(sorted).toHaveCount(1);
    await expect(customer).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('columnheader', { name: 'Customer' })).toHaveAttribute('aria-sort', 'descending');
    await expect(sorted).toHaveCount(1);
    await expect(customer).toBeFocused();
  });

  test('data table page: Next moves to page 2, the live text updates, focus stays on Next, and a sort goes back to page 1', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--data-table-page-paged&viewMode=story');
    await expect(page.getByText('290 invoices')).toBeVisible();
    await expect(page.getByText('Page 1 of 12')).toHaveAttribute('aria-live', 'polite');
    const next = page.getByRole('button', { name: 'Next page' });
    await next.click();
    await expect(page.getByText('Page 2 of 12')).toBeVisible();
    await expect(next).toBeFocused();
    // The header and the pager stay while the page loads, and the rows come back
    await expect(page.getByRole('columnheader', { name: 'Customer' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'INV-1265', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Customer', exact: true }).click();
    await expect(page.getByText('Page 1 of 12')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Customer' })).toHaveAttribute('aria-sort', 'ascending');
    await expect(page.locator('[role="columnheader"][aria-sort]')).toHaveCount(1);
  });

  test('data table page: Try Again stays on screen, loading, with its label, while it asks again', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--data-table-page-paged&viewMode=story');
    const next = page.getByRole('button', { name: 'Next page' });
    await next.click();
    await expect(page.getByText('Page 2 of 12')).toBeVisible();
    await expect(page.getByRole('cell', { name: 'INV-1265', exact: true })).toBeVisible();
    await next.click();
    const retry = page.getByRole('button', { name: 'Try Again' });
    await expect(retry).toBeVisible();
    await retry.focus();
    await page.keyboard.press('Enter');
    await expect(retry).toHaveAttribute('aria-disabled', 'true');
    await expect(retry).toBeFocused();
    await expect(retry).toBeVisible();
    await expect(retry).toHaveText('Try Again');
    await expect(page.getByRole('cell', { name: 'INV-1240', exact: true })).toBeVisible();
    await expect(retry).toHaveCount(0);
  });

  test('data table page at 375px scrolls inside its named region, never the page', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--data-table-page-paged&viewMode=story');
    const region = page.getByRole('region', { name: 'Invoices' });
    await expect(region).toBeVisible();
    expect(await noSideways(page)).toBe(true);
    expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await region.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(await noSideways(page)).toBe(true);
  });

  test('the compact Pagination is tiny named arrows and 2 of 5', async ({ page }) => {
    await page.goto('/iframe.html?id=components-pagination--compact&viewMode=story');
    await expect(page.getByRole('navigation', { name: 'Invoice pages' })).toBeVisible();
    await expect(page.getByText('2 of 5')).toBeVisible();
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByText('3 of 5')).toBeVisible();
  });
});

test.describe('Modal header on a phone', () => {
  // The 2.20.0 known issue: at 375 the header did not wrap and cut 'Downgrade to Free' off
  test('at 375px the downgrade confirm shows the whole Downgrade to Free Button inside the dialog, and nothing scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    // No open transition, so the panel is measured at its full size
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/iframe.html?id=cases--plan-change-confirm-downgrade&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Downgrade to Free' });
    await expect(dialog).toBeVisible();
    const button = dialog.getByRole('button', { name: 'Downgrade to Free' });
    const d = (await dialog.boundingBox())!;
    const b = (await button.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(d.x);
    expect(b.x + b.width).toBeLessThanOrEqual(d.x + d.width);
    // The actions sit on their own line under the title, at the end
    const title = (await dialog.getByRole('heading', { name: 'Downgrade to Free' }).boundingBox())!;
    expect(b.y).toBeGreaterThanOrEqual(title.y + title.height);
    expect(Math.round(d.x + d.width - (b.x + b.width))).toBe(24);
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });

  test('from sm up the title and the actions share one line', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/iframe.html?id=cases--plan-change-confirm-downgrade&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Downgrade to Free' });
    const title = (await dialog.getByRole('heading', { name: 'Downgrade to Free' }).boundingBox())!;
    const b = (await dialog.getByRole('button', { name: 'Downgrade to Free' }).boundingBox())!;
    expect(b.y).toBeLessThan(title.y + title.height);
  });
});

test.describe('Lightbox', () => {
  const viewer = (page: Page) => page.getByRole('dialog', { name: 'Image viewer' });

  test('steps with the arrows and the keys without wrapping, focus moves off a Button that an end disables, and Escape gives focus back to the thumbnail', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--gallery&viewMode=story');
    const thumb = page.getByRole('button', { name: 'Open image: A laptop on a wooden desk, its screen blue' });
    await thumb.click();
    const dialog = viewer(page);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Hero option B' })).toBeVisible();
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    const previous = dialog.getByRole('button', { name: 'Previous image' });
    const next = dialog.getByRole('button', { name: 'Next image' });
    await next.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByText('3 of 3', { exact: true })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'The same hillside at dusk, the sun low on the left' })).toBeVisible();
    await expect(next).toBeDisabled();
    await expect(previous).toBeFocused();
    // No wrap: ArrowRight at the last image does nothing and keeps focus
    await page.keyboard.press('ArrowRight');
    await expect(dialog.getByText('3 of 3', { exact: true })).toBeVisible();
    await expect(previous).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    await expect(previous).toBeDisabled();
    await expect(next).toBeFocused();
    // ArrowLeft at the first image does nothing and keeps focus
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    await expect(next).toBeFocused();
    await expect(dialog.locator('figcaption')).toHaveText('Hero option A');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(thumb).toBeFocused();
  });

  test('the backdrop and Close close it and give focus back', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--gallery&viewMode=story');
    const thumb = page.getByRole('button', { name: /^Open image: A green hillside/ });
    await thumb.click();
    await expect(viewer(page)).toBeVisible();
    await page.mouse.click(3, 3);
    await expect(viewer(page)).toBeHidden();
    await expect(thumb).toBeFocused();
    await thumb.click();
    await viewer(page).getByRole('button', { name: 'Close' }).click();
    await expect(viewer(page)).toBeHidden();
    await expect(thumb).toBeFocused();
  });

  test('a 40px swipe on touch steps, a shorter one or a mouse drag does not', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--gallery&viewMode=story');
    await page.getByRole('button', { name: /^Open image: A green hillside/ }).click();
    const dialog = viewer(page);
    const frame = dialog.locator('figure');
    // Held still before it ends, so the distance counts and not the speed
    const swipe = (dx: number, type: 'touch' | 'mouse' = 'touch') => fingerSwipe(frame, { dx, type, pause: 150 });
    await swipe(-30);
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    await swipe(-60, 'mouse');
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    await swipe(-40);
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await swipe(45);
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    // No wrap from the first image
    await swipe(60);
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
  });

  test('one image shows no arrows and no 1 of 1, and ArrowLeft keeps focus', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--one&viewMode=story');
    const dialog = viewer(page);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Hero option A' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: /image$/ })).toHaveCount(0);
    await expect(dialog.getByText(/of 1/)).toHaveCount(0);
    const close = dialog.getByRole('button', { name: 'Close' });
    await expect(close).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(close).toBeFocused();
    await expect(dialog.getByRole('img', { name: /A green hillside/ })).toBeVisible();
  });

  test('a failed image shows its message and alt text in its place, and the arrows still work', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--broken&viewMode=story');
    const dialog = viewer(page);
    await expect(dialog.getByText('This image could not be loaded.')).toBeVisible();
    // The title is the alt text too, as there is no caption
    await expect(dialog.locator('p', { hasText: 'The launch checklist pinned to a board' })).toBeVisible();
    await expect(dialog.locator('img')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Next image' }).click();
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await expect(dialog.getByRole('img', { name: /A green hillside/ })).toBeVisible();
    await expect(dialog.getByText('This image could not be loaded.')).toHaveCount(0);
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    await expect(dialog.getByText('This image could not be loaded.')).toBeVisible();
  });

  test('a thumbnail whose image fails shows Image not loaded at the same size and still opens the viewer', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--broken-thumbnail&viewMode=story');
    const thumb = page.getByRole('button', { name: 'Open image: The launch checklist pinned to a board' });
    await expect(thumb.getByText('Image not loaded', { exact: true })).toBeVisible();
    await expect(thumb.locator('img')).toHaveCount(0);
    const good = page.getByRole('button', { name: /^Open image: A green hillside/ });
    const size = async (l: typeof thumb) => {
      const b = (await l.boundingBox())!;
      return { width: b.width, height: b.height, y: b.y };
    };
    await expect(good.locator('img')).toBeVisible();
    expect(await size(thumb)).toEqual(await size(good));
    await thumb.focus();
    await page.keyboard.press('Enter');
    const dialog = viewer(page);
    await expect(dialog.getByText('This image could not be loaded.')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(thumb).toBeFocused();

    await page.setViewportSize({ width: 375, height: 812 });
    const box = (await thumb.boundingBox())!;
    const text = (await thumb.getByText('Image not loaded', { exact: true }).boundingBox())!;
    expect(text.x).toBeGreaterThanOrEqual(box.x);
    expect(text.y).toBeGreaterThanOrEqual(box.y);
    expect(text.x + text.width).toBeLessThanOrEqual(box.x + box.width);
    expect(text.y + text.height).toBeLessThanOrEqual(box.y + box.height);
    expect(await size(thumb)).toEqual(await size(good));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });

  test('a thumbnail whose image failed before hydration shows the tile', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.goto('/iframe.html?id=components-lightbox--thumbnail-hydrate-probe&viewMode=story');
    const thumb = page.getByRole('button', { name: 'Open image: The launch checklist pinned to a board' });
    await expect(thumb.getByText('Image not loaded', { exact: true })).toBeVisible();
    await expect(thumb.locator('img')).toHaveCount(0);
    expect(errors.filter((e) => /hydrat/i.test(e))).toEqual([]);
  });

  test('a good thumbnail never shows the tile, even where decode() rejects and the image has no natural size', async ({ page }) => {
    // Act as an engine that reports a size-less SVG as 0 wide and rejects decode() for it
    await page.addInitScript(() => {
      HTMLImageElement.prototype.decode = () => Promise.reject(new Error('decode'));
      Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', { get: () => 0 });
    });
    await page.goto('/iframe.html?id=components-lightbox--thumbnail-hydrate-good-probe&viewMode=story');
    const thumb = page.getByRole('button', { name: /^Open image: A green hillside/ });
    await expect(thumb.locator('img')).toBeVisible();
    // The probe load settles well within this
    await page.waitForTimeout(500);
    await expect(thumb.getByText('Image not loaded', { exact: true })).toHaveCount(0);
    await expect(thumb.locator('img')).toBeVisible();
    // A broken one under the same engine still shows the tile
    await page.goto('/iframe.html?id=components-lightbox--thumbnail-hydrate-probe&viewMode=story');
    const broken = page.getByRole('button', { name: 'Open image: The launch checklist pinned to a board' });
    await expect(broken.getByText('Image not loaded', { exact: true })).toBeVisible();
    // The probe image is never put in the page
    expect(await page.locator('img').count()).toBe(0);
  });

  const videoName = 'A ball rolls along the foot of a green hillside';
  // Opens the WithVideo story on the video, the second of three items
  const openVideo = async (page: Page) => {
    await page.goto('/iframe.html?id=components-lightbox--with-video&viewMode=story');
    const thumb = page.getByRole('button', { name: `Play video: ${videoName}` });
    await thumb.click();
    const dialog = viewer(page);
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    const video = dialog.locator('video');
    await expect(video).toBeVisible();
    return { thumb, dialog, video };
  };
  // Counts pause() calls on any video, so a test can tell the viewer paused it and not only the browser
  const countPauses = (page: Page) =>
    page.addInitScript(() => {
      const w = window as unknown as { pauses: number };
      w.pauses = 0;
      const pause = HTMLMediaElement.prototype.pause;
      HTMLMediaElement.prototype.pause = function () {
        w.pauses++;
        return pause.call(this);
      };
    });
  const play = (video: ReturnType<Page['locator']>) =>
    video.evaluate(async (v: HTMLVideoElement) => {
      await v.play();
      return v.paused;
    });

  test('arrow keys on the video are left to the video; on the buttons they step', async ({ page }) => {
    const { dialog, video } = await openVideo(page);
    await video.focus();
    await expect(video).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await expect(video).toBeFocused();
    // A swipe that starts on the video is left to the video too
    await video.evaluate((el) => {
      const opts = { bubbles: true, pointerType: 'touch', isPrimary: true, clientY: 300 };
      el.dispatchEvent(new PointerEvent('pointerdown', { ...opts, clientX: 300 }));
      el.dispatchEvent(new PointerEvent('pointerup', { ...opts, clientX: 200 }));
    });
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await dialog.getByRole('button', { name: 'Next image' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(dialog.getByText('3 of 3', { exact: true })).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    // Each step button is named after the item it steps to
    await expect(dialog.getByRole('button', { name: 'Next video' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Next image' })).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: 'Previous image' })).toBeDisabled();
  });

  test('a lone video is reached by Tab and Shift+Tab from Close', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--one-video-probe&viewMode=story');
    const dialog = viewer(page);
    const close = dialog.getByRole('button', { name: 'Close' });
    const video = dialog.locator('video');
    await expect(close).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(video).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(video).toBeFocused();
  });

  test('a video thumbnail whose poster fails shows the tile without the Play badge', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--broken-poster-probe&viewMode=story');
    const thumb = page.getByRole('button', { name: `Play video: ${videoName}` });
    await expect(thumb.getByText('Image not loaded', { exact: true })).toBeVisible();
    await expect(thumb.locator('img')).toHaveCount(0);
    await expect(thumb.locator('svg.lucide-play')).toHaveCount(0);
    await thumb.click();
    await expect(viewer(page).locator('video')).toBeVisible();
  });

  test('stepping away from or closing a playing video pauses it', async ({ page }) => {
    await countPauses(page);
    const { thumb, dialog, video } = await openVideo(page);
    expect(await play(video)).toBe(false);
    const handle = await video.elementHandle();
    await page.evaluate(() => ((window as unknown as { pauses: number }).pauses = 0));
    await dialog.getByRole('button', { name: 'Next image' }).click();
    await expect(dialog.getByText('3 of 3', { exact: true })).toBeVisible();
    expect(await handle!.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    expect(await page.evaluate(() => (window as unknown as { pauses: number }).pauses)).toBeGreaterThan(0);

    // The step button is named after its neighbour, here the video
    await dialog.getByRole('button', { name: 'Previous video' }).click();
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    expect(await play(video)).toBe(false);
    const again = await video.elementHandle();
    await page.evaluate(() => ((window as unknown as { pauses: number }).pauses = 0));
    // Paused at once, while the viewer is still fading out and the video is still in the page
    const closing = await again!.evaluate(async (v: HTMLVideoElement) => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise((r) => requestAnimationFrame(r));
      return { paused: v.paused, inPage: v.isConnected, pauses: (window as unknown as { pauses: number }).pauses };
    });
    expect(closing.inPage).toBe(true);
    expect(closing.paused).toBe(true);
    expect(closing.pauses).toBeGreaterThan(0);
    await expect(dialog).toBeHidden();
    await expect(thumb).toBeFocused();
  });

  test('the video does not start by itself and captions are on', async ({ page }) => {
    const { video } = await openVideo(page);
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.textTracks[0]?.mode)).toBe('showing');
    await page.waitForTimeout(500);
    const state = await video.evaluate((v: HTMLVideoElement) => ({
      paused: v.paused,
      time: v.currentTime,
      autoplay: v.autoplay,
      loop: v.loop,
      muted: v.muted,
      controls: v.controls,
      kind: v.textTracks[0]?.kind,
      tracks: v.textTracks.length,
    }));
    expect(state).toEqual({ paused: true, time: 0, autoplay: false, loop: false, muted: false, controls: true, kind: 'captions', tracks: 1 });
    await expect(page.getByLabel(videoName, { exact: true })).toBeVisible();
  });

  test('a video that fails says so and the arrows still work', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--broken-video-probe&viewMode=story');
    const dialog = viewer(page);
    await expect(dialog.getByText('This video could not be loaded.')).toBeVisible();
    await expect(dialog.locator('p', { hasText: videoName })).toBeVisible();
    await expect(dialog.locator('video')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Next image' }).click();
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await expect(dialog.getByText('This video could not be loaded.')).toHaveCount(0);
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('1 of 3', { exact: true })).toBeVisible();
    await expect(dialog.getByText('This video could not be loaded.')).toBeVisible();
  });

  test('Play video opens the viewer on the video and Escape gives focus back', async ({ page }) => {
    await page.goto('/iframe.html?id=components-lightbox--with-video&viewMode=story');
    const thumb = page.getByRole('button', { name: `Play video: ${videoName}` });
    await expect(thumb.locator('img')).toBeVisible();
    await thumb.focus();
    await page.keyboard.press('Enter');
    const dialog = viewer(page);
    await expect(dialog.getByRole('heading', { name: videoName })).toBeVisible();
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    await expect(dialog.getByLabel(videoName, { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(thumb).toBeFocused();
  });

  test('at 375px the viewer is the viewport less 16px and nothing scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/iframe.html?id=components-lightbox--one&viewMode=story');
    const box = (await viewer(page).boundingBox())!;
    expect(Math.round(box.width)).toBe(375 - 16);
    expect(Math.round(box.height)).toBe(812 - 16);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});

test.describe('SearchDialog', () => {
  const open = async (page: Page, args = '') => {
    await page.goto(`/iframe.html?id=components-searchdialog--probe&viewMode=story${args ? `&args=${args}` : ''}`);
    const dialog = page.getByRole('dialog', { name: 'Search' });
    const field = dialog.getByRole('combobox', { name: 'Search' });
    await expect(field).toBeFocused();
    return { dialog, field };
  };

  test('recent items show before typing; the arrows move the highlight and Enter follows the link', async ({ page }) => {
    const { dialog, field } = await open(page);
    await expect(dialog.getByRole('group', { name: 'Recent' })).toBeVisible();
    await expect(dialog.getByRole('option')).toHaveCount(3);
    await field.fill('plan');
    await expect(dialog.getByRole('status')).toHaveText('6 results');
    await expect(dialog.getByRole('listbox', { name: 'Results' })).toBeVisible();
    await expect(dialog.getByRole('group', { name: 'Docs' })).toBeVisible();
    const options = dialog.getByRole('option');
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowUp');
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowDown');
    const second = options.nth(1);
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(field).toHaveAttribute('aria-activedescendant', (await second.getAttribute('id'))!);
    await expect(field).toBeFocused();
    const href = (await second.getAttribute('href'))!;
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    expect(new URL(page.url()).hash).toBe(href);
  });

  test('Escape closes it and gives focus back to the Button that opened it', async ({ page }) => {
    const { dialog } = await open(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    const trigger = page.getByRole('button', { name: 'Search' });
    await trigger.click();
    await expect(dialog.getByRole('combobox', { name: 'Search' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  test('no results says the words and Clear Search puts focus back in the empty field', async ({ page }) => {
    const { dialog, field } = await open(page);
    await field.fill('x');
    await expect(dialog.getByText('No results for "x"', { exact: true }).first()).toBeVisible();
    await expect(dialog.getByRole('status')).toHaveText('No results for "x"');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    await dialog.getByRole('button', { name: 'Clear Search' }).click();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('');
    await expect(dialog.getByRole('group', { name: 'Recent' })).toBeVisible();
  });

  test('while a reply is slow the old results stay with aria-busy, and after 300 ms one polite status says Searching', async ({ page }) => {
    const { dialog, field } = await open(page, 'initialQuery:plan;delay:1500');
    await expect(dialog.getByRole('status')).toHaveText('6 results');
    await field.fill('pricing');
    // Before 300 ms the status keeps its words; the old results stay, busy
    await expect(dialog.getByRole('status')).toHaveText('6 results');
    await expect(dialog.getByRole('option', { name: /Hiring plan/ })).toBeVisible();
    await expect(dialog.locator('[aria-busy="true"]').getByRole('listbox')).toBeVisible();
    await expect(dialog.getByRole('status')).toHaveText('Searching');
    await expect(dialog.getByRole('status')).toHaveCount(1);
    await expect(dialog.getByRole('option', { name: /Hiring plan/ })).toBeVisible();
    await expect(dialog.getByRole('status')).toHaveText('1 result', { timeout: 3000 });
    await expect(dialog.locator('[aria-busy="true"]')).toHaveCount(0);
    await expect(dialog.getByRole('option', { name: /Hiring plan/ })).toHaveCount(0);
  });

  test('two groups may share an item id: Enter follows the highlighted one', async ({ page }) => {
    const { dialog, field } = await open(page);
    await field.fill('plan');
    await expect(dialog.getByRole('status')).toHaveText('6 results');
    const options = dialog.getByRole('option');
    const ids = await options.evaluateAll((els) => els.map((el) => el.id));
    expect(new Set(ids).size).toBe(6);
    for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowDown');
    const last = dialog.getByRole('group', { name: 'Channels' }).getByRole('option');
    await expect(last).toHaveAttribute('aria-selected', 'true');
    await expect(field).toHaveAttribute('aria-activedescendant', (await last.getAttribute('id'))!);
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    expect(new URL(page.url()).hash).toBe('#launch-channel');
  });

  test('from no results, typing never shows the old words while the next reply is due', async ({ page }) => {
    const { dialog, field } = await open(page, 'initialQuery:roadmap;delay:1500');
    const status = dialog.getByRole('status');
    await expect(status).toHaveText('No results for "roadmap"');
    await expect(status).toHaveClass(/sr-only/);
    // Record every moment the status shows words it held before 'Searching'
    await status.evaluate((el) => {
      const w = window as unknown as { shownOld: string[] };
      w.shownOld = [];
      const check = () => {
        if (!el.classList.contains('sr-only') && el.textContent !== 'Searching') w.shownOld.push(el.textContent ?? '');
      };
      new MutationObserver(check).observe(el, { attributes: true, childList: true, characterData: true, subtree: true });
    });
    await field.press('End');
    await page.keyboard.type('s');
    await expect(status).toHaveText('Searching');
    await expect(status).not.toHaveClass(/sr-only/);
    await expect(status).toHaveText('No results for "roadmaps"', { timeout: 3000 });
    expect(await page.evaluate(() => (window as unknown as { shownOld: string[] }).shownOld)).toEqual([]);
  });

  test('a reply for an older query is ignored', async ({ page }) => {
    const { dialog, field } = await open(page);
    // 'slow' takes 2000 ms and finds nothing; 'plan' answers in 50 ms
    await field.fill('slow');
    await field.fill('plan');
    await expect(dialog.getByRole('status')).toHaveText('6 results');
    await page.waitForTimeout(2300);
    await expect(dialog.getByRole('status')).toHaveText('6 results');
    await expect(dialog.getByRole('option', { name: /Launch plan/ }).first()).toBeVisible();
    await expect(dialog.getByText(/No results/)).toHaveCount(0);
  });

  test('a failure says so with Try Again, which puts focus in the field and searches again', async ({ page }) => {
    const { dialog, field } = await open(page, 'failFirst:!true');
    await field.fill('plan');
    await expect(dialog.getByText('Search is not working right now.', { exact: true }).first()).toBeVisible();
    await expect(dialog.getByRole('status')).toHaveText('Search is not working right now.');
    await dialog.getByRole('button', { name: 'Try Again' }).click();
    await expect(field).toBeFocused();
    await expect(dialog.getByRole('status')).toHaveText('6 results');
  });

  test('c++ (beta) is highlighted literally', async ({ page }) => {
    const { dialog, field } = await open(page);
    await field.fill('c++ (beta)');
    await expect(dialog.getByRole('status')).toHaveText('1 result');
    const option = dialog.getByRole('option', { name: /C\+\+ \(beta\) client/ });
    await expect(option.locator('mark')).toHaveText(['C++', '(beta)', 'C++', '(beta)']);
  });

  test('at 375px the dialog sits at the top and nothing scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { dialog } = await open(page, 'initialQuery:plan');
    const box = (await dialog.boundingBox())!;
    expect(box.y).toBeLessThan(16);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
});

test.describe('Breadcrumb and AvatarStack', () => {
  test('a long breadcrumb wraps at 375px and the page does not scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-breadcrumb--long-labels&viewMode=story');
    const current = page.getByRole('navigation', { name: 'Breadcrumb' }).locator('[aria-current="page"]');
    await expect(current).toBeVisible();
    const box = (await current.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(375);
    expect(box.height).toBeGreaterThan(30);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });

  test('the AvatarStack button opens its list and Escape gives focus back', async ({ page }) => {
    await page.goto('/iframe.html?id=components-avatarstack--with-popover&viewMode=story');
    const button = page.getByRole('button', { name: 'Dana Lee, Ben Carter and 4 others' });
    await button.click();
    await expect(page.getByRole('listitem').filter({ hasText: 'Ana Silva' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listitem').filter({ hasText: 'Ana Silva' })).toHaveCount(0);
    await expect(button).toBeFocused();
  });
  test('the AvatarStack button opens its list with Enter and with Space', async ({ page }) => {
    await page.goto('/iframe.html?id=components-avatarstack--with-popover&viewMode=story');
    const button = page.getByRole('button', { name: 'Dana Lee, Ben Carter and 4 others' });
    const item = page.getByRole('listitem').filter({ hasText: 'Ana Silva' });
    await button.waitFor();
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(item).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(item).toHaveCount(0);
    await expect(button).toBeFocused();
    await page.keyboard.press('Space');
    await expect(item).toBeVisible();
  });
});

test.describe('ItemList', () => {
  const probe = '/iframe.html?id=components-itemlist--inbox-probe&viewMode=story';
  const row = (page: Page, id: string) => page.locator(`#inbox-${id}`);
  const title = (page: Page) => page.getByRole('heading', { level: 1 });

  test('from md the arrows open the next item and focus follows', async ({ page }) => {
    await page.goto(probe);
    await row(page, 'launch').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(row(page, 'offsite')).toBeFocused();
    await expect(row(page, 'offsite')).toHaveAttribute('aria-current', 'true');
    await expect(row(page, 'offsite')).toHaveAttribute('tabindex', '0');
    await expect(row(page, 'launch')).toHaveAttribute('tabindex', '-1');
    await expect(title(page)).toHaveText('Team offsite in March');
    await page.keyboard.press('ArrowUp');
    await expect(row(page, 'invoice')).toBeFocused();
    await expect(title(page)).toHaveText('Invoice for October');
  });

  test('below md the arrows move focus only and Enter opens', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(probe);
    await row(page, 'launch').focus();
    await page.keyboard.press('ArrowDown');
    await expect(row(page, 'screens')).toBeFocused();
    await expect(row(page, 'launch')).toHaveAttribute('aria-current', 'true');
    await expect(row(page, 'screens')).not.toHaveAttribute('aria-current', /.*/);
    await expect(title(page)).toBeHidden();
    await page.keyboard.press('Enter');
    await expect(title(page)).toBeVisible();
    await expect(title(page)).toHaveText('New screens for Friday');
    await expect(row(page, 'screens')).toHaveAttribute('aria-current', 'true');
  });

  test('arrows in a detail field do not move the list', async ({ page }) => {
    await page.goto(probe);
    const field = page.getByLabel('Reply');
    await field.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('End');
    await expect(field).toBeFocused();
    await expect(row(page, 'launch')).toHaveAttribute('aria-current', 'true');
    await expect(title(page)).toHaveText('Launch plan is ready');
  });

  test('Home and End go to the first and the last row, and type-ahead finds a row', async ({ page }) => {
    await page.goto(probe);
    await row(page, 'screens').focus();
    await page.keyboard.press('End');
    await expect(row(page, 'review')).toBeFocused();
    await expect(title(page)).toHaveText('Review of the new home page');
    // No wrap at the ends
    await page.keyboard.press('ArrowDown');
    await expect(row(page, 'review')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(row(page, 'launch')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(row(page, 'launch')).toBeFocused();
    await page.keyboard.press('l');
    await expect(row(page, 'survey')).toBeFocused();
    await expect(title(page)).toHaveText('Survey results are in');
  });

  test('removing the open row moves focus to the row that took its place', async ({ page }) => {
    await page.goto('/iframe.html?id=components-itemlist--remove-probe&viewMode=story');
    const archive = page.getByRole('button', { name: 'Archive' });
    await row(page, 'screens').click();
    await expect(row(page, 'screens')).toBeFocused();
    // As a shortcut would: the row keeps focus while it is archived
    await archive.dispatchEvent('click');
    await expect(row(page, 'screens')).toHaveCount(0);
    await expect(row(page, 'invoice')).toBeFocused();
    await expect(row(page, 'invoice')).toHaveAttribute('aria-current', 'true');
    // The last row: focus goes to the one before
    await page.keyboard.press('End');
    await expect(row(page, 'offsite')).toBeFocused();
    await archive.dispatchEvent('click');
    await expect(row(page, 'offsite')).toHaveCount(0);
    await expect(row(page, 'invoice')).toBeFocused();
    // Archived from the Button itself, focus stays on the Button
    await archive.click();
    await expect(row(page, 'invoice')).toHaveCount(0);
    await expect(archive).toBeFocused();
  });

  const linkProbe = '/iframe.html?id=components-itemlist--link-probe&viewMode=story';
  const link = (page: Page, id: string) => page.locator(`a:has(#inbox-${id})`);
  const hash = (page: Page) => page.evaluate(() => location.hash);
  const entries = (page: Page) => page.evaluate(() => history.length);

  test('link rows from md: the arrows move between links, open each one and replace the address', async ({ page }) => {
    await page.goto(linkProbe);
    await expect(page.locator('a[tabindex="0"]')).toHaveCount(1);
    await expect(link(page, 'launch')).toHaveAttribute('tabindex', '0');
    const before = await entries(page);
    await link(page, 'launch').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(link(page, 'invoice')).toBeFocused();
    await expect(link(page, 'invoice')).toHaveAttribute('aria-current', 'page');
    await expect(title(page)).toHaveText('Invoice for October');
    expect(await hash(page)).toBe('#invoice');
    expect(await entries(page)).toBe(before);
    // Still one tab stop, now on the open link
    await expect(page.locator('a[tabindex="0"]')).toHaveCount(1);
    await expect(link(page, 'invoice')).toHaveAttribute('tabindex', '0');
  });

  test('link rows below md: the arrows move focus only, Enter and Space follow the link', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(linkProbe);
    const before = await entries(page);
    await link(page, 'launch').focus();
    await page.keyboard.press('ArrowDown');
    await expect(link(page, 'screens')).toBeFocused();
    await expect(link(page, 'launch')).toHaveAttribute('aria-current', 'page');
    expect(await hash(page)).toBe('');
    await page.keyboard.press('Enter');
    await expect(title(page)).toHaveText('New screens for Friday');
    await expect(title(page)).toBeVisible();
    expect(await hash(page)).toBe('#screens');
    expect(await entries(page)).toBe(before + 1);
    await page.getByRole('button', { name: 'Back to Inbox' }).click();
    await expect(link(page, 'screens')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(link(page, 'invoice')).toBeFocused();
    await page.keyboard.press(' ');
    await expect(title(page)).toHaveText('Invoice for October');
    expect(await hash(page)).toBe('#invoice');
    expect(await entries(page)).toBe(before + 2);
  });

  test('Tab from the list goes to the detail, Shift+Tab comes back to the selected row', async ({ page }) => {
    await page.goto(probe);
    await row(page, 'invoice').click();
    await expect(row(page, 'invoice')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Reply')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(row(page, 'invoice')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('[id^="inbox-"]:focus')).toHaveCount(0);
  });
});

test.describe('ItemList reorder', () => {
  const probe = '/iframe.html?id=components-itemlist--reorder-probe&viewMode=story';
  const handle = (page: Page, id: string) => page.locator(`#tasks-${id}-reorder`);
  const order = (page: Page) => page.getByText(/^Order:/);
  const calls = (page: Page) => page.getByText(/^Calls:/);
  const live = (page: Page) => page.locator('nav[aria-label="Tasks"] [aria-live="polite"]');
  const start = 'Order: Budget review, Hiring plan, Launch checklist, Design critique';

  test('a lifted row moves with the arrow keys and focus stays on its handle', async ({ page }) => {
    await page.goto(probe);
    await expect(order(page)).toHaveText(start);
    await handle(page, 'budget').focus();
    await page.keyboard.press('Space');
    await expect(handle(page, 'budget')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowDown');
    await expect(order(page)).toHaveText('Order: Hiring plan, Budget review, Launch checklist, Design critique');
    await expect(handle(page, 'budget')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(order(page)).toHaveText('Order: Hiring plan, Launch checklist, Budget review, Design critique');
    await expect(handle(page, 'budget')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(order(page)).toHaveText('Order: Hiring plan, Budget review, Launch checklist, Design critique');
    await page.keyboard.press('Enter');
    await expect(handle(page, 'budget')).toHaveAttribute('aria-pressed', 'false');
    // Dropped: the arrows no longer move it
    await page.keyboard.press('ArrowDown');
    await expect(order(page)).toHaveText('Order: Hiring plan, Budget review, Launch checklist, Design critique');
    await expect(handle(page, 'budget')).toBeFocused();
  });

  test('Escape puts a lifted row back where it started', async ({ page }) => {
    await page.goto(probe);
    await handle(page, 'hiring').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(order(page)).toHaveText('Order: Budget review, Launch checklist, Design critique, Hiring plan');
    await page.keyboard.press('Escape');
    await expect(order(page)).toHaveText(start);
    await expect(handle(page, 'hiring')).toHaveAttribute('aria-pressed', 'false');
    await expect(handle(page, 'hiring')).toBeFocused();
    await expect(live(page)).toHaveText('Hiring plan put back');
  });

  test('Escape on a row that has not moved calls nothing and says it was put back', async ({ page }) => {
    await page.goto(probe);
    await handle(page, 'budget').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('Escape');
    await expect(handle(page, 'budget')).toHaveAttribute('aria-pressed', 'false');
    await expect(calls(page)).toHaveText('Calls: 0');
    await expect(order(page)).toHaveText(start);
    await expect(live(page)).toHaveText('Budget review put back');
  });

  test('a row whose move is applied later stays lifted and keeps focus on its handle', async ({ page }) => {
    await page.goto('/iframe.html?id=components-itemlist--reorder-later-probe&viewMode=story');
    await handle(page, 'budget').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await expect(order(page)).toHaveText('Order: Hiring plan, Budget review, Launch checklist, Design critique');
    await expect(handle(page, 'budget')).toBeFocused();
    await expect(handle(page, 'budget')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowDown');
    await expect(order(page)).toHaveText('Order: Hiring plan, Launch checklist, Budget review, Design critique');
    await expect(handle(page, 'budget')).toBeFocused();
    await expect(handle(page, 'budget')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(order(page)).toHaveText(start);
    await expect(handle(page, 'budget')).toBeFocused();
  });

  test('a row whose move is refused does not stay lifted once focus leaves its handle', async ({ page }) => {
    await page.goto('/iframe.html?id=components-itemlist--reorder-refused-probe&viewMode=story');
    await handle(page, 'budget').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(calls(page)).toHaveText('Calls: 2');
    await expect(order(page)).toHaveText(start);
    await expect(handle(page, 'budget')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Tab');
    await expect(handle(page, 'budget')).toHaveAttribute('aria-pressed', 'false');
    // Clicking away from a lifted row drops it too
    await handle(page, 'hiring').focus();
    await page.keyboard.press('Space');
    await page.mouse.click(600, 600);
    await expect(handle(page, 'hiring')).toHaveAttribute('aria-pressed', 'false');
  });

  test('Arrow Up on the first row does nothing', async ({ page }) => {
    await page.goto(probe);
    await handle(page, 'budget').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowUp');
    await expect(order(page)).toHaveText(start);
    await expect(calls(page)).toHaveText('Calls: 0');
    await expect(handle(page, 'budget')).toHaveAttribute('aria-pressed', 'true');
    await expect(handle(page, 'budget')).toBeFocused();
  });

  test('a file dragged over the list after a row drag that never ended shows no line and takes no drop', async ({ page }) => {
    await page.goto(probe);
    await expect(order(page)).toHaveText(start);
    // A row drag starts and its end never reaches the row (the row was dropped elsewhere and removed, say).
    // Then a drag with other data comes over another row.
    const over = (kind: 'row' | 'file') =>
      page.evaluate((kind) => {
        const data = new DataTransfer();
        if (kind === 'row') data.setData('application/x-ods-item', 'budget');
        else data.items.add(new File(['x'], 'notes.txt'));
        const event = new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: data });
        document.getElementById('tasks-hiring')!.dispatchEvent(event);
        return event.defaultPrevented;
      }, kind);
    await page.evaluate(() => {
      document.getElementById('tasks-budget')!.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() }));
    });
    const line = page.locator('nav[aria-label="Tasks"] span[aria-hidden="true"].bg-fg-primary');
    expect(await over('file')).toBe(false);
    await expect(line).toHaveCount(0);
    // The same drag with the row's own data is taken, so the check above can fail
    expect(await over('row')).toBe(true);
    await expect(line).toHaveCount(1);
    await expect(order(page)).toHaveText(start);
    await expect(calls(page)).toHaveText('Calls: 0');
  });

  test('Arrow Down on the last row does nothing', async ({ page }) => {
    await page.goto(probe);
    const last = 'critique';
    await handle(page, last).focus();
    await page.keyboard.press('Space');
    await expect(handle(page, last)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowDown');
    await expect(order(page)).toHaveText(start);
    await expect(calls(page)).toHaveText('Calls: 0');
    await expect(handle(page, last)).toHaveAttribute('aria-pressed', 'true');
    await expect(handle(page, last)).toBeFocused();
  });

  test('leaving the handle drops the row where it is', async ({ page }) => {
    await page.goto(probe);
    await handle(page, 'budget').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab');
    await expect(handle(page, 'budget')).toHaveAttribute('aria-pressed', 'false');
    await expect(order(page)).toHaveText('Order: Hiring plan, Budget review, Launch checklist, Design critique');
    await expect(live(page)).toHaveText('Budget review dropped at place 2 of 4');
  });

  test('a row dragged below another lands after it', async ({ page }) => {
    await page.goto(probe);
    const target = page.locator('#tasks-launch');
    const box = (await target.boundingBox())!;
    await page.locator('#tasks-budget').dragTo(target, { targetPosition: { x: 40, y: box.height - 4 } });
    await expect(order(page)).toHaveText('Order: Hiring plan, Launch checklist, Budget review, Design critique');
    await expect(calls(page)).toHaveText('Calls: 1');
    // Dropped on the upper half of a row it lands before it
    await page.locator('#tasks-critique').dragTo(page.locator('#tasks-hiring'), { targetPosition: { x: 40, y: 4 } });
    await expect(order(page)).toHaveText('Order: Design critique, Hiring plan, Launch checklist, Budget review');
    await expect(calls(page)).toHaveText('Calls: 2');
  });

  test('a drop outside the list changes nothing', async ({ page }) => {
    await page.goto(probe);
    await page.locator('#tasks-budget').dragTo(order(page));
    await expect(order(page)).toHaveText(start);
    await expect(calls(page)).toHaveText('Calls: 0');
    // Dropped on itself it changes nothing either
    await page.locator('#tasks-budget').dragTo(page.locator('#tasks-budget'));
    await expect(order(page)).toHaveText(start);
    await expect(calls(page)).toHaveText('Calls: 0');
  });

  test('a move is announced once with its new place', async ({ page }) => {
    await page.goto(probe);
    await expect(live(page)).toHaveCount(1);
    await handle(page, 'budget').focus();
    await page.keyboard.press('Space');
    await expect(live(page)).toHaveText('Budget review lifted. Use the arrow keys to move it.');
    await page.keyboard.press('ArrowDown');
    await expect(live(page)).toHaveText('Budget review, place 2 of 4');
    await page.keyboard.press('Space');
    await expect(live(page)).toHaveText('Budget review dropped at place 2 of 4');
    await expect(live(page)).toHaveCount(1);
  });
});

test.describe('MenuItem onDropItem', () => {
  const probe = '/iframe.html?id=components-menuitem--drop-target-probe&viewMode=story';
  test.beforeEach(async ({ page }) => {
    await page.goto(probe);
    await expect(page.locator('#folder-locked')).toBeVisible();
  });
  const calls = (page: Page) => page.getByText(/^Calls:/);
  const last = (page: Page) => page.getByText(/^Last:/);
  // A drag event with the given kind of data, sent to a row. Returns whether the row took the event (preventDefault).
  const send = (page: Page, id: string, type: string, kind: 'row' | 'file' | 'text') =>
    page.evaluate(
      ([id, type, kind]) => {
        const data = new DataTransfer();
        if (kind === 'row') data.setData('application/x-ods-item', 'budget');
        else if (kind === 'text') data.setData('text/plain', 'budget');
        else data.items.add(new File(['x'], 'notes.txt'));
        const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data });
        document.getElementById(id)!.dispatchEvent(event);
        return event.defaultPrevented;
      },
      [id, type, kind] as const,
    );

  test('a row dropped on a MenuItem calls onDropItem with the row id', async ({ page }) => {
    await page.locator('#tasks-budget').dragTo(page.locator('#folder-archive'));
    await expect(calls(page)).toHaveText('Calls: 1');
    await expect(last(page)).toHaveText('Last: budget to Archive');
    // A link row takes a drop too
    await page.locator('#tasks-hiring').dragTo(page.locator('#folder-plans'));
    await expect(last(page)).toHaveText('Last: hiring to Plans');
    await expect(calls(page)).toHaveText('Calls: 2');
  });

  test('the row shows the drop state while a list row is over it, and clears it on leave and on drop', async ({ page }) => {
    const folder = page.locator('#folder-website');
    await expect(folder).not.toHaveClass(/bg-primary-dark/);
    expect(await send(page, 'folder-website', 'dragenter', 'row')).toBe(true);
    expect(await send(page, 'folder-website', 'dragover', 'row')).toBe(true);
    await expect(folder).toHaveClass(/bg-primary-dark/);
    await expect(folder).toHaveClass(/(^|\s)outline-2(\s|$)/);
    await send(page, 'folder-website', 'dragleave', 'row');
    await expect(folder).not.toHaveClass(/bg-primary-dark/);
    await expect(folder).not.toHaveClass(/(^|\s)outline-2(\s|$)/);
    await send(page, 'folder-website', 'dragover', 'row');
    await expect(folder).toHaveClass(/bg-primary-dark/);
    await send(page, 'folder-website', 'drop', 'row');
    await expect(folder).not.toHaveClass(/bg-primary-dark/);
    await expect(calls(page)).toHaveText('Calls: 1');
    // A drag that ends somewhere else clears it too
    await send(page, 'folder-website', 'dragover', 'row');
    await expect(folder).toHaveClass(/bg-primary-dark/);
    await page.evaluate(() => document.body.dispatchEvent(new DragEvent('dragend', { bubbles: true })));
    await expect(folder).not.toHaveClass(/bg-primary-dark/);
    await expect(calls(page)).toHaveText('Calls: 1');
  });

  test('a dragged file shows no drop state on a MenuItem', async ({ page }) => {
    const folder = page.locator('#folder-archive');
    for (const kind of ['file', 'text'] as const) {
      expect(await send(page, 'folder-archive', 'dragenter', kind)).toBe(false);
      expect(await send(page, 'folder-archive', 'dragover', kind)).toBe(false);
      await expect(folder).not.toHaveClass(/bg-primary-dark/);
      await expect(folder).not.toHaveClass(/(^|\s)outline-2(\s|$)/);
      expect(await send(page, 'folder-archive', 'drop', kind)).toBe(false);
    }
    await expect(calls(page)).toHaveText('Calls: 0');
  });

  test('a disabled MenuItem accepts no drop', async ({ page }) => {
    expect(await send(page, 'folder-locked', 'dragover', 'row')).toBe(false);
    await expect(page.locator('#folder-locked')).not.toHaveClass(/bg-primary-dark/);
    await page.locator('#tasks-budget').dragTo(page.locator('#folder-locked'));
    await expect(calls(page)).toHaveText('Calls: 0');
  });
});

test.describe('DateField and Calendar', () => {
  const probe = '/iframe.html?id=components-datefield--date-field-probe&viewMode=story';
  // "Today" is Nov 16, 2026 at noon on the test machine's own clock
  const open = async (page: Page) => {
    await page.clock.setFixedTime(new Date(2026, 10, 16, 12, 0, 0));
    await page.goto(probe);
    const field = page.locator('#probe');
    await field.waitFor();
    return field;
  };
  const last = (page: Page) => page.getByTestId('last');
  const choose = (page: Page) => page.locator('#probe-choose');
  const day = (page: Page, iso: string) => page.locator(`#probe-calendar-${iso}`);
  const grid = (page: Page) => page.getByRole('grid');

  test('typing a date and Tab commits it', async ({ page }) => {
    const field = await open(page);
    await field.fill('1/5/2027');
    // Kept as typed until the field is left
    await expect(last(page)).toHaveText('(none)');
    await page.keyboard.press('Tab');
    await expect(field).toHaveValue('01/05/2027');
    await expect(last(page)).toHaveText('2027-01-05');
    await expect(choose(page)).toBeFocused();
    await expect(choose(page)).toHaveAccessibleName('Choose date, Jan 5, 2027');
    await expect(page.locator('#probe-helper')).toHaveText('MM/DD/YYYY');
  });

  test('a bad or out-of-range date keeps the text and says why', async ({ page }) => {
    const field = await open(page);
    const error = page.locator('#probe-error');
    for (const typed of ['02/30/2026', '2/29/2027']) {
      await field.fill(typed);
      await field.blur();
      await expect(field).toHaveValue(typed);
      await expect(error).toHaveText('Enter a real date as MM/DD/YYYY.');
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      await expect(field).toHaveAttribute('aria-describedby', 'probe-error');
      await expect(last(page)).toHaveText('(empty)');
    }
    // Enter reads the text too
    await field.fill('11/15/2026');
    await field.press('Enter');
    await expect(field).toHaveValue('11/15/2026');
    await expect(error).toHaveText('Choose Nov 16, 2026 or later.');
    await expect(last(page)).toHaveText('(empty)');
    // A leap day that exists is accepted and the error goes
    await field.fill('2/29/2028');
    await field.blur();
    await expect(field).toHaveValue('02/29/2028');
    await expect(last(page)).toHaveText('2028-02-29');
    await expect(error).toHaveCount(0);
    await expect(field).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('the calendar opens on the chosen day, arrows move, Enter picks and focus returns to Choose date', async ({ page }) => {
    const field = await open(page);
    await field.fill('11/20/2026');
    await page.keyboard.press('Tab');
    await expect(choose(page)).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Enter');
    await expect(choose(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(day(page, '2026-11-20')).toBeFocused();
    await expect(page.locator('td[aria-selected="true"] button')).toHaveId('probe-calendar-2026-11-20');
    await page.keyboard.press('ArrowRight');
    await expect(day(page, '2026-11-21')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(day(page, '2026-11-28')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(day(page, '2026-11-22')).toBeFocused();
    await page.keyboard.press('End');
    await expect(day(page, '2026-11-28')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(day(page, '2026-11-21')).toBeFocused();
    await expect(day(page, '2026-11-21')).toHaveAttribute('tabindex', '0');
    await expect(day(page, '2026-11-20')).toHaveAttribute('tabindex', '-1');
    await page.keyboard.press('Enter');
    await expect(grid(page)).toHaveCount(0);
    await expect(field).toHaveValue('11/21/2026');
    await expect(last(page)).toHaveText('2026-11-21');
    await expect(choose(page)).toBeFocused();
    await expect(choose(page)).toHaveAccessibleName('Choose date, Nov 21, 2026');
    // Space picks too, and Escape closes without a change
    await page.keyboard.press('Enter');
    await expect(day(page, '2026-11-21')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    await expect(grid(page)).toHaveCount(0);
    await expect(last(page)).toHaveText('2026-11-22');
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(grid(page)).toHaveCount(0);
    await expect(choose(page)).toBeFocused();
    await expect(last(page)).toHaveText('2026-11-22');
  });

  test('inside the Popover, Shift+Tab from a day reaches Next month then Previous month, Tab comes back, and Tab from the day closes', async ({ page }) => {
    await open(page);
    await choose(page).click();
    const prev = page.getByRole('button', { name: 'Previous month' });
    const next = page.getByRole('button', { name: 'Next month' });
    await expect(day(page, '2026-11-16')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(next).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(prev).toBeFocused();
    await expect(grid(page)).toBeVisible();
    // The month buttons work from the keyboard, and the tab stop moves with the month
    await page.keyboard.press('Enter');
    await expect(page.locator('#probe-calendar-heading')).toHaveText('October 2026');
    await page.keyboard.press('Tab');
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#probe-calendar-heading')).toHaveText('November 2026');
    await page.keyboard.press('Tab');
    await expect(day(page, '2026-11-16')).toBeFocused();
    // Tab from the day and Shift+Tab from Previous month leave, as in any returnFocus Popover
    await page.keyboard.press('Tab');
    await expect(grid(page)).toHaveCount(0);
    await choose(page).click();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(prev).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(grid(page)).toHaveCount(0);
    await expect(last(page)).toHaveText('(none)');
  });

  test('PageDown and Shift+PageDown change month and year, and the heading is announced', async ({ page }) => {
    await open(page);
    await choose(page).click();
    const heading = page.locator('#probe-calendar-heading');
    await expect(heading).toHaveAttribute('aria-live', 'polite');
    await expect(heading).toHaveText('November 2026');
    await expect(grid(page)).toHaveAttribute('aria-labelledby', 'probe-calendar-heading');
    // No value: the tab stop starts on today
    await expect(day(page, '2026-11-16')).toBeFocused();
    await expect(day(page, '2026-11-16')).toHaveAttribute('aria-current', 'date');
    await page.keyboard.press('PageDown');
    await expect(heading).toHaveText('December 2026');
    await expect(day(page, '2026-12-16')).toBeFocused();
    await page.keyboard.press('Shift+PageDown');
    await expect(heading).toHaveText('December 2027');
    await expect(day(page, '2027-12-16')).toBeFocused();
    await page.keyboard.press('PageUp');
    await expect(heading).toHaveText('November 2027');
    await page.keyboard.press('Shift+PageUp');
    await expect(heading).toHaveText('November 2026');
    await expect(day(page, '2026-11-16')).toBeFocused();
    // The month buttons move the month and leave focus on themselves
    await page.getByRole('button', { name: 'Next month' }).click();
    await expect(heading).toHaveText('December 2026');
    await expect(page.getByRole('button', { name: 'Next month' })).toBeFocused();
    await page.getByRole('button', { name: 'Previous month' }).click();
    await page.getByRole('button', { name: 'Previous month' }).click();
    await expect(heading).toHaveText('October 2026');
  });

  test('a day before min cannot be picked', async ({ page }) => {
    await open(page);
    await choose(page).click();
    await expect(day(page, '2026-11-16')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    // Focus can land on it, but Enter, Space and a click do nothing
    await expect(day(page, '2026-11-15')).toBeFocused();
    await expect(day(page, '2026-11-15')).toHaveAttribute('aria-disabled', 'true');
    await expect(day(page, '2026-11-16')).not.toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    // Playwright treats aria-disabled as disabled and would wait; a real pointer still clicks it
    await day(page, '2026-11-10').click({ force: true });
    await expect(grid(page)).toBeVisible();
    await expect(last(page)).toHaveText('(none)');
    await day(page, '2026-11-16').click();
    await expect(grid(page)).toHaveCount(0);
    await expect(last(page)).toHaveText('2026-11-16');
  });

  test('the open calendar fits at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page);
    await choose(page).click();
    await expect(day(page, '2026-11-16')).toBeFocused();
    // Measure once the Popover has finished scaling in
    await expect.poll(async () => (await day(page, '2026-11-18').boundingBox())!.width).toBe(40);
    const panel = (await page.locator('#probe-popover').boundingBox())!;
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width).toBeLessThanOrEqual(375);
    const box = (await day(page, '2026-11-18').boundingBox())!;
    expect(box.width).toBe(40);
    expect(box.height).toBe(40);
    const saturday = (await day(page, '2026-11-21').boundingBox())!;
    expect(saturday.x + saturday.width).toBeLessThanOrEqual(375);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });

  test('a two-digit year says to type four digits', async ({ page }) => {
    const field = await open(page);
    await field.fill('11/16/26');
    await field.blur();
    await expect(field).toHaveValue('11/16/26');
    await expect(page.locator('#probe-error')).toHaveText('Enter the year in four digits, like 2026.');
    await expect(last(page)).toHaveText('(empty)');
  });

  test('onChange tells an empty field from a date typed wrong', async ({ page }) => {
    const field = await open(page);
    const error = page.getByTestId('error');
    // Empty: no day and no error
    await field.fill('');
    await field.blur();
    await expect(last(page)).toHaveText('(empty)');
    await expect(error).toHaveText('(null)');
    // Not a real date: no day, and the reason
    await field.fill('02/30/2026');
    await field.blur();
    await expect(last(page)).toHaveText('(empty)');
    await expect(error).toHaveText('Enter a real date as MM/DD/YYYY.');
    // A two-digit year: no day, and the four-digit reason
    await field.fill('11/16/26');
    await field.blur();
    await expect(error).toHaveText('Enter the year in four digits, like 2026.');
    // A good date: the ISO day and no error
    await field.fill('12/1/2026');
    await field.blur();
    await expect(last(page)).toHaveText('2026-12-01');
    await expect(error).toHaveText('(null)');
    // A picked day: no error either
    await field.fill('02/30/2026');
    await field.blur();
    await choose(page).click();
    await page.keyboard.press('Enter');
    await expect(last(page)).toHaveText('2026-11-16');
    await expect(error).toHaveText('(null)');
  });

  test('Enter in the field submits its form with the date just typed', async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 10, 16, 12, 0, 0));
    await page.goto('/iframe.html?id=components-datefield--date-field-form-probe&viewMode=story');
    const field = page.locator('#form-date');
    await field.fill('11/20/2026');
    await field.press('Enter');
    await expect(page.getByTestId('submitted')).toHaveText('2026-11-20');
    await expect(field).toHaveValue('11/20/2026');
    // A changed date and Enter again submits the new one, not the old
    await field.fill('1/2/2027');
    await field.press('Enter');
    await expect(page.getByTestId('submitted')).toHaveText('2027-01-02');
  });

  test('opening the calendar low on a long page does not scroll the page', async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 10, 16, 12, 0, 0));
    await page.goto('/iframe.html?id=components-datefield--date-field-low-probe&viewMode=story');
    const button = page.locator('#low-choose');
    await button.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(500);
    await button.click();
    await expect(page.locator('#low-calendar-2026-11-16')).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    await page.keyboard.press('PageDown');
    await expect(page.locator('#low-calendar-2026-12-16')).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });

  // Review Focus 1: the arrows step whole days across a daylight-saving change in any time zone
  for (const timezoneId of ['America/New_York', 'Pacific/Auckland']) {
    test.describe(timezoneId, () => {
      test.use({ timezoneId });
      test(`ArrowDown from Mar 1, 2026 lands on Mar 8 and ArrowRight from Nov 1 on Nov 2 (${timezoneId})`, async ({ page }) => {
        await page.clock.setFixedTime(new Date('2026-11-16T12:00:00Z'));
        await page.goto('/iframe.html?id=components-calendar--inline&viewMode=story');
        const cal = (iso: string) => page.locator(`#start-${iso}`);
        await cal('2026-11-16').focus();
        // Nov 16, 2026 is a Monday: up two weeks to Nov 2, left to Sunday Nov 1
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('ArrowLeft');
        await expect(cal('2026-11-01')).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(cal('2026-11-02')).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        for (let i = 0; i < 8; i++) await page.keyboard.press('PageUp');
        await expect(page.locator('#start-heading')).toHaveText('March 2026');
        await expect(cal('2026-03-01')).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(cal('2026-03-08')).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(cal('2026-03-15')).toBeFocused();
        // Auckland's change, Apr 5
        await page.keyboard.press('PageDown');
        await page.keyboard.press('Home');
        await page.keyboard.press('ArrowLeft');
        await expect(cal('2026-04-11')).toBeFocused();
      });
    });
  }
});

test.describe('EmojiPicker', () => {
  // The story's play opens the picker, as a click on 'Add reaction' would
  const open = async (page: Page) => {
    await page.goto('/iframe.html?id=components-emojipicker--in-popover&viewMode=story');
    const field = page.getByRole('searchbox', { name: 'Search emoji' });
    await expect(field).toBeFocused();
    return field;
  };
  const addReaction = (page: Page) => page.getByRole('button', { name: 'Add reaction' });
  const status = (page: Page) => page.locator('#reaction-status');
  const emoji = (page: Page, group: string, name: string) => page.getByRole('group', { name: group }).getByRole('button', { name, exact: true });

  // Review Focus 3
  test('search with no match, keyword search, and the arrows across a group edge', async ({ page }) => {
    const field = await open(page);
    await expect(status(page)).toHaveText('96 emoji');
    await expect(status(page)).toHaveAttribute('role', 'status');
    await expect(status(page)).toHaveAttribute('aria-live', 'polite');
    // No match: the status says so, there is no grid, and focus stays in the field
    await field.fill('zzz');
    await expect(status(page)).toHaveText('No emoji match "zzz"');
    await expect(page.locator('#reaction button')).toHaveCount(0);
    await expect(field).toBeFocused();
    await field.press('ArrowDown');
    await expect(field).toBeFocused();
    // A keyword, any case: 'PARTY' finds the party popper in one 'Results' group
    await field.fill('PARTY');
    await expect(emoji(page, 'Results', 'Party popper')).toBeVisible();
    await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Results']);
    await expect(status(page)).toHaveText(/^\d+ emoji$/);
    await expect(field).toBeFocused();
    await field.press('ArrowDown');
    await expect(emoji(page, 'Results', 'Party popper')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(field).toBeFocused();
    // Back to every group: ArrowDown goes to the first emoji
    await field.fill('');
    await expect(status(page)).toHaveText('96 emoji');
    await field.press('ArrowDown');
    await expect(emoji(page, 'Frequently used', 'Thumbs up')).toBeFocused();
    await expect(emoji(page, 'Frequently used', 'Thumbs up')).toHaveAttribute('aria-pressed', 'true');
    // Down into 'Faces', across, and down out of its last row into 'Hands' in the same column
    await page.keyboard.press('ArrowDown');
    await expect(emoji(page, 'Faces', 'Grinning face')).toBeFocused();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await expect(emoji(page, 'Faces', 'Slight smile')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(emoji(page, 'Faces', 'Surprised')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(emoji(page, 'Hands', 'Raised hands')).toBeFocused();
    // One tab stop in the grid, on the focused emoji
    await expect(page.locator('#reaction button[tabindex="0"]')).toHaveCount(1);
    await expect(emoji(page, 'Hands', 'Raised hands')).toHaveAttribute('tabindex', '0');
    await page.keyboard.press('ArrowUp');
    await expect(emoji(page, 'Faces', 'Surprised')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await expect(emoji(page, 'Frequently used', 'Party popper')).toBeFocused();
    // Up from the first row goes back to the field
    await page.keyboard.press('ArrowUp');
    await expect(field).toBeFocused();
    // Up into a short row lands on its last emoji
    await field.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight');
    await expect(emoji(page, 'Faces', 'Smiling face with hearts')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(emoji(page, 'Frequently used', 'Rocket')).toBeFocused();
    // Home and End, and the last emoji shows in the scrolled grid
    await page.keyboard.press('End');
    await expect(emoji(page, 'Nature and food', 'Cookie')).toBeFocused();
    await expect(emoji(page, 'Nature and food', 'Cookie')).toBeInViewport();
    // The grid scrolled, not the page
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await page.locator('#reaction .overflow-y-auto').evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press('Home');
    await expect(emoji(page, 'Frequently used', 'Thumbs up')).toBeFocused();
    await expect(page.getByText('Picks: 0')).toBeVisible();
  });

  test('Escape closes the picker and focus returns to Add reaction', async ({ page }) => {
    const field = await open(page);
    await field.press('Escape');
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(addReaction(page)).toBeFocused();
    await expect(addReaction(page)).toHaveAttribute('aria-expanded', 'false');
    // From the grid too
    await page.keyboard.press('Enter');
    await expect(page.getByRole('searchbox', { name: 'Search emoji' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expect(emoji(page, 'Frequently used', 'Heart')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(addReaction(page)).toBeFocused();
    await expect(page.getByTestId('picks')).toHaveText('0');
  });

  test('inside a returnFocus Popover, Tab reaches the grid and Shift+Tab returns, and Escape closes', async ({ page }) => {
    const field = await open(page);
    await expect(field).toHaveAccessibleDescription('96 emoji');
    // Tab goes to the emoji that holds the tab stop, and the picker stays open
    await field.press('Tab');
    await expect(emoji(page, 'Frequently used', 'Thumbs up')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(emoji(page, 'Frequently used', 'Tears of joy')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(field).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(emoji(page, 'Frequently used', 'Tears of joy')).toBeFocused();
    await expect(addReaction(page)).toHaveAttribute('aria-expanded', 'true');
    // Escape from the grid closes it and focus returns to the button
    await page.keyboard.press('Escape');
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(addReaction(page)).toBeFocused();
    // Tab from the grid and Shift+Tab from the field leave, as in any returnFocus Popover
    await page.keyboard.press('Enter');
    await page.getByRole('searchbox', { name: 'Search emoji' }).press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(addReaction(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await page.getByRole('searchbox', { name: 'Search emoji' }).press('Shift+Tab');
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(addReaction(page)).toBeFocused();
    await expect(page.getByTestId('picks')).toHaveText('0');
  });

  test('a pick calls onPick once and closes', async ({ page }) => {
    const field = await open(page);
    await field.fill('rocket');
    await field.press('ArrowDown');
    await expect(emoji(page, 'Results', 'Rocket')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(page.getByTestId('picks')).toHaveText('1');
    await expect(page.getByTestId('last')).toHaveText('Rocket');
    await expect(addReaction(page)).toBeFocused();
    // Opened again, the search is empty; Space picks, and a click picks
    await page.keyboard.press('Enter');
    await expect(page.getByRole('searchbox', { name: 'Search emoji' })).toHaveValue('');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await expect(page.getByTestId('picks')).toHaveText('2');
    await expect(page.getByTestId('last')).toHaveText('Thumbs up');
    await addReaction(page).click();
    await emoji(page, 'Celebration', 'Trophy').click();
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(page.getByTestId('picks')).toHaveText('3');
    await expect(page.getByTestId('last')).toHaveText('Trophy');
  });

  test('at 375px the picker fits and the page does not scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page);
    const dialog = page.getByRole('dialog');
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    // Eight 40px emoji to a row
    const row = await page.getByRole('group', { name: 'Faces' }).getByRole('button').evaluateAll((els) => els.slice(0, 9).map((el) => el.getBoundingClientRect()));
    expect(row.slice(0, 8).every((r) => r.width === 40 && r.height === 40 && r.top === row[0].top)).toBe(true);
    expect(row[8].top).toBeGreaterThan(row[0].top);
    expect(row[7].right).toBeLessThanOrEqual(375);
    const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(doc.scroll).toBeLessThanOrEqual(doc.client);
  });
});

test.describe('DropZone', () => {
  type Spec = { name: string; type: string; size: number };
  const open = async (page: Page, args = '') => {
    await page.goto(`/iframe.html?id=components-dropzone--drop-zone-probe&viewMode=story${args ? `&args=${args}` : ''}`);
    await page.locator('#probe').waitFor();
  };
  const zone = (page: Page) => page.getByRole('group', { name: /Drop/ });
  // Fires the events a drag from the desktop fires, on the element matching `selector`
  const drag = (page: Page, type: 'dragenter' | 'dragleave' | 'drop', files: Spec[], selector = '#probe') =>
    page.evaluate(
      ({ type, files, selector }) => {
        const transfer = new DataTransfer();
        for (const f of files) transfer.items.add(new File([new Uint8Array(f.size)], f.name, { type: f.type }));
        document.querySelector(selector)!.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: transfer }));
      },
      { type, files, selector },
    );
  const png = (name: string, size = 100): Spec => ({ name, type: 'image/png', size });

  // Review Focus 4
  test('a drop of a wrong type and a large file rejects both with reasons', async ({ page }) => {
    await open(page);
    await drag(page, 'drop', [{ name: 'notes.txt', type: 'text/plain', size: 10 }, png('big.png', 5000)]);
    await expect(page.getByTestId('rejected')).toHaveText('notes.txt:type, big.png:size');
    await expect(page.getByTestId('calls')).toHaveText('0');
    await expect(page.getByTestId('files')).toHaveText('(none)');
  });

  test('a good file and a bad one call both callbacks', async ({ page }) => {
    await open(page);
    await drag(page, 'drop', [png('good.png'), png('big.png', 5000)]);
    await expect(page.getByTestId('files')).toHaveText('good.png');
    await expect(page.getByTestId('rejected')).toHaveText('big.png:size');
  });

  test('two good files on a single-file zone reject with count', async ({ page }) => {
    await open(page);
    await drag(page, 'drop', [png('one.png'), png('two.png')]);
    await expect(page.getByTestId('files')).toHaveText('one.png');
    await expect(page.getByTestId('rejected')).toHaveText('two.png:count');
  });

  test('a multiple zone takes up to five files and rejects the sixth with count', async ({ page }) => {
    await open(page, 'multiple:!true');
    await drag(page, 'drop', ['a', 'b', 'c', 'd', 'e', 'f'].map((n) => png(`${n}.png`)));
    await expect(page.getByTestId('files')).toHaveText('a.png, b.png, c.png, d.png, e.png');
    await expect(page.getByTestId('rejected')).toHaveText('f.png:count');
  });

  test('choosing the same file twice fires twice', async ({ page }) => {
    await open(page);
    const input = page.locator('#probe-input');
    const file = { name: 'same.png', mimeType: 'image/png', buffer: Buffer.alloc(50) };
    await input.setInputFiles(file);
    await expect(page.getByTestId('calls')).toHaveText('1');
    await expect(input).toHaveValue('');
    await input.setInputFiles(file);
    await expect(page.getByTestId('calls')).toHaveText('2');
    await expect(page.getByTestId('files')).toHaveText('same.png');
  });

  test('the drag state holds over child elements and clears on leave', async ({ page }) => {
    await open(page);
    const box = zone(page);
    await expect(box).toHaveClass(/border-misc-divider/);
    await expect(page.locator('#probe-label')).toHaveText('Drop a picture here');
    // Into the zone, then into a child, then out of the zone to the child: the zone never flickers
    await drag(page, 'dragenter', [png('a.png')]);
    await expect(box).toHaveClass(/border-fg-primary/);
    await expect(page.locator('#probe-label')).toHaveText('Drop to upload');
    await drag(page, 'dragenter', [png('a.png')], '#probe-label');
    await drag(page, 'dragleave', [png('a.png')]);
    await expect(box).toHaveClass(/border-fg-primary/);
    await expect(page.locator('#probe-label')).toHaveText('Drop to upload');
    // Out of the child, then the pointer leaves for good
    await drag(page, 'dragleave', [png('a.png')], '#probe-label');
    await expect(box).toHaveClass(/border-misc-divider/);
    await expect(page.locator('#probe-label')).toHaveText('Drop a picture here');
  });

  test('the drag state clears on drop and when the drag is cancelled with Escape', async ({ page }) => {
    await open(page);
    const box = zone(page);
    await drag(page, 'dragenter', [png('a.png')]);
    await expect(box).toHaveClass(/border-fg-primary/);
    await drag(page, 'drop', [png('a.png')]);
    await expect(box).toHaveClass(/border-misc-divider/);
    await drag(page, 'dragenter', [png('a.png')]);
    await expect(box).toHaveClass(/border-fg-primary/);
    await page.keyboard.press('Escape');
    await expect(box).toHaveClass(/border-misc-divider/);
    // A drag over the page, outside the zone, does nothing
    await drag(page, 'dragenter', [png('a.png')], 'body');
    await expect(box).toHaveClass(/border-misc-divider/);
    await drag(page, 'drop', [png('stray.png')], '#storybook-root');
    await expect(page.getByTestId('calls')).toHaveText('1');
  });

  test('a disabled zone ignores a drop', async ({ page }) => {
    await open(page, 'disabled:!true');
    await drag(page, 'dragenter', [png('a.png')]);
    await expect(zone(page)).toHaveClass(/border-misc-divider/);
    await drag(page, 'drop', [png('a.png')]);
    await expect(page.getByTestId('calls')).toHaveText('0');
    await expect(page.getByTestId('rejected')).toHaveText('(none)');
    await expect(page.getByRole('button', { name: 'Choose File' })).toBeDisabled();
  });

  test('Choose File is reached by Tab and opens the file chooser', async ({ page }) => {
    // Playwright turns file chooser interception on when a listener is added and off when the last one goes,
    // without waiting for the browser. A key press can win that race and open a real chooser, which then
    // blocks every later key. A listener for the whole test keeps interception on before any press.
    page.on('filechooser', () => {});
    await open(page);
    await page.keyboard.press('Tab');
    const button = page.getByRole('button', { name: 'Choose File' });
    await expect(button).toBeFocused();
    await expect(button).toHaveAccessibleDescription('PNG, up to 1 KB');
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.keyboard.press('Enter')]);
    await chooser.setFiles({ name: 'kb.png', mimeType: 'image/png', buffer: Buffer.alloc(20) });
    await expect(page.getByTestId('files')).toHaveText('kb.png');
    // Space opens it too
    await button.focus();
    const [again] = await Promise.all([page.waitForEvent('filechooser'), page.keyboard.press('Space')]);
    expect(again.isMultiple()).toBe(false);
  });
});

test.describe('DropZone announcements', () => {
  const drop = (page: Page, selector: string, files: { name: string; type: string; size: number }[]) =>
    page.evaluate(
      ({ selector, files }) => {
        const transfer = new DataTransfer();
        for (const f of files) transfer.items.add(new File([new Uint8Array(f.size)], f.name, { type: f.type }));
        document.querySelector(selector)!.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }));
      },
      { selector, files },
    );

  test('a drop is announced in a polite status line', async ({ page }) => {
    await page.goto('/iframe.html?id=components-dropzone--drop-zone-probe&viewMode=story&args=multiple:!true');
    const status = page.locator('#probe [role="status"]');
    await expect(status).toHaveAttribute('aria-live', 'polite');
    await expect(status).toHaveText('');
    await drop(page, '#probe', [{ name: 'a.png', type: 'image/png', size: 10 }]);
    await expect(status).toHaveText('a.png added');
    await drop(page, '#probe', [{ name: 'b.png', type: 'image/png', size: 10 }, { name: 'c.png', type: 'image/png', size: 10 }]);
    await expect(status).toHaveText('2 files added');
    await drop(page, '#probe', [{ name: 'x.txt', type: 'text/plain', size: 10 }]);
    await expect(status).toHaveText('File not added');
  });

  test('the caller error is tied to the group and the Button, and is announced', async ({ page }) => {
    await page.goto('/iframe.html?id=components-dropzone--picture&viewMode=story');
    const group = page.locator('#picture-zone');
    await expect(group).not.toHaveAttribute('aria-describedby', /./);
    await drop(page, '#picture-zone', [{ name: 'notes.txt', type: 'text/plain', size: 10 }]);
    const error = page.locator('#picture-error');
    await expect(error).toHaveText('notes.txt is not a JPG, PNG or WebP picture.');
    await expect(group).toHaveAttribute('aria-describedby', 'picture-error');
    await expect(group).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('button', { name: 'Choose File' })).toHaveAccessibleDescription(/JPG, PNG or WebP, up to 5 MB notes\.txt is not a JPG, PNG or WebP picture\./);
    // The caller's words are the live text
    await expect(page.locator('#picture-zone [role="status"]')).toHaveText('notes.txt is not a JPG, PNG or WebP picture.');
  });
});

test.describe('Batch 8 new cases', () => {
  const story = (id: string) => `/iframe.html?id=cases--${id}&viewMode=story`;

  test('the people row: the stack names the count, lists every name and role, and Escape returns focus', async ({ page }) => {
    await page.goto(story('people-row-stack'));
    const stack = page.getByRole('button', { name: 'Show the 6 people in this thread' });
    await expect(stack).toContainText('+3');
    await expect(stack).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(stack).toHaveAttribute('aria-expanded', 'false');
    await stack.click();
    await expect(stack).toHaveAttribute('aria-expanded', 'true');
    const list = page.locator('#people-row-people li');
    await expect(list).toHaveText(['Ben Carter, Admin', 'Dana Lee, Member', 'Omar Reyes, Member', 'Mia Park, Member', 'Leo Grant, Guest', 'Ana Silva, Guest']);
    await page.keyboard.press('Escape');
    await expect(list).toHaveCount(0);
    await expect(stack).toBeFocused();
    await expect(stack).toHaveAttribute('aria-expanded', 'false');
    // A click outside closes it too
    await stack.press('Enter');
    await expect(list).toHaveCount(6);
    await page.mouse.click(300, 400);
    await expect(list).toHaveCount(0);
  });

  test('the people row: Escape returns focus to the stack even when focus was on the page', async ({ page }) => {
    await page.goto(story('people-row-stack'));
    const stack = page.getByRole('button', { name: 'Show the 6 people in this thread' });
    await stack.click();
    await expect(page.locator('#people-row-people li')).toHaveCount(6);
    await stack.evaluate((el) => (el as HTMLElement).blur());
    await page.keyboard.press('Escape');
    await expect(page.locator('#people-row-people li')).toHaveCount(0);
    await expect(stack).toBeFocused();
  });

  test('the people row with names: decorative faces and the names in text', async ({ page }) => {
    await page.goto(story('people-row-names'));
    await expect(page.getByText('Dana Lee, Ben Carter and Omar Reyes')).toBeVisible();
    await expect(page.getByRole('img')).toHaveCount(0);
  });

  test('the date field: a date typed wrong blocks Create, an empty date means no end date', async ({ page }) => {
    await page.goto(story('date-field-calendar'));
    await expect(page.locator('#date-field-expires-helper')).toHaveText('MM/DD/YYYY, or empty for no end date.');
    const field = page.locator('#date-field-expires');
    const create = page.getByRole('button', { name: 'Create Token' });
    const error = page.locator('#date-field-expires-error');
    await field.fill('11/15/2026');
    await field.blur();
    await expect(error).toHaveText('Choose Nov 16, 2026 or later.');
    await create.click();
    await expect(page.getByText('Enter a name for the token.')).toBeVisible();
    // A name and a date that is not real: the date's message stays under the field and no token is made
    await page.getByLabel('Name').fill('Deploy script');
    await field.fill('02/30/2026');
    await create.click();
    await expect(error).toHaveText('Enter a real date as MM/DD/YYYY.');
    await page.waitForTimeout(1500);
    await expect(page.getByText('Never expires.')).toHaveCount(0);
    await expect(create).toBeVisible();
    // A good date makes the token, clicked straight from the field
    await field.fill('12/16/2026');
    await create.click();
    await expect(page.getByText('Expires Dec 16, 2026.')).toBeVisible();
    // An empty date makes a token with no end date
    await page.getByRole('button', { name: 'Done' }).click();
    await page.getByLabel('Name').fill('Reporting script');
    await create.click();
    await expect(page.getByText('Never expires.')).toBeVisible();
  });

  test('at 375px Create Token does not move when the date error clears, so a click straight from the field lands', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(story('date-field-calendar'));
    const field = page.locator('#date-field-expires');
    const create = page.getByRole('button', { name: 'Create Token' });
    const top = async () => (await create.boundingBox())!.y;
    // Inter comes from node_modules (tests/offline.ts); measure only after it has swapped in
    await page.evaluate(() => document.fonts.ready);
    const before = await top();
    await field.fill('02/30/2026');
    await field.blur();
    await expect(page.locator('#date-field-expires-error')).toHaveText('Enter a real date as MM/DD/YYYY.');
    // One read on purpose: a poll would pass a Button that jumped and came back
    expect(await top()).toBe(before);
    await page.getByLabel('Name').fill('Deploy script');
    await field.fill('12/16/2026');
    // Near the top edge, where a Button that moved down would be missed
    const box = (await create.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + 4);
    await expect(page.getByText('Expires Dec 16, 2026.')).toBeVisible();
  });

  test('the typed date of birth: after today says why, a date typed wrong is not saved, an empty one is asked for, and a new date saves', async ({ page }) => {
    await page.goto(story('date-field-typed'));
    const field = page.locator('#date-field-birth');
    const save = page.getByRole('button', { name: 'Save' });
    await expect(field).toHaveValue('04/12/1990');
    await expect(page.getByRole('button', { name: 'Choose date' })).toHaveCount(0);
    await field.fill('11/17/2026');
    await field.blur();
    await expect(page.locator('#date-field-birth-error')).toHaveText('Choose Nov 16, 2026 or earlier.');
    // A date typed wrong keeps its message and is not saved
    await field.fill('02/30/1990');
    await save.click();
    await expect(page.locator('#date-field-birth-error')).toHaveText('Enter a real date as MM/DD/YYYY.');
    await page.waitForTimeout(1500);
    await expect(page.getByRole('button', { name: 'Saved' })).toHaveCount(0);
    // An empty field is asked for by the form
    await field.fill('');
    await save.click();
    await expect(page.locator('#date-field-birth-error')).toHaveText('Enter your date of birth as MM/DD/YYYY.');
    // Typed and then Save at once: leaving the field reads the date before the Button is pressed
    await field.fill('05/01/1991');
    await save.click();
    await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();
    await expect(field).toHaveValue('05/01/1991');
  });

  test('the picture: a wrong type and a large picture say why under the zone, read with its Button', async ({ page }) => {
    await page.goto(story('file-upload-picture'));
    const input = page.locator('#file-upload-picture-input');
    const error = page.locator('#file-upload-picture-error');
    await input.setInputFiles({ name: 'cat.gif', mimeType: 'image/gif', buffer: Buffer.from('x') });
    await expect(error).toHaveText('Choose a JPG, PNG or WebP picture.');
    await expect(page.getByRole('button', { name: 'Change Picture' })).toHaveAccessibleDescription(/Choose a JPG, PNG or WebP picture\./);
    await input.setInputFiles({ name: 'big.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
    await expect(error).toHaveText('Choose a picture under 5 MB.');
    // While it saves, focus stays on Change Picture, which is busy and keeps its label
    const change = page.getByRole('button', { name: 'Change Picture' });
    await change.focus();
    await input.setInputFiles({ name: 'dana.png', mimeType: 'image/png', buffer: Buffer.from('x') });
    await expect(error).toHaveCount(0);
    await expect(change).toHaveAttribute('aria-busy', 'true');
    await expect(change).toBeFocused();
    expect(await change.evaluate((b) => (b as HTMLButtonElement).disabled)).toBe(false);
    await expect(change).not.toHaveAttribute('aria-busy', 'true');
    await expect(change).toBeFocused();
  });

  test('the files: a wrong file is named, the list stops at five, and Save reads Saved', async ({ page }) => {
    await page.goto(story('file-upload-files'));
    const input = page.locator('#file-upload-files-input');
    const error = page.locator('#file-upload-files-error');
    const save = page.getByRole('button', { name: 'Save' });
    await expect(save).toBeDisabled();
    await input.setInputFiles({ name: 'Hotel invoice.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: Buffer.from('x') });
    await expect(error).toHaveText('Hotel invoice.docx is not a PDF, PNG or JPG file.');
    const pdf = (name: string) => ({ name, mimeType: 'application/pdf', buffer: Buffer.from('x') });
    await input.setInputFiles([pdf('a.pdf'), pdf('b.pdf'), pdf('c.pdf'), pdf('d.pdf')]);
    await expect(error).toHaveText('Add up to 5 files.');
    await expect(page.getByRole('button', { name: /^Remove / })).toHaveCount(5);
    await page.getByRole('button', { name: 'Remove Hotel receipt.pdf' }).click();
    await expect(page.getByRole('button', { name: /^Remove / })).toHaveCount(4);
    // One choice with a refused file and more than the list has room for: both are said
    await input.setInputFiles([pdf('e.pdf'), pdf('f.pdf'), { name: 'notes.docx', mimeType: 'application/msword', buffer: Buffer.from('x') }]);
    await expect(error).toHaveText('notes.docx is not a PDF, PNG or JPG file. Add up to 5 files.');
    await expect(page.getByRole('button', { name: /^Remove / })).toHaveCount(5);
    await save.click();
    await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();
  });

  test('the trail: every level but the last is a link, the last is the current page', async ({ page }) => {
    await page.goto(story('breadcrumb-trail'));
    const nav = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(nav.getByRole('link')).toHaveText(['Docs', 'Components']);
    await expect(nav.locator('[aria-current="page"]')).toHaveText('Code Block');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Code Block');
  });

  test('the back link: one link named for the index', async ({ page }) => {
    await page.goto(story('breadcrumb-back-link'));
    await expect(page.getByRole('link', { name: 'Back to Blog' })).toHaveAttribute('href', '/blog');
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
  });
});

test.describe('Batch 8 updated cases', () => {
  const story = (id: string) => `/iframe.html?id=cases--${id}&viewMode=story`;

  test('reactions picker: a pick adds the reaction, the picked emoji shows pressed, and picking it again removes it', async ({ page }) => {
    await page.goto(story('message-reactions-picker'));
    const add = page.getByRole('button', { name: 'Add reaction to message from Omar Reyes' });
    await add.click();
    const picker = page.getByRole('group', { name: 'Add reaction' });
    await expect(page.getByRole('searchbox', { name: 'Search emoji' })).toBeFocused();
    await page.keyboard.type('fire');
    await picker.getByRole('button', { name: 'Fire' }).click();
    await expect(picker).toHaveCount(0);
    await expect(add).toBeFocused();
    await expect(page.getByRole('button', { name: 'Fire, 1 reaction' })).toHaveAttribute('aria-pressed', 'true');
    await add.click();
    await expect(page.getByRole('group', { name: 'Add reaction' }).getByRole('button', { name: 'Fire' }).first()).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('group', { name: 'Add reaction' }).getByRole('button', { name: 'Fire' }).first().click();
    await expect(page.getByRole('button', { name: 'Fire, 1 reaction' })).toHaveCount(0);
    await expect(add).toBeFocused();
  });

  test('image viewer with a video: the video opens from Play video with its captions on, and the arrows name the item they go to', async ({ page }) => {
    await page.goto(story('image-viewer-with-video'));
    await expect(page.getByRole('button', { name: /^Open image: / })).toHaveCount(2);
    const play = page.getByRole('button', { name: 'Play video: A ball rolls along the foot of a green hillside' });
    await play.click();
    const dialog = page.getByRole('dialog', { name: 'Pictures' });
    await expect(dialog.getByText('2 of 3', { exact: true })).toBeVisible();
    const video = dialog.locator('video');
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.textTracks[0]?.mode)).toBe('showing');
    expect(await video.evaluate((v: HTMLVideoElement) => ({ paused: v.paused, autoplay: v.autoplay, loop: v.loop }))).toEqual({ paused: true, autoplay: false, loop: false });
    // Each arrow is named for the item it goes to
    await dialog.getByRole('button', { name: 'Next image' }).click();
    await expect(dialog.getByText('3 of 3', { exact: true })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Previous video' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(play).toBeFocused();
  });

  for (const [id, first, second, heading] of [
    ['master-detail-split', 'Ben Carter', 'Omar Reyes', 'New screens for Friday'],
    ['admin-inbox-split', 'Ben Carter', 'Omar Reyes', 'Sharing the case study'],
  ]) {
    test(`${id} from md: ArrowDown opens the next item and focus follows`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(story(id));
      const list = page.getByRole('navigation', { name: 'Messages' });
      const top = list.getByRole('button', { name: new RegExp(first) }).first();
      await expect(top).toHaveAttribute('aria-current', 'true');
      await top.focus();
      await page.keyboard.press('ArrowDown');
      const next = list.getByRole('button', { name: new RegExp(second) }).first();
      await expect(next).toBeFocused();
      await expect(next).toHaveAttribute('aria-current', 'true');
      await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible();
    });
  }

  test('master-detail split at 375px: ArrowDown moves focus only, and Enter opens', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(story('master-detail-split'));
    const list = page.getByRole('navigation', { name: 'Messages' });
    await list.getByRole('button', { name: /Ben Carter/ }).first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(list.getByRole('button', { name: /New screens for Friday/ })).toBeFocused();
    await expect(list).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(list).toBeHidden();
    await expect(page.getByRole('heading', { level: 2, name: 'New screens for Friday' })).toBeVisible();
  });

  test('profile picture: a wrong file shows its error under the picture, read with the zone', async ({ page }) => {
    await page.goto(story('profile-form-form'));
    await page.locator('#profile-form-picture-input').setInputFiles({ name: 'cat.gif', mimeType: 'image/gif', buffer: Buffer.from('x') });
    await expect(page.locator('#profile-form-picture-error')).toHaveText('Choose a JPG, PNG or WebP picture.');
    await expect(page.getByRole('button', { name: 'Change Picture' })).toHaveAccessibleDescription(/Choose a JPG, PNG or WebP picture\./);
    // The first save fails and says so under the picture; the second works and shows Remove
    await page.locator('#profile-form-picture-input').setInputFiles({ name: 'dana.png', mimeType: 'image/png', buffer: Buffer.from('x') });
    await expect(page.locator('#profile-form-picture-error')).toHaveText('Could not save. Try again.', { timeout: 3000 });
    await page.locator('#profile-form-picture-input').setInputFiles({ name: 'dana.png', mimeType: 'image/png', buffer: Buffer.from('x') });
    await expect(page.getByRole('button', { name: 'Remove picture' })).toBeVisible({ timeout: 3000 });
    await expect(page.locator('#profile-form-picture-error')).toHaveCount(0);
  });

  test('docs component page: the breadcrumb links Docs and Components and marks Tag as the current page', async ({ page }) => {
    await page.goto(story('docs-component-page-reference'));
    const trail = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(trail.getByRole('link')).toHaveText(['Docs', 'Components']);
    await expect(trail.locator('[aria-current="page"]')).toHaveText('Tag');
  });
});

test.describe('Popover returnFocus when the caller clears the anchor', () => {
  const open = async (page: Page) => {
    await page.goto('/iframe.html?id=components-popover--clear-anchor-probe&viewMode=story');
    const button = page.getByRole('button', { name: 'Open probe' });
    await button.click();
    const inside = page.getByRole('textbox', { name: 'Inside' });
    await inside.focus();
    return { button, inside };
  };

  test('Escape from inside returns focus to the button', async ({ page }) => {
    const { button, inside } = await open(page);
    await inside.press('Escape');
    await expect(inside).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('a click on nothing returns focus to the button', async ({ page }) => {
    const { button, inside } = await open(page);
    await page.mouse.click(600, 500);
    await expect(inside).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('Tab out returns focus to the button', async ({ page }) => {
    const { button, inside } = await open(page);
    await inside.press('Tab');
    await expect(inside).toHaveCount(0);
    await expect(button).toBeFocused();
  });
});

test.describe('Popover names', () => {
  test('a Popover is a dialog named by aria-label', async ({ page }) => {
    await page.goto('/iframe.html?id=components-popover--names-probe&viewMode=story');
    await page.getByRole('button', { name: 'Open named' }).click();
    await expect(page.getByRole('dialog', { name: 'Details', exact: true })).toContainText('Details body');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    // aria-labelledby names it from another element
    await page.goto('/iframe.html?id=components-popover--labelled-by-probe&viewMode=story');
    await page.getByRole('button', { name: 'Open named' }).click();
    await expect(page.getByRole('dialog', { name: 'Details title' })).toBeVisible();
  });

  test('a Popover around a Menu stays unnamed, so the Menu\'s name is heard once', async ({ page }) => {
    await page.goto('/iframe.html?id=components-popover--names-probe&viewMode=story');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByRole('menu', { name: 'Row actions' })).toBeVisible();
    await expect(page.getByRole('dialog')).not.toHaveAttribute('aria-label', /.+/);
    await expect(page.getByRole('dialog')).not.toHaveAttribute('aria-labelledby', /.+/);
  });

  test('the DateField calendar popover is named', async ({ page }) => {
    await page.goto('/iframe.html?id=components-datefield--date-field-probe&viewMode=story');
    await page.locator('#probe-choose').click();
    await expect(page.getByRole('dialog', { name: 'Expiry date' })).toBeVisible();
  });

  test('a case example\'s Popover has a name', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--people-row-stack&viewMode=story');
    await page.getByRole('button', { name: /Show the 2 people|Show the \d+ people/ }).click();
    await expect(page.getByRole('dialog', { name: 'People in this thread' })).toBeVisible();
  });
});

test.describe('Heading ref', () => {
  test('a button moves focus to the heading through its ref, and Tab leaves it for the next control', async ({ page }) => {
    await page.goto('/iframe.html?id=components-heading--ref-probe&viewMode=story');
    await page.getByRole('button', { name: 'Go to step' }).click();
    const heading = page.getByRole('heading', { level: 2, name: 'Step two' });
    await expect(heading).toBeFocused();
    expect(await heading.evaluate((el) => el.tagName)).toBe('H2');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('button', { name: 'Go to step' })).toBeFocused();
  });
});

test.describe('Timeline', () => {
  test('one item draws no line and a long title wraps with the dot at its first line', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-timeline--edges&viewMode=story');
    const one = page.locator('#edges-one');
    await one.waitFor();
    await expect(one.locator('li')).toHaveCount(1);
    await expect(one.locator('.bg-misc-divider')).toHaveCount(0);
    const long = page.locator('#edges-long');
    const row = long.locator('li').first();
    await expect(row.locator('.bg-misc-divider')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    const title = row.locator('.text-body1').first();
    const lineHeight = await title.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
    const titleBox = (await title.boundingBox())!;
    // The title wraps onto more than one line
    expect(titleBox.height).toBeGreaterThan(lineHeight * 1.5);
    // The dot sits level with the first line: its box starts where the first line starts
    const dotBox = (await row.locator('.rounded-full.bg-fg-secondary').boundingBox())!;
    const firstLineCenter = titleBox.y + lineHeight / 2;
    expect(Math.abs(dotBox.y + dotBox.height / 2 - firstLineCenter)).toBeLessThanOrEqual(2);
    const dotLineTop = (await row.locator('.rounded-full.bg-fg-secondary').locator('..').boundingBox())!.y;
    expect(Math.abs(dotLineTop - titleBox.y)).toBeLessThanOrEqual(2);
  });

  test('selecting a version moves aria-current and keeps focus on that row', async ({ page }) => {
    await page.goto('/iframe.html?id=components-timeline--versions&viewMode=story');
    const version = (n: number) => page.getByRole('button', { name: new RegExp(`^Version ${n}\\b`) });
    await version(5).waitFor();
    await expect(version(5)).toHaveAttribute('aria-current', 'true');
    await version(5).focus();
    // Every row is a tab stop
    await page.keyboard.press('Tab');
    await expect(version(4)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(version(3)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(version(3)).toHaveAttribute('aria-current', 'true');
    await expect(version(5)).not.toHaveAttribute('aria-current', /.*/);
    await expect(page.locator('#versions [aria-current]')).toHaveCount(1);
    await expect(version(3)).toBeFocused();
    await version(1).click();
    await expect(version(1)).toHaveAttribute('aria-current', 'true');
    await expect(version(1)).toBeFocused();
    await expect(version(3)).not.toHaveAttribute('aria-current', /.*/);
  });
});

test.describe('BarChart', () => {
  const readout = (page: Page, id: string) => page.locator(`#${id} [role="status"][aria-live="polite"]`);
  const slots = (page: Page, id: string) => page.locator(`#${id} [role="group"] .items-end.justify-center`);

  test('thirty bars fit at 375px with four labels, none cut or touching, and no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-barchart--month&viewMode=story');
    const plot = page.locator('#month [role="group"]');
    await plot.waitFor();
    await expect(slots(page, 'month')).toHaveCount(30);
    // Two days have no data and draw no bar
    await expect(page.locator('#month .bg-primary-main')).toHaveCount(28);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    // Four x labels past 24 points, as LineChart: the first, the last and every eighth day between; none overlap or leave the plot
    const labels = page.locator('#month [role="group"] span[title]');
    await expect(labels).toHaveText(['Oct 18', 'Oct 26', 'Nov 3', 'Nov 16']);
    const plotBox = (await plot.boundingBox())!;
    const boxes = await labels.evaluateAll((els) => els.map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, full: el.scrollWidth <= el.clientWidth };
    }));
    for (const [i, b] of boxes.entries()) {
      expect(b.left).toBeGreaterThanOrEqual(plotBox.x - 0.5);
      expect(b.right).toBeLessThanOrEqual(plotBox.x + plotBox.width + 0.5);
      // Dates fit whole at 375
      expect(b.full).toBe(true);
      // A clear gap, not a touch
      if (i > 0) expect(b.left).toBeGreaterThanOrEqual(boxes[i - 1].right + 8);
    }
    // The bars keep a 2px gap
    const first = (await slots(page, 'month').nth(0).boundingBox())!;
    const second = (await slots(page, 'month').nth(1).boundingBox())!;
    expect(Math.round((second.x - (first.x + first.width)) * 10) / 10).toBe(2);
    // The readout line wraps inside the page
    await plot.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(readout(page, 'month')).toHaveText('Nov 16: 54 comments');
    const line = (await readout(page, 'month').boundingBox())!;
    expect(line.x + line.width).toBeLessThanOrEqual(375);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });

  test('Tab reaches the plot once, arrows and Home and End move the readout', async ({ page }) => {
    await page.goto('/iframe.html?id=components-barchart--week&viewMode=story');
    const plot = page.getByRole('group', { name: 'Comments this week' });
    await plot.waitFor();
    await expect(plot).toHaveAccessibleDescription('Comments rose from 40 on Nov 10 to 72 on Nov 16.');
    await page.keyboard.press('Tab');
    await expect(plot).toBeFocused();
    // A visible focus outline
    expect(await plot.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
    await expect(readout(page, 'week')).toHaveText('');
    await page.keyboard.press('ArrowRight');
    await expect(readout(page, 'week')).toHaveText('Nov 10: 40 comments');
    await expect(page.locator('#week .bg-fg-primary')).toHaveCount(1);
    await page.keyboard.press('ArrowRight');
    await expect(readout(page, 'week')).toHaveText('Nov 11: 52 comments');
    await page.keyboard.press('End');
    await expect(readout(page, 'week')).toHaveText('Nov 16: 72 comments');
    // No wrap at either end
    await page.keyboard.press('ArrowRight');
    await expect(readout(page, 'week')).toHaveText('Nov 16: 72 comments');
    await page.keyboard.press('Home');
    await expect(readout(page, 'week')).toHaveText('Nov 10: 40 comments');
    await page.keyboard.press('ArrowLeft');
    await expect(readout(page, 'week')).toHaveText('Nov 10: 40 comments');
    await expect(plot).toBeFocused();
    // The plot never traps Tab: the next stop is Show Table, and back is the plot again
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Show Table' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(plot).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(plot).not.toBeFocused();
  });

  test('Show Table shows the same exact values and says it is expanded', async ({ page }) => {
    await page.goto('/iframe.html?id=components-barchart--month&viewMode=story');
    const show = page.getByRole('button', { name: 'Show Table' });
    await show.waitFor();
    await expect(show).toHaveAttribute('aria-expanded', 'false');
    await expect(show).toHaveAttribute('aria-controls', 'month-table');
    await show.click();
    const hide = page.getByRole('button', { name: 'Hide Table' });
    await expect(hide).toHaveAttribute('aria-expanded', 'true');
    const table = page.getByRole('table', { name: 'Comments this month' });
    await expect(page.locator('#month-table').getByRole('table')).toHaveCount(1);
    await expect(table.getByRole('columnheader')).toHaveText(['Date', 'Comments']);
    const rows = table.getByRole('row');
    await expect(rows).toHaveCount(31);
    const cells = await rows.evaluateAll((els) => els.slice(1).map((r) => Array.from(r.querySelectorAll('[role="cell"]')).map((c) => c.textContent)));
    expect(cells[7]).toEqual(['Oct 25', 'No data']);
    expect(cells[21]).toEqual(['Nov 8', 'No data']);
    // Numbers are right-aligned
    expect(await table.getByRole('cell').nth(1).evaluate((el) => getComputedStyle(el).textAlign)).toBe('right');
    // Every day's readout says what its table row says
    const plot = page.getByRole('group', { name: 'Comments this month' });
    await plot.focus();
    await page.keyboard.press('Home');
    for (const [i, [label, value]] of cells.entries()) {
      if (i > 0) await page.keyboard.press('ArrowRight');
      await expect(readout(page, 'month')).toHaveText(value === 'No data' ? `${label}: No data` : `${label}: ${value} comments`);
    }
    await hide.click();
    await expect(page.getByRole('button', { name: 'Show Table' })).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#month-table').getByRole('table')).toHaveCount(0);
  });

  test('hovering a bar writes the readout and a null day reads No data', async ({ page }) => {
    await page.goto('/iframe.html?id=components-barchart--month&viewMode=story');
    await slots(page, 'month').first().waitFor();
    await slots(page, 'month').nth(0).hover();
    await expect(readout(page, 'month')).toHaveText('Oct 18: 31 comments');
    await expect(slots(page, 'month').nth(0).locator('.bg-fg-primary')).toHaveCount(1);
    await slots(page, 'month').nth(7).hover();
    await expect(readout(page, 'month')).toHaveText('Oct 25: No data');
    await expect(page.locator('#month .bg-fg-primary')).toHaveCount(0);
    // Leaving the plot clears it when the plot does not have focus
    await page.mouse.move(5, 5);
    await expect(readout(page, 'month')).toHaveText('');
    // With focus, leaving keeps the bar the keys or the pointer chose
    await page.getByRole('group', { name: 'Comments this month' }).focus();
    await page.keyboard.press('ArrowLeft');
    await slots(page, 'month').nth(3).hover();
    await expect(readout(page, 'month')).toHaveText('Oct 21: 40 comments');
    await page.mouse.move(5, 5);
    await expect(readout(page, 'month')).toHaveText('Oct 21: 40 comments');
  });

  test('a stacked day reads its total and each source, and the table has a column per source', async ({ page }) => {
    await page.goto('/iframe.html?id=components-barchart--stacked&viewMode=story');
    const plot = page.getByRole('group', { name: 'Comments this week' });
    await plot.focus();
    await page.keyboard.press('Home');
    await expect(readout(page, 'stacked')).toHaveText('Nov 10: 40 comments. Figma 18, Jira 11, Notion 7, GitHub 4.');
    await page.getByRole('button', { name: 'Show Table' }).click();
    await expect(page.getByRole('table', { name: 'Comments this week' }).getByRole('columnheader')).toHaveText(['Date', 'Figma', 'Jira', 'Notion', 'GitHub', 'Total']);
  });

  test('long source names wrap at 375px with no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-barchart--stacked-long-names&viewMode=story');
    await page.getByRole('list', { name: 'Sources' }).waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });

  test('forced colors keep four fills that differ by pattern', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/iframe.html?id=components-barchart--stacked&viewMode=story');
    const swatches = page.getByRole('list', { name: 'Sources' }).locator('li > span[aria-hidden]');
    await expect(swatches).toHaveCount(4);
    const looks = await swatches.evaluateAll((els) => els.map((el) => {
      const c = getComputedStyle(el);
      const canvas = getComputedStyle(document.body).backgroundColor;
      const drawn = c.backgroundImage !== 'none' || c.boxShadow !== 'none' || (c.backgroundColor !== canvas && c.backgroundColor !== 'rgba(0, 0, 0, 0)');
      return { drawn, key: `${c.backgroundImage.slice(0, 20)}|${c.boxShadow}` };
    }));
    expect(looks.every((l) => l.drawn)).toBe(true);
    expect(new Set(looks.map((l) => l.key)).size).toBe(4);
  });

  test('each stacked segment is as tall as its share of the day', async ({ page }) => {
    await page.goto('/iframe.html?id=components-barchart--stacked&viewMode=story');
    await slots(page, 'stacked').first().waitFor();
    const heights = await slots(page, 'stacked').nth(0).locator('[data-series]').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    const total = heights.reduce((sum, h) => sum + h, 0);
    // Nov 10: 18, 11, 7 and 4 of 40
    for (const [k, value] of [18, 11, 7, 4].entries()) expect(Math.abs(heights[k] - (total * value) / 40)).toBeLessThan(0.6);
  });

  test('choosing a stacked day at 375px does not move the plot', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-barchart--stacked-long-names&viewMode=story');
    const plot = page.locator('#stacked-long [role="group"]');
    await plot.waitFor();
    const before = (await plot.boundingBox())!.y;
    await plot.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(readout(page, 'stacked-long')).not.toHaveText('');
    expect((await plot.boundingBox())!.y).toBe(before);
  });

  test('the stacked chart case counts a month by week, in bars wide enough to read at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--chart-stacked&viewMode=story');
    await page.getByRole('radio', { name: 'Month' }).click();
    const plot = page.getByRole('group', { name: 'Comments per week' });
    await plot.waitFor();
    const bars = plot.locator('[data-series="0"]');
    await expect(bars).toHaveCount(4);
    expect((await bars.first().boundingBox())!.width).toBeGreaterThan(24);
    await plot.focus();
    await page.keyboard.press('Home');
    await expect(page.locator('#chart-stacked-per-day [role="status"]')).toContainText('Oct 20: 302 comments.');
  });
});

test.describe('LineChart', () => {
  const readout = (page: Page, id: string) => page.locator(`#${id} [role="status"][aria-live="polite"]`);
  const story = (name: string) => `/iframe.html?id=components-linechart--${name}&viewMode=story`;

  test('a gap breaks the line and reads No data; one point draws a dot; a huge value reads short on the axis and exact in the readout', async ({ page }) => {
    await page.goto(story('two-series'));
    const plot = page.getByRole('group', { name: 'Tasks opened and done' });
    await plot.waitFor();
    // Nov 8 breaks both lines into two runs; neither drops to 0
    const ds = await page.locator('#two-series [role="group"] svg path').evaluateAll((els) => els.map((el) => el.getAttribute('d') ?? ''));
    expect(ds).toHaveLength(2);
    for (const d of ds) {
      expect(d.match(/M/g)).toHaveLength(2);
      expect(d).not.toMatch(/ 100(L|M|$)/);
    }
    await plot.focus();
    await page.keyboard.press('Home');
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await expect(readout(page, 'two-series')).toHaveText('Nov 8: No data');
    // A day with no data draws no dot
    await expect(page.locator('#two-series .rounded-full')).toHaveCount(0);
    await page.getByRole('button', { name: 'Show Table' }).click();
    const row = page.getByRole('table', { name: 'Tasks opened and done' }).getByRole('row').nth(6);
    await expect(row.getByRole('cell')).toHaveText(['Nov 8', 'No data', 'No data']);

    await page.goto(story('one-point'));
    const dot = page.locator('#one-point .rounded-full');
    await expect(dot).toHaveCount(1);
    const box = (await dot.boundingBox())!;
    expect(box.width).toBe(12);
    const svg = (await page.locator('#one-point [role="group"] svg').boundingBox())!;
    expect(Math.abs(box.x + box.width / 2 - (svg.x + svg.width / 2))).toBeLessThanOrEqual(0.5);

    await page.goto(story('huge'));
    const huge = page.getByRole('group', { name: 'Comments per day' });
    await huge.waitFor();
    await expect(page.locator('#huge [role="group"] span.h-0')).toHaveText(['1.5M', '1M', '500K', '0']);
    await huge.focus();
    await page.keyboard.press('End');
    await expect(readout(page, 'huge')).toHaveText('Nov 16: 1,234,567 comments');
    await page.getByRole('button', { name: 'Show Table' }).click();
    await expect(page.getByRole('table', { name: 'Comments per day' }).getByRole('row').last().getByRole('cell')).toHaveText(['Nov 16', '1,234,567']);
  });

  test('arrows move the highlighted day and the readout names both series', async ({ page }) => {
    await page.goto(story('two-series'));
    const plot = page.getByRole('group', { name: 'Tasks opened and done' });
    await plot.waitFor();
    await expect(plot).toHaveAccessibleDescription('More tasks were opened than done on every day. Nov 8 has no data.');
    // The legend names both lines above the plot
    await expect(page.locator('#two-series ul li')).toHaveText(['Opened', 'Done']);
    await page.keyboard.press('Tab');
    await expect(plot).toBeFocused();
    expect(await plot.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
    await expect(readout(page, 'two-series')).toHaveText('');
    await expect(page.locator('#two-series .border-l')).toHaveCount(0);
    await page.keyboard.press('ArrowRight');
    await expect(readout(page, 'two-series')).toHaveText('Nov 3: 24 opened, 15 done');
    // One dot per series and the day's line, at the plot's left edge
    await expect(page.locator('#two-series .rounded-full')).toHaveCount(2);
    const svg = page.locator('#two-series [role="group"] svg');
    const marker = page.locator('#two-series .border-l.border-misc-divider');
    // How far the day's line is from the plot's left (0) or right (1) edge, both read in the same poll
    const offEdge = (side: 0 | 1) => async () => {
      const [m, p] = [(await marker.boundingBox())!, (await svg.boundingBox())!];
      return Math.abs(m.x - (p.x + side * p.width));
    };
    await expect.poll(offEdge(0)).toBeLessThanOrEqual(1);
    await page.keyboard.press('End');
    await expect(readout(page, 'two-series')).toHaveText('Nov 16: 55 opened, 46 done');
    await expect.poll(offEdge(1)).toBeLessThanOrEqual(1);
    await page.keyboard.press('ArrowRight');
    await expect(readout(page, 'two-series')).toHaveText('Nov 16: 55 opened, 46 done');
    // The readout says what the table says, day by day
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Show Table' })).toBeFocused();
    await page.keyboard.press('Enter');
    const rows = page.getByRole('table', { name: 'Tasks opened and done' }).getByRole('row');
    await expect(rows.first().getByRole('columnheader')).toHaveText(['Date', 'Opened', 'Done']);
    await expect(rows).toHaveCount(15);
    const cells = await rows.evaluateAll((els) => els.slice(1).map((r) => Array.from(r.querySelectorAll('[role="cell"]')).map((c) => c.textContent ?? '')));
    await plot.focus();
    await page.keyboard.press('Home');
    for (const [i, [label, a, b]] of cells.entries()) {
      if (i > 0) await page.keyboard.press('ArrowRight');
      await expect(readout(page, 'two-series')).toHaveText(a === 'No data' && b === 'No data' ? `${label}: No data` : `${label}: ${a} opened, ${b} done`);
    }
    // Tab leaves the plot
    await page.keyboard.press('Shift+Tab');
    await expect(plot).not.toBeFocused();
    await expect(readout(page, 'two-series')).toHaveText('');
  });

  test('in forced colors the lines are CanvasText', async ({ page }) => {
    for (const colorScheme of ['dark', 'light'] as const) {
      await page.emulateMedia({ forcedColors: 'active', colorScheme });
      await page.goto(story('two-series'));
      const paths = page.locator('#two-series svg path, #two-series svg line');
      await expect(paths).toHaveCount(4);
      const canvasText = await page.evaluate(() => {
        const probe = document.createElement('span');
        probe.style.color = 'CanvasText';
        document.body.append(probe);
        const c = getComputedStyle(probe).color;
        probe.remove();
        return c;
      });
      expect(canvasText).toBe(colorScheme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)');
      // Both lines and both legend swatches; the dash still tells the series apart
      expect(await paths.evaluateAll((els) => els.map((el) => getComputedStyle(el).stroke))).toEqual(Array(4).fill(canvasText));
    }
  });

  test('the line stays 2px wide at 375 and 1024', async ({ page }) => {
    for (const width of [375, 1024]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(story('two-series'));
      const svg = page.locator('#two-series [role="group"] svg');
      await svg.waitFor();
      const svgBox = (await svg.boundingBox())!;
      const lines = await page.locator('#two-series [role="group"] svg path').evaluateAll((els) => els.map((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return { width: s.strokeWidth, effect: s.vectorEffect, left: r.left, right: r.right, height: r.height };
      }));
      for (const l of lines) {
        expect(l.width).toBe('2px');
        expect(l.effect).toBe('non-scaling-stroke');
        // The path spans the plot from the first day to the last
        expect(Math.abs(l.left - svgBox.x)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(l.right - (svgBox.x + svgBox.width))).toBeLessThanOrEqual(0.5);
        expect(l.height).toBeGreaterThan(10);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      // At most six x labels, none overlapping or leaving the plot
      const labels = page.locator('#two-series [role="group"] span[title]');
      await expect(labels).toHaveText(['Nov 3', 'Nov 6', 'Nov 9', 'Nov 12', 'Nov 16']);
      const boxes = await labels.evaluateAll((els) => els.map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, full: el.scrollWidth <= el.clientWidth };
      }));
      for (const [i, b] of boxes.entries()) {
        expect(b.left).toBeGreaterThanOrEqual(svgBox.x - 0.5);
        expect(b.right).toBeLessThanOrEqual(svgBox.x + svgBox.width + 0.5);
        expect(b.full).toBe(true);
        if (i > 0) expect(b.left).toBeGreaterThanOrEqual(boxes[i - 1].right);
      }
    }
  });
});

test.describe('StatTile', () => {
  test('four tiles in an AppShell fit at 768, 1024, and 1280 with a pane open', async ({ page }) => {
    for (const [width, pane] of [[768, false], [1024, false], [1280, false], [1280, true]] as const) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/iframe.html?id=components-stattile--in-app-shell&viewMode=story${pane ? '&args=pane:!true' : ''}`);
      await page.locator('dl').first().waitFor();
      if (pane) await expect(page.getByRole('complementary', { name: 'Notes' })).toBeVisible();
      await settled(page);
      const tiles = await page.locator('dl').evaluateAll((els) =>
        els.map((dl) => {
          const value = dl.querySelector('dd span') as HTMLElement;
          // One line box: every rect of the text a person sees shares one top (the sr-only copy is skipped)
          const tops = new Set<number>();
          const walker = document.createTreeWalker(value, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (n.parentElement?.closest('.sr-only')) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            for (const r of range.getClientRects()) tops.add(Math.round(r.top));
          }
          return { label: dl.querySelector('dt')!.textContent, over: dl.scrollWidth - dl.clientWidth, valueOver: value.scrollWidth - value.clientWidth, lines: tops.size };
        }),
      );
      expect(tiles.length, `${width} pane ${pane}`).toBe(4);
      // Two across at 768 makes two rows; four across at 1024 and 1280 makes one
      const tops = await page.locator('dl').evaluateAll((els) => els.map((dl) => Math.round(dl.getBoundingClientRect().top)));
      if (!pane) expect(new Set(tops).size, `rows of tiles at ${width}`).toBe(width === 768 ? 2 : 1);
      for (const t of tiles) {
        expect(t.over, `${t.label} at ${width} pane ${pane} overflows`).toBeLessThanOrEqual(0);
        expect(t.valueOver, `${t.label} at ${width} pane ${pane} clips its value`).toBeLessThanOrEqual(0);
        // With a pane open at 1280 a tile is 124px wide, so a long value may break onto a second line. It is never clipped.
        if (!pane) expect(t.lines, `${t.label} at ${width} wraps its value`).toBe(1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `page scrolls sideways at ${width}`).toBe(true);
    }
  });
});

test.describe('Toaster announcer', () => {
  // Records each live region's text every time it changes, as a screen reader would get it, from before the story mounts
  const listen = (page: Page) =>
    page.addInitScript(() => {
      const heard: Record<string, string[]> = { polite: [], assertive: [] };
      const emptyAtFirst: Record<string, boolean> = {};
      const last: Record<string, string> = {};
      (window as unknown as { heard: typeof heard; emptyAtFirst: typeof emptyAtFirst }).heard = heard;
      (window as unknown as { emptyAtFirst: typeof emptyAtFirst }).emptyAtFirst = emptyAtFirst;
      new MutationObserver(() => {
        document.querySelectorAll('#storybook-root [aria-live]').forEach((el) => {
          const region = el.getAttribute('aria-live')!;
          const text = el.textContent ?? '';
          if (!(region in last)) emptyAtFirst[region] = text === '';
          if (last[region] !== text) heard[region].push(text);
          last[region] = text;
        });
      }).observe(document, { subtree: true, childList: true, characterData: true });
    });
  // The texts written, without the clears between them
  const heard = (page: Page, region: 'polite' | 'assertive') =>
    page.evaluate((r) => (window as unknown as { heard: Record<string, string[]> }).heard[r].filter(Boolean), region);
  const open = async (page: Page, onMount = false) => {
    await listen(page);
    await page.goto(`/iframe.html?id=components-toaster--announcer-probe&viewMode=story${onMount ? '&args=onMount:!true' : ''}`);
    await page.getByRole('button', { name: 'One Toast' }).waitFor();
  };
  const polite = (page: Page) => page.locator('#storybook-root .sr-only[role="status"][aria-live="polite"][aria-atomic="true"]');
  const assertive = (page: Page) => page.locator('#storybook-root .sr-only[role="alert"][aria-live="assertive"][aria-atomic="true"]');
  // Long enough for the queue to have written anything left in it
  const queueDrained = (page: Page) => page.waitForTimeout(600);

  test('the live regions are in the page before the first toast', async ({ page }) => {
    await open(page);
    await expect(polite(page)).toHaveCount(1);
    await expect(assertive(page)).toHaveCount(1);
    await expect(polite(page)).toHaveText('');
    await expect(assertive(page)).toHaveText('');
    await page.getByRole('button', { name: 'One Toast' }).click();
    await expect.poll(() => heard(page, 'polite')).toEqual(['Invite sent']);
    expect(await page.evaluate(() => (window as unknown as { emptyAtFirst: Record<string, boolean> }).emptyAtFirst)).toEqual({ polite: true, assertive: true });
  });

  test('a burst of three is announced once each, in order', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Three Toasts' }).click();
    // Closing one while the others wait drops none and repeats none
    await page.getByRole('button', { name: 'Dismiss' }).first().click();
    const three = ['Q3 plan deleted', 'Sync runs every hour. The next one starts at 1:00 PM.', 'Two seats left'];
    await expect.poll(() => heard(page, 'polite')).toEqual(three);
    await queueDrained(page);
    expect(await heard(page, 'polite')).toEqual(three);
    expect(await heard(page, 'assertive')).toEqual([]);
  });

  test('the same message twice is announced twice', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Same Toast Twice' }).click();
    await expect.poll(() => heard(page, 'polite')).toEqual(['Copied', 'Copied']);
    await queueDrained(page);
    expect(await heard(page, 'polite')).toEqual(['Copied', 'Copied']);
  });

  test('an error is announced assertively', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Error Toast' }).click();
    await expect.poll(() => heard(page, 'assertive')).toEqual(['Could not upload photo.jpg']);
    await expect(assertive(page)).toHaveText('Could not upload photo.jpg');
    await queueDrained(page);
    expect(await heard(page, 'polite')).toEqual([]);
  });

  test('a toast fired on mount is announced', async ({ page }) => {
    await open(page, true);
    await expect.poll(() => heard(page, 'polite')).toEqual(['Workspace ready']);
    // The region was there, empty, before the text went in
    expect(await page.evaluate(() => (window as unknown as { emptyAtFirst: Record<string, boolean> }).emptyAtFirst.polite)).toBe(true);
  });

  test('no announcer timer runs while no toast waits', async ({ page }) => {
    // Counts the live 150 ms intervals: the announcer's tick
    await page.addInitScript(() => {
      const live = new Set<unknown>();
      const set = window.setInterval.bind(window);
      const clear = window.clearInterval.bind(window);
      (window as unknown as { ticks: () => number }).ticks = () => live.size;
      window.setInterval = ((fn: TimerHandler, ms?: number, ...rest: unknown[]) => {
        const id = set(fn, ms, ...rest);
        if (ms === 150) live.add(id);
        return id;
      }) as typeof window.setInterval;
      window.clearInterval = ((id?: number) => {
        live.delete(id);
        clear(id);
      }) as typeof window.clearInterval;
    });
    const ticks = () => page.evaluate(() => (window as unknown as { ticks: () => number }).ticks());
    await open(page);
    await queueDrained(page);
    expect(await ticks()).toBe(0);
    await page.getByRole('button', { name: 'Three Toasts' }).click();
    await expect.poll(ticks).toBe(1);
    await expect.poll(() => heard(page, 'polite')).toHaveLength(3);
    await expect.poll(ticks).toBe(0);
    // A later toast starts it again, and it stops again once heard
    await page.getByRole('button', { name: 'One Toast' }).click();
    await expect.poll(() => heard(page, 'polite')).toHaveLength(4);
    await expect.poll(ticks).toBe(0);
  });

  test('the visible toast has no live role', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Error Toast' }).click();
    await page.getByRole('button', { name: 'One Toast' }).click();
    const shown = page.locator('#storybook-root span.text-body2');
    await expect(shown).toHaveText(['Invite sent', 'Could not upload photo.jpg']);
    for (const text of await shown.all()) {
      await expect(text).toBeVisible();
      expect(await text.evaluate((el) => el.closest('[role], [aria-live]'))).toBeNull();
    }
    // Only the two hidden regions are live
    await expect(page.locator('#storybook-root [role="status"], #storybook-root [role="alert"], #storybook-root [aria-live]')).toHaveCount(2);
  });
});

test.describe('Select name', () => {
  // Chromium's accessibility node for the combobox: what a screen reader is given as name and value
  const axNode = async (page: Page) => {
    const client = await page.context().newCDPSession(page);
    const { root } = await client.send('DOM.getDocument');
    const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#storybook-root [role="combobox"]' });
    const { nodes } = await client.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
    const node = nodes[0];
    return { name: node.name?.value, value: node.value?.value };
  };

  test('the Select is heard with its label and its value', async ({ page }) => {
    await page.goto('/iframe.html?id=components-select--labelled&viewMode=story&args=aria-label:Language');
    const combo = page.getByRole('combobox');
    // Nothing chosen: the placeholder is the value
    await expect(combo).toHaveAccessibleName('Language');
    expect(await axNode(page)).toEqual({ name: 'Language', value: 'Select a category' });
    await combo.click();
    await page.getByRole('option', { name: 'Work' }).click();
    // The label stays the name and the chosen label is the value a screen reader reads after it
    await expect(combo).toHaveAccessibleName('Language');
    await expect.poll(() => axNode(page)).toEqual({ name: 'Language', value: 'Work' });
  });

  test('a multiple Select exposes every chosen label as its value', async ({ page }) => {
    await page.goto('/iframe.html?id=components-select--multi-select&viewMode=story&args=aria-label:Tags');
    const combo = page.getByRole('combobox');
    await expect(combo).toHaveAccessibleName('Tags');
    await combo.click();
    await page.getByRole('option', { name: 'React' }).click();
    await page.getByRole('option', { name: 'Vue' }).click();
    await expect(combo).toHaveAccessibleName('Tags');
    await expect.poll(() => axNode(page)).toEqual({ name: 'Tags', value: 'React, Vue' });
  });

  test('a Select with no label is named by its value text', async ({ page }) => {
    await page.goto('/iframe.html?id=components-select--default&viewMode=story');
    await expect(page.getByRole('combobox')).toHaveAccessibleName('Select an option');
    expect((await axNode(page)).value).toBe('Select an option');
  });
});

test.describe('Markdown', () => {
  test('Markdown server and client markup match', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/iframe.html?id=components-markdown--hydrate-probe&viewMode=story');
    await expect(page.locator('[data-hydrated="true"]')).toBeAttached();
    await expect(page.locator('[data-same]')).toHaveAttribute('data-same', 'true');
    expect(errors).toEqual([]);
    // Hydrated, the Copy button works
    await expect(page.getByRole('button', { name: 'Copy ts code' })).toBeVisible();
  });

  test('a reply links out in a new tab, keeps mailto in place, and never runs a script', async ({ page }) => {
    let dialogs = 0;
    page.on('dialog', (d) => {
      dialogs += 1;
      void d.dismiss();
    });
    await page.goto('/iframe.html?id=components-markdown--agent-reply&viewMode=story');
    const guide = page.getByRole('link', { name: 'export guide (opens in a new tab)' });
    await expect(guide).toHaveAttribute('target', '_blank');
    await expect(guide).toHaveAttribute('rel', 'noopener noreferrer');
    const mail = page.getByRole('link', { name: 'help@acme.example' });
    await expect(mail).toHaveAttribute('href', 'mailto:help@acme.example');
    await expect(mail).not.toHaveAttribute('target', /./);
    // The page's outline goes on below the message: # is an h3, ## an h4
    await expect(page.getByRole('heading', { level: 3, name: 'Export your projects' })).toBeVisible();

    await page.goto('/iframe.html?id=components-markdown--fallbacks&viewMode=story');
    await expect(page.getByText('A link that runs a script prints its words with no link.')).toBeVisible();
    await expect(page.getByRole('link')).toHaveCount(0);
    await expect(page.locator('#storybook-root script, #storybook-root b, #storybook-root img')).toHaveCount(0);
    await expect(page.getByText("<script>alert('hi')</script>", { exact: false })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Table' })).toContainText('| Pro | $12 |');
    await expect(page.getByText('A chart of exports by week')).toBeVisible();
    expect(dialogs).toBe(0);
  });

  test('at 375 a long code line scrolls in its own region and the page never scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['agent-reply', 'fallbacks', 'streaming']) {
      await page.goto(`/iframe.html?id=components-markdown--${id}&viewMode=story`);
      await expect(page.locator('#storybook-root pre').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), id).toBe(true);
    }
    await page.goto('/iframe.html?id=components-markdown--agent-reply&viewMode=story');
    const code = page.getByRole('region', { name: 'ts code' });
    expect(await code.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await code.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => code.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });
});

test.describe('Batch 10 cases', () => {
  test('no case of batch 10 scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['cookie-choice-banner', 'cookie-choice-settings', 'newsletter-signup-inline', 'newsletter-signup-section', 'plan-comparison-table', 'billing-page-trial']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      // The story rendered: a missing story shows Storybook's error page, which never scrolls sideways
      await page.locator('#storybook-root > *').first().waitFor({ timeout: 5000 });
      await page.waitForTimeout(150);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('Reject All is as easy to reach as Accept All and both remove the banner', async ({ page }) => {
    for (const choice of ['Reject All', 'Accept All']) {
      await page.goto('/iframe.html?id=cases--cookie-choice-banner&viewMode=story');
      // The banner names what Accept All turns on and what Reject All turns off
      await expect(page.getByText('Accept All also allows cookies that count visits and cookies for marketing. Reject All turns both off.', { exact: false })).toBeVisible();
      const accept = page.getByRole('button', { name: 'Accept All' });
      const reject = page.getByRole('button', { name: 'Reject All' });
      await expect(accept).toBeVisible();
      // Same type and size: the same classes and the same height
      expect(await reject.getAttribute('class')).toBe(await accept.getAttribute('class'));
      const [a, r] = [await accept.boundingBox(), await reject.boundingBox()];
      expect(r!.height).toBe(a!.height);
      // The banner comes first in Tab order, and Reject is the next stop after Accept
      await page.keyboard.press('Tab');
      await expect(accept).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(reject).toBeFocused();
      // The banner sits in the flow above the header, never over it
      const header = await page.locator('header').boundingBox();
      const banner = await page.getByRole('heading', { name: 'Cookies on Acme' }).boundingBox();
      expect(banner!.y + banner!.height).toBeLessThanOrEqual(header!.y);
      await page.getByRole('button', { name: choice }).click();
      await expect(page.getByRole('heading', { name: 'Cookies on Acme' })).toHaveCount(0);
      await expect(page.getByRole('main')).toBeFocused();
    }
  });

  test('Cookie Settings saves one choice for the group and starts with every optional switch off', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--cookie-choice-settings&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Cookie Settings' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('switch', { name: 'Needed to run the site' })).toBeChecked();
    await expect(dialog.getByRole('switch', { name: 'Needed to run the site' })).toBeDisabled();
    await expect(dialog.getByRole('switch', { name: 'Visit counts' })).not.toBeChecked();
    await expect(dialog.getByRole('switch', { name: 'Marketing' })).not.toBeChecked();
    // One Save for the group: a switch saves nothing on its own
    await expect(dialog.getByRole('button', { name: /^Save/ })).toHaveCount(1);
    // Save follows the rule 'A setting saves in place, or with one Save Button': disabled while nothing changed
    const save = dialog.getByRole('button', { name: 'Save Choices' });
    await expect(save).toBeDisabled();
    await dialog.getByRole('switch', { name: 'Visit counts' }).click();
    await expect(dialog.getByRole('switch', { name: 'Visit counts' })).toBeChecked();
    await expect(save).toBeEnabled();
    // A change back to what was saved disables it again
    await dialog.getByRole('switch', { name: 'Visit counts' }).click();
    await expect(save).toBeDisabled();
    await dialog.getByRole('switch', { name: 'Visit counts' }).click();
    await save.click();
    await expect(dialog.getByRole('button', { name: 'Saved' })).toBeEnabled();
    await expect(save).toBeVisible({ timeout: 4000 });
    await expect(save).toBeDisabled();
    await dialog.getByRole('switch', { name: 'Marketing' }).click();
    await expect(save).toBeEnabled();
    await dialog.getByRole('switch', { name: 'Marketing' }).click();
    // Cancel after a save keeps what was saved
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toHaveCount(0);

    // From the banner, 'Choose Cookies' opens the same switches, all off, and a save removes the banner
    await page.goto('/iframe.html?id=cases--cookie-choice-banner&viewMode=story');
    await page.getByRole('button', { name: 'Choose Cookies' }).click();
    const choose = page.getByRole('dialog', { name: 'Cookie Settings' });
    await expect(choose.getByRole('switch', { name: 'Visit counts' })).not.toBeChecked();
    await expect(choose.getByRole('switch', { name: 'Marketing' })).not.toBeChecked();
    // Nothing is saved yet, so saving every switch off is a choice: Save is enabled at once
    await expect(choose.getByRole('button', { name: 'Save Choices' })).toBeEnabled();
    await choose.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('button', { name: 'Choose Cookies' })).toBeFocused();
    await page.getByRole('button', { name: 'Choose Cookies' }).click();
    await choose.getByRole('button', { name: 'Save Choices' }).click();
    await expect(page.getByRole('heading', { name: 'Cookies on Acme' })).toHaveCount(0);
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('a bad newsletter address shows the error under the field and the Button stays enabled', async ({ page }) => {
    for (const id of ['inline', 'section']) {
      await page.goto(`/iframe.html?id=cases--newsletter-signup-${id}&viewMode=story`);
      const field = page.getByRole('textbox', { name: 'Email address' });
      const subscribe = page.getByRole('button', { name: 'Subscribe' });
      await field.fill('dana@');
      await subscribe.click();
      const message = page.getByText('Enter an email address, like name@example.com.');
      await expect(message).toBeVisible();
      await expect(field).toHaveAccessibleDescription(/Enter an email address, like name@example.com\./);
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      const [f, m] = [await field.boundingBox(), await message.boundingBox()];
      expect(m!.y, id).toBeGreaterThanOrEqual(f!.y + f!.height);
      await expect(subscribe).toBeEnabled();
      await expect(subscribe).not.toHaveAttribute('aria-disabled', 'true');
      // An empty field has words of its own
      await field.fill('');
      await subscribe.click();
      await expect(page.getByText('Enter your email.')).toBeVisible();
    }
  });

  test('a newsletter success replaces the form and takes focus', async ({ page }) => {
    for (const id of ['inline', 'section']) {
      await page.goto(`/iframe.html?id=cases--newsletter-signup-${id}&viewMode=story`);
      await page.getByRole('textbox', { name: 'Email address' }).fill('dana@example.com');
      await page.getByRole('textbox', { name: 'Email address' }).press('Enter');
      // While it sends, the Button keeps its label and is busy
      await expect(page.getByRole('button', { name: 'Subscribe' })).toHaveAttribute('aria-busy', 'true');
      // The field is read-only while it sends, so focus stays in it
      await expect(page.getByRole('textbox', { name: 'Email address' })).toBeFocused();
      const line = page.getByText('Check your email to confirm.');
      await expect(line).toBeFocused();
      await expect(page.getByRole('textbox', { name: 'Email address' })).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Subscribe' })).toHaveCount(0);
    }
  });

  test('the plan comparison reads as a table with row headers', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--plan-comparison-table&viewMode=story');
    const table = page.getByRole('table', { name: 'Compare plans' });
    await expect(table.getByRole('columnheader')).toHaveText(['Feature', 'Free', 'Pro', 'Business']);
    await expect(table.getByRole('rowheader')).toHaveText(['Price', 'Members', 'AI agent responses', 'Storage', 'Export to PDF', 'Priority support']);
    await expect(table.getByRole('rowheader', { name: 'Members' })).toBeVisible();
    // The row header is not a cell, so the cells are Free, Pro and Business in order
    const members = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Members' }) });
    await expect(members.getByRole('cell').nth(1)).toHaveText('Unlimited members');
    const pdf = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Export to PDF' }) });
    await expect(pdf.getByRole('cell')).toHaveText(['Not included', 'Included', 'Included']);
    await expect(table.getByRole('button')).toHaveCount(0);
    // On a phone the header row stays and the table scrolls in its own region
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(table.getByRole('columnheader', { name: 'Pro' })).toBeAttached();
    const region = page.getByRole('region', { name: 'Compare plans' });
    expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  });
});

test.describe('Batch 10 updated cases', () => {
  const story = (id: string) => `/iframe.html?id=cases--${id}&viewMode=story`;

  test('a trial says the day it ends and the amount charged then, and End Trial asks first', async ({ page }) => {
    await page.goto(story('billing-page-trial'));
    await expect(page.getByText('Trial', { exact: true })).toBeVisible();
    await expect(page.getByText('Acme is on a free trial of Pro until Dec 1, 2026.')).toBeVisible();
    await expect(page.getByText('Then Acme pays $24.00 each month: 3 members at $8.00 per member per month.')).toBeVisible();
    await expect(page.getByText('Your card is charged $24.00 on Dec 1, 2026.')).toBeVisible();
    const end = page.getByRole('button', { name: 'End Trial' });
    await end.click();
    const dialog = page.getByRole('dialog', { name: 'End Trial' });
    await expect(dialog.getByText('Acme moves to Free now. Nothing is charged.')).toBeVisible();
    // 'Cancel' comes first, as in every confirm
    await expect(dialog.getByRole('button')).toHaveText(['Cancel', 'End Trial']);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(end).toBeFocused();
    await expect(page.getByText('Trial', { exact: true })).toBeVisible();
    // Confirmed: busy with its label, then the plan shows Free where it was and takes focus
    await end.click();
    await dialog.getByRole('button', { name: 'End Trial' }).click();
    await expect(dialog.getByRole('button', { name: 'End Trial' })).toHaveAttribute('aria-busy', 'true');
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 3, name: 'Free' })).toBeFocused();
    await expect(page.getByText('Trial', { exact: true })).toHaveCount(0);
    await expect(page.getByText('The trial ended. Nothing was charged.')).toBeVisible();
  });

  test('a refund is its own row with a minus, and only a full refund marks its charge Refunded', async ({ page }) => {
    await page.goto(story('invoice-list-table'));
    const table = page.getByRole('table', { name: 'Invoices' });
    const row = (description: string) => table.getByRole('row').filter({ has: page.getByRole('cell', { name: description, exact: true }) });
    const cells = (description: string) => row(description).getByRole('cell');
    for (const [description, date, amount, status] of [
      ['Refund for 15 days of Pro, Oct 2026', 'Oct 16, 2026', '-$12.00', 'Issued'],
      ['Pro plan, Oct 2026', 'Oct 1, 2026', '$24.00', 'Paid'],
      ['Refund for Pro plan, Aug 2026', 'Aug 6, 2026', '-$24.00', 'Issued'],
      ['Pro plan, Aug 2026', 'Aug 1, 2026', '$24.00', 'Refunded'],
    ]) {
      await expect(cells(description).nth(0), description).toHaveText(date);
      await expect(cells(description).nth(2), description).toHaveText(amount);
      await expect(cells(description).nth(3), description).toHaveText(status);
    }
    await expect(row('Refund for Pro plan, Aug 2026').getByRole('link', { name: 'Download refund for Aug 6, 2026, opens in a new tab' })).toBeVisible();
    // Newest first, each refund just above the charge it refunds
    const dates = await table.getByRole('row').evaluateAll((rows) => rows.slice(1, 7).map((r) => r.querySelector('[role="cell"]')?.textContent));
    expect(dates).toEqual(['Nov 1, 2026', 'Oct 16, 2026', 'Oct 1, 2026', 'Sep 1, 2026', 'Aug 6, 2026', 'Aug 1, 2026']);
  });

  test('a percent tile in the stat row is heard in percentage points', async ({ page }) => {
    await page.goto(story('stat-row-tiles'));
    const tile = page.locator('dl').filter({ hasText: 'Share marked done' });
    await expect(tile.getByText('Up 3 pts from last week')).toBeVisible();
    await expect(tile.getByText('Up 3 pts from last week')).toHaveAttribute('aria-hidden', 'true');
    await expect(tile.getByText('Up 3 percentage points from last week')).toHaveClass(/sr-only/);
  });

  test("the ask page reads the agent's answer from markdown", async ({ page }) => {
    await page.goto(story('ask-page-answered'));
    const answer = page.getByRole('article', { name: 'Acme Agent, agent' }).first();
    await expect(answer.getByRole('list').first().getByRole('listitem')).toHaveCount(3);
    await expect(answer.locator('ol')).toHaveCount(1);
    await expect(answer.getByRole('link', { name: 'launch plan (opens in a new tab)' })).toHaveAttribute('href', 'https://acme.example/docs/launch-plan');
    await expect(answer.locator('strong')).toHaveText('Mia Park');
    // No mark is left as raw text
    expect(await answer.textContent()).not.toMatch(/\*\*|\]\(|^\d\. /m);
  });
});

// 2.27.0
const part = (page: Page, id: string, width?: number, args = '') =>
  (async () => {
    if (width) await page.setViewportSize({ width, height: 812 });
    await page.goto(`/iframe.html?id=components-${id}&viewMode=story${args ? `&args=${args}` : ''}`);
    await page.locator('#storybook-root > *').first().waitFor();
  })();
const noSideScroll = async (page: Page) => {
  const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(doc.scroll).toBeLessThanOrEqual(doc.client);
};

test.describe('Composer drop and paste', () => {
  const open = async (page: Page, disabled = false) => {
    await part(page, 'composer--drop-probe', undefined, disabled ? 'disabled:!true' : '');
    const field = page.getByRole('textbox', { name: 'Message Acme Agent' });
    await field.waitFor();
    return field;
  };
  const box = (page: Page) => page.locator('#story-composer').locator('..');
  const drops = (page: Page) => page.getByTestId('drops');
  // Fires a drag event carrying files, or text when `text` is set, and says whether the part took it
  const fireDrag = (page: Page, type: string, { selector = '#story-composer', files = ['a.png'], text = '' } = {}) =>
    page.evaluate(
      ({ type, selector, files, text }) => {
        const transfer = new DataTransfer();
        if (text) transfer.setData('text/plain', text);
        else for (const name of files) transfer.items.add(new File(['x'], name, { type: name.endsWith('.png') ? 'image/png' : 'text/plain' }));
        const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: transfer });
        const el = selector === 'box' ? document.querySelector('#story-composer')!.parentElement! : document.querySelector(selector)!;
        el.dispatchEvent(event);
        return event.defaultPrevented;
      },
      { type, selector, files, text },
    );
  const lit = async (page: Page, on: boolean) => {
    if (on) await expect(box(page)).toHaveClass(/border-dashed border-fg-primary/);
    else await expect(box(page)).not.toHaveClass(/border-dashed/);
  };

  test('the drag state holds over the textarea and clears on the last leave', async ({ page }) => {
    await open(page);
    await lit(page, false);
    await fireDrag(page, 'dragenter', { selector: 'box' });
    await lit(page, true);
    await fireDrag(page, 'dragenter');
    await fireDrag(page, 'dragleave', { selector: 'box' });
    await lit(page, true);
    await fireDrag(page, 'dragleave');
    await lit(page, false);
  });

  test('the drag state clears on drop, on Escape and on dragend', async ({ page }) => {
    await open(page);
    await fireDrag(page, 'dragenter');
    await lit(page, true);
    await fireDrag(page, 'drop');
    await lit(page, false);
    await fireDrag(page, 'dragenter');
    await lit(page, true);
    await page.keyboard.press('Escape');
    await lit(page, false);
    await fireDrag(page, 'dragenter');
    await lit(page, true);
    await page.evaluate(() => window.dispatchEvent(new DragEvent('dragend')));
    await lit(page, false);
  });

  test('a drop on the textarea passes every file once and leaves the text alone', async ({ page }) => {
    const field = await open(page);
    await field.fill('Here it is.');
    expect(await fireDrag(page, 'drop', { files: ['photo.png', 'notes.txt'] })).toBe(true);
    await expect(page.getByText('photo.png', { exact: true })).toBeVisible();
    await expect(page.getByText('notes.txt', { exact: true })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'added' })).toHaveText('2 files added');
    await expect(drops(page)).toHaveText('1');
    await expect(field).toHaveValue('Here it is.');
  });

  test('a text drag is left to the browser', async ({ page }) => {
    await open(page);
    expect(await fireDrag(page, 'dragenter', { text: 'words' })).toBe(false);
    await lit(page, false);
    expect(await fireDrag(page, 'dragover', { text: 'words' })).toBe(false);
    expect(await fireDrag(page, 'drop', { text: 'words' })).toBe(false);
    await expect(drops(page)).toHaveText('0');
  });

  test("Chrome's own text drop into the textarea still inserts the text", async ({ page }) => {
    const field = await open(page);
    const at = (await field.boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    const data = { items: [{ mimeType: 'text/plain', data: 'dragged' }], dragOperationsMask: 1 };
    for (const type of ['dragEnter', 'dragOver', 'drop'] as const) await cdp.send('Input.dispatchDragEvent', { type, x: at.x + 20, y: at.y + at.height / 2, data });
    await expect(field).toHaveValue('dragged');
    await lit(page, false);
    await expect(drops(page)).toHaveText('0');
  });

  test('disabled: a file drop is taken from the page and ignored', async ({ page }) => {
    await open(page, true);
    for (const selector of ['#story-composer', 'box']) {
      await fireDrag(page, 'dragenter', { selector });
      await lit(page, false);
      expect(await fireDrag(page, 'dragover', { selector })).toBe(true);
      expect(await fireDrag(page, 'drop', { selector })).toBe(true);
    }
    await expect(drops(page)).toHaveText('0');
  });

  // Chrome's own drag input, with a real file from disk, not events made in the page
  for (const disabled of [false, true]) {
    test(`a real file drag onto the ${disabled ? 'disabled ' : ''}textarea ${disabled ? 'neither opens nor adds it' : 'adds it'}`, async ({ page }) => {
      const field = await open(page, disabled);
      const url = page.url();
      const at = (await field.boundingBox())!;
      const cdp = await page.context().newCDPSession(page);
      const data = { items: [], files: [path.join(root, 'README.md')], dragOperationsMask: 1 };
      const x = at.x + at.width / 2;
      const y = at.y + at.height / 2;
      for (const type of ['dragEnter', 'dragOver'] as const) await cdp.send('Input.dispatchDragEvent', { type, x, y, data });
      await lit(page, !disabled);
      await cdp.send('Input.dispatchDragEvent', { type: 'drop', x, y, data });
      await expect(drops(page)).toHaveText(disabled ? '0' : '1');
      await expect(page.getByText('README.md', { exact: true })).toHaveCount(disabled ? 0 : 1);
      await lit(page, false);
      await expect(field).toHaveValue('');
      expect(page.url()).toBe(url);
    });
  }

  test('a pasted file is taken, pasted text stays native, and spellcheck and lang reach the textarea', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const field = await open(page);
    await expect(field).toHaveAttribute('spellcheck', 'true');
    await expect(field).toHaveAttribute('lang', 'en');
    const prevented = await field.evaluate((el) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['x'], 'pasted.png', { type: 'image/png' }));
      const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: transfer });
      el.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(prevented).toBe(true);
    await expect(page.getByText('pasted.png', { exact: true })).toBeVisible();
    await page.evaluate(() => navigator.clipboard.writeText('plain words'));
    await field.focus();
    await page.keyboard.press('ControlOrMeta+V');
    await expect(field).toHaveValue('plain words');
    await expect(page.getByRole('status').filter({ hasText: 'added' })).toHaveText('pasted.png added');
  });
});

test.describe('FileChip thumbnail', () => {
  test('a picture is a 24px decoration; a broken one shows the kind; other states keep their marks', async ({ page }) => {
    await part(page, 'filechip--thumbnails', 375);
    const images = page.locator('#storybook-root img');
    // Only the ready picture is drawn: uploading and failed keep their marks, and the broken one falls back
    await expect(images).toHaveCount(1);
    await expect(images).toHaveAttribute('alt', '');
    const size = await images.boundingBox();
    expect([size!.width, size!.height]).toEqual([24, 24]);
    await expect(page.getByText('broken.png', { exact: true })).toBeVisible();
    await expect(page.locator('#storybook-root').getByText('PNG', { exact: true })).toHaveCount(1);
    await noSideScroll(page);
  });

  test('a new URL starts over, and going back to a broken one tries it again', async ({ page }) => {
    await part(page, 'filechip--thumbnail-probe');
    const images = page.locator('#storybook-root img');
    const kind = page.locator('#storybook-root').getByText('PNG', { exact: true });
    await expect(kind).toBeVisible();
    await expect(images).toHaveCount(0);
    await page.getByRole('button', { name: 'Good URL' }).click();
    await expect(images).toHaveCount(1);
    await expect.poll(() => images.evaluate((i: HTMLImageElement) => i.complete)).toBe(true);
    await expect(kind).toHaveCount(0);
    await page.getByRole('button', { name: 'Broken URL' }).click();
    await expect(kind).toBeVisible();
    await expect(images).toHaveCount(0);
  });
});

test.describe('Accordion secondTitle', () => {
  const preview = /The empty state has no action/;

  test('names stay the title, the second line describes the button, and the arrow keys still move', async ({ page }) => {
    await part(page, 'accordion--second-title');
    await expect(page.getByRole('heading', { name: 'Design', exact: true })).toBeVisible();
    const design = page.getByRole('button', { name: 'Design', exact: true });
    await expect(design).toHaveAccessibleDescription(preview);
    await design.click();
    await expect(design).toHaveAccessibleDescription('');
    await expect(page.getByText(preview)).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Design', exact: true })).toBeVisible();
    const security = page.getByRole('button', { name: 'Security', exact: true });
    await design.focus();
    await page.keyboard.press('ArrowUp');
    await expect(security).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(design).toBeFocused();
    await page.keyboard.press('Home');
    await expect(security).toBeFocused();
    await page.keyboard.press('End');
    await expect(design).toBeFocused();
  });

  test('at 320px the second line is one cut line and the page does not scroll sideways', async ({ page }) => {
    await part(page, 'accordion--second-title', 320);
    const line = page.getByText(preview);
    const m = await line.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth, height: el.getBoundingClientRect().height, one: parseFloat(getComputedStyle(el).lineHeight), cut: getComputedStyle(el).textOverflow }));
    expect(m.scroll).toBeGreaterThan(m.client);
    expect(m.height).toBeLessThanOrEqual(m.one + 1);
    expect(m.cut).toBe('ellipsis');
    const chevron = (await page.getByRole('button', { name: 'Design', exact: true }).locator('svg').boundingBox())!;
    expect(chevron.width).toBeGreaterThan(0);
    expect(chevron.x + chevron.width).toBeLessThanOrEqual(320);
    await noSideScroll(page);
  });
});

test.describe('Alert closeLabel and SourceCard onLinkClick', () => {
  test('closeLabel names the close button, which still closes the alert', async ({ page }) => {
    await part(page, 'alert--close-label');
    await expect(page.getByRole('button', { name: 'Dismiss' })).toHaveCount(0);
    const close = page.getByRole('button', { name: 'Turn off plan mode' });
    await close.click();
    await expect(close).toHaveCount(0);
  });

  test('onLinkClick hears a click and Enter, and preventDefault keeps the page', async ({ page }) => {
    await part(page, 'sourcecard--link-click');
    const url = page.url();
    const link = page.getByRole('link', { name: /Pricing notes/ });
    await link.click();
    await expect(page.getByTestId('link-clicks')).toHaveText('1');
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('link-clicks')).toHaveText('2');
    expect(page.url()).toBe(url);
  });
});

test.describe('CodeBlock maxRows', () => {
  test('the code is five lines tall, scrolls by keyboard, and Copy takes every row', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await part(page, 'codeblock--max-rows');
    const region = page.getByRole('region', { name: 'Tool result' });
    const m = await region.evaluate((el) => {
      const s = getComputedStyle(el);
      return { scroll: el.scrollHeight, client: el.clientHeight, line: parseFloat(s.lineHeight), pad: parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) };
    });
    expect(m.scroll).toBeGreaterThan(m.client);
    expect(Math.abs(m.client - (5 * m.line + m.pad))).toBeLessThanOrEqual(1);
    await page.getByRole('button', { name: 'Copy Tool result' }).focus();
    await page.keyboard.press('Tab');
    await expect(region).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Copy Tool result' }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('Row 12: read file 12 of 12');
    expect((await page.evaluate(() => navigator.clipboard.readText())).split('\n')).toHaveLength(12);
  });
});

test.describe('Diff', () => {
  test('a Diff scrolls inside itself and the page does not scroll sideways at 375px', async ({ page }) => {
    await part(page, 'diff--long-line', 375);
    const region = page.getByRole('region', { name: 'exports.ts' });
    const m = await region.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(m.scroll).toBeGreaterThan(m.client);
    await noSideScroll(page);
    await expect(region.getByText('Added: ')).toHaveCount(1);
    await expect(region.getByText('Removed: ')).toHaveCount(1);
  });

  test('the Diff region takes focus and scrolls by keyboard', async ({ page }) => {
    await part(page, 'diff--capped');
    const region = page.getByRole('region', { name: 'changelog.md' });
    const m = await region.evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight, line: parseFloat(getComputedStyle(el).lineHeight) }));
    expect(m.scroll).toBeGreaterThan(m.client);
    expect(Math.abs(m.client - 5 * m.line)).toBeLessThanOrEqual(1);
    await page.keyboard.press('Tab');
    await expect(region).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  });
});

test.describe('DiffText', () => {
  test('a DiffText with one very long word wraps inside itself at 375px', async ({ page }) => {
    await part(page, 'difftext--long-word', 375);
    const block = page.getByRole('group', { name: 'Suggested text' });
    const m = await block.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth, height: el.getBoundingClientRect().height, line: parseFloat(getComputedStyle(el).lineHeight) }));
    expect(m.scroll).toBeLessThanOrEqual(m.client);
    expect(m.height).toBeGreaterThan(m.line * 2);
    await noSideScroll(page);
    await expect(block.getByText('Added: ')).toHaveCount(1);
    await expect(block.getByText('Removed: ')).toHaveCount(1);
  });
});

test.describe('TextField ref, Paragraph status and List', () => {
  test('a button clears the field and puts focus back in it', async ({ page }) => {
    await part(page, 'textfield--ref-focus');
    await page.getByRole('button', { name: 'Clear search' }).click();
    const field = page.getByRole('textbox', { name: 'Search pages' });
    await expect(field).toHaveValue('');
    await expect(field).toBeFocused();
    await page.keyboard.type('plan');
    await expect(field).toHaveValue('plan');
  });

  test('the status line is there first and changes in place', async ({ page }) => {
    await part(page, 'paragraph--status');
    const status = page.getByRole('status');
    await expect(status).toHaveText('0 of 3 pages imported.');
    const node = (await status.elementHandle())!;
    await page.getByRole('button', { name: 'Import next page' }).click();
    await expect(status).toHaveText('1 of 3 pages imported.');
    expect(await status.evaluate((el, first) => el === first, node)).toBe(true);
  });

  test('start numbers the list and itemProps gives an item its id', async ({ page }) => {
    await part(page, 'list--number-start');
    await expect(page.locator('#storybook-root ol')).toHaveAttribute('start', '4');
    await part(page, 'list--item-props');
    await expect(page.locator('#storybook-root li').first()).toHaveAttribute('id', 'note-1');
  });
});

test.describe('Popover tabWithin and virtual anchor', () => {
  test('tabWithin: Tab moves inside, and leaving at either end closes to the anchor', async ({ page }) => {
    await part(page, 'popover--tab-within');
    const trigger = page.getByRole('button', { name: 'Create Task' });
    const dialog = page.getByRole('dialog', { name: 'Create task' });
    const field = dialog.getByRole('textbox', { name: 'Title' });
    await trigger.click();
    await expect(field).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Create' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(field).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('tabWithin: a radio group is one stop, and summary and editable text are stops', async ({ page }) => {
    await part(page, 'popover--tab-within-controls-probe');
    const trigger = page.getByRole('button', { name: 'Open controls' });
    const dialog = page.getByRole('dialog', { name: 'Controls' });
    const before = dialog.getByRole('button', { name: 'Before' });
    const radio = (name: string) => dialog.getByRole('radio', { name });
    const summary = dialog.locator('summary');
    const notes = dialog.getByRole('textbox', { name: 'Notes' });
    await trigger.click();
    await before.focus();
    // Forward: the checked radio stands for its group, and a group with none checked gives its first
    for (const stop of [radio('Medium'), summary, notes, radio('Ann')]) {
      await page.keyboard.press('Tab');
      await expect(stop).toBeFocused();
    }
    // Back: the same stops, from any radio of a group
    for (const stop of [notes, summary, radio('Medium'), before]) {
      await page.keyboard.press('Shift+Tab');
      await expect(stop).toBeFocused();
    }
    // An unchecked radio focused by script still counts as its group's stop
    await radio('High').focus();
    await page.keyboard.press('Tab');
    await expect(summary).toBeFocused();
    // An open details puts its content in the order
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Hidden until open' })).toBeFocused();
    // The last group is the end: from its first radio, none checked, Tab leaves
    await radio('Ann').focus();
    await page.keyboard.press('Tab');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    // With none checked, Shift+Tab into a group lands on its last radio
    await trigger.click();
    await dialog.evaluate((el) => el.append(Object.assign(document.createElement('button'), { textContent: 'After' })));
    await dialog.getByRole('button', { name: 'After' }).focus();
    await page.keyboard.press('Shift+Tab');
    await expect(radio('Ben')).toBeFocused();
  });

  test('in a Modal: the Tab trap does not take focus, and Escape closes only the Popover', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await part(page, 'popover--in-modal-probe');
    const modal = page.getByRole('dialog', { name: 'Probe' });
    const form = page.getByRole('dialog', { name: 'Create task' });
    await modal.getByRole('button', { name: 'Create Task' }).click();
    await expect(form.getByRole('textbox', { name: 'Title' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(form.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(form).toHaveCount(0);
    await expect(modal).toBeVisible();

    await modal.getByRole('button', { name: 'Open virtual' }).click();
    const virtual = page.getByRole('dialog', { name: 'Virtual' });
    await expect(virtual).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(virtual).toHaveCount(0);
    await expect(modal).toBeVisible();
    // With a virtual anchor, a press anywhere outside closes it, the element it came from too
    await modal.getByRole('button', { name: 'Open virtual' }).click();
    await expect(virtual).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(virtual).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('virtual anchor on a selection: it sits below and keeps the selection', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await part(page, 'popover--virtual-anchor-on-selection');
    const text = page.getByText('Select some of these words.');
    await text.click({ clickCount: 3 });
    const dialog = page.getByRole('dialog', { name: 'Selected text' });
    const quote = dialog.getByRole('button', { name: 'Quote' });
    await expect(quote).toBeVisible();
    expect(await page.evaluate(() => getSelection()!.toString().trim())).toContain('Acme ships');
    const at = (await text.boundingBox())!;
    await expect.poll(async () => (await dialog.boundingBox())!.y).toBeGreaterThan(at.y);
    await quote.click();
    await expect(page.getByText(/^Quoted: Select some/)).toBeVisible();
    await expect(dialog).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('SidePane back step: the pane takes the new title and focus goes to it', async ({ page }) => {
    await part(page, 'sidepane--back-and-meta');
    await page.getByRole('button', { name: 'Back to Plan' }).click();
    await expect(page.getByRole('complementary', { name: 'Plan', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Plan', exact: true })).toBeFocused();
  });
});

test.describe('MenuItem link onClick and disabled', () => {
  const counts = (page: Page, link: number, stay: number, row: number, off: number) =>
    expect(page.locator('output')).toHaveText(`link ${link}, stay ${stay}, row ${row}, disabled ${off}`);

  test('a link row runs onClick once for Enter and once for a click', async ({ page }) => {
    await part(page, 'menuitem--click-probe');
    const profile = page.getByRole('link', { name: 'Profile' });
    await profile.focus();
    await page.keyboard.press('Enter');
    await counts(page, 1, 0, 0, 0);
    await profile.click();
    await counts(page, 2, 0, 0, 0);
    // Without preventDefault the link still navigates
    await expect.poll(() => page.url()).toMatch(/#profile$/);
  });

  test('preventDefault in onClick keeps the page', async ({ page }) => {
    await part(page, 'menuitem--click-probe');
    const url = page.url();
    const stay = page.getByRole('link', { name: 'Stay here' });
    await stay.focus();
    await page.keyboard.press('Enter');
    await counts(page, 0, 1, 0, 0);
    await stay.click();
    await counts(page, 0, 2, 0, 0);
    expect(page.url()).toBe(url);
  });

  test('a disabled row is no link, is skipped by Tab, and never runs onClick', async ({ page }) => {
    await part(page, 'menuitem--click-probe');
    await expect(page.getByRole('link', { name: 'Creating' })).toHaveCount(0);
    const creating = page.getByText('Creating', { exact: true }).locator('xpath=ancestor::*[@aria-disabled="true"]');
    const rename = page.getByText('Rename', { exact: true }).locator('xpath=ancestor::*[@tabindex="0"]');
    await rename.focus();
    await page.keyboard.press('Tab');
    await expect(creating).not.toBeFocused();
    // Playwright counts aria-disabled as not enabled, so the click is forced
    await creating.click({ force: true });
    await creating.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await counts(page, 0, 0, 0, 0);
    await rename.focus();
    await page.keyboard.press('Space');
    await counts(page, 0, 0, 1, 0);
  });

  test("a navigable Menu's arrow keys skip a disabled row", async ({ page }) => {
    await part(page, 'menuitem--navigable-disabled-probe');
    await expect(item(page, 'Open')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(item(page, 'Delete')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(item(page, 'Open')).toBeFocused();
  });

  test('the AppShell phone menu stays open on a disabled item', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-appshell--disabled-choice&viewMode=story');
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer).toBeVisible();
    await expect.poll(async () => (await drawer.boundingBox())!.x).toBe(0);
    for (const name of ['Creating…', 'Website']) {
      await drawer.getByText(name, { exact: true }).click({ force: true });
      await settled(page);
      await expect(drawer).toBeVisible();
    }
    await drawer.getByText('Inbox', { exact: true }).click();
    await expect(drawer).toBeHidden();
  });
});

test.describe('TitleBar actionsWrap', () => {
  test('the actions take their own line only in the narrow column', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await part(page, 'titlebar--actions-wrap');
    const headings = page.getByRole('heading', { name: 'Launch checklist' });
    const shares = page.getByRole('button', { name: 'Share' });
    const top = async (l: ReturnType<Page['locator']>) => (await l.boundingBox())!;
    const narrow = [await top(headings.nth(0)), await top(shares.nth(0))];
    expect(narrow[1].y).toBeGreaterThanOrEqual(narrow[0].y + narrow[0].height);
    const wide = [await top(headings.nth(1)), await top(shares.nth(1))];
    expect(wide[1].y).toBeLessThan(wide[0].y + wide[0].height);
    expect(wide[1].x).toBeGreaterThan(wide[0].x);
  });
});

test.describe('Tooltip in a Modal', () => {
  test('Escape hides the tooltip and leaves the Modal open; a second Escape closes the Modal', async ({ page }) => {
    await page.goto('/iframe.html?id=components-tooltip--in-modal-probe&viewMode=story');
    const settings = page.getByRole('button', { name: 'Settings' });
    // The Modal focuses its first control, which shows the tooltip
    await expect(settings).toBeFocused();
    await expect(page.getByRole('tooltip')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tooltip')).toHaveCount(0);
    await expect(page.getByTestId('modal-state')).toHaveText('open');
    await expect(page.getByRole('dialog', { name: 'Probe' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('modal-state')).toHaveText('closed');
  });
});

test.describe('Modal when its opener is removed', () => {
  const confirm = async (page: Page, id: string) => {
    await page.goto(`/iframe.html?id=components-modal--${id}&viewMode=story`);
    await page.getByRole('button', { name: 'Delete Alpha' }).click();
    await page.getByRole('dialog', { name: 'Delete Row' }).getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Delete Alpha' })).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  };

  test('focus goes where returnFocus points', async ({ page }) => {
    await confirm(page, 'removed-opener-return-focus-probe');
    await expect(page.getByRole('heading', { name: 'Rows' })).toBeFocused();
  });

  test('without returnFocus, focus falls to the page as before', async ({ page }) => {
    await confirm(page, 'removed-opener-probe');
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  });

  test('when the opener is still there, focus goes back to it even with returnFocus', async ({ page }) => {
    await page.goto('/iframe.html?id=components-modal--removed-opener-return-focus-probe&viewMode=story');
    const opener = page.getByRole('button', { name: 'Delete Beta' });
    await opener.click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(opener).toBeFocused();
  });
});

test.describe('Fonts', () => {
  test('stories render in Inter and Fira Code, served from node_modules', async ({ page }) => {
    await page.goto('/iframe.html?id=components-codeblock--short&viewMode=story');
    await page.locator('#storybook-root > *').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const loaded = await page.evaluate(() =>
      Array.from(document.fonts).filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`),
    );
    expect(loaded).toEqual(expect.arrayContaining(['Inter 400', 'Fira Code 400']));
  });
});

test.describe('Focus after a confirm in the row', () => {
  const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
  // Opens the confirm on a row and checks focus is on its Cancel
  const ask = async (page: Page, opener: string, cancel: string) => {
    await button(page, opener).click();
    await expect(button(page, cancel)).toBeFocused();
  };
  // Confirms, waits for the request, and checks the row is gone
  const confirm = async (page: Page, name: string) => {
    await button(page, name).click();
    await expect(button(page, name)).toHaveCount(0);
  };

  test('API keys: Cancel, then Revoke on the middle, last and only rows', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--api-keys-list&viewMode=story');
    await button(page, 'Done').click();
    await ask(page, 'Revoke CI pipeline', 'Cancel revoking CI pipeline');
    await page.keyboard.press('Enter');
    await expect(button(page, 'Revoke CI pipeline')).toBeFocused();

    await ask(page, 'Revoke CI pipeline', 'Cancel revoking CI pipeline');
    await confirm(page, 'Revoke CI pipeline');
    await expect(button(page, 'Revoke Reporting script')).toBeFocused();

    await ask(page, 'Revoke Reporting script', 'Cancel revoking Reporting script');
    await confirm(page, 'Revoke Reporting script');
    await expect(button(page, 'Revoke Deploy bot')).toBeFocused();

    await ask(page, 'Revoke Deploy bot', 'Cancel revoking Deploy bot');
    await confirm(page, 'Revoke Deploy bot');
    await expect(button(page, 'Create Key')).toBeFocused();
  });

  test('Members list rows: members skip your own row, and the last invite sends focus to Invite Member', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--members-list-rows&viewMode=story');
    // Opens with Ben confirming
    await button(page, 'Cancel removing Ben Carter').click();
    await expect(button(page, 'Remove Ben Carter')).toBeFocused();

    await ask(page, 'Remove Omar Reyes', 'Cancel removing Omar Reyes');
    await confirm(page, 'Remove Omar Reyes');
    await expect(button(page, 'Remove Mei Tanaka')).toBeFocused();

    await ask(page, 'Remove Luis Ortega', 'Cancel removing Luis Ortega');
    await confirm(page, 'Remove Luis Ortega');
    await expect(button(page, 'Remove Mei Tanaka')).toBeFocused();

    await ask(page, 'Revoke invite for priya@acme.example', 'Cancel revoking the invite for priya@acme.example');
    await confirm(page, 'Revoke invite for priya@acme.example');
    await expect(button(page, 'Revoke invite for sam@partner.example')).toBeFocused();

    await ask(page, 'Revoke invite for sam@partner.example', 'Cancel revoking the invite for sam@partner.example');
    await confirm(page, 'Revoke invite for sam@partner.example');
    await expect(button(page, 'Invite Member')).toBeFocused();
  });

  test('Members list table: the next row is the next one as sorted', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--members-list-table&viewMode=story');
    const removes = page.getByRole('button', { name: /^Remove / });
    await removes.first().waitFor();
    const order = await removes.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')!));
    const [first, second] = order;
    await ask(page, first, `Cancel removing ${first.slice('Remove '.length)}`);
    await confirm(page, first);
    await expect(button(page, second)).toBeFocused();
  });
});

test.describe('Agent cases of batch 11', () => {
  test('no case of batch 11 scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['agent-run-failure-step-failed', 'agent-run-failure-limit-reached', 'agent-changes-review-all-at-once', 'agent-changes-review-per-change', 'agent-handoff-to-person', 'agent-handoff-to-agent', 'agent-permissions-levels', 'agent-permissions-per-tool', 'agent-memory-list', 'connection-status-row', 'connection-status-card', 'bulk-actions-list', 'bulk-actions-paged-table', 'message-send-failure-retrying', 'message-send-failure-needs-a-person', 'no-access-page', 'no-access-read-only', 'session-expired-in-place', 'session-expired-redirect', 'product-demo-still', 'product-demo-scripted', 'comparison-page-table', 'signup-from-site-plain', 'signup-from-site-with-plan']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      // The story rendered: a missing story shows Storybook's error page, which never scrolls sideways
      await page.locator('#storybook-root > *').first().waitFor({ timeout: 5000 });
      // Measure once the fonts are in and nothing is moving, not after a fixed wait
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('Accept moves focus to the next undecided change and the apply label counts accepted changes', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--agent-changes-review-per-change&viewMode=story');
    const accept = (path: string) => page.getByRole('button', { name: `Accept the change to ${path}` });
    const reason = page.getByText('Accept at least one change to apply it.');
    // With none accepted, Apply is disabled and a line says why
    await expect(page.getByRole('button', { name: 'Apply 0 Changes' })).toBeDisabled();
    await expect(reason).toBeVisible();

    await accept('pages/pricing.tsx').focus();
    await page.keyboard.press('Enter');
    await expect(accept('data/plans.json')).toBeFocused();
    await expect(page.getByRole('button', { name: 'Apply 1 Change' })).toBeEnabled();
    await expect(reason).toHaveCount(0);
    // Accepting only marks the change: nothing is applied yet
    await expect(page.getByText('Accepted', { exact: true })).toHaveCount(1);
    await expect(page.getByText(/^Applied/)).toHaveCount(0);

    // Reject is the next Button; rejecting moves on too, and the count stays the accepted count
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Reject the change to data/plans.json' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(accept('components/footer.tsx')).toBeFocused();
    await expect(page.getByRole('button', { name: 'Apply 1 Change' })).toBeVisible();
    await expect(page.getByText('Rejected', { exact: true })).toHaveCount(1);

    // The last undecided change: focus goes to Apply, which counts 2
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Apply 2 Changes' })).toBeFocused();

    // Undo puts the change back and focus on its Accept; deciding it again goes back to Apply
    await page.getByRole('button', { name: 'Undo the decision on data/plans.json' }).click();
    await expect(accept('data/plans.json')).toBeFocused();
    await expect(page.getByRole('button', { name: 'Apply 2 Changes' })).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Apply 2 Changes' })).toBeFocused();

    // The waiting time shows while the card is open, and goes once it is applied
    const waiting = page.getByText('Waits 10 more minutes, then cancels.');
    await expect(waiting).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Applied 2 changes. 1 change was not applied.')).toBeVisible({ timeout: 3000 });
    await expect(waiting).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^(Accept|Reject|Undo|Apply)/ })).toHaveCount(0);

    // With every change rejected, Apply stays disabled and focus goes to Reject All
    await page.goto('/iframe.html?id=cases--agent-changes-review-per-change&viewMode=story');
    for (const path of ['pages/pricing.tsx', 'data/plans.json', 'components/footer.tsx']) {
      await page.getByRole('button', { name: `Reject the change to ${path}` }).click();
    }
    await expect(page.getByRole('button', { name: 'Reject All' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Apply 0 Changes' })).toBeDisabled();
    await expect(reason).toBeVisible();
  });

  test('the changes card shows its waiting time, and Cancel marks it cancelled and applies nothing', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--agent-changes-review-all-at-once&viewMode=story');
    const waiting = page.getByText('Waits 10 more minutes, then cancels.');
    await expect(waiting).toBeVisible();
    // Cancel comes first, then Request Changes, then Apply Changes
    await expect(page.getByRole('button', { name: /^(Cancel|Request Changes|Apply Changes)$/ })).toHaveText(['Cancel', 'Request Changes', 'Apply Changes']);
    const cancel = page.getByRole('button', { name: 'Cancel' });
    await cancel.click();
    // The pressed Button is loading with its label; Apply cannot be pressed meanwhile
    await expect(cancel).toHaveAttribute('aria-busy', 'true');
    await expect(page.getByRole('button', { name: 'Apply Changes' })).toBeDisabled();
    await expect(page.getByText('Cancelled. Nothing was changed.')).toBeVisible({ timeout: 3000 });
    await expect(page.getByText('Cancelled', { exact: true })).toBeVisible();
    await expect(page.getByText('Applied', { exact: true })).toHaveCount(0);
    await expect(page.getByText(/^Applied the changes/)).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^(Cancel|Request Changes|Apply Changes)$/ })).toHaveCount(0);
    await expect(waiting).toHaveCount(0);

    // Apply marks the card applied, and the waiting time goes
    await page.goto('/iframe.html?id=cases--agent-changes-review-all-at-once&viewMode=story');
    await page.getByRole('button', { name: 'Apply Changes' }).click();
    await expect(page.getByText('Applied the changes to 3 files.')).toBeVisible({ timeout: 3000 });
    await expect(page.getByText('Waits 10 more minutes, then cancels.')).toHaveCount(0);
  });

  test('Try Step Again reruns only the failed step', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--agent-run-failure-step-failed&viewMode=story');
    const steps = page.getByRole('list', { name: "Acme Agent's steps" }).getByRole('listitem');
    await expect(steps).toHaveText([
      'Done: Read the pricing page',
      'Done: Add the Business plan to plans.json',
      /^Failed: Update the plan table.*Another change was saving it/,
      'Waiting: Open a pull request',
    ]);
    await expect(page.getByRole('status')).toHaveText('2 of 4 steps are done. No files were changed after step 2.');
    // The row says how long it waits for an answer, and the line goes once the run goes on
    const waiting = page.getByText('Waits 10 more minutes, then stops here.');
    await expect(waiting).toBeVisible();

    await page.getByRole('button', { name: 'Try Step Again' }).click();
    await expect(waiting).toHaveCount(0);
    // The done steps stay done; only the failed step runs again, and Stop takes focus
    await expect(page.getByRole('button', { name: 'Stop' })).toBeFocused();
    await expect(steps).toHaveText([
      'Done: Read the pricing page',
      'Done: Add the Business plan to plans.json',
      'Running: Update the plan table',
      'Waiting: Open a pull request',
    ]);
    await expect(steps.nth(3)).toHaveText('Running: Open a pull request', { timeout: 3000 });
    await expect(steps.nth(0)).toHaveText('Done: Read the pricing page');
    await expect(steps.nth(1)).toHaveText('Done: Add the Business plan to plans.json');
    await expect(steps.nth(2)).toHaveText('Done: Update the plan table');
    await expect(page.getByText('The Business plan is on the pricing page, and the pull request is open for review.')).toBeVisible({ timeout: 3000 });
  });

  test('a run that stops moves focus to its first Button and says once what is done', async ({ page }) => {
    await page.goto('/iframe.html?id=agentrunfailure--step-failed-probe&viewMode=story');
    const status = page.getByRole('status');
    await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Stop Here' })).toBeFocused({ timeout: 6000 });
    await expect(status).toHaveText('2 of 4 steps are done. No files were changed after step 2.');
    // Stop Here ends the run where it is: the failed step stays failed and the rest are cancelled
    await page.keyboard.press('Enter');
    const steps = page.getByRole('list', { name: "Acme Agent's steps" }).getByRole('listitem');
    await expect(steps.nth(2)).toHaveText('Failed: Update the plan table');
    await expect(steps.nth(3)).toHaveText('Cancelled: Open a pull request');
    await expect(status).toHaveText('Stopped at step 3. 2 of 4 steps are done. No files were changed after step 2. Steps 3 to 4 were not done.');
  });

  test('a failed run in Agent at work offers Stop Here and Try Step Again, which resumes at the failed step', async ({ page }) => {
    test.setTimeout(30000);
    await page.goto('/iframe.html?id=cases--agent-pending-reply-steps&viewMode=story');
    const steps = page.getByRole('list', { name: "Acme Agent's steps" }).getByRole('listitem');
    const status = page.getByRole('status');
    // The status line is on the page, empty, before the run fails or stops, so its text is heard
    await expect(status).toHaveText('');
    // Stop the still run: the steps stay, the one it stopped on is cancelled, and a line says what was done
    await page.getByRole('button', { name: 'Stop' }).click();
    const runAgain = page.getByRole('button', { name: 'Run Again' });
    await expect(runAgain).toBeFocused({ timeout: 3000 });
    await expect(steps).toHaveText(['Done: Read the thread', 'Done: Found the new plans', 'Cancelled: Reading the pricing page', 'Cancelled: Comparing the prices']);
    await expect(status).toHaveText('Stopped after 2 of 4 steps. The rest of the plan was not done. Nothing was changed.');
    // Run it live: the first live run fails at the pricing page
    await page.keyboard.press('Enter');
    // Stop had focus and is gone, so focus goes to the row's first Button
    await expect(page.getByRole('button', { name: 'Stop Here' })).toBeFocused({ timeout: 8000 });
    await expect(page.getByRole('button', { name: /^(Stop Here|Try Step Again)$/ })).toHaveText(['Stop Here', 'Try Step Again']);
    await expect(status).toHaveText('2 of 4 steps are done. Nothing was changed.');
    await expect(steps.nth(2)).toHaveText(/^Failed: Reading the pricing page/);

    // Try Step Again runs the failed step, not step one; Stop takes focus
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Try Step Again' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Stop' })).toBeFocused();
    await expect(steps).toHaveText(['Done: Read the thread', 'Done: Found the new plans', 'Running: Reading the pricing page']);
    await expect(page.getByText("The pricing page still shows last year's prices.", { exact: false })).toBeVisible({ timeout: 6000 });

    // Stop Here ends the run on the failed step: the steps stay, the failed one stays failed, and a line says how far it got; focus goes to Run Again
    await page.goto('/iframe.html?id=cases--agent-pending-reply-steps&viewMode=story');
    await page.getByRole('button', { name: 'Stop' }).click();
    await expect(runAgain).toBeFocused({ timeout: 3000 });
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Stop Here' })).toBeFocused({ timeout: 8000 });
    await page.keyboard.press('Enter');
    await expect(runAgain).toBeFocused();
    await expect(steps).toHaveText(['Done: Read the thread', 'Done: Found the new plans', 'Failed: Reading the pricing page', 'Cancelled: Comparing the prices']);
    await expect(status).toHaveText('Stopped after 2 of 4 steps. The rest of the plan was not done. Nothing was changed.');
  });

  test('Agent at work keeps the steps not started: waiting after a failure, cancelled after a stop', async ({ page }) => {
    test.setTimeout(30000);
    await page.goto('/iframe.html?id=cases--agent-pending-reply-steps&viewMode=story');
    const steps = page.getByRole('list', { name: "Acme Agent's steps" }).getByRole('listitem');
    // A stopped run shows every step: the one it stopped on and the ones it never started are cancelled
    await page.getByRole('button', { name: 'Stop' }).click();
    const runAgain = page.getByRole('button', { name: 'Run Again' });
    await expect(runAgain).toBeFocused({ timeout: 3000 });
    await expect(steps).toHaveText(['Done: Read the thread', 'Done: Found the new plans', 'Cancelled: Reading the pricing page', 'Cancelled: Comparing the prices']);
    // A failed run shows every step: the ones not started wait while Stop Here and Try Step Again are offered
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Stop Here' })).toBeFocused({ timeout: 8000 });
    await expect(steps).toHaveCount(4);
    await expect(steps.nth(2)).toHaveText(/^Failed: Reading the pricing page/);
    await expect(steps.nth(3)).toHaveText('Waiting: Comparing the prices');
    // Stop Here ends the run: the failed step stays failed, and the ones not started are cancelled
    await page.keyboard.press('Enter');
    await expect(runAgain).toBeFocused();
    await expect(steps.nth(3)).toHaveText('Cancelled: Comparing the prices');
  });

  test('Stop in the composer example keeps the steps, cancels the one not done, and says what was done', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--message-composer-with-tools&viewMode=story');
    await page.getByRole('button', { name: 'Mention the agent' }).click();
    const box = page.getByRole('textbox', { name: 'Message' });
    await box.fill('Check the email, please.');
    await box.press('Enter');
    await page.getByRole('button', { name: 'Stop' }).click();
    await expect(box).toBeFocused({ timeout: 3000 });
    const steps = page.getByRole('list', { name: "Acme Agent's steps" }).getByRole('listitem');
    await expect(steps).toHaveText(['Done: Read the thread', 'Cancelled: Checking the links in the email']);
    await expect(page.getByText('Stopped after 1 of 2 steps. Nothing was changed.')).toBeVisible();
  });

  test('the changes card of a plan proposal reads Cancel, Request Changes, Apply Changes, and is marked Applied', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--agent-plan-proposal-changes&viewMode=story');
    await expect(page.getByRole('button', { name: /^(Cancel|Request Changes|Apply Changes)$/ })).toHaveText(['Cancel', 'Request Changes', 'Apply Changes']);
    await expect(page.getByRole('button', { name: 'Approve' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Apply Changes' }).click();
    await expect(page.getByRole('button', { name: 'Stop' })).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('Applied', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /^(Cancel|Request Changes|Apply Changes)$/ })).toHaveCount(0);
  });

  test('a stopped run of a plan proposal keeps its step list and says how far it got', async ({ page }) => {
    test.setTimeout(30000);
    await page.goto('/iframe.html?id=cases--agent-plan-proposal-steps&viewMode=story');
    await page.getByRole('button', { name: 'Approve' }).click();
    const stop = page.getByRole('button', { name: 'Stop' });
    await expect(stop).toBeFocused({ timeout: 3000 });
    const steps = page.getByRole('list', { name: "Acme Agent's steps" }).getByRole('listitem');
    await expect(steps.nth(1)).toHaveText('Running: Add the Team plan at $25 per seat', { timeout: 3000 });
    await page.keyboard.press('Enter');
    // The whole list stays once the run has ended: the done one keeps its check, the one it stopped on and the ones not started are cancelled
    await expect(page.getByText('Stopped after 1 of 4 steps. The rest of the plan was not done.')).toBeVisible({ timeout: 3000 });
    await expect(steps).toHaveText([
      'Done: Change the Pro price from $12 to $15',
      'Cancelled: Add the Team plan at $25 per seat',
      'Cancelled: Update the plan table on the pricing page',
      'Cancelled: Open a pull request for review',
    ]);
    await expect(stop).toHaveCount(0);
    // The plan card stays as the record
    await expect(page.getByRole('list', { name: 'Proposed plan' }).getByRole('listitem')).toHaveCount(4);
  });

  test('a stopped run of a changes proposal keeps its step list and names the file that may be partly changed', async ({ page }) => {
    test.setTimeout(30000);
    await page.goto('/iframe.html?id=cases--agent-plan-proposal-changes&viewMode=story');
    await page.getByRole('button', { name: 'Apply Changes' }).click();
    const stop = page.getByRole('button', { name: 'Stop' });
    await expect(stop).toBeFocused({ timeout: 3000 });
    const steps = page.getByRole('list', { name: "Acme Agent's steps" }).getByRole('listitem');
    await expect(steps.nth(1)).toHaveText('Running: Change data/plans.json', { timeout: 3000 });
    await page.keyboard.press('Enter');
    await expect(page.getByText('Stopped after 1 of 3 files. data/plans.json may be partly changed. Check it.')).toBeVisible({ timeout: 3000 });
    await expect(steps).toHaveText(['Done: Change pages/pricing.tsx', 'Cancelled: Change data/plans.json', 'Cancelled: Change components/planTable.tsx']);
    await expect(stop).toHaveCount(0);
  });

  test("a member's view of the agent settings names the admin and changes nothing", async ({ page }) => {
    const line = 'Only admins can change these settings. Your admin is Dana Lee.';
    await page.goto('/iframe.html?id=agentpermissions--levels-member-probe&viewMode=story');
    await expect(page.getByText(line, { exact: true })).toBeVisible();
    await expect(page.getByRole('radio')).toHaveCount(3);
    for (const radio of await page.getByRole('radio').all()) await expect(radio).toBeDisabled();
    await page.goto('/iframe.html?id=agentpermissions--per-tool-member-probe&viewMode=story');
    await expect(page.getByText(line, { exact: true })).toBeVisible();
    // Each tool shows its setting and cannot be pressed or reached by Tab
    const tools = page.getByRole('radiogroup');
    await expect(tools).toHaveCount(6);
    for (const radio of await page.getByRole('radio').all()) await expect(radio).toBeDisabled();
    const first = tools.first();
    const picked = await first.getByRole('radio', { checked: true }).textContent();
    await first.getByRole('radio', { checked: false }).first().click({ force: true });
    await expect(first.getByRole('radio', { checked: true })).toHaveText(picked!);
    await expect(page.getByRole('button', { name: /^Revoke / })).toHaveCount(0);
  });

  test('Take Over goes away, puts the reader in the Tag, says who took over, and moves focus to the SourceCard', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--agent-handoff-to-person&viewMode=story');
    await expect(page.getByText('Waiting for Ben Carter')).toBeVisible();
    await page.getByRole('button', { name: 'Take Over' }).click();
    await expect(page.getByRole('link', { name: /Pricing page deploy/ })).toBeFocused({ timeout: 3000 });
    await expect(page.getByRole('button', { name: 'Take Over' })).toHaveCount(0);
    await expect(page.getByText('Waiting for Dana Lee')).toBeVisible();
    await expect(page.getByText('Dana Lee took over from Ben Carter.')).toBeVisible();
  });

  test('Revoke confirms in the row: focus to Cancel, back to Revoke, then to the next row after the app is gone', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--agent-permissions-per-tool&viewMode=story');
    await expect(page.getByText('Connected apps', { exact: true })).toBeVisible();
    const revoke = (name: string) => page.getByRole('button', { name: `Revoke ${name}` });
    const cancel = (name: string) => page.getByRole('button', { name: `Cancel revoking ${name}` });
    // The confirm opens with focus on Cancel and says what happens
    await revoke('Acme CLI').click();
    await expect(cancel('Acme CLI')).toBeFocused();
    await expect(page.getByText('Revoke Acme CLI? It stops working until someone connects it again.')).toBeVisible();
    // Cancel gives focus back to the row's Revoke
    await page.keyboard.press('Enter');
    await expect(revoke('Acme CLI')).toBeFocused();
    await expect(cancel('Acme CLI')).toHaveCount(0);
    // After the app is gone, focus goes to the next row's Revoke
    await revoke('Acme CLI').click();
    await page.getByRole('button', { name: 'Revoke Acme CLI', exact: true }).last().click();
    await expect(revoke('Acme for Slack')).toBeFocused({ timeout: 3000 });
    await expect(revoke('Acme CLI')).toHaveCount(0);
  });

  test('Forget in a memory row moves focus as the row confirm does', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--agent-memory-list&viewMode=story');
    const lead = 'Dana Lee leads the pricing work for the launch.';
    const short = 'Dana prefers short answers with a link to the task.';
    const cents = 'Prices are written with cents, such as $8.00.';
    const hours = 'Dana works from 9:00 AM to 5:00 PM Central time.';
    const more = (text: string) => page.getByRole('button', { name: `More actions for ${text}` });
    const askToForget = async (text: string) => {
      await more(text).focus();
      await page.keyboard.press('Enter');
      await page.getByRole('menuitem', { name: 'Forget' }).click();
      await expect(page.getByRole('button', { name: `Cancel forgetting ${text}` })).toBeFocused();
    };
    const forget = async (text: string) => {
      await askToForget(text);
      await page.getByRole('button', { name: `Forget ${text}` }).click();
    };

    // The confirm opens with focus on Cancel, and Cancel gives focus back to the row's More button
    await askToForget(lead);
    await page.keyboard.press('Enter');
    await expect(more(lead)).toBeFocused();

    // After forgetting, focus goes to the next row's More button
    await forget(lead);
    await expect(more(short)).toBeFocused({ timeout: 3000 });
    await expect(page.getByText(lead)).toHaveCount(0);
    // On the last row it goes to the one before
    await forget(hours);
    await expect(more(cents)).toBeFocused({ timeout: 3000 });
    await forget(cents);
    await expect(more(short)).toBeFocused({ timeout: 3000 });
    // With no row left it goes to the search field, and the list says it is empty
    await forget(short);
    await expect(page.getByRole('searchbox', { name: 'Search memories' })).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('No memories', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Forget Everything' })).toHaveCount(0);
  });

  test('Edit in a memory row puts focus in the field, then back on the row, or on search when the row is filtered out', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--agent-memory-list&viewMode=story');
    const short = 'Dana prefers short answers with a link to the task.';
    const hours = 'Dana works from 9:00 AM to 5:00 PM Central time.';
    const more = (text: string) => page.getByRole('button', { name: `More actions for ${text}` });
    const field = page.getByRole('textbox', { name: 'Memory', exact: true });
    const edit = async (text: string) => {
      await more(text).focus();
      await page.keyboard.press('Enter');
      await page.getByRole('menuitem', { name: 'Edit' }).click();
      await expect(field).toBeFocused();
    };

    // Cancel gives focus back to the row's More button
    await edit(short);
    await page.getByRole('button', { name: 'Cancel editing the memory' }).click();
    await expect(more(short)).toBeFocused();
    // Save does too, once the memory is saved
    await edit(short);
    await field.fill('Dana prefers short answers.');
    await page.getByRole('button', { name: 'Save the memory' }).click();
    await expect(more('Dana prefers short answers.')).toBeFocused({ timeout: 3000 });

    // A saved memory that no longer matches the search leaves the list, so focus goes to the search field
    const search = page.getByRole('searchbox', { name: 'Search memories' });
    await search.fill('Central');
    await edit(hours);
    await field.fill('Dana works from 9:00 AM to 5:00 PM.');
    await page.getByRole('button', { name: 'Save the memory' }).click();
    await expect(search).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('No memories match "Central"')).toBeVisible();
  });

  test('Forget Everything confirms in the section with focus on Cancel, then focus goes to the search field', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--agent-memory-list&viewMode=story');
    const forgetAll = page.getByRole('button', { name: 'Forget Everything' });
    const cancel = page.getByRole('button', { name: 'Cancel forgetting everything' });
    await forgetAll.click();
    await expect(cancel).toBeFocused();
    // Cancel gives focus back to Forget Everything
    await page.keyboard.press('Enter');
    await expect(forgetAll).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(cancel).toBeFocused();
    await page.getByRole('button', { name: 'Forget Everything' }).click();
    await expect(page.getByRole('searchbox', { name: 'Search memories' })).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('No memories', { exact: true })).toBeVisible();
    await expect(page.getByText('Acme Agent forgot every memory.')).toBeVisible();
  });
});

test.describe('App cases of batch 11', () => {
  const story = (page: Page, id: string) => page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
  const box = (page: Page, name: string) => page.getByRole('checkbox', { name, exact: true });

  test('the header Checkbox is mixed when some rows are picked', async ({ page }) => {
    await story(page, 'bulk-actions-list');
    const header = box(page, 'Select all tasks');
    const count = page.locator('#bulk-actions-list-count');
    // Opens with three of eight picked
    await expect(header).toBeChecked({ indeterminate: true });
    await expect(count).toHaveText('3 selected');
    // A press on the mixed box picks every row, the next picks none
    await header.focus();
    await page.keyboard.press('Space');
    await expect(header).toBeChecked();
    await expect(count).toHaveText('8 selected');
    await page.keyboard.press('Space');
    await expect(header).toBeChecked({ checked: false });
    await expect(count).toHaveText('8 tasks');
    // One row by keyboard makes the header mixed again, and the bar takes the toolbar's place
    await expect(page.getByRole('button', { name: 'Add Task' })).toBeVisible();
    await box(page, 'Select Translate the FAQ').focus();
    await page.keyboard.press('Space');
    await expect(header).toBeChecked({ indeterminate: true });
    await expect(count).toHaveText('1 selected');
    await expect(page.getByRole('button', { name: 'Add Task' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'More actions for 1 task' })).toBeVisible();

    // The paged table: the header speaks for the page shown
    await story(page, 'bulk-actions-paged-table');
    const pageHeader = box(page, 'Select all invoices on this page');
    await expect(pageHeader).toBeChecked({ indeterminate: true });
    await pageHeader.focus();
    await page.keyboard.press('Space');
    await expect(pageHeader).toBeChecked();
    await expect(page.locator('#bulk-actions-paged-table-count')).toHaveText('25 selected');
  });

  test('the selection bar announces the count once per change', async ({ page }) => {
    await story(page, 'bulk-actions-paged-table');
    const count = page.locator('#bulk-actions-paged-table-count');
    await expect(count).toHaveAttribute('role', 'status');
    await expect(count).toHaveText('3 selected');
    // Record the text each time the live region changes, and mark the node to see that it is never replaced
    await count.evaluate((el) => {
      const seen: string[] = [];
      (window as unknown as { seen: string[] }).seen = seen;
      (el as HTMLElement & { marked?: boolean }).marked = true;
      new MutationObserver(() => seen.push(el.textContent ?? '')).observe(el, { characterData: true, childList: true, subtree: true });
    });
    await box(page, 'Select INV-1286').focus();
    await page.keyboard.press('Space');
    await expect(count).toHaveText('4 selected');
    await box(page, 'Select all invoices on this page').focus();
    await page.keyboard.press('Space');
    await expect(count).toHaveText('25 selected');
    await page.getByRole('button', { name: 'Select All 240' }).click();
    await expect(count).toHaveText('240 selected');
    // Opening and closing a menu changes nothing, so nothing is said
    await page.getByRole('button', { name: 'More actions for 240 invoices' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual(['4 selected', '25 selected', '240 selected']);
    expect(await count.evaluate((el) => (el as HTMLElement & { marked?: boolean }).marked)).toBe(true);
  });

  test('Select All 240 keeps the selection across pages', async ({ page }) => {
    await story(page, 'bulk-actions-paged-table');
    const header = box(page, 'Select all invoices on this page');
    const count = page.locator('#bulk-actions-paged-table-count');
    const selectAll = page.getByRole('button', { name: 'Select All 240' });
    await expect(count).toHaveText('3 selected');
    await expect(selectAll).toBeVisible();

    // Page 2 has none picked, and the bar still counts the three on page 1
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(box(page, 'Select INV-1265')).toBeVisible();
    await expect(header).toBeChecked({ checked: false });
    await expect(count).toHaveText('3 selected');
    await page.getByRole('button', { name: 'Previous page' }).click();
    for (const n of ['INV-1290', 'INV-1289', 'INV-1287']) await expect(box(page, `Select ${n}`)).toBeChecked();
    await expect(box(page, 'Select INV-1288')).toBeChecked({ checked: false });
    await expect(header).toBeChecked({ indeterminate: true });

    // Select All 240 by keyboard: it goes, and focus goes to Clear Selection
    await selectAll.focus();
    await page.keyboard.press('Enter');
    await expect(count).toHaveText('240 selected');
    await expect(selectAll).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Clear Selection' })).toBeFocused();
    await expect(header).toBeChecked();
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(box(page, 'Select INV-1265')).toBeChecked();
    await expect(header).toBeChecked();
  });

  test('Clear Selection returns focus to the header Checkbox', async ({ page }) => {
    for (const [id, header, after] of [
      ['bulk-actions-list', 'Select all tasks', '8 tasks'],
      ['bulk-actions-paged-table', 'Select all invoices on this page', ''],
    ]) {
      await story(page, id);
      const clear = page.getByRole('button', { name: 'Clear Selection' });
      await clear.focus();
      await page.keyboard.press('Enter');
      await expect(box(page, header)).toBeFocused();
      await expect(box(page, header)).toBeChecked({ checked: false });
      await expect(page.locator(`#${id}-count`)).toHaveText(after);
      await expect(clear).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
    }
  });

  test('a bulk delete names the count, and focus goes to the header Checkbox', async ({ page }) => {
    await story(page, 'bulk-actions-paged-table');
    const deleteButton = page.getByRole('button', { name: 'Delete', exact: true });
    // Cancel gives focus back to Delete
    await deleteButton.click();
    const dialog = page.getByRole('dialog', { name: 'Delete 3 Invoices' });
    await expect(dialog).toContainText('This deletes INV-1290, INV-1289 and INV-1287.');
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(deleteButton).toBeFocused();

    await deleteButton.click();
    await dialog.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 3000 });
    await expect(box(page, 'Select all invoices on this page')).toBeFocused();
    await expect(page.getByRole('status').filter({ hasText: '3 invoices deleted.' })).toHaveCount(1);
    await expect(page.getByText('237 invoices', { exact: true })).toBeVisible();
    await expect(box(page, 'Select INV-1290')).toHaveCount(0);
  });

  test('a delete on the last page goes to a page with rows, and deleting every invoice shows the empty list', async ({ page }) => {
    await story(page, 'bulk-actions-paged-table');
    await page.getByRole('button', { name: 'Clear Selection' }).click();
    const next = page.getByRole('button', { name: 'Next page' });
    for (let i = 0; i < 9; i++) await next.click();
    await expect(page.getByText('Page 10 of 10').first()).toBeVisible();
    // Page 10 holds 15 invoices: pick them all and delete them
    await box(page, 'Select all invoices on this page').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#bulk-actions-paged-table-count')).toHaveText('15 selected');
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.getByRole('dialog', { name: 'Delete 15 Invoices' }).getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 3000 });
    // The pager shows a page that exists, with rows, and focus is on the header Checkbox
    await expect(page.getByText('Page 9 of 9').first()).toBeVisible();
    await expect(page.getByRole('checkbox', { name: /^Select INV-/ })).toHaveCount(25);
    await expect(box(page, 'Select all invoices on this page')).toBeFocused();

    // Every invoice: the empty list takes the table's place, and focus goes to its Button
    await box(page, 'Select all invoices on this page').focus();
    await page.keyboard.press('Space');
    await page.getByRole('button', { name: 'Select All 225' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.getByRole('dialog', { name: 'Delete 225 Invoices' }).getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 3000 });
    await expect(page.getByText('No invoices yet')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create Invoice' })).toBeFocused();
    await expect(page.getByRole('table')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Export All' })).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Invoice pages' })).toHaveCount(0);
  });

  test('a new message after a discard gets its own row, so a Discard takes out only one', async ({ page }) => {
    for (const id of ['message-send-failure-retrying', 'message-send-failure-needs-a-person']) {
      await story(page, id);
      const composer = page.getByRole('textbox', { name: 'Message' });
      const discards = page.getByRole('button', { name: /^Discard: / });
      await composer.fill('First new message.');
      await composer.press('Enter');
      await expect(discards).toHaveCount(2);
      // Discard the message the example opened with, then send another
      await discards.first().click();
      await expect(discards).toHaveCount(1);
      await composer.fill('Second new message.');
      await composer.press('Enter');
      await expect(discards).toHaveCount(2);
      // Discarding one takes out only that one
      await page.getByRole('button', { name: 'Discard: Second new message.' }).click();
      await expect(discards).toHaveCount(1);
      await expect(page.getByText('First new message.')).toBeVisible();
      await expect(page.getByText('Second new message.')).toHaveCount(0);
    }
  });

  test('Send Now and Discard move focus to the message box, which stays usable while a message waits', async ({ page }) => {
    await story(page, 'message-send-failure-retrying');
    const composer = page.getByRole('textbox', { name: 'Message' });
    const offline = page.getByText('You are offline. Messages send when you are back.');
    const status = page.getByRole('status').filter({ hasText: /^Back online/ });
    await expect(offline).toBeVisible();
    await expect(page.getByText('Not sent yet. Trying again.')).toHaveCount(1);

    // The person keeps typing and sending; the new message waits in the thread too
    await composer.fill('I can also check it on a tablet.');
    await composer.press('Enter');
    await expect(composer).toHaveValue('');
    await expect(page.getByText('I can also check it on a tablet.')).toBeVisible();
    await expect(page.getByText('Not sent yet. Trying again.')).toHaveCount(2);

    // Discard takes the new one out, and focus goes to the message box
    await page.getByRole('button', { name: 'Discard: I can also check it on a tablet.' }).click();
    await expect(page.getByText('I can also check it on a tablet.')).toHaveCount(0);
    await expect(composer).toBeFocused();

    // Send Now keeps its label while it sends, then the line goes, focus goes to the message box and it is said once
    const sendNow = page.getByRole('button', { name: /^Send now: Can you check/ });
    await sendNow.focus();
    await page.keyboard.press('Enter');
    await expect(sendNow).toHaveAttribute('aria-busy', 'true');
    await expect(composer).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('Not sent yet. Trying again.')).toHaveCount(0);
    await expect(status).toHaveText('Back online. 1 message sent.');
    await expect(offline).toHaveCount(0);
    await expect(page.getByText('Can you check the plan table on a phone before 4:00 PM?')).toBeVisible();
  });

  test('Try Again and Discard on a message that needs a person move focus to the message box', async ({ page }) => {
    await story(page, 'message-send-failure-needs-a-person');
    const composer = page.getByRole('textbox', { name: 'Message' });
    await expect(page.getByRole('link', { name: 'Reconnect Figma' })).toBeVisible();

    // A new reply cannot send either, and says so under itself
    await composer.fill('Or we keep the dark one for desktop.');
    await composer.press('Enter');
    await expect(page.getByRole('link', { name: 'Reconnect Figma' })).toHaveCount(2);
    await page.getByRole('button', { name: /^Discard: Or we keep the dark one/ }).click();
    await expect(composer).toBeFocused();

    const tryAgain = page.getByRole('button', { name: /^Try again: Yes, try the lighter one/ });
    await tryAgain.focus();
    await page.keyboard.press('Enter');
    await expect(composer).toBeFocused({ timeout: 3000 });
    await expect(page.getByRole('link', { name: 'Reconnect Figma' })).toHaveCount(0);
    await expect(page.getByRole('status').filter({ hasText: 'Message sent.' })).toHaveCount(1);
    await expect(page.getByText('Yes, try the lighter one and we check it on Monday.')).toBeVisible();
  });

  test('logging in again returns focus to the field with the kept text', async ({ page }) => {
    await story(page, 'session-expired-in-place');
    const dialog = page.getByRole('dialog', { name: 'Log In Again' });
    const password = dialog.getByLabel('Password', { exact: true });
    const note = page.getByRole('textbox', { name: 'Note to the customer' });
    const kept = 'Thanks for the order. The second box ships on Nov 20, 2026, and the invoice covers both.';
    await expect(password).toBeFocused();
    // Escape does not close it: the page cannot save until the person logs in
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    // An empty password says so under the field
    await page.keyboard.press('Enter');
    await expect(dialog.getByText('Enter your password.')).toBeVisible();
    await password.fill('test-password');
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0, { timeout: 3000 });
    await expect(note).toBeFocused();
    await expect(note).toHaveValue(kept);
  });

  test('Reconnect and Try Again move focus to a control that stays', async ({ page }) => {
    await story(page, 'connection-status-row');
    await page.getByRole('button', { name: 'Reconnect Figma' }).click();
    await expect(page.getByRole('button', { name: 'Disconnect Figma' })).toBeFocused({ timeout: 3000 });
    await expect(page.getByRole('button', { name: 'Reconnect Figma' })).toHaveCount(0);
    await expect(page.getByText('Needs reconnect')).toHaveCount(0);
    // On a row the new status is enough: no toast
    await expect(page.getByText('Figma is connected and syncing again.')).toHaveCount(0);

    // On the card the fixed source leaves: focus goes to the next one, then to the card's title
    await story(page, 'connection-status-card');
    await expect(page.getByRole('heading', { name: '2 sources need you' })).toBeVisible();
    await page.getByRole('button', { name: 'Reconnect Figma' }).click();
    const tryAgain = page.getByRole('button', { name: 'Try again to reach Notion' });
    await expect(tryAgain).toBeFocused({ timeout: 3000 });
    await expect(page.getByRole('heading', { name: '1 source needs you' })).toBeVisible();
    // The fixed source left the card, so a toast names it
    await expect(page.getByText('Figma is connected and syncing again.')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Sources', exact: true })).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('All 5 sources are working.')).toBeVisible();
  });
});

test.describe('Site cases of batch 11', () => {
  test('the scripted demo does not start under reduced motion, is labelled Example, and Play or Pause is the first control', async ({ page }) => {
    test.setTimeout(45000);
    const play = page.getByRole('button', { name: 'Play' });
    const pause = page.getByRole('button', { name: 'Pause' });
    const scene = (name: string) => page.getByRole('radio', { name });
    // The example plays on open as a real site does, unless the visitor asks for reduced motion (useReducedMotion)
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/iframe.html?id=cases--product-demo-scripted&viewMode=story');
    await expect(play).toBeVisible();
    // The frame says it is an example
    await expect(page.getByText('Example', { exact: true })).toBeVisible();
    // The demo's first control comes before the scenes, and reads Play: nothing is running
    const controls = await page.locator('#storybook-root button, #storybook-root [role="radio"]').evaluateAll((els) => els.map((e) => e.textContent?.trim()));
    expect(controls[0]).toBe('Play');
    await expect(play).not.toHaveAttribute('aria-pressed');
    await expect(scene('Answer')).toBeChecked();
    await page.waitForTimeout(6500);
    await expect(scene('Answer')).toBeChecked();
    // Not a live region: nothing in the demo is announced as it changes
    await expect(page.locator('#storybook-root [role="status"], #storybook-root [aria-live]')).toHaveCount(0);
    // Play turns into Pause on the same element, so focus stays on it
    await play.focus();
    await page.keyboard.press('Enter');
    await expect(pause).toBeFocused();
    // It plays from the scene on screen: after Answer comes Ask
    await expect(scene('Ask')).toBeChecked({ timeout: 7000 });

    // Without reduced motion it plays, and Pause stops it where it is
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload();
    await expect(pause).toBeVisible();
    await expect(scene('Ask')).toBeChecked();
    await expect(scene('Work')).toBeChecked({ timeout: 7000 });
    await pause.click();
    await expect(play).toBeFocused();
    await page.waitForTimeout(6500);
    await expect(scene('Work')).toBeChecked();
    // Picking a scene shows it and keeps the demo stopped
    await scene('Answer').click();
    await expect(page.getByText('The new pricing page goes live on Nov 20, 2026.', { exact: false })).toBeVisible();
    await expect(play).toBeVisible();

    // The still picture says so in its caption
    await page.goto('/iframe.html?id=cases--product-demo-still&viewMode=story');
    await expect(page.getByText(/^Example: /)).toBeVisible();
  });

  test('a logged-in visitor sees Open App in the site header, not Log In or Sign Up', async ({ page }) => {
    await page.goto('/iframe.html?id=siteheadercase--logged-in-probe&viewMode=story');
    await expect(page.getByRole('link', { name: 'Open App' })).toBeVisible();
    await expect(page.getByText(/^(Log In|Sign Up)$/)).toHaveCount(0);
  });

  test('an unknown plan shows the plain sign-up', async ({ page }) => {
    const root = page.locator('#storybook-root');
    await page.goto('/iframe.html?id=cases--signup-from-site-plain&viewMode=story');
    await expect(page.getByRole('form', { name: 'Sign up' })).toBeVisible();
    const plain = await root.innerHTML();
    await page.goto('/iframe.html?id=signupfromsite--unknown-plan-probe&viewMode=story');
    await expect(page.getByRole('form', { name: 'Sign up' })).toBeVisible();
    expect(await root.innerHTML()).toBe(plain);
    await expect(page.getByRole('link', { name: 'Change Plan' })).toHaveCount(0);
  });

  test('the picked plan survives a failed submit', async ({ page }) => {
    await page.goto('/iframe.html?id=signupfromsite--fail-once-probe&viewMode=story');
    const planLine = page.getByText('You picked Pro, $8.00 per member per month. You pay after a 14-day trial.');
    await expect(planLine).toBeVisible();
    await expect(page.getByRole('link', { name: 'Change Plan' })).toBeVisible();
    const password = page.getByLabel('Password', { exact: true });
    await password.fill('test-password');
    await page.getByRole('button', { name: 'Sign Up' }).click();
    // The request fails: the plan line, the plan and the fields stay as they were
    await expect(page.getByText('Your account was not created. Try again.')).toBeVisible({ timeout: 3000 });
    await expect(planLine).toBeVisible();
    await expect(page.getByRole('link', { name: 'Change Plan' })).toBeVisible();
    // The Log In tab keeps the plan too: the example's router logs where it goes
    const went = page.waitForEvent('console', (m) => m.text().startsWith('Go to '));
    await page.getByRole('tab', { name: 'Log In' }).click();
    expect((await went).text()).toBe('Go to /login?plan=pro');
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Dana Lee');
    await expect(page.getByLabel('Email', { exact: true })).toHaveValue('dana@acme.example');
    await expect(password).toHaveValue('test-password');
    // The second try works, and the first page after sign-up names the plan again
    await page.getByRole('button', { name: 'Sign Up' }).click();
    await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible({ timeout: 3000 });
    await expect(page.getByText('Your plan is Pro. The 14-day trial starts when you open the link.')).toBeVisible();
  });
});

test.describe('Part gaps of batch 11', () => {
  test('a Checkbox takes a ref and shows a new `checked` in the same render', async ({ page }) => {
    await page.goto('/iframe.html?id=components-checkbox--follows-parent&viewMode=story');
    const box = page.getByRole('checkbox', { name: 'Email me' });
    const flip = page.getByRole('button', { name: 'Flip' });
    for (const checked of [true, false, true]) {
      await flip.click();
      await expect(box).toBeChecked({ checked });
    }
    // The parent read the box right after each render and it was never one render behind
    await expect(page.getByText('Behind 0 times')).toBeVisible();
    // The ref reaches the input
    await page.getByRole('button', { name: 'Focus the box' }).click();
    await expect(box).toBeFocused();
    // A press still checks it and tells the parent
    await page.keyboard.press('Space');
    await expect(box).toBeChecked({ checked: false });
    await expect(page.getByText('Behind 0 times')).toBeVisible();
  });

  test('a disabled SegmentedControl keeps its value and takes no press, focus or arrow key', async ({ page }) => {
    await page.goto('/iframe.html?id=components-segmentedcontrol--disabled&viewMode=story');
    const group = page.getByRole('radiogroup', { name: 'Range' });
    await expect(group).toHaveAttribute('aria-disabled', 'true');
    await expect(group.getByRole('radio', { name: 'Month' })).toBeChecked();
    for (const radio of await group.getByRole('radio').all()) await expect(radio).toBeDisabled();
    await group.getByRole('radio', { name: 'Week' }).click({ force: true });
    await expect(group.getByRole('radio', { name: 'Month' })).toBeChecked();
    await page.keyboard.press('Tab');
    expect(await group.evaluate((el) => el.contains(document.activeElement))).toBe(false);
  });

  test('a Link that says it opens a new tab, inside a named table, does not make a phone page scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-table--scrolls-with-links&viewMode=story');
    const region = page.getByRole('region', { name: 'Sources' });
    await expect(region.getByRole('link', { name: 'Pricing (opens in a new tab)' })).toHaveCount(1);
    const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(doc.scroll).toBeLessThanOrEqual(doc.client);
    // The table itself still scrolls inside its region
    const m = await region.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(m.scroll).toBeGreaterThan(m.client);
  });

  test('the scripted demo follows the reduced motion setting until the visitor chooses', async ({ page }) => {
    const play = page.getByRole('button', { name: 'Play' });
    const pause = page.getByRole('button', { name: 'Pause' });
    await page.goto('/iframe.html?id=cases--product-demo-scripted&viewMode=story');
    await expect(pause).toBeVisible();
    // Asking for reduced motion while it plays stops it
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(play).toBeVisible();
    // The visitor's own Play stands, whatever the setting says after that
    await play.click();
    await expect(pause).toBeVisible();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(pause).toBeVisible();
  });

  test("TimeStamp hourCycle '12' and Diff lineNumbers show in their stories", async ({ page }) => {
    await page.goto('/iframe.html?id=components-timestamp--twelve-hour&viewMode=story');
    await expect(page.locator('time')).toHaveText(['2:40 PM', '12:05 AM', '11/16/2026 Mon 2:40 PM', '14:40']);
    await page.goto('/iframe.html?id=components-diff--line-numbers&viewMode=story');
    const firstRow = page.getByRole('region', { name: 'limits.ts' }).locator('tr').first();
    await expect(firstRow.locator('td')).toHaveText(['1', '1', '', 'export const limits = {']);
  });
});

test.describe('Mention in a message (batch 12)', () => {
  const open = async (page: Page, option: string, width?: number) => {
    if (width) await page.setViewportSize({ width, height: 812 });
    await page.goto(`/iframe.html?id=cases--message-mention-${option}&viewMode=story`);
    await page.locator('#storybook-root > *').first().waitFor();
  };

  test('a plain mention is text: Tab stops on none, the reader hears (you), and other @ words are not marked', async ({ page }) => {
    await open(page, 'plain');
    await expect(page.getByRole('link')).toHaveCount(0);
    // The reader is named twice, and each mention says so in words, not only with its fill
    await expect(page.getByText('@Dana Lee (you)', { exact: true })).toHaveCount(2);
    await expect(page.getByText('@Omar Reyes', { exact: true })).toHaveCount(1);
    await expect(page.getByText('@Acme Agent', { exact: true })).toHaveCount(1);
    // '@marketing' and the email address were not picked from the list: the line holds no mention
    const plain = page.getByText('Thanks. I will tell @marketing, and questions can go to press@example.com.', { exact: true });
    await expect(plain).toBeVisible();
    await expect(plain.locator('*')).toHaveCount(0);
    // Nothing in the thread takes focus
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.querySelector('#storybook-root')?.contains(document.activeElement))).toBe(false);
  });

  test('a linked mention is a link named by the @ and the name, in reading order, and the agent stays plain', async ({ page }) => {
    await open(page, 'linked');
    const links = page.getByRole('link');
    await expect(links).toHaveText(['@Dana Lee (you)', '@Omar Reyes', '@Dana Lee (you)', '@Ben Carter']);
    await expect(links.nth(1)).toHaveAttribute('href', '/people/omar-reyes');
    await expect(page.getByRole('link', { name: '@Acme Agent' })).toHaveCount(0);
    await expect(page.getByText('@Acme Agent', { exact: true })).toBeVisible();
    for (const i of [0, 1, 2, 3]) {
      await page.keyboard.press('Tab');
      await expect(links.nth(i)).toBeFocused();
    }
  });

  test('mentions wrap with the line at 375px', async ({ page }) => {
    for (const option of ['plain', 'linked']) {
      await open(page, option, 375);
      await page.evaluate(() => document.fonts.ready);
      await noSideScroll(page);
    }
  });
});

test.describe('Tool call (batch 12)', () => {
  const open = async (page: Page, option: string, width?: number) => {
    if (width) await page.setViewportSize({ width, height: 812 });
    await page.goto(`/iframe.html?id=cases--agent-tool-call-${option}&viewMode=story`);
    await page.locator('#storybook-root > *').first().waitFor();
  };
  const row = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
  const issues = 'Search issues in the code host';
  const visits = 'Read page visits from the analytics app';
  const links = 'Check the links on the web';

  test('each call is a closed row that says its state in words and opens in place with the keyboard', async ({ page }) => {
    await open(page, 'rows');
    for (const name of [issues, visits, links]) await expect(row(page, name)).toHaveAttribute('aria-expanded', 'false');
    await expect(row(page, issues)).toHaveAccessibleDescription('Done. 2 open issues found.');
    await expect(row(page, visits)).toHaveAccessibleDescription('Failed. The analytics app did not answer in time.');
    await expect(row(page, links)).toHaveAccessibleDescription('Running');
    // The steps of 'Agent at work' are still there, above the calls
    await expect(page.getByRole('list', { name: "Acme Agent's steps" }).getByRole('listitem')).toHaveText([
      'Done: Read the pricing page',
      'Done: Looked for known problems',
      'Running: Checking every link on the page',
    ]);

    await row(page, visits).focus();
    await page.keyboard.press('Enter');
    await expect(row(page, visits)).toHaveAttribute('aria-expanded', 'true');
    await expect(row(page, visits)).toBeFocused();
    const panel = page.getByRole('region', { name: visits });
    await expect(panel.getByText('The analytics app did not answer in 30 seconds. The run went on without the visits.')).toBeVisible();
    // The key is left out of the input
    await expect(panel.getByRole('region', { name: 'Input to analytics.page_visits' })).toContainText('"api_key": "(hidden)"');
    await expect(panel.getByRole('region', { name: 'Result from analytics.page_visits' })).toHaveText('Error 504: the request timed out after 30 seconds.');
    // The other rows stay closed, and Down moves to the next one
    await expect(row(page, issues)).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('ArrowDown');
    await expect(row(page, links)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('region', { name: links }).getByText('No result yet.')).toBeVisible();
  });

  test('Stop is on the run only, and focus follows it when the run ends', async ({ page }) => {
    await open(page, 'rows');
    const stop = page.getByRole('button', { name: 'Stop' });
    await expect(stop).toHaveCount(1);
    await stop.focus();
    await page.keyboard.press('Enter');
    // Stop went away with focus on it, so the control that takes its place has focus
    await expect(page.getByRole('button', { name: 'Run Again' })).toBeFocused({ timeout: 4000 });
    await expect(row(page, links)).toHaveAccessibleDescription('Cancelled. The run was stopped.');
    await expect(page.getByRole('status').filter({ hasText: 'Stopped' })).toHaveText('Stopped after 2 of 3 steps. Nothing was changed.');
    // The calls that ran keep their rows
    await expect(row(page, visits)).toHaveAccessibleDescription('Failed. The analytics app did not answer in time.');

    await page.keyboard.press('Enter');
    await expect(stop).toBeFocused();
  });

  test('a person reading a call keeps their place when the run ends, and the calls stay under the reply', async ({ page }) => {
    await open(page, 'rows');
    await page.getByRole('button', { name: 'Stop' }).click();
    await page.getByRole('button', { name: 'Run Again' }).click({ timeout: 4000 });
    await row(page, links).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('region', { name: links }).getByText('No result yet.')).toBeVisible();
    // The call answers and the reply lands: focus is still on the row, which now shows the result
    await expect(page.getByText(/^All 14 links on the pricing page work\./)).toBeVisible({ timeout: 6000 });
    await expect(row(page, links)).toBeFocused();
    await expect(row(page, links)).toHaveAccessibleDescription('Done. All 14 links work.');
    await expect(page.getByRole('region', { name: 'Result from links.check' })).toContainText('"working": 14');
    // The failed call is still there, and the reply says what it left out
    await expect(row(page, visits)).toHaveAccessibleDescription('Failed. The analytics app did not answer in time.');
    await expect(page.getByText(/I could not read how many people visit the page/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Stop' })).toHaveCount(0);
  });

  test('the run log shows every call open, with its state in words and no Stop', async ({ page }) => {
    await open(page, 'run-log');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([issues, visits, links]);
    for (const state of ['Done', 'Failed', 'Running']) await expect(page.getByText(state, { exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Input to analytics.page_visits' })).toContainText('"api_key": "(hidden)"');
    await expect(page.getByText('No result yet.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Stop' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Try/ })).toHaveCount(0);
    // Every Copy button says what it copies
    await expect(page.getByRole('button', { name: 'Copy Input to issues.search' })).toHaveCount(1);
  });

  test('neither option scrolls sideways at 375px, with every row open', async ({ page }) => {
    await open(page, 'rows', 375);
    for (const name of [issues, visits, links]) await row(page, name).click();
    await page.evaluate(() => document.fonts.ready);
    await noSideScroll(page);
    await open(page, 'run-log', 375);
    await page.evaluate(() => document.fonts.ready);
    await noSideScroll(page);
  });
});

test.describe('Connect a tool server (batch 12)', () => {
  const field = (page: Page) => page.getByRole('textbox', { name: 'Server address' });
  const named = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

  test('neither option scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['tool-server-connect-by-address', 'tool-server-connect-from-list']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      await page.getByRole('dialog').waitFor({ timeout: 5000 });
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('an address problem shows under the field, keeps what was typed and keeps focus in the field', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tool-server-connect-by-address&viewMode=story');
    await expect(field(page)).toBeFocused();
    // Continue is disabled while the field is empty
    await field(page).fill('');
    await expect(named(page, 'Continue')).toBeDisabled();
    // Not a full https address
    await field(page).fill('tools.plumvale.example');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Enter a full address that starts with https://, like https://tools.example.com/mcp.')).toBeVisible();
    await expect(field(page)).toBeFocused();
    await expect(field(page)).toHaveValue('tools.plumvale.example');
    // Already connected
    await field(page).fill('https://tools.harbor.example/mcp');
    await page.keyboard.press('Enter');
    await expect(page.getByText('This server is already connected as Harbor Docs.')).toBeVisible();
    await expect(field(page)).toBeFocused();
    // Nothing answers: the field was disabled while the check ran, and focus comes back to it
    await field(page).fill('https://down.plumvale.example/mcp');
    await page.keyboard.press('Enter');
    await expect(field(page)).toBeDisabled();
    // Escape does not close the Modal while the check runs
    await page.keyboard.press('Escape');
    await expect(page.getByText('Nothing answered at this address. Check it for typos, or try again in a minute.')).toBeVisible({ timeout: 3000 });
    await expect(field(page)).toBeFocused();
    await expect(field(page)).toHaveValue('https://down.plumvale.example/mcp');
    // Something answers that is not a tool server
    await field(page).fill('https://www.plumvale.example');
    await page.keyboard.press('Enter');
    await expect(page.getByText('This address answered, but not as a tool server. Ask whoever runs the server for its address.')).toBeVisible({ timeout: 3000 });
    await expect(field(page)).toBeFocused();
  });

  test('each step moves focus to its heading, and the connected server takes focus on Manage Tools', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tool-server-connect-by-address&viewMode=story');
    await expect(field(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Plumvale CRM asks you to log in' })).toBeFocused({ timeout: 3000 });
    await named(page, 'Log In').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Plumvale CRM offers 5 tools' })).toBeFocused({ timeout: 3000 });
    // Nothing is connected until Connect is pressed
    await expect(page.getByRole('link', { name: 'Manage tools of Plumvale CRM' })).toHaveCount(0);
    await expect(page.getByText('Risky: it deletes a contact for good.')).toBeVisible();
    await named(page, 'Connect').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('link', { name: 'Manage tools of Plumvale CRM' })).toBeFocused({ timeout: 3000 });
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('a server that asks for no login goes straight to its tools, and Escape gives focus back to Connect Tool Server', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tool-server-connect-by-address&viewMode=story');
    await field(page).fill('https://open.plumvale.example/mcp');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Plumvale CRM offers 5 tools' })).toBeFocused({ timeout: 3000 });
    await page.keyboard.press('Escape');
    await expect(named(page, 'Connect Tool Server')).toBeFocused();
    await expect(page.getByRole('link', { name: 'Manage tools of Plumvale CRM' })).toHaveCount(0);
    // It opens again on an empty field
    await page.keyboard.press('Enter');
    await expect(field(page)).toBeFocused();
    await expect(field(page)).toHaveValue('');
  });

  test('in the list, Cancel gives focus back to the row, a server that does not answer says so, and Connect ends on Manage Tools', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tool-server-connect-from-list&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Connect Plumvale CRM' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(named(page, 'Connect Plumvale CRM')).toBeFocused();
    // A server that does not answer: the row says so and its Button keeps focus
    await named(page, 'Connect Beacon Status').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Beacon Status did not answer, so nothing was connected. Try again in a minute.')).toBeVisible({ timeout: 3000 });
    await expect(named(page, 'Connect Beacon Status')).toBeFocused();
    // The tools show before anything is connected
    await named(page, 'Connect Plumvale CRM').focus();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible({ timeout: 3000 });
    await expect(dialog.getByText('Risky: it deletes a contact for good.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Manage tools of Plumvale CRM' })).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Connect', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('link', { name: 'Manage tools of Plumvale CRM' })).toBeFocused({ timeout: 3000 });
    await expect(named(page, 'Connect Plumvale CRM')).toHaveCount(0);
  });
});

test.describe('Tools of a connected server (batch 12)', () => {
  const named = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

  test('neither option scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['tool-server-tools-per-tool', 'tool-server-tools-on-off']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      await page.getByRole('heading', { name: 'Plumvale CRM' }).waitFor({ timeout: 5000 });
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('a risky tool offers no Allow, a new tool starts on Never, and a choice keeps focus while it saves', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tool-server-tools-per-tool&viewMode=story');
    const group = (name: string) => page.getByRole('radiogroup', { name });
    await expect(group('Delete a contact').getByRole('radio')).toHaveText(['Ask', 'Never']);
    await expect(group('Search contacts').getByRole('radio')).toHaveText(['Allow', 'Ask', 'Never']);
    await expect(group('Export contacts').getByRole('radio', { name: 'Never' })).toBeChecked();
    await expect(group('Merge contacts').getByRole('radio')).toHaveText(['Ask', 'Never']);
    await expect(group('Merge contacts').getByRole('radio', { name: 'Never' })).toBeChecked();
    // Arrow keys change the choice, and focus stays in the group while it saves
    await group('Export contacts').getByRole('radio', { name: 'Never' }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(group('Export contacts').getByRole('radio', { name: 'Ask' })).toBeChecked();
    await expect(group('Export contacts').getByRole('radio', { name: 'Ask' })).toBeFocused();
  });

  test('Try Again moves focus to Disconnect, and Disconnect confirms in the row', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tool-server-tools-per-tool&viewMode=story');
    await expect(page.getByText('Not responding', { exact: true })).toBeVisible();
    const disconnect = named(page, 'Disconnect Plumvale CRM');
    const cancel = named(page, 'Cancel disconnecting Plumvale CRM');
    await named(page, 'Try again to reach Plumvale CRM').focus();
    await page.keyboard.press('Enter');
    await expect(disconnect).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('Connected', { exact: true })).toBeVisible();
    await expect(named(page, 'Try again to reach Plumvale CRM')).toHaveCount(0);
    // The confirm opens with focus on Cancel and says what is lost
    await page.keyboard.press('Enter');
    await expect(cancel).toBeFocused();
    await expect(page.getByText('Disconnect Plumvale CRM? Acme Agent loses its 7 tools at once. You can connect it again.')).toBeVisible();
    // Cancel gives focus back to Disconnect
    await page.keyboard.press('Enter');
    await expect(disconnect).toBeFocused();
    await expect(cancel).toHaveCount(0);
    // After the server is gone, focus goes to Connect Tool Server and a toast names the server
    await page.keyboard.press('Enter');
    await expect(cancel).toBeFocused();
    await disconnect.focus();
    await page.keyboard.press('Enter');
    await expect(named(page, 'Connect Tool Server')).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('Plumvale CRM disconnected.')).toBeVisible();
    await expect(page.getByText('No tool servers')).toBeVisible();
  });

  test('Reconnect moves focus to Disconnect, a switch keeps focus while it saves, and a failed save goes back and says why', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--tool-server-tools-on-off&viewMode=story');
    await expect(page.getByText('Needs reconnect', { exact: true })).toBeVisible();
    await named(page, 'Reconnect Plumvale CRM').focus();
    await page.keyboard.press('Enter');
    await expect(named(page, 'Disconnect Plumvale CRM')).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('Connected', { exact: true })).toBeVisible();
    // New tools start off
    const tool = (name: string) => page.getByRole('switch', { name });
    await expect(tool('Export contacts')).not.toBeChecked();
    await expect(tool('Merge contacts')).not.toBeChecked();
    // A switch saves in place and keeps focus while it is busy
    await tool('Export contacts').focus();
    await page.keyboard.press('Space');
    await expect(tool('Export contacts')).toBeChecked();
    await expect(tool('Export contacts')).toHaveAttribute('aria-busy', 'true');
    await expect(tool('Export contacts')).toBeFocused();
    await expect(tool('Export contacts')).not.toHaveAttribute('aria-busy', 'true', { timeout: 3000 });
    await expect(tool('Export contacts')).toBeChecked();
    // A save that fails puts the old value back and says why beside the switch
    await tool('Update a deal').focus();
    await page.keyboard.press('Space');
    await expect(tool('Update a deal')).not.toBeChecked();
    await expect(page.getByText('Could not save. Try again.')).toBeVisible({ timeout: 3000 });
    await expect(tool('Update a deal')).toBeChecked();
    await expect(tool('Update a deal')).toBeFocused();
  });
});

test.describe('Share dialog (batch 12)', () => {
  const open = async (page: Page, option = 'people-and-link') => {
    await page.goto(`/iframe.html?id=cases--share-dialog-${option}&viewMode=story`);
    const dialog = page.getByRole('dialog', { name: 'Share Report' });
    await expect(dialog).toBeVisible();
    return dialog;
  };

  test('focus starts in the picker, people are picked as chips, and Add adds them all and says the new count', async ({ page }) => {
    const dialog = await open(page);
    const field = dialog.getByRole('combobox', { name: 'Name or email' });
    const add = dialog.getByRole('button', { name: 'Add' });
    await expect(field).toBeFocused();
    await expect(add).toBeDisabled();
    // A person who already has access shows in the list with the reason, and cannot be picked
    await page.keyboard.type('ben');
    const ben = page.getByRole('option', { name: /Ben Carter/ });
    await expect(ben).toHaveAttribute('aria-disabled', 'true');
    await expect(ben).toContainText('Has access');
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('list', { name: 'Picked people' })).toHaveCount(0);
    await expect(add).toBeDisabled();
    // Enter picks the highlighted name: it becomes a chip, and nobody is added yet
    await field.fill('mia');
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'Remove Mia Park' })).toBeVisible();
    await expect(field).toHaveValue('');
    await expect(field).toBeFocused();
    await expect(dialog.getByRole('status').filter({ hasText: 'have access' })).toHaveText('3 people have access.');
    // An address that is no one's is a row of its own, and a comma makes it a chip
    await page.keyboard.type('sam@partner.example');
    await expect(page.getByRole('option', { name: /sam@partner\.example/ })).toContainText('Not in Acme. They get an invite.');
    await page.keyboard.type(',');
    await expect(dialog.getByRole('button', { name: 'Remove sam@partner.example' })).toBeVisible();
    await expect(field).toHaveValue('');
    // Text left in the field is not a person: Add says so and adds no one
    await page.keyboard.type('zed');
    await expect(page.getByText('No one matches.').last()).toBeVisible();
    await add.click();
    await expect(field).toHaveAccessibleDescription('Enter the name of a person in Acme, or an email address.');
    await expect(dialog.getByRole('status').filter({ hasText: 'have access' })).toHaveText('3 people have access.');
    // With the list closed and the field empty, Enter adds. While it runs the field is read-only, not disabled, so focus stays in it
    await field.fill('');
    await field.focus();
    await page.keyboard.press('Enter');
    await expect(field).toHaveAttribute('readonly', '');
    await expect(field).toBeFocused();
    await expect(dialog.getByRole('combobox', { name: 'Access for Mia Park' })).toBeVisible({ timeout: 3000 });
    await expect(dialog.getByRole('combobox', { name: 'Access for sam@partner.example' })).toBeVisible();
    await expect(dialog.getByRole('list', { name: 'Picked people' })).toHaveCount(0);
    await expect(field).toBeFocused();
    await expect(add).toBeDisabled();
    await expect(dialog.getByRole('status').filter({ hasText: 'have access' })).toHaveText('5 people have access.');
    // The list shows the new people, so there is no toast. Mia now has access, so she cannot be picked twice.
    await expect(page.getByRole('alert')).toBeEmpty();
    await page.keyboard.type('mia');
    await expect(page.getByRole('option', { name: /Mia Park/ })).toHaveAttribute('aria-disabled', 'true');
    // Escape closes the list and leaves the Modal open
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(dialog).toBeVisible();
  });

  test('remove is confirmed in the row and focus moves with the confirm', async ({ page }) => {
    const dialog = await open(page);
    const field = dialog.getByLabel('Name or email');
    await dialog.getByRole('button', { name: 'Remove Ben Carter' }).focus();
    await page.keyboard.press('Enter');
    const cancel = dialog.getByRole('button', { name: 'Cancel removing Ben Carter' });
    await expect(cancel).toBeFocused();
    await expect(dialog.getByText('Remove Ben Carter?')).toBeVisible();
    // Cancel puts focus back on the row's Remove
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'Remove Ben Carter' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    // While the remove runs, Escape does not close the Modal and 'Done' is disabled
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Done' })).toBeDisabled();
    // The row is gone: focus is on the next row's Remove, and a toast names the person
    await expect(dialog.getByRole('button', { name: 'Remove Omar Reyes' })).toBeFocused({ timeout: 3000 });
    await expect(dialog.getByRole('button', { name: 'Remove Ben Carter' })).toHaveCount(0);
    await expect(page.getByText('Ben Carter removed from Q3 report.').first()).toBeVisible();
    await expect(dialog.getByRole('status').filter({ hasText: 'have access' })).toHaveText('2 people have access.');
    // With no row left to remove, focus goes to the field
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(field).toBeFocused({ timeout: 3000 });
    await expect(dialog.getByRole('status').filter({ hasText: 'has access' })).toHaveText('1 person has access.');
  });

  test('a level and the link choice save in place and keep focus, and the Modal gives focus back to Share', async ({ page }) => {
    const dialog = await open(page);
    const level = dialog.getByRole('combobox', { name: 'Access for Omar Reyes' });
    await level.click();
    await page.getByRole('option', { name: 'Can edit' }).click();
    await expect(level).toContainText('Can edit');
    await expect(level).toBeFocused();
    const link = dialog.getByRole('combobox', { name: 'Who can open the link' });
    await link.click();
    await page.getByRole('option', { name: 'Anyone with the link' }).click();
    await expect(dialog.getByText('Anyone who has the link can view this report. They do not need to log in.')).toBeVisible();
    await expect(link).toBeFocused();
    // 'Copied' shows only once the link is on the clipboard
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await dialog.getByRole('button', { name: 'Copy Link to this report' }).click();
    await expect(dialog.getByRole('button', { name: 'Copied Link to this report' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://acme.example/reports/q3');
    // Opened from 'Share', it gives focus back to 'Share'
    await dialog.getByRole('button', { name: 'Done' }).click();
    await expect(dialog).toHaveCount(0);
    const share = page.getByRole('button', { name: 'Share' });
    await share.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByLabel('Name or email')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(share).toBeFocused();
  });

  test('a person who cannot share sees who has access as text, with the link and no control that changes it', async ({ page }) => {
    const dialog = await open(page, 'view-only');
    await expect(dialog.getByText('Only the owner can change who has access. The owner is Ben Carter.')).toBeVisible();
    await expect(dialog.getByRole('combobox')).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: /Remove/ })).toHaveCount(0);
    await expect(dialog.getByRole('listitem')).toHaveCount(3);
    await expect(dialog.getByRole('button', { name: 'Copy Link to this report' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Done' })).toBeFocused();
    for (const width of [1024, 375]) {
      await page.setViewportSize({ width, height: 812 });
      const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      expect(doc.scroll).toBeLessThanOrEqual(doc.client);
    }
  });
});

test.describe('Undo (batch 12)', () => {
  test('a row is archived at once, keeps its place, and focus moves between Archive and Undo', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--undo-action-in-the-row&viewMode=story');
    const archive = page.getByRole('button', { name: 'Archive Q3 report' });
    const undo = page.getByRole('button', { name: 'Undo archiving Q3 report' });
    const below = page.getByRole('button', { name: 'Archive Roadmap' });
    const before = await below.boundingBox();
    await archive.focus();
    await page.keyboard.press('Enter');
    // No confirm and no toast: the row says it, and focus is on 'Undo' where 'Archive' was
    await expect(undo).toBeFocused();
    await expect(page.getByText('Q3 report archived.')).toHaveCount(1);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect((await below.boundingBox())?.y).toBe(before?.y);
    // 'Undo' has no timer: it is still there after a toast would have closed
    await page.waitForTimeout(5500);
    await expect(undo).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(archive).toBeFocused();
    await expect(page.getByText('Q3 report archived.')).toHaveCount(0);
    expect((await below.boundingBox())?.y).toBe(before?.y);
    // The row that opened archived can be undone too
    await page.getByRole('button', { name: 'Undo archiving Budget review' }).click();
    await expect(page.getByRole('button', { name: 'Archive Budget review' })).toBeFocused();
    // On a phone the archived row is as tall as it was too
    await page.setViewportSize({ width: 375, height: 812 });
    const narrow = await below.boundingBox();
    await archive.click();
    await expect(undo).toBeFocused();
    expect((await below.boundingBox())?.y).toBe(narrow?.y);
  });

  test('a failed archive puts the row back, moves focus back to Archive and says so in a toast that stays', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--undo-action-in-the-row&viewMode=story');
    const archive = page.getByRole('button', { name: 'Archive Hiring plan' });
    await archive.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Undo archiving Hiring plan' })).toBeFocused();
    await expect(archive).toBeFocused({ timeout: 3000 });
    const message = page.getByText('Could not archive Hiring plan. Try again.').first();
    await expect(message).toBeVisible();
    await page.waitForTimeout(5500);
    await expect(message).toBeVisible();
  });

  test('archiving the open report shows one line above the list, and Undo puts focus on the row that came back', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--undo-action-line&viewMode=story');
    // Opens as if 'Q3 report' was just archived
    await expect(page.getByText('Q3 report archived.')).toBeVisible();
    await page.getByRole('button', { name: 'Undo archiving Q3 report' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Open Q3 report' })).toBeFocused();
    await expect(page.getByText('Q3 report archived.')).toHaveCount(0);
    // Archive from the report's own page: the page closes and focus is on 'Undo' in the line
    await page.getByRole('button', { name: 'Open Budget review' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Back to Reports' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Archive' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Undo archiving Budget review' })).toBeFocused();
    await expect(page.getByText('Budget review archived.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open Budget review' })).toHaveCount(0);
    // The line has no timer
    await page.waitForTimeout(5500);
    await expect(page.getByRole('button', { name: 'Undo archiving Budget review' })).toBeFocused();
    // Leaving the list ends the line, and coming back puts focus on the row that was open
    await page.getByRole('button', { name: 'Open Hiring plan' }).click();
    await page.getByRole('button', { name: 'Back to Reports' }).click();
    await expect(page.getByRole('button', { name: 'Open Hiring plan' })).toBeFocused();
    await expect(page.getByText('Budget review archived.')).toHaveCount(0);
  });
});

test.describe('Keyboard shortcuts help (batch 12)', () => {
  // The example reads the system from the user agent, so each test sets it
  const asSystem = (page: Page, userAgent: string) =>
    page.addInitScript((ua) => Object.defineProperty(Navigator.prototype, 'userAgent', { get: () => ua }), userAgent);
  const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';
  const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

  test('the list opens from the Help menu and from Cmd or Ctrl+/, and closing gives focus to the Help button', async ({ page }) => {
    await asSystem(page, MAC);
    await page.goto('/iframe.html?id=cases--keyboard-shortcuts-modal&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Keyboard Shortcuts' });
    await expect(dialog).toBeVisible();
    // Focus lands on Close, the only control
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    // Three groups, each a list under its heading
    await expect(dialog.getByRole('heading', { level: 3 })).toHaveText(['Anywhere', 'In a message field', 'In a list or a menu']);
    await expect(dialog.getByRole('list')).toHaveCount(3);
    await expect(dialog.getByRole('listitem').first()).toHaveText('Go to a placeCmdK');
    // Each combination is one KeyCap: a kbd with a kbd per key
    await expect(dialog.getByRole('listitem').first().locator('kbd > kbd')).toHaveText(['Cmd', 'K']);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    // The menu item opens it. The item is gone on close, so focus goes to the Help button
    const help = page.getByRole('button', { name: 'Help' });
    await help.click();
    await settled(page);
    const item = page.getByRole('menuitem', { name: /Keyboard Shortcuts/ });
    await expect(item).toContainText('Cmd+/');
    // A screen reader hears the keys with the item
    await expect(item).toHaveAttribute('aria-keyshortcuts', 'Meta+/ Control+/');
    await item.click();
    await expect(dialog).toBeVisible();
    await expect(help).toHaveAttribute('aria-expanded', 'false');
    // The menu fades out for a moment after the press. Escape waits until it is gone, as a person's would:
    // while the item is still on the page, the Modal gives focus back to it, and then it is removed.
    await expect(page.locator('[role="menu"]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(help).toBeFocused();
    // The shortcut opens it from there, with Ctrl or Cmd, and focus comes back to where it was
    await page.keyboard.press('Control+/');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await expect(help).toBeFocused();
    await page.keyboard.press('Meta+/');
    await expect(dialog).toBeVisible();
    // Pressed again while the list is open, it does nothing
    await page.keyboard.press('Meta+/');
    await expect(dialog).toHaveCount(1);
    await expect(dialog).toBeVisible();
  });

  test('the keys are named for the system: Ctrl on Windows, in the list and on the menu item', async ({ page }) => {
    await asSystem(page, WINDOWS);
    await page.goto('/iframe.html?id=cases--keyboard-shortcuts-modal&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Keyboard Shortcuts' });
    await expect(dialog.getByRole('listitem').first()).toHaveText('Go to a placeCtrlK');
    await expect(dialog.getByText('Cmd')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Help' }).click();
    await expect(page.getByRole('menuitem', { name: /Keyboard Shortcuts/ })).toContainText('Ctrl+/');
  });

  test('the searchable list finds an action or a key, leaves the shortcut alone in its field, and Clear Search puts focus back', async ({ page }) => {
    await asSystem(page, MAC);
    await page.goto('/iframe.html?id=cases--keyboard-shortcuts-searchable&viewMode=story');
    const dialog = page.getByRole('dialog', { name: 'Keyboard Shortcuts' });
    const field = dialog.getByRole('searchbox', { name: 'Search shortcuts' });
    await expect(field).toBeFocused();
    const status = dialog.getByRole('status');
    await expect(status).toHaveText('20 shortcuts');
    // The field stays put in the Modal's top while the list scrolls under it
    await settled(page);
    const before = (await field.boundingBox())!.y;
    await dialog.getByRole('list').last().scrollIntoViewIfNeeded();
    // The body scrolled, and the field did not move
    expect(await dialog.getByRole('list').last().evaluate((el) => el.closest('[style*="overflow-y"]')!.scrollTop)).toBeGreaterThan(0);
    expect((await field.boundingBox())!.y).toBe(before);
    await expect(field).toBeInViewport();
    // By the action's words
    await field.fill('send');
    await expect(status).toHaveText('1 shortcut matches "send"');
    await expect(dialog.getByRole('listitem')).toHaveText(['Send the messageEnter']);
    // By a key's name
    await field.fill('cmd');
    await expect(status).toHaveText('11 shortcuts match "cmd"');
    // The shortcut does nothing while the person types in the field
    await page.keyboard.press('Control+/');
    await expect(dialog).toHaveCount(1);
    await expect(field).toHaveValue('cmd');
    await expect(field).toBeFocused();
    // Nothing matches: the words, and a Button that clears them and gives focus to the field
    await field.fill('zzz');
    await expect(dialog.getByText('No shortcuts match "zzz"', { exact: true })).toBeVisible();
    await expect(dialog.getByRole('listitem')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Clear Search' }).click();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('');
    await expect(status).toHaveText('20 shortcuts');
    // It opens whole the next time
    await field.fill('undo');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await page.getByRole('button', { name: 'Help' }).click();
    await settled(page);
    await page.getByRole('menuitem', { name: /Keyboard Shortcuts/ }).click();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('');
    // The menu has faded out and is gone before Escape (see the first test)
    await expect(page.locator('[role="menu"]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Help' })).toBeFocused();
  });

  test('the list fits a phone: the page does not scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['modal', 'searchable']) {
      await page.goto(`/iframe.html?id=cases--keyboard-shortcuts-${id}&viewMode=story`);
      const dialog = page.getByRole('dialog', { name: 'Keyboard Shortcuts' });
      await expect(dialog).toBeVisible();
      const m = await dialog.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth, doc: document.documentElement.scrollWidth, view: document.documentElement.clientWidth }));
      expect(m.scroll).toBeLessThanOrEqual(m.client);
      expect(m.doc).toBeLessThanOrEqual(m.view);
    }
  });
});

test.describe('Audit log on a computer in another time zone', () => {
  test.use({ timezoneId: 'Asia/Tokyo' });
  test('the times are Pacific times, as the line above the table says', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--audit-log-table&viewMode=story');
    const table = page.getByRole('table', { name: 'Audit log' });
    await expect(table.getByRole('row').nth(1)).toContainText('Nov 16, 2026, 12:40 PM');
    await expect(table.getByRole('row').nth(2)).toContainText('Nov 16, 2026, 5:27 AM');
  });
});

test.describe('Audit log (batch 12)', () => {
  test('each filter is a menu that gives focus back to its Button, and the count line follows', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--audit-log-table&viewMode=story');
    const status = page.getByRole('status').filter({ hasText: 'events' });
    await expect(status).toHaveText('103 of 312 events, last 30 days.');
    const table = page.getByRole('table', { name: 'Audit log' });
    await expect(table.getByRole('row')).toHaveCount(26);
    // Opened with the keyboard: the current choice is checked, and Escape gives focus back
    const anyone = page.getByRole('button', { name: 'Anyone, filter by who did it' });
    await anyone.focus();
    await page.keyboard.press('Enter');
    const whoMenu = page.getByRole('menu', { name: 'Filter by who did it' });
    await expect(whoMenu).toBeVisible();
    await expect(anyone).toHaveAttribute('aria-expanded', 'true');
    await expect(whoMenu.getByRole('menuitemradio', { name: 'Anyone' })).toHaveAttribute('aria-checked', 'true');
    // The agent is in the list under its own name, after the people
    await expect(whoMenu.getByRole('menuitemradio')).toHaveText(['Anyone', 'Dana Lee', 'Ben Carter', 'Omar Reyes', 'Mia Park', 'Acme Agent']);
    await page.keyboard.press('Escape');
    await expect(whoMenu).toBeHidden();
    await expect(anyone).toBeFocused();
    // A choice closes the menu, renames the Button and keeps focus on it
    await anyone.click();
    await settled(page);
    await whoMenu.getByRole('menuitemradio', { name: 'Acme Agent' }).click();
    await expect(whoMenu).toBeHidden();
    const agent = page.getByRole('button', { name: 'Acme Agent, filter by who did it' });
    await expect(agent).toBeFocused();
    await expect(status).toHaveText('16 of 312 events, Acme Agent, last 30 days.');
    // Every row left is the agent's, and says who asked or approved
    for (const row of (await table.getByRole('row').all()).slice(1)) {
      await expect(row.getByRole('cell').nth(1)).toHaveText('Acme Agent');
      await expect(row.getByRole('cell').nth(2)).toHaveText(/, (approved|asked) by /);
    }
    // The date is a preset, and one is always on
    await page.getByRole('button', { name: 'Last 30 Days, filter by date' }).click();
    await settled(page);
    const dateMenu = page.getByRole('menu', { name: 'Filter by date' });
    await expect(dateMenu.getByRole('menuitemradio', { name: 'Last 30 Days' })).toHaveAttribute('aria-checked', 'true');
    await dateMenu.getByRole('menuitemradio', { name: 'All Time' }).click();
    await expect(page.getByRole('button', { name: 'All Time, filter by date' })).toBeFocused();
    await expect(status).toHaveText('48 of 312 events, Acme Agent.');
  });

  test('filters that find nothing name themselves, and Clear Filters gives focus to the first filter', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--audit-log-table&viewMode=story');
    await page.getByRole('button', { name: 'Anyone, filter by who did it' }).click();
    await settled(page);
    await page.getByRole('menuitemradio', { name: 'Omar Reyes' }).click();
    await page.getByRole('button', { name: 'Any Action, filter by action' }).click();
    await settled(page);
    await page.getByRole('menuitemradio', { name: 'Billing' }).click();
    await expect(page.getByText('No events match Omar Reyes, billing, last 30 days')).toBeVisible();
    await expect(page.getByRole('table')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Export CSV' })).toBeDisabled();
    await page.getByRole('button', { name: 'Clear Filters' }).click();
    await expect(page.getByRole('button', { name: 'Anyone, filter by who did it' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Any Action, filter by action' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'All Time, filter by date' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'events' })).toHaveText('312 events');
    await expect(page.getByRole('table', { name: 'Audit log' })).toBeVisible();
  });

  test('Next keeps focus, a filter goes back to page 1, and an export is written to the log', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--audit-log-table&viewMode=story');
    const pager = page.getByRole('navigation', { name: 'Audit log pages' });
    await expect(pager).toContainText('Page 1 of 5');
    const next = pager.getByRole('button', { name: 'Next page' });
    await next.focus();
    await page.keyboard.press('Enter');
    await expect(pager).toContainText('Page 2 of 5');
    await expect(next).toBeFocused();
    await page.getByRole('button', { name: 'Any Action, filter by action' }).click();
    await settled(page);
    await page.getByRole('menuitemradio', { name: 'Members' }).click();
    // One page is left, so the pager shows nothing
    const table = page.getByRole('table', { name: 'Audit log' });
    await expect(table.getByRole('row').nth(1).getByRole('cell').nth(0)).toHaveText('Nov 16, 2026, 5:27 AM');
    await expect(pager).toBeHidden();
    // The export holds what the filters leave. The Button keeps its label and focus while it works
    const before = (await table.getByRole('row').count()) - 1;
    const exportButton = page.getByRole('button', { name: 'Export CSV' });
    await exportButton.focus();
    await page.keyboard.press('Enter');
    await expect(exportButton).toHaveAttribute('aria-busy', 'true');
    await expect(exportButton).toBeFocused();
    // The toast says it, on screen and in the Toaster's polite status
    await expect(page.getByText(`Exported ${before} events to acme-audit-log.csv.`)).toHaveCount(2);
    await expect(exportButton).toBeFocused();
    // It is an event too: clear the action filter and it is the newest row
    await page.getByRole('button', { name: 'Members, filter by action' }).click();
    await settled(page);
    await page.getByRole('menuitemradio', { name: 'Any Action' }).click();
    const first = table.getByRole('row').nth(1);
    await expect(first.getByRole('cell').nth(0)).toHaveText('Nov 16, 2026, 2:40 PM');
    // The cell's text starts with the initial in the decorative avatar
    await expect(first.getByRole('cell').nth(1)).toContainText('Dana Lee');
    await expect(first.getByRole('cell').nth(2)).toHaveText(`Exported ${before} events from the audit log`);
    await expect(page.getByRole('status').filter({ hasText: 'of 313' })).toHaveText('104 of 313 events, last 30 days.');
  });

  test('on a phone the table scrolls inside its named region and the page does not', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--audit-log-table&viewMode=story');
    const region = page.getByRole('region', { name: 'Audit log' });
    await expect(region).toBeVisible();
    const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(doc.scroll).toBeLessThanOrEqual(doc.client);
    const m = await region.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(m.scroll).toBeGreaterThan(m.client);
  });
});

test.describe('Two-step login setup (batch 12)', () => {
  const story = (page: Page, id: string) => page.goto(`/iframe.html?id=cases--two-step-setup-${id}&viewMode=story`);
  const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
  const stepHeading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true });
  const passwordField = (page: Page) => page.getByRole('textbox', { name: 'Password' });
  const codeField = (page: Page) => page.getByRole('textbox', { name: '6-digit code' });
  const section = (page: Page) => page.getByRole('region', { name: 'Two-step login' });

  test('neither example scrolls sideways at 375px, in any step', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const fits = async (what: string) => {
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), what).toBe(false);
    };
    // On the page: the backup codes, then the password step, then the key and the code
    await story(page, 'on-page');
    await page.getByText('Copy them now. You will not see them again.').waitFor();
    await fits('on-page codes');
    await button(page, 'Done').click();
    await button(page, 'Get New Backup Codes').click();
    await passwordField(page).waitFor();
    await fits('on-page password');
    // In the Modal: the password, then the key, whose whole text shows on a phone
    await story(page, 'modal');
    await passwordField(page).fill('long-enough');
    await page.keyboard.press('Enter');
    await codeField(page).waitFor();
    await fits('modal key');
    const key = page.getByRole('region', { name: 'Setup key' });
    await expect(key).toContainText('KR4W 2ZLT MFXG 6ZDF ONSW 45DJ NZTS 4LTB');
    expect(await key.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(false);
  });

  test('on the page, focus follows every step by keyboard, and a refused password or code puts it in the field', async ({ page }) => {
    test.setTimeout(60000);
    await story(page, 'on-page');
    // Opens on the backup codes, shown once: 'Done' takes them away and focus goes to the first Button of the section
    await expect(stepHeading(page, 'Step 3 of 3: Save your backup codes')).toBeVisible();
    const codes = page.getByRole('region', { name: 'Backup codes' });
    await expect(codes).toContainText('4f7k-29qm');
    await button(page, 'Done').focus();
    await page.keyboard.press('Enter');
    await expect(button(page, 'Get New Backup Codes')).toBeFocused();
    await expect(codes).toHaveCount(0);
    await expect(section(page)).toContainText('On. You enter a code from your authenticator app when you log in.');

    // Turning it off asks for the password in place: focus on the step's heading, 'Cancel' first, the danger Button waits
    await page.keyboard.press('Tab');
    await expect(button(page, 'Turn Off Two-Step Login')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(stepHeading(page, 'Turn off two-step login')).toBeFocused();
    await expect(button(page, 'Turn Off')).toBeDisabled();
    // Cancel gives focus back to the Button that opened the step
    await page.keyboard.press('Tab');
    await expect(passwordField(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(button(page, 'Cancel')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(button(page, 'Turn Off Two-Step Login')).toBeFocused();
    // A wrong password shows under the field, keeps it on, and focus goes to the field
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.type('incorrect');
    await expect(button(page, 'Turn Off')).toBeEnabled();
    await page.keyboard.press('Enter');
    // The Button keeps its label while the request runs
    await expect(button(page, 'Turn Off')).toHaveAttribute('aria-busy', 'true');
    const passwordError = page.locator('#two-step-setup-on-page-password-error');
    await expect(passwordError).toHaveText('That password is not right. Try again.');
    await expect(passwordField(page)).toBeFocused();
    await expect(passwordField(page)).toHaveAttribute('aria-describedby', /two-step-setup-on-page-password-error/);
    await expect(section(page)).toContainText('On.');
    // The right one turns it off. The Buttons are gone, so the only one left takes focus, and no toast shows
    await passwordField(page).fill('long-enough');
    await page.keyboard.press('Enter');
    await expect(button(page, 'Set Up Two-Step Login')).toBeFocused();
    await expect(section(page)).toContainText('Off. You log in with your password only.');
    await expect(page.getByRole('status')).toHaveCount(0);

    // The setup: every step opens with focus on its numbered heading
    await page.keyboard.press('Enter');
    await expect(stepHeading(page, 'Step 1 of 3: Enter your password')).toBeFocused();
    await expect(passwordField(page)).toHaveAttribute('autocomplete', 'current-password');
    await expect(passwordField(page)).toHaveAttribute('type', 'password');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(passwordError).toHaveText('Enter your password.');
    await expect(passwordField(page)).toBeFocused();
    await page.keyboard.type('long-enough');
    await page.keyboard.press('Enter');
    await expect(stepHeading(page, 'Step 2 of 3: Add Acme to your authenticator app')).toBeFocused();
    // The key is text, and nothing on the page is a picture of it
    await expect(page.getByRole('region', { name: 'Setup key' })).toContainText('KR4W 2ZLT MFXG 6ZDF ONSW 45DJ NZTS 4LTB');
    await expect(page.getByRole('img')).toHaveCount(0);
    await expect(codeField(page)).toHaveAttribute('autocomplete', 'one-time-code');
    await expect(codeField(page)).toHaveAttribute('type', 'text');
    // Too few digits, then a wrong code: both show under the field and it stays off
    const codeError = page.locator('#two-step-setup-on-page-code-error');
    await codeField(page).focus();
    await page.keyboard.type('12');
    await page.keyboard.press('Enter');
    await expect(codeError).toHaveText('Enter the 6 digits your app shows.');
    await expect(codeField(page)).toBeFocused();
    await codeField(page).fill('000000');
    await page.keyboard.press('Enter');
    await expect(codeError).toHaveText('That code is not right. Enter the newest code from your app.');
    await expect(codeField(page)).toBeFocused();
    await expect(section(page)).toContainText('Off.');
    // A code pasted with a space is fine. It turns on, and the codes show with focus on the step's heading
    await codeField(page).fill('123 456');
    await page.keyboard.press('Enter');
    await expect(stepHeading(page, 'Step 3 of 3: Save your backup codes')).toBeFocused();
    await expect(section(page)).toContainText('On.');
    await expect(page.getByText('Copy them now. You will not see them again.')).toBeVisible();

    // New codes replace the old ones, after the password
    await button(page, 'Done').click();
    await button(page, 'Get New Backup Codes').focus();
    await page.keyboard.press('Enter');
    await expect(stepHeading(page, 'Get new backup codes')).toBeFocused();
    await passwordField(page).fill('long-enough');
    await page.keyboard.press('Enter');
    await expect(stepHeading(page, 'Save your new backup codes')).toBeFocused();
    await expect(codes).toContainText('h8cq-40rt');
    await expect(codes).not.toContainText('4f7k-29qm');
  });

  test('in the Modal, focus starts in the password field, only Done closes the codes, and focus lands on a Button that is still there', async ({ page }) => {
    test.setTimeout(60000);
    await story(page, 'modal');
    const dialog = page.getByRole('dialog');
    await expect(page.getByRole('dialog', { name: 'Set Up Two-Step Login' })).toBeVisible();
    await expect(passwordField(page)).toBeFocused();
    // Escape on the first step closes it, and focus goes to the Button that opens it
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(button(page, 'Set Up Two-Step Login')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(passwordField(page)).toBeFocused();
    // A wrong password keeps the Modal on the first step, with focus in the field
    await page.keyboard.type('incorrect');
    await page.keyboard.press('Enter');
    await expect(page.locator('#two-step-setup-modal-password-error')).toHaveText('That password is not right. Try again.');
    await expect(passwordField(page)).toBeFocused();
    await passwordField(page).fill('long-enough');
    await page.keyboard.press('Enter');
    await expect(stepHeading(page, 'Step 2 of 3: Add Acme to your authenticator app')).toBeFocused();
    await codeField(page).focus();
    await page.keyboard.type('000000');
    await page.keyboard.press('Enter');
    await expect(page.locator('#two-step-setup-modal-code-error')).toHaveText('That code is not right. Enter the newest code from your app.');
    await expect(codeField(page)).toBeFocused();
    await codeField(page).fill('123456');
    await page.keyboard.press('Enter');
    await expect(stepHeading(page, 'Step 3 of 3: Save your backup codes')).toBeFocused();
    // The codes show once: Escape and a click outside do not close the Modal, and the only Button is Done
    await settled(page);
    await page.keyboard.press('Escape');
    await page.mouse.click(5, 5);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Copy them now. You will not see them again.')).toBeVisible();
    await expect(button(page, 'Cancel')).toHaveCount(0);
    await button(page, 'Done').focus();
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    // The Button that opened the Modal is gone, so focus goes to the first Button of the section
    await expect(button(page, 'Get New Backup Codes')).toBeFocused();
    await expect(section(page)).toContainText('On.');

    // Turning it off is a small confirm with the title's verb, 'Cancel' first, and a danger Button that waits for the password
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Turn Off Two-Step Login' })).toBeVisible();
    await expect(passwordField(page)).toBeFocused();
    expect(await dialog.getByRole('button').evaluateAll((els) => els.map((e) => e.textContent?.trim()))).toEqual(['Cancel', 'Turn Off']);
    await expect(button(page, 'Turn Off')).toBeDisabled();
    await page.keyboard.type('long-enough');
    await expect(button(page, 'Turn Off')).toBeEnabled();
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(button(page, 'Set Up Two-Step Login')).toBeFocused();
    await expect(section(page)).toContainText('Off. You log in with your password only.');
  });
});

test.describe('Customer quotes (batch 12)', () => {
  const story = (page: Page, id: string) => page.goto(`/iframe.html?id=cases--customer-quotes-${id}&viewMode=story`);

  test('every quote is text with a name, a role and a company, the avatar is hidden, and nothing moves or asks for an action', async ({ page }) => {
    const people = [
      ['Mia Park', 'Head of Support', 'Harbor Studio'],
      ['Leo Grant', 'Engineering Manager', 'Tindrel Labs'],
      ['Ana Silva', 'Founder', 'Cedar Works'],
    ];
    for (const id of ['featured', 'grid']) {
      await story(page, id);
      const root = page.locator('#storybook-root');
      // One h2 names the section
      await expect(page.getByRole('heading', { level: 2 })).toHaveText(['What customers say']);
      // The quotes are text in quotation marks, never a picture
      const shown = id === 'featured' ? people.slice(0, 1) : people;
      await expect(root.getByText(/^“.+”$/)).toHaveCount(shown.length);
      await expect(root.locator('img, svg, picture, video, canvas')).toHaveCount(0);
      for (const [name, role, company] of shown) {
        await expect(root.getByText(name, { exact: true })).toBeVisible();
        // One line under the large quote, a line each in the grid
        if (id === 'featured') {
          await expect(root.getByText(`${role}, ${company}`, { exact: true })).toBeVisible();
        } else {
          await expect(root.getByText(role, { exact: true })).toBeVisible();
          await expect(root.getByText(company, { exact: true })).toBeVisible();
        }
      }
      // The avatar is decorative: hidden from a screen reader, since the name is beside it in text
      await expect(page.getByRole('img')).toHaveCount(0);
      // Each Quote is a blockquote with the person in its figcaption. The avatar and the two quotation marks are hidden
      await expect(root.locator('figure > blockquote')).toHaveCount(shown.length);
      await expect(root.locator('figure > figcaption')).toHaveCount(shown.length);
      await expect(root.locator('[aria-hidden="true"]')).toHaveCount(shown.length * 3);
      await expect(root.locator('figcaption > [aria-hidden="true"]')).toHaveCount(shown.length);
      // No Button, so the page keeps its one main action. The featured quote has one link that teaches
      await expect(page.getByRole('button')).toHaveCount(0);
      await expect(page.getByRole('link')).toHaveText(id === 'featured' ? ['Read the Harbor Studio story'] : []);
      // Nothing moves and nothing is announced: no carousel, no live region
      await expect(root.locator('[role="status"], [role="alert"], [aria-live]')).toHaveCount(0);
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    }
  });

  test('neither example scrolls sideways at 375px, and the grid is one quote under the other', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['featured', 'grid']) {
      await story(page, id);
      await page.getByRole('heading', { level: 2 }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), id).toBe(false);
    }
    const tops = await page.locator('#storybook-root').getByText(/^“.+”$/).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(tops).toHaveLength(3);
    expect(tops[0]).toBeLessThan(tops[1]);
    expect(tops[1]).toBeLessThan(tops[2]);
    // From md the three sit side by side, and the names line up
    await page.setViewportSize({ width: 1024, height: 768 });
    const names = await Promise.all(['Mia Park', 'Leo Grant', 'Ana Silva'].map((n) => page.getByText(n, { exact: true }).boundingBox()));
    expect(new Set(names.map((b) => Math.round(b!.y))).size).toBe(1);
    expect(names[0]!.x).toBeLessThan(names[1]!.x);
    expect(names[1]!.x).toBeLessThan(names[2]!.x);
  });
});

test.describe('Integrations', () => {
  const named = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

  test('Disconnect confirms in the row, and focus moves to Connect', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--integrations-list-rows&viewMode=story');
    const disconnect = named(page, 'Disconnect Google Calendar');
    const cancel = named(page, 'Cancel disconnecting Google Calendar');
    await disconnect.focus();
    await page.keyboard.press('Enter');
    // The row asks, with focus on Cancel, and no Modal opens
    await expect(cancel).toBeFocused();
    await expect(page.getByText('Disconnect Google Calendar? Calendar events stop showing beside tasks. You can connect it again any time.')).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    // Cancel gives focus back to Disconnect
    await page.keyboard.press('Enter');
    await expect(disconnect).toBeFocused();
    await expect(cancel).toHaveCount(0);
    // After it is done, the row shows Connect with focus on it
    await page.keyboard.press('Enter');
    await expect(cancel).toBeFocused();
    await disconnect.focus();
    await page.keyboard.press('Enter');
    await expect(named(page, 'Connect Google Calendar')).toBeFocused({ timeout: 3000 });
  });

  test('Disconnecting one account confirms in its row, keeps the others, and names it in a toast', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--integrations-list-nested&viewMode=story');
    const disconnect = named(page, 'Disconnect acme-labs');
    await disconnect.focus();
    await page.keyboard.press('Enter');
    await expect(named(page, 'Cancel disconnecting acme-labs')).toBeFocused();
    await expect(page.getByText('Disconnect acme-labs? Pull requests from it stop linking to tasks. You can connect it again any time.')).toBeVisible();
    await disconnect.focus();
    await page.keyboard.press('Enter');
    await expect(named(page, 'Add Account to GitHub')).toBeFocused({ timeout: 3000 });
    await expect(page.getByText('acme-labs disconnected.')).toBeVisible();
    await expect(disconnect).toHaveCount(0);
    await expect(named(page, 'Disconnect acme')).toBeVisible();
  });
});

test.describe('Part gaps (2.33.0)', () => {
  test("composer-limit: 'Not Now' is the inline Alert's action, and closing it gives focus to the message box", async ({ page }) => {
    await page.goto('/iframe.html?id=cases--composer-limit-notice&viewMode=story');
    const alert = page.getByRole('status').filter({ hasText: "You've used all 50 AI agent responses this month." });
    const notNow = alert.getByRole('button', { name: 'Not Now' });
    await expect(notNow).toBeVisible();
    // The Button sits at the end of the Alert, on the same row as the words
    const a = (await alert.boundingBox())!;
    const b = (await notNow.boundingBox())!;
    expect(b.x + b.width).toBeGreaterThan(a.x + a.width - 40);
    await notNow.click();
    await expect(alert).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'Message' })).toBeFocused();
  });

});

test.describe('PeoplePicker (2.34.0)', () => {
  const story = async (page: Page, name: string) => {
    await page.goto(`/iframe.html?id=components-peoplepicker--${name}&viewMode=story`);
    const field = page.getByRole('combobox', { name: 'Name or email' });
    await expect(field).toBeVisible();
    return field;
  };
  const status = (page: Page) => page.locator('#storybook-root [role="status"]');

  test('the first letter opens the list, the arrows skip a person who cannot be picked, and Enter picks', async ({ page }) => {
    const field = await story(page, 'default');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    await field.focus();
    await page.keyboard.type('le');
    const list = page.getByRole('listbox', { name: 'Name or email' });
    await expect(list.getByRole('option')).toHaveCount(2);
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    await expect(field).toHaveAttribute('aria-controls', (await list.getAttribute('id'))!);
    // Dana Lee comes first but has access already, so the highlight starts on Leo Grant
    const dana = list.getByRole('option', { name: /Dana Lee/ });
    const leo = list.getByRole('option', { name: /Leo Grant/ });
    await expect(dana).toHaveAttribute('aria-disabled', 'true');
    await expect(dana).toContainText('Has access');
    await expect(field).toHaveAttribute('aria-activedescendant', (await leo.getAttribute('id'))!);
    await expect(leo).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowUp');
    await expect(leo).toHaveAttribute('aria-selected', 'true');
    // A click on the row that cannot be picked picks nothing
    await dana.click({ force: true });
    await expect(page.getByRole('list', { name: 'Picked people' })).toHaveCount(0);
    await expect(field).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('list', { name: 'Picked people' }).locator('li > span.truncate')).toHaveText(['Leo Grant']);
    await expect(field).toHaveValue('');
    await expect(field).toBeFocused();
    await expect(list).toHaveCount(0);
    await expect(status(page)).toHaveText('Leo Grant added.');
    // A picked person is left out of the list
    await page.keyboard.type('le');
    await expect(page.getByRole('option')).toHaveCount(1);
    // The arrows move down and stop at the end; a click picks and keeps focus in the field
    await field.fill('a');
    await expect(page.getByRole('option')).toHaveCount(1);
    await page.getByRole('option', { name: /Ana Silva/ }).click();
    await expect(field).toBeFocused();
    await expect(page.getByRole('list', { name: 'Picked people' }).locator('li > span.truncate')).toHaveText(['Leo Grant', 'Ana Silva']);
  });

  test('Tab moves on without picking, Escape closes only the list, and no match says so', async ({ page }) => {
    const field = await story(page, 'default');
    await field.focus();
    await page.keyboard.type('mi');
    await expect(page.getByRole('option', { name: /Mia Park/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(field).toHaveValue('mi');
    await expect(field).toBeFocused();
    // Typing opens it again
    await page.keyboard.type('a');
    await expect(page.getByRole('option', { name: /Mia Park/ })).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(page.getByRole('list', { name: 'Picked people' })).toHaveCount(0);
    await expect(field).not.toBeFocused();
    // Nothing matches: words in place of the list, and the status line says them
    await field.fill('zed');
    await expect(page.getByText('No one matches.').last()).toBeVisible();
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    await expect(status(page)).toHaveText('No one matches.');
    // Without allowEmail an address is just text, and a comma is just a comma
    await field.fill('sam@partner.example');
    await expect(page.getByRole('option')).toHaveCount(0);
    await page.keyboard.type(',');
    await expect(field).toHaveValue('sam@partner.example,');
  });

  test('Backspace in an empty field moves to the last chip and a second press removes it; the arrows move along the chips', async ({ page }) => {
    const field = await story(page, 'picked');
    const mia = page.getByRole('button', { name: 'Remove Mia Park' });
    const ada = page.getByRole('button', { name: 'Remove ada@example.com' });
    // The chips are one Tab stop: the last one
    await expect(ada).toHaveAttribute('tabindex', '0');
    await expect(mia).toHaveAttribute('tabindex', '-1');
    await field.focus();
    await page.keyboard.press('Backspace');
    await expect(ada).toBeFocused();
    await expect(page.getByRole('listitem')).toHaveCount(2);
    await page.keyboard.press('ArrowLeft');
    await expect(mia).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(field).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(ada).toBeFocused();
    // The second press removes the chip, and focus goes to the one before it
    await page.keyboard.press('Backspace');
    await expect(ada).toHaveCount(0);
    await expect(mia).toBeFocused();
    await expect(status(page)).toHaveText('ada@example.com removed.');
    // A click on the last chip's button removes it and puts focus in the field
    await mia.click();
    await expect(page.getByRole('list', { name: 'Picked people' })).toHaveCount(0);
    await expect(field).toBeFocused();
    // With text in the field Backspace only deletes text
    await page.keyboard.type('le');
    await page.keyboard.press('Enter');
    await page.keyboard.type('x');
    await page.keyboard.press('Backspace');
    await expect(field).toBeFocused();
    await expect(page.getByRole('listitem')).toHaveCount(1);
  });

  test('with allowEmail an address becomes a chip, a known address becomes its person, and a paste makes a chip for each', async ({ page }) => {
    const field = await story(page, 'picked');
    await field.focus();
    await page.keyboard.type('sam@partner.example');
    const row = page.getByRole('option', { name: /sam@partner\.example/ });
    await expect(row).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Remove sam@partner.example' })).toBeVisible();
    // The address of someone in the workspace becomes that person's chip
    await page.keyboard.type('leo@acme.example,');
    await expect(page.getByRole('button', { name: 'Remove Leo Grant' })).toBeVisible();
    await expect(field).toHaveValue('');
    // An address already picked shows no row
    await page.keyboard.type('ada@example.com');
    await expect(page.getByRole('option')).toHaveCount(0);
    await field.fill('');
    // A paste of several addresses: one chip each, a repeat once, and the person who has access is left out
    await field.evaluate((el) => {
      const data = new DataTransfer();
      data.setData('text', 'kim@partner.example, ben@acme.example\nkim@partner.example dana@acme.example');
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await expect(page.getByRole('list', { name: 'Picked people' }).locator('li > span.truncate')).toHaveText(['Mia Park', 'ada@example.com', 'sam@partner.example', 'Leo Grant', 'kim@partner.example', 'Ben Carter']);
    await expect(field).toHaveValue('');
    await expect(status(page)).toHaveText('2 people added.');
  });

  test('the field box is as tall as a TextField, and a read-only picker removes nothing', async ({ page }) => {
    await story(page, 'beside-text-field');
    const picker = (await page.getByRole('combobox', { name: 'Name or email' }).locator('..').boundingBox())!;
    const text = (await page.getByRole('textbox', { name: 'Message' }).boundingBox())!;
    expect(picker.height).toBe(text.height);
    expect(picker.width).toBe(text.width);
    const field = await story(page, 'read-only');
    await page.getByRole('button', { name: 'Remove Leo Grant' }).click({ force: true });
    await field.focus();
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    await expect(page.getByRole('listitem')).toHaveCount(2);
  });
});

test.describe('A table that stacks on a phone (2.34.0)', () => {
  test('stackOnPhone: a desktop row is one line; under 640px the cells stack, labels show, and every role stays', async ({ page }) => {
    await page.goto('/iframe.html?id=components-table--stacks-on-phone&viewMode=story');
    const name = page.getByRole('cell', { name: 'Deploy bot', exact: true });
    const created = page.getByRole('cell', { name: 'Today' });
    const revoke = page.getByRole('button', { name: 'Revoke Deploy bot' });
    const header = page.getByRole('columnheader', { name: 'Created' });
    const label = page.getByText('Created', { exact: true }).nth(1);
    // 1024px: a plain table
    await expect(header).toBeVisible();
    await expect(label).toBeHidden();
    const wide = { name: (await name.boundingBox())!, created: (await created.boundingBox())!, revoke: (await revoke.boundingBox())! };
    expect(wide.created.y).toBe(wide.name.y);
    expect(wide.created.x).toBeGreaterThan(wide.name.x + wide.name.width - 1);
    expect(wide.revoke.x).toBeGreaterThan(900);
    // 375px: stacked
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(label).toBeVisible();
    const narrow = { name: (await name.boundingBox())!, created: (await created.boundingBox())!, revoke: (await revoke.boundingBox())! };
    expect(narrow.created.y).toBeGreaterThan(narrow.name.y + narrow.name.height - 1);
    expect(narrow.created.x).toBe(narrow.name.x);
    // The Button comes last, at the start edge, at its own width
    expect(narrow.revoke.y).toBeGreaterThan(narrow.created.y);
    expect(narrow.revoke.x).toBe(narrow.name.x);
    expect(narrow.revoke.width).toBeLessThan(120);
    // The header row is hidden from the eye only: the roles a screen reader uses are all still there
    await expect(page.getByRole('columnheader')).toHaveCount(5);
    await expect(page.getByRole('row')).toHaveCount(3);
    expect((await header.locator('xpath=ancestor::*[@role="rowgroup"][1]').boundingBox())!.width).toBeLessThanOrEqual(1);
    // The drawn label is not read: the cell's name is its value alone
    await expect(label).toHaveAttribute('aria-hidden', 'true');
    const table = page.getByRole('table');
    expect(await table.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });

  test('a lead cell stays at the start of a stacked row, and the other cells stack beside it', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-table--stacks-with-lead&viewMode=story');
    const row = page.getByRole('row').first();
    const cells = row.getByRole('cell');
    const [lead, text, action] = [(await cells.nth(0).boundingBox())!, (await cells.nth(1).boundingBox())!, (await cells.nth(2).boundingBox())!];
    expect(lead.y).toBe(text.y);
    expect(text.x).toBeGreaterThan(lead.x + lead.width - 1);
    expect(action.x).toBe(text.x);
    expect(action.y).toBeGreaterThan(text.y + text.height - 1);
    const button = (await row.getByRole('button', { name: 'Connect' }).boundingBox())!;
    expect(button.x).toBe(text.x);
  });

  for (const id of ['api-keys-list', 'members-list-rows', 'integrations-list-rows', 'integrations-list-nested', 'confirm-destructive-action-inline', 'overflow-menu-on-a-row', 'invite-member-by-email', 'invite-member-by-link', 'tool-server-connect-from-list', 'tool-server-connect-by-address', 'connection-status-row', 'agent-memory-list', 'agent-permissions-per-tool', 'tool-server-tools-per-tool']) {
    test(`${id}: on a phone no table and no page scrolls sideways, and every Button in a row is on the screen`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      await expect(page.getByRole('table').first()).toBeAttached();
      const sizes = await page.evaluate(() => ({
        page: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        tables: Array.from(document.querySelectorAll('[role="table"]')).map((t) => {
          const box = t.closest('[role="region"]') ?? t;
          return box.scrollWidth <= box.clientWidth;
        }),
        buttons: Array.from(document.querySelectorAll('[role="table"] button, [role="table"] a')).map((b) => {
          const r = b.getBoundingClientRect();
          return r.left >= 0 && r.right <= window.innerWidth;
        }),
      }));
      expect(sizes.page).toBe(true);
      expect(sizes.tables.length).toBeGreaterThan(0);
      expect(sizes.tables).not.toContain(false);
      expect(sizes.buttons).not.toContain(false);
    });
  }
});


test.describe('LoadMore', () => {
  const open = async (page: Page, story: string) => {
    await page.goto(`/iframe.html?id=components-loadmore--${story}&viewMode=story`);
    await page.getByRole('region', { name: 'Thread' }).waitFor();
  };
  const box = (page: Page) => page.getByRole('region', { name: 'Thread' });
  const loads = (page: Page) => page.getByTestId('loads');
  const rows = (page: Page) => page.getByTestId('rows');
  const scrollTo = (page: Page, top: number) => box(page).evaluate((el, y) => { el.scrollTop = y; }, top);
  const more = (page: Page) => page.getByRole('button', { name: /Show Earlier Messages|Try Again/ });
  // Every pair of calls and rows the page has shown, so a call that comes and goes between two checks is still seen
  const logLoads = (page: Page) =>
    page.addInitScript(() => {
      const log: string[] = [];
      (window as unknown as { __loads: string[] }).__loads = log;
      new MutationObserver(() => {
        const calls = document.querySelector('[data-testid=loads]')?.textContent;
        const rows = document.querySelector('[data-testid=rows]')?.textContent;
        if (calls == null || rows == null) return;
        if (log[log.length - 1] !== `${calls}:${rows}`) log.push(`${calls}:${rows}`);
      }).observe(document, { subtree: true, childList: true, characterData: true });
    });
  const seen = (page: Page) => page.evaluate(() => (window as unknown as { __loads: string[] }).__loads);

  test('LoadMore loads once when it comes into view and not again while loading', async ({ page }) => {
    await logLoads(page);
    await open(page, 'auto-probe');
    // Scrolled to the end: the Button is out of view, so nothing loads
    await page.waitForTimeout(300);
    await expect(loads(page)).toHaveText('0');
    await scrollTo(page, 0);
    await expect(loads(page)).toHaveText('1');
    await expect(more(page)).toHaveAttribute('aria-busy', 'true');
    await expect(more(page)).toHaveText('Show Earlier Messages');
    // It leaves the view and comes back while the page is loading: no second call
    await scrollTo(page, 200);
    await page.waitForTimeout(100);
    await scrollTo(page, 0);
    await page.waitForTimeout(200);
    await expect(loads(page)).toHaveText('1');
    await expect(rows(page)).toHaveText('30');
    await expect(more(page)).not.toHaveAttribute('aria-busy', 'true');
    // The rows moved the Button out of view, so it stays at one
    await page.waitForTimeout(300);
    await expect(loads(page)).toHaveText('1');
    expect(await seen(page)).toEqual(['0:20', '1:20', '1:30']);
  });

  test('LoadMore stops loading by itself after a failure', async ({ page }) => {
    await open(page, 'fail-probe');
    await expect(loads(page)).toHaveText('1');
    await expect(page.getByRole('status').filter({ hasText: 'Could not load messages.' })).toBeVisible();
    await expect(more(page)).toHaveText('Try Again');
    // Still in view, still failed: the part leaves it to a press
    await page.waitForTimeout(600);
    await expect(loads(page)).toHaveText('1');
    await more(page).click();
    await expect(loads(page)).toHaveText('2');
    await expect(page.getByRole('status').filter({ hasText: 'Could not load messages.' })).toBeVisible();
    await page.waitForTimeout(500);
    await expect(loads(page)).toHaveText('2');
  });

  test('failedText shows under the Button and moves the rows down by its height, so Try Again stays in view; the retry and the rows that arrive move nothing', async ({ page }) => {
    await open(page, 'failed-text-probe');
    const line = box(page).locator('p').filter({ hasText: 'Could not load earlier messages.' });
    const row = page.getByRole('article', { name: 'Message 1000' });
    const top = () => row.evaluate((el) => el.getBoundingClientRect().top);
    const part = () => more(page).evaluate((el) => el.parentElement!.getBoundingClientRect().height);
    const buttonTop = () => more(page).evaluate((el) => el.getBoundingClientRect().top);
    await expect(line).toHaveCount(0);
    const start = await top();
    const partBefore = await part();
    const buttonBefore = await buttonTop();
    await more(page).click();
    await expect(more(page)).toHaveText('Try Again');
    // The line is inside the part, right after the Button, and the first row still comes right after the part
    await expect(line).toBeVisible();
    expect(await more(page).evaluate((el) => [el.nextElementSibling!.textContent, el.parentElement!.nextElementSibling!.tagName])).toEqual(['Could not load earlier messages.', 'ARTICLE']);
    // A failed load is not held: the box has not scrolled, the Button is where it was and wholly in view,
    // and the rows are lower by what the line added to the part
    expect(await box(page).evaluate((el) => el.scrollTop)).toBe(0);
    expect(Math.abs((await buttonTop()) - buttonBefore)).toBeLessThanOrEqual(1);
    await expect(more(page)).toBeInViewport({ ratio: 1 });
    expect(await more(page).evaluate((el) => {
      const b = el.getBoundingClientRect();
      const r = el.closest('[role=region]')!.getBoundingClientRect();
      return b.top >= r.top && b.bottom <= r.bottom;
    })).toBe(true);
    const grew = (await part()) - partBefore;
    expect(grew).toBeGreaterThan(10);
    expect(Math.abs((await top()) - start - grew)).toBeLessThanOrEqual(1);
    const failed = await top();
    // A real click: the Button is in view, so nothing has to scroll to reach it
    await more(page).click();
    // The retry press itself moves nothing: the label and the line stay while it loads
    await expect(more(page)).toHaveAttribute('aria-busy', 'true');
    await expect(more(page)).toHaveText('Try Again');
    await expect(line).toBeVisible();
    expect(Math.abs((await top()) - failed)).toBeLessThanOrEqual(1);
    // The rows arrive: the line and 'Try Again' go in the same update, and the row has not moved
    await expect(rows(page)).toHaveText('30');
    await expect(more(page)).toHaveText('Show Earlier Messages');
    await expect(line).toHaveCount(0);
    expect(Math.abs((await top()) - failed)).toBeLessThanOrEqual(1);
    await expect(row).toBeInViewport();
  });

  test('a retry that fails again keeps failedText and Try Again', async ({ page }) => {
    await open(page, 'failed-text-again-probe');
    const line = box(page).locator('p').filter({ hasText: 'Could not load earlier messages.' });
    await more(page).click();
    await expect(line).toBeVisible();
    await expect(more(page)).toHaveText('Try Again');
    await more(page).click();
    await expect(more(page)).toHaveAttribute('aria-busy', 'true');
    await expect(more(page)).toHaveText('Try Again');
    await expect(line).toBeVisible();
    await expect(more(page)).not.toHaveAttribute('aria-busy', 'true');
    await expect(loads(page)).toHaveText('2');
    await expect(more(page)).toHaveText('Try Again');
    await expect(line).toBeVisible();
    await expect(rows(page)).toHaveText('20');
  });

  test('rows in view stay in place when older rows are added above', async ({ page }) => {
    await open(page, 'hand-probe');
    await scrollTo(page, 0);
    // Not auto: it waits for a press
    await page.waitForTimeout(300);
    await expect(loads(page)).toHaveText('0');
    const row = page.getByRole('article', { name: 'Message 1000' });
    const top = () => row.evaluate((el) => el.getBoundingClientRect().top);
    await expect(row).toBeInViewport();
    const before = await top();
    await more(page).click();
    await expect(more(page)).toHaveAttribute('aria-busy', 'true');
    await expect(rows(page)).toHaveText('30');
    await expect(more(page)).not.toHaveAttribute('aria-busy', 'true');
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
    await expect(row).toBeInViewport();
    expect(await box(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
  });

  test('the last page keeps rows in place when LoadMore is removed with it', async ({ page }) => {
    await open(page, 'last-page-probe');
    await scrollTo(page, 0);
    const row = page.getByRole('article', { name: 'Message 1000' });
    const top = () => row.evaluate((el) => el.getBoundingClientRect().top);
    const before = await top();
    await more(page).click();
    await expect(rows(page)).toHaveText('30');
    // Nothing is left: the Button went with the page
    await expect(page.getByRole('button', { name: 'Show Earlier Messages' })).toHaveCount(0);
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
    await expect(row).toBeInViewport();
  });

  test('a person who scrolls during a load is not pulled back', async ({ page }) => {
    await open(page, 'slow-probe');
    await scrollTo(page, 0);
    await more(page).click();
    await expect(more(page)).toHaveAttribute('aria-busy', 'true');
    await scrollTo(page, 90);
    await page.waitForTimeout(100);
    const row = page.getByRole('article', { name: 'Message 1002' });
    const top = () => row.evaluate((el) => el.getBoundingClientRect().top);
    const before = await top();
    await expect(rows(page)).toHaveText('30');
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
    await expect(row).toBeInViewport();
  });

  test('a row added at the bottom during a load does not move the rows in view', async ({ page }) => {
    await open(page, 'append-probe');
    await scrollTo(page, 0);
    const row = page.getByRole('article', { name: 'Message 1000' });
    const top = () => row.evaluate((el) => el.getBoundingClientRect().top);
    const before = await top();
    await more(page).click();
    await expect(rows(page)).toHaveText('31');
    await expect(more(page)).not.toHaveAttribute('aria-busy', 'true');
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
    await expect(row).toBeInViewport();
  });

  test('LoadMore at the bottom edge leaves the scroll where it is', async ({ page }) => {
    await open(page, 'bottom-probe');
    await page.getByRole('button', { name: 'Show Later Messages' }).scrollIntoViewIfNeeded();
    await box(page).evaluate((el) => { el.scrollTop = el.scrollHeight; });
    await page.getByRole('button', { name: 'Show Later Messages' }).click();
    const before = await box(page).evaluate((el) => el.scrollTop);
    expect(before).toBeGreaterThan(100);
    await expect(rows(page)).toHaveText('30');
    await expect(page.getByRole('button', { name: 'Show Later Messages' })).not.toHaveAttribute('aria-busy', 'true');
    expect(await box(page).evaluate((el) => el.scrollTop)).toBe(before);
  });

  test('a short list that does not fill its window loads one page at a time', async ({ page }) => {
    await logLoads(page);
    await open(page, 'short-probe');
    // In view from the start, so the first page is asked for at once. A page comes 400ms later and the part, still
    // in view, asks for the next one: three calls and three pages, never two at once (the log shows every step).
    await expect(loads(page)).toHaveText('1');
    await expect(loads(page)).toHaveText('3', { timeout: 10000 });
    await expect(rows(page)).toHaveText('8', { timeout: 10000 });
    // Nothing left: the page takes the Button away
    await expect(page.getByRole('button', { name: 'Show Earlier Messages' })).toHaveCount(0);
    await page.waitForTimeout(600);
    await expect(loads(page)).toHaveText('3');
    expect(await seen(page)).toEqual(['0:2', '1:2', '1:4', '2:4', '2:6', '3:6', '3:8']);
  });
});

test.describe('Message ref', () => {
  test('a ref on a Message lets a page scroll to the row', async ({ page }) => {
    await page.goto('/iframe.html?id=components-message--ref-probe&viewMode=story');
    const target = page.getByRole('article', { name: 'Linked message' });
    await expect(target).not.toBeInViewport();
    await page.getByRole('button', { name: 'Go to message' }).click();
    await expect(target).toBeInViewport();
    await expect(target).toHaveAttribute('id', 'ref-target');
  });
});

test.describe('List cases (batch 13)', () => {
  test('no case of batch 13 scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['list-order-drag', 'list-order-menu', 'move-to-folder-menu', 'move-to-folder-drop', 'category-filter-few', 'category-filter-many', 'linked-item-arrival-in-a-list', 'linked-item-arrival-in-a-thread', 'archived-item-item', 'archived-item-list', 'draft-suggestion-above-the-field', 'record-summary-tab', 'older-messages-button', 'older-messages-auto', 'long-text-in-a-thread-long-message', 'long-text-in-a-thread-long-paste', 'long-job-modal', 'long-job-line', 'refresh-failure-line', 'edit-conflict-keep-mine', 'edit-conflict-compare', 'behind-its-source-made-here', 'behind-its-source-imported', 'not-ready-option-tile', 'not-ready-option-choice', 'own-agent-setup-on-a-site', 'own-agent-setup-in-settings']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      // The story rendered: a missing story shows Storybook's error page, which never scrolls sideways
      await page.locator('#storybook-root > *').first().waitFor({ timeout: 5000 });
      // Measure once the fonts are in and nothing is moving, not after a fixed wait
      await page.evaluate(() => document.fonts.ready);
      await settled(page);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  // The rows of the list of pinned reports, top to bottom, by the names of their More buttons
  const reportOrder = (page: Page) =>
    page.getByRole('button', { name: /^More actions for / }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')!.slice('More actions for '.length)));

  test("Move Up keeps focus on the moved row's More button and says its new place", async ({ page }) => {
    await page.goto('/iframe.html?id=cases--list-order-menu&viewMode=story');
    const more = (name: string) => page.getByRole('button', { name: `More actions for ${name}` });
    const said = page.locator('#list-order-menu-status');
    await expect(said).toHaveText('');
    await more('Budget review').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Move Up' })).toBeFocused();
    await page.keyboard.press('Enter');
    // The row moved up one place, its own More button has focus, and a polite status says the place
    await expect.poll(() => reportOrder(page)).toEqual(['Q3 report', 'Budget review', 'Hiring plan', 'Roadmap', 'Pricing notes']);
    await expect(more('Budget review')).toBeFocused();
    await expect(said).toHaveText('Budget review, place 2 of 5');
    await expect(said).toHaveAttribute('role', 'status');
    // No toast for a move that worked
    await expect(page.getByText(/Could not move/)).toHaveCount(0);
    // Focus is still there after the menu has faded out and the Popover has given focus back
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(more('Budget review')).toBeFocused();

    // Move Down from the same button
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Move Down' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(said).toHaveText('Budget review, place 3 of 5');
    await expect(more('Budget review')).toBeFocused();
    await expect(page.getByRole('menu')).toHaveCount(0);

    // At an end the entry is disabled, not hidden, and the menu opens on the other one
    await more('Q3 report').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Move Up' })).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByRole('menuitem', { name: 'Move Down' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(more('Q3 report')).toBeFocused();
    await expect(page.getByRole('menu')).toHaveCount(0);
    await more('Pricing notes').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Move Down' })).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByRole('menuitem', { name: 'Move Up' })).toBeFocused();
  });

  test('a move from the menu that fails to save puts the row back and says so in a toast that stays', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--list-order-menu&viewMode=story');
    const start = ['Q3 report', 'Hiring plan', 'Budget review', 'Roadmap', 'Pricing notes'];
    await expect.poll(() => reportOrder(page)).toEqual(start);
    const more = page.getByRole('button', { name: 'More actions for Roadmap' });
    await more.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Move Up' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.poll(() => reportOrder(page)).toEqual(['Q3 report', 'Hiring plan', 'Roadmap', 'Budget review', 'Pricing notes']);
    await expect.poll(() => reportOrder(page), { timeout: 3000 }).toEqual(start);
    const message = page.getByText('Could not move Roadmap. It is back where it was.').first();
    await expect(message).toBeVisible();
    await expect(more).toBeFocused();
    await page.waitForTimeout(5500);
    await expect(message).toBeVisible();
  });

  // The folders, top to bottom, by the names of their handles
  const folderOrder = (page: Page) =>
    page.getByRole('button', { name: /^Reorder / }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')!.slice('Reorder '.length)));

  test('a move with the handle saves at once, Escape puts the row back, and a failed save puts it back with a toast', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--list-order-drag&viewMode=story');
    const handle = (name: string) => page.getByRole('button', { name: `Reorder ${name}` });
    await expect.poll(() => folderOrder(page)).toEqual(['Design', 'Marketing', 'Sales', 'Support', 'Legal']);
    // A move that saves: no toast
    await handle('Design').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await expect.poll(() => folderOrder(page)).toEqual(['Marketing', 'Design', 'Sales', 'Support', 'Legal']);
    await expect(handle('Design')).toBeFocused();
    // Escape puts a moved row back where it started
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => folderOrder(page)).toEqual(['Marketing', 'Sales', 'Support', 'Design', 'Legal']);
    await page.keyboard.press('Escape');
    await expect.poll(() => folderOrder(page)).toEqual(['Marketing', 'Design', 'Sales', 'Support', 'Legal']);
    await page.waitForTimeout(1200);
    await expect(page.getByText(/Could not move/)).toHaveCount(0);
    // 'Legal' never saves: the row goes back, an error toast says so and stays, and focus is still on the handle
    await handle('Legal').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowUp');
    await expect.poll(() => folderOrder(page)).toEqual(['Marketing', 'Design', 'Sales', 'Legal', 'Support']);
    await expect.poll(() => folderOrder(page), { timeout: 3000 }).toEqual(['Marketing', 'Design', 'Sales', 'Support', 'Legal']);
    const message = page.getByText('Could not move Legal. It is back where it was.').first();
    await expect(message).toBeVisible();
    await expect(handle('Legal')).toBeFocused();
    await page.waitForTimeout(5500);
    await expect(message).toBeVisible();
  });

  test('Undo after a move puts the row back in its folder and returns focus', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--move-to-folder-menu&viewMode=story');
    const moveTo = (name: string) => page.getByRole('button', { name: `Move to a folder: ${name}` });
    const rows = () => page.getByRole('button', { name: /^Move to a folder: / }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')!.slice('Move to a folder: '.length)));
    const start = ['Budget review', 'Q3 report', 'Hiring plan', 'Pricing notes'];
    await expect.poll(rows).toEqual(start);

    await moveTo('Budget review').focus();
    await page.keyboard.press('Enter');
    // A menu of choices: 'No Folder' first, and the folder the report is in is checked
    const choices = page.getByRole('menuitemradio');
    await expect(choices).toHaveText(['No Folder', 'Design', 'Finance', 'Marketing']);
    await expect(choices.nth(0)).toBeFocused();
    await expect(page.getByRole('menuitemradio', { name: 'Finance' })).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByRole('menuitemradio', { name: 'Design' })).toHaveAttribute('aria-checked', 'false');
    // The folder it is already in changes nothing and shows no line; focus is back on the Button
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitemradio', { name: 'Finance' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(moveTo('Budget review')).toBeFocused();
    await expect(page.getByText(/ moved /)).toHaveCount(0);
    expect(await rows()).toEqual(start);
    await expect(page.getByRole('menu')).toHaveCount(0);

    // A move: the row leaves, one line says where it went, and focus is on 'Undo'
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitemradio', { name: 'Design' })).toBeFocused();
    await page.keyboard.press('Enter');
    const undo = page.getByRole('button', { name: 'Undo moving Budget review' });
    await expect(undo).toBeFocused();
    await expect(page.getByText('Budget review moved to Design.')).toBeVisible();
    expect(await rows()).toEqual(start.slice(1));
    // Still on 'Undo' once the menu has gone and the Popover has tried to give focus back
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(undo).toBeFocused();

    // Undo: the row is back in its old place, the line is gone, and focus is on the row's 'Move to'
    await page.keyboard.press('Enter');
    await expect(moveTo('Budget review')).toBeFocused();
    await expect(page.getByText(/ moved /)).toHaveCount(0);
    expect(await rows()).toEqual(start);

    // Only the newest move has a line, and 'No Folder' names the folder the report left
    await moveTo('Q3 report').click();
    await page.getByRole('menuitemradio', { name: 'Marketing' }).click();
    await expect(page.getByText('Q3 report moved to Marketing.')).toBeVisible();
    await expect(page.getByRole('menu')).toHaveCount(0);
    await moveTo('Hiring plan').click();
    await page.getByRole('menuitemradio', { name: 'No Folder' }).click();
    await expect(page.getByText('Hiring plan moved out of Finance.')).toBeVisible();
    await expect(page.getByText(/ moved /)).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Undo moving Hiring plan' })).toBeFocused();
  });

  test('a row dropped on its own folder changes nothing and shows no line', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--move-to-folder-drop&viewMode=story');
    const row = (id: string) => page.locator(`#move-to-folder-drop-${id}`);
    const place = (id: string) => page.locator(`#move-to-folder-drop-place-${id}`);
    const rows = page.getByRole('navigation', { name: 'Reports in Finance' }).getByRole('button');
    await expect(rows).toHaveText([/Budget review/, /Q3 report/, /Hiring plan/]);

    // Dropped on Finance, the folder it is in: nothing moves, nothing is said, and there is no 'Undo'
    await row('budget').dragTo(place('finance'));
    await expect(rows).toHaveText([/Budget review/, /Q3 report/, /Hiring plan/]);
    await expect(page.getByText(/ moved /)).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Undo/ })).toHaveCount(0);

    // The same drag onto another folder does move it, so the check above is not empty
    await row('budget').dragTo(place('design'));
    await expect(page.getByText('Budget review moved to Design.')).toBeVisible();
    await expect(rows).toHaveText([/Q3 report/, /Hiring plan/]);
    const undo = page.getByRole('button', { name: 'Undo moving Budget review' });
    await expect(undo).toBeFocused();
    // The next row opened, as the open one moved away
    await expect(page.getByRole('heading', { level: 3, name: 'Q3 report' })).toBeVisible();

    // Undo puts it back in Finance and opens it, and focus goes to its 'Move to'
    await page.keyboard.press('Enter');
    await expect(rows).toHaveText([/Budget review/, /Q3 report/, /Hiring plan/]);
    await expect(page.getByRole('button', { name: 'Move to a folder: Budget review' })).toBeFocused();
    await expect(page.getByText(/ moved /)).toHaveCount(0);

    // The menu is there too, for a keyboard. The current folder is checked, and leaving the list ends the line
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemradio', { name: 'Finance' })).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('menuitemradio', { name: 'No Folder' }).click();
    await expect(page.getByText('Budget review moved out of Finance.')).toBeVisible();
    await expect(undo).toBeFocused();
    await expect(page.getByRole('menu')).toHaveCount(0);
    await place('none').click();
    await expect(page.getByText(/ moved /)).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Reports in No Folder' }).getByRole('button')).toHaveText([/Budget review/, /Meeting notes/]);
  });

  test('a category with nothing shows the empty wording and the count says 0', async ({ page }) => {
    // A segmented control for a few choices
    await page.goto('/iframe.html?id=cases--category-filter-few&viewMode=story');
    const count = page.getByRole('status');
    await expect(count).toHaveText('Showing 8 of 8');
    await expect(page.getByRole('radio')).toHaveText(['All', 'Guides', 'Updates', 'Events']);
    await page.getByRole('radio', { name: 'Guides' }).click();
    await expect(count).toHaveText('Showing 5 of 8');
    await expect(page.getByRole('link')).toHaveCount(5);
    await page.getByRole('radio', { name: 'Events' }).click();
    await expect(count).toHaveText('Showing 0 of 8');
    await expect(page.getByText('No articles match "Events"')).toBeVisible();
    await expect(page.getByText(/No articles yet/)).toHaveCount(0);
    await expect(page.getByRole('link')).toHaveCount(0);
    // 'Clear Filter' goes back to All, and focus goes to the heading of the list since the Button is gone
    await page.getByRole('button', { name: 'Clear Filter' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 2, name: 'Articles' })).toBeFocused();
    await expect(page.getByRole('radio', { name: 'All' })).toBeChecked();
    await expect(count).toHaveText('Showing 8 of 8');
    await expect(page.getByRole('button', { name: 'Clear Filter' })).toHaveCount(0);

    // A row of tabs for more
    await page.goto('/iframe.html?id=cases--category-filter-many&viewMode=story');
    await expect(count).toHaveText('Showing 12 of 12');
    await expect(page.getByRole('tab')).toHaveText(['All', 'Guides', 'Updates', 'Stories', 'Videos', 'Events']);
    await expect(page.getByRole('tablist', { name: 'Articles' })).toBeVisible();
    await page.getByRole('tab', { name: 'Videos' }).click();
    await expect(count).toHaveText('Showing 3 of 12');
    await expect(page.getByRole('tabpanel', { name: 'Videos' }).getByRole('link')).toHaveCount(3);
    await page.getByRole('tab', { name: 'Events' }).click();
    await expect(count).toHaveText('Showing 0 of 12');
    await expect(page.getByRole('tabpanel', { name: 'Events' }).getByText('No articles match "Events"')).toBeVisible();
    await page.getByRole('button', { name: 'Clear Filter' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 2, name: 'Articles' })).toBeFocused();
    await expect(page.getByRole('tab', { name: 'All' })).toHaveAttribute('aria-selected', 'true');
    await expect(count).toHaveText('Showing 12 of 12');
    // On a phone the row of tabs scrolls inside itself and the page does not
    await page.setViewportSize({ width: 375, height: 812 });
    await settled(page);
    const sizes = await page.getByRole('tablist').evaluate((el) => ({ row: el.scrollWidth > el.clientWidth, page: document.documentElement.scrollWidth > document.documentElement.clientWidth }));
    expect(sizes).toEqual({ row: true, page: false });
  });

  // The rows of the list of threads, top to bottom
  const threadRows = (page: Page) => page.getByRole('navigation', { name: 'Threads' }).getByRole('button');

  test('a linked message is scrolled to, marked for 2 seconds and takes focus', async ({ page }) => {
    // A short window, so the linked message starts below the fold
    await page.setViewportSize({ width: 1024, height: 500 });
    // Records how each scroll was asked for
    await page.addInitScript(() => {
      (window as unknown as { scrolls: unknown[] }).scrolls = [];
      const scroll = Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView = function (arg?: boolean | ScrollIntoViewOptions) {
        (window as unknown as { scrolls: unknown[] }).scrolls.push(arg);
        scroll.call(this, arg);
      };
    });
    await page.goto('/iframe.html?id=cases--linked-item-arrival-in-a-thread&viewMode=story');
    const row = page.locator('#linked-item-arrival-in-a-thread-m13');
    const copy = row.getByRole('button', { name: 'Copy link to the message from Ben Carter' });
    const link = page.getByRole('button', { name: "Open the Link to Ben's Message" });
    await expect(row).not.toBeInViewport();
    await expect(page.locator('article.bg-background-accent100')).toHaveCount(0);

    await link.click();
    // The row is on screen and marked. The row is not a tab stop, so focus is on its first control
    await expect(row).toBeInViewport({ ratio: 1 });
    await expect(row).toHaveClass(/bg-background-accent100/);
    await expect(copy).toBeFocused();
    expect(await row.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    expect(await page.evaluate(() => (window as unknown as { scrolls: unknown[] }).scrolls)).toEqual([{ behavior: 'smooth', block: 'center' }]);
    // Only that row is marked, the mark is still on after 1.5 seconds and off soon after 2
    await expect(page.locator('article.bg-background-accent100')).toHaveCount(1);
    await page.waitForTimeout(1500);
    await expect(row).toHaveClass(/bg-background-accent100/);
    await expect(row).not.toHaveClass(/bg-background-accent100/, { timeout: 1500 });
    await expect(copy).toBeFocused();

    // Under reduced motion the scroll does not animate: the row is there at once
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await expect(row).not.toBeInViewport();
    await link.click();
    expect(await page.evaluate(() => (window as unknown as { scrolls: unknown[] }).scrolls)).toEqual([{ behavior: 'auto', block: 'center' }]);
    await expect(row).toBeInViewport({ ratio: 1 });
    await expect(row).toHaveClass(/bg-background-accent100/);
    await expect(copy).toBeFocused();
  });

  test('a link to a deleted message says so', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 500 });
    await page.goto('/iframe.html?id=cases--linked-item-arrival-in-a-thread&viewMode=story');
    const deleted = page.getByRole('button', { name: 'Open the Link to a Deleted Message' });
    await deleted.focus();
    await page.keyboard.press('Enter');
    // One line, and the thread as it is: nothing scrolls, nothing is marked and focus stays
    const line = page.getByRole('status').filter({ hasText: 'This message was deleted.' });
    await expect(line).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('article.bg-background-accent100')).toHaveCount(0);
    await expect(page.getByRole('article')).toHaveCount(16);
    await expect(deleted).toBeFocused();
    // The line has no timer
    await page.waitForTimeout(5500);
    await expect(line).toBeVisible();
    // A link that works takes the line away
    await page.getByRole('button', { name: "Open the Link to Ben's Message" }).click();
    await expect(page.getByText('This message was deleted.')).toHaveCount(0);

    // In a list: one line, and the list, its filters and the open thread as they are
    await page.goto('/iframe.html?id=cases--linked-item-arrival-in-a-list&viewMode=story');
    await expect(threadRows(page)).toHaveText([/Design review/, /Pricing review/]);
    await page.getByRole('button', { name: 'Open the Link to a Deleted Thread' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'This thread was deleted.' })).toBeVisible();
    await expect(threadRows(page)).toHaveText([/Design review/, /Pricing review/]);
    await expect(page.getByRole('button', { name: 'Search: review' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Filter by status: Open' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Design review' })).toBeVisible();
    await expect(page.getByText('Filters cleared to show this thread.')).toHaveCount(0);
  });

  test('a link to a filtered-out item clears only the filters that hide it and says so', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--linked-item-arrival-in-a-list&viewMode=story');
    const count = page.getByRole('status').filter({ hasText: 'threads' });
    const line = page.getByText('Filters cleared to show this thread.');
    const link = page.getByRole('button', { name: 'Open the Link to Budget Review' });
    // Two filters are on, and the status filter hides the linked thread
    await expect(count).toHaveText('2 of 5 threads match "review", open.');
    await expect(threadRows(page)).toHaveText([/Design review/, /Pricing review/]);
    await expect(line).toHaveCount(0);

    await link.click();
    // The status filter is cleared and the search, which the thread passes, stays on.
    // Focus is on the heading of the opened thread, and a live region says the line
    await expect(line.last()).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Budget review' })).toBeFocused();
    await expect(page.getByRole('status').filter({ hasText: 'Filters cleared to show this thread.' })).toHaveCount(1);
    // 'Undo' is the next stop a keyboard reaches above the list: Shift+Tab from the list goes to it
    await threadRows(page).filter({ hasText: 'Budget review' }).focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('button', { name: 'Undo clearing the filters' })).toBeFocused();
    await page.getByRole('heading', { level: 2, name: 'Budget review' }).focus();
    await expect(page.getByRole('button', { name: 'Filter by status', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Search: review' })).toBeVisible();
    await expect(count).toHaveText('3 of 5 threads match "review".');
    await expect(threadRows(page)).toHaveText([/Design review/, /Budget review/, /Pricing review/]);
    // The linked thread is open and its row is the current one
    await expect(threadRows(page).filter({ hasText: 'Budget review' })).toHaveAttribute('aria-current', 'true');
    await expect(page.getByRole('heading', { level: 2, name: 'Budget review' })).toBeVisible();
    // The line has no timer
    await page.waitForTimeout(5500);
    await expect(line.last()).toBeVisible();

    // No filter hides the thread now, so the same link clears nothing and shows no line. Focus still goes to the heading
    await link.click();
    await expect(line).toHaveCount(0);
    await expect(page.getByRole('status').filter({ hasText: 'Filters cleared' })).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: 'Budget review' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Search: review' })).toBeVisible();
    await expect(count).toHaveText('3 of 5 threads match "review".');

    // A search that hides the thread is cleared, and a status filter that it passes stays on
    await page.getByRole('button', { name: 'Search: review' }).click();
    await page.getByRole('searchbox', { name: 'Search threads' }).fill('plan');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Filter by status', exact: true }).click();
    await page.getByRole('menuitemradio', { name: 'Resolved' }).click();
    await expect(count).toHaveText('1 of 5 threads match "plan", resolved.');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await link.click();
    await expect(line.last()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Search', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Filter by status: Resolved' })).toBeVisible();
    await expect(count).toHaveText('2 of 5 threads match resolved.');
    // The next action on the list ends the line
    await threadRows(page).filter({ hasText: 'Hiring plan' }).click();
    await expect(line).toHaveCount(0);
  });

  test('Undo puts the cleared filters back', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--linked-item-arrival-in-a-list&viewMode=story');
    const count = page.getByRole('status').filter({ hasText: 'threads' });
    const line = page.getByText('Filters cleared to show this thread.');
    await page.getByRole('button', { name: 'Open the Link to Budget Review' }).click();
    const undo = page.getByRole('button', { name: 'Undo clearing the filters' });
    await expect(page.getByRole('heading', { level: 2, name: 'Budget review' })).toBeFocused();
    await undo.focus();
    await page.keyboard.press('Enter');
    // The status filter is back, the line is gone, and focus is on the filter's Button, whose name says the filter
    await expect(page.getByRole('button', { name: 'Filter by status: Open' })).toBeFocused();
    await expect(line).toHaveCount(0);
    await expect(count).toHaveText('2 of 5 threads match "review", open.');
    // The thread left the list and stays open beside it
    await expect(threadRows(page)).toHaveText([/Design review/, /Pricing review/]);
    await expect(page.getByRole('heading', { level: 2, name: 'Budget review' })).toBeVisible();

    // On a phone the link opens the thread alone, and the line and the filter Buttons are still on screen
    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload();
    await page.getByRole('button', { name: 'Open the Link to Budget Review' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Budget review' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Threads' })).toBeHidden();
    await expect(line.last()).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Budget review' })).toBeFocused();
    await undo.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Filter by status: Open' })).toBeFocused();
    await expect(line).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: 'Budget review' })).toBeVisible();
    await page.getByRole('button', { name: 'Back to Threads' }).click();
    await expect(threadRows(page)).toHaveText([/Design review/, /Pricing review/]);
  });

  test('Unarchive on the item brings the composer back', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--archived-item-item&viewMode=story');
    const alert = page.getByRole('status').filter({ hasText: 'Archived on Nov 12, 2026. Unarchive it to send messages.' });
    const description = page.getByRole('textbox', { name: 'Description' });
    const composer = page.getByRole('textbox', { name: 'Message' });
    // Archived: the line says so, the fields are read-only and the message box is not there at all
    await expect(alert).toBeVisible();
    await expect(description).toHaveAttribute('readonly', '');
    await expect(page.getByRole('textbox', { name: 'Due date' })).toHaveAttribute('readonly', '');
    await expect(description).toBeEnabled();
    await expect(composer).toHaveCount(0);
    await expect(page.getByRole('button')).toHaveCount(1);

    const unarchive = page.getByRole('button', { name: 'Unarchive Budget review' });
    await expect(unarchive).toHaveText('Unarchive');
    await unarchive.focus();
    await page.keyboard.press('Enter');
    // The line and its Button are gone, the message box is back with focus, and the fields can be changed
    await expect(composer).toBeFocused();
    await expect(page.getByText(/Archived on/)).toHaveCount(0);
    await expect(unarchive).toHaveCount(0);
    await expect(description).not.toHaveAttribute('readonly', '');
    await page.keyboard.type('Opened again for the audit.');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('article').last()).toContainText('Opened again for the audit.');
    await expect(composer).toHaveValue('');
  });

  test('Unarchive in the list turns the row into an Undo line', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--archived-item-list&viewMode=story');
    const more = (name: string) => page.getByRole('button', { name: `More actions for ${name}` });
    await expect(page.getByText('4 archived tasks')).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Name', 'Archived by', 'Archived on', 'Actions']);
    await expect(page.getByRole('row').nth(1).getByRole('cell')).toHaveText([/^Budget review$/, /Ben Carter$/, /Nov 12, 2026$/, '']);

    await more('Budget review').focus();
    await page.keyboard.press('Enter');
    // 'Unarchive' is first, and Delete is last and after a line
    await expect(page.getByRole('menuitem')).toHaveText(['Unarchive', 'Delete']);
    await expect(page.getByRole('menuitem', { name: 'Unarchive' })).toBeFocused();
    await page.keyboard.press('Enter');
    // No confirm: the row keeps its place and is one line, with focus on 'Undo'
    const undo = page.getByRole('button', { name: 'Undo unarchiving Budget review' });
    await expect(undo).toBeFocused();
    await expect(undo).toHaveText('Undo');
    // The row keeps its four cells, and 'Undo' is in the last one, under 'Actions'
    const lineCells = page.getByRole('row').nth(1).getByRole('cell');
    await expect(lineCells).toHaveText(['Budget review unarchived.', '', '', 'Undo']);
    await expect(lineCells.last().getByRole('button', { name: 'Undo unarchiving Budget review' })).toBeVisible();
    const underActions = await page.evaluate(() => {
      const header = Array.from(document.querySelectorAll('[role="columnheader"]')).pop()!.getBoundingClientRect();
      const undo = document.querySelector('[aria-label="Undo unarchiving Budget review"]')!.closest('[role="cell"]')!.getBoundingClientRect();
      return Math.abs(header.left - undo.left) < 1;
    });
    expect(underActions).toBe(true);
    await expect(page.getByText('3 archived tasks')).toBeVisible();
    await expect(more('Budget review')).toHaveCount(0);
    // Still on 'Undo' once the menu has gone, and the line has no timer
    await expect(page.getByRole('menu')).toHaveCount(0);
    await page.waitForTimeout(5500);
    await expect(undo).toBeFocused();

    // Undo: the row is back in its place and focus is on its More button
    await page.keyboard.press('Enter');
    await expect(more('Budget review')).toBeFocused();
    await expect(page.getByText(/unarchived/)).toHaveCount(0);
    await expect(page.getByText('4 archived tasks')).toBeVisible();
    await expect(page.getByRole('row').nth(1).getByRole('cell')).toHaveText([/^Budget review$/, /Ben Carter$/, /Nov 12, 2026$/, '']);

    // Delete is confirmed in the row: it says what goes with the task, and focus is on 'Cancel'
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
    await page.keyboard.press('Enter');
    const cancel = page.getByRole('button', { name: 'Cancel deleting Budget review' });
    await expect(cancel).toBeFocused();
    await expect(page.getByText('This deletes the task and its 14 messages. It cannot be undone.')).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(5);
    // 'Cancel' keeps the task and gives focus back to More
    await page.keyboard.press('Enter');
    await expect(more('Budget review')).toBeFocused();
    await expect(page.getByText(/This deletes/)).toHaveCount(0);
    // A confirmed delete takes the row away, says so in a toast, and moves focus to the next row.
    // The menu has faded out before it opens again
    await expect(page.getByRole('menu')).toHaveCount(0);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Unarchive' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(cancel).toBeFocused();
    await page.getByRole('button', { name: 'Delete Budget review' }).click();
    await expect(page.getByText('Budget review deleted.').first()).toBeVisible();
    await expect(more('Q3 report')).toBeFocused();
    await expect(page.getByRole('row')).toHaveCount(4);
    await expect(page.getByText('3 archived tasks')).toBeVisible();
  });
});

test.describe('Chat cases (batch 13)', () => {
  const draft = 'i have send teh budget numbers to Ben. We can not start untill finance signs off.';
  const rewrite = 'I have sent the budget numbers to Ben. We cannot start until finance signs off.';

  const openDraft = async (page: Page) => {
    await page.goto('/iframe.html?id=cases--draft-suggestion-above-the-field&viewMode=story');
    await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue(draft);
  };

  test('Use Suggestion replaces the draft and returns focus to the field', async ({ page }) => {
    await openDraft(page);
    const field = page.getByRole('textbox', { name: 'Message' });
    const proofread = page.getByRole('button', { name: 'Proofread' });
    const suggestion = page.getByRole('group', { name: 'Suggested text' });
    const said = page.locator('#draft-suggestion-status');
    // The status is on the page, empty, before anything is said
    await expect(said).toHaveAttribute('role', 'status');
    await expect(said).toHaveText('');
    await proofread.focus();
    await page.keyboard.press('Enter');
    // While the rewrite is made the Button is busy, keeps its name and keeps focus
    await expect(proofread).toHaveAttribute('aria-busy', 'true');
    await expect(proofread).toBeFocused();
    await expect(suggestion).toBeVisible();
    // The result does not take focus; a polite status says it is there
    await expect(proofread).toBeFocused();
    await expect(proofread).not.toHaveAttribute('aria-busy', 'true');
    await expect(said).toHaveText('Suggestion ready.');
    // Removed and added words are marked by an element, a line and a hidden word, not by color alone
    await expect(suggestion.locator('del').first()).toHaveText('Removed: i.');
    await expect(suggestion.locator('ins').first()).toHaveText('Added: I.');
    // A hidden '. ' ends each change, so a screen reader does not run 'i' and 'Added' together
    await expect(suggestion).toContainText('Removed: i. Added: I.');
    await expect(suggestion.locator('del').first()).toHaveCSS('text-decoration-line', 'line-through');
    await expect(suggestion.locator('ins').first()).toHaveCSS('text-decoration-line', 'underline');
    // Nothing is replaced and nothing is sent until a press
    await expect(field).toHaveValue(draft);
    await expect(page.getByRole('article')).toHaveCount(2);

    await page.getByRole('button', { name: 'Use Suggestion' }).focus();
    await page.keyboard.press('Enter');
    await expect(field).toHaveValue(rewrite);
    await expect(field).toBeFocused();
    await expect(suggestion).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Use Suggestion' })).toHaveCount(0);
    await expect(said).toHaveText('');
    // The message is still a draft
    await expect(page.getByRole('article')).toHaveCount(2);
  });

  test('typing in the draft removes the suggestion', async ({ page }) => {
    await openDraft(page);
    const field = page.getByRole('textbox', { name: 'Message' });
    const suggestion = page.getByRole('group', { name: 'Suggested text' });
    await page.getByRole('button', { name: 'Proofread' }).click();
    await expect(suggestion).toBeVisible();
    await field.focus();
    await page.keyboard.press('End');
    await page.keyboard.type(' Thanks.');
    // The suggestion was for the old text: it goes, and the draft is what the person typed
    await expect(suggestion).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Use Suggestion' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Dismiss' })).toHaveCount(0);
    await expect(field).toHaveValue(`${draft} Thanks.`);
    await expect(field).toBeFocused();
  });

  test('typing while the rewrite is made drops it', async ({ page }) => {
    await openDraft(page);
    const field = page.getByRole('textbox', { name: 'Message' });
    const proofread = page.getByRole('button', { name: 'Proofread' });
    await proofread.click();
    await expect(proofread).toHaveAttribute('aria-busy', 'true');
    await field.focus();
    await page.keyboard.press('End');
    await page.keyboard.type('!');
    await expect(proofread).not.toHaveAttribute('aria-busy', 'true');
    // Longer than the made-up request takes: the late rewrite never shows
    await page.waitForTimeout(1200);
    await expect(page.getByRole('group', { name: 'Suggested text' })).toHaveCount(0);
    await expect(page.locator('#draft-suggestion-status')).toHaveText('');
    await expect(field).toHaveValue(`${draft}!`);
  });

  test('a draft with nothing to change says so and offers no Use Suggestion', async ({ page }) => {
    await openDraft(page);
    const field = page.getByRole('textbox', { name: 'Message' });
    const line = page.locator('p', { hasText: 'No changes suggested.' });
    await field.fill('The numbers are in the table.');
    await page.getByRole('button', { name: 'Proofread' }).click();
    await expect(line).toBeVisible();
    await expect(page.locator('#draft-suggestion-status')).toHaveText('No changes suggested.');
    await expect(page.getByRole('button', { name: 'Use Suggestion' })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Suggested text' })).toHaveCount(0);
    await expect(field).toHaveValue('The numbers are in the table.');
    // 'Dismiss' takes the line away and gives focus to the field
    await page.getByRole('button', { name: 'Dismiss' }).focus();
    await page.keyboard.press('Enter');
    await expect(line).toHaveCount(0);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('The numbers are in the table.');
  });

  test('Dismiss keeps the draft, and a failed request offers Try Again, which gives focus to the field', async ({ page }) => {
    await openDraft(page);
    const field = page.getByRole('textbox', { name: 'Message' });
    const proofread = page.getByRole('button', { name: 'Proofread' });
    const suggestion = page.getByRole('group', { name: 'Suggested text' });
    const tryAgain = page.getByRole('button', { name: 'Try Again' });
    await proofread.click();
    await expect(suggestion).toBeVisible();
    await page.getByRole('button', { name: 'Dismiss' }).focus();
    await page.keyboard.press('Enter');
    await expect(suggestion).toHaveCount(0);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(draft);

    // The example's second request fails, once
    await proofread.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('p', { hasText: 'The suggestion could not be made.' })).toBeVisible();
    await expect(page.locator('#draft-suggestion-status')).toHaveText('The suggestion could not be made.');
    await expect(page.getByRole('button', { name: 'Use Suggestion' })).toHaveCount(0);
    await expect(proofread).toBeFocused();
    await tryAgain.focus();
    await page.keyboard.press('Enter');
    // It keeps its name and focus while it works, and the other Button waits
    await expect(tryAgain).toHaveAttribute('aria-busy', 'true');
    await expect(tryAgain).toBeFocused();
    await expect(proofread).toBeDisabled();
    // The suggestion takes its place, and focus goes to the field, not to 'Use Suggestion'
    await expect(suggestion).toBeVisible();
    await expect(tryAgain).toHaveCount(0);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(draft);
    await expect(proofread).toBeEnabled();
  });

  test('a draft too long to compare shows the rewrite with no marks, and still fits at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await openDraft(page);
    const field = page.getByRole('textbox', { name: 'Message' });
    // 1,101 words and the spaces between them: more than diffWords compares
    const long = `teh ${'word '.repeat(1100)}`.trim();
    await field.fill(long);
    await page.getByRole('button', { name: 'Proofread' }).click();
    const suggestion = page.getByRole('group', { name: 'Suggested text' });
    await expect(suggestion).toBeVisible();
    await expect(page.getByText('This draft is too long to mark each change.')).toBeVisible();
    // The rewrite is plain text: nothing is struck through or underlined
    await expect(suggestion.locator('del, ins')).toHaveCount(0);
    await expect(suggestion).toHaveText(long.replace('teh', 'the'));
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    await page.getByRole('button', { name: 'Use Suggestion' }).click();
    await expect(field).toHaveValue(long.replace('teh', 'the'));
    await expect(field).toBeFocused();
  });

  const openSummary = async (page: Page) => {
    await page.goto('/iframe.html?id=cases--record-summary-tab&viewMode=story');
    await page.getByRole('tab', { name: 'Summary' }).click();
    await expect(page.getByRole('tabpanel', { name: 'Summary' })).toBeVisible();
  };
  // The source cards under the decisions: 'Dana Lee, Nov 16, 2026, 10:12 AM, Open'
  const cards = (page: Page) => page.getByRole('link', { name: /, Nov 16, 2026, .* [AP]M, Open$/ });

  test('the first Update shows the working state, then a warning over the old summary, and Update keeps focus', async ({ page }) => {
    await openSummary(page);
    const age = page.locator('#record-summary-age');
    const update = page.getByRole('button', { name: 'Update' });
    const tryAgain = page.getByRole('button', { name: 'Try Again' });
    // The summary says who wrote it and how old it is
    const summary = page.getByRole('article', { name: 'Acme Agent, agent' });
    await expect(summary).toContainText('Agent');
    await expect(age).toHaveAttribute('role', 'status');
    await expect(age).toHaveText('Summarized 2 hours ago. 3 comments are newer.');
    await expect(cards(page)).toHaveCount(2);

    await update.focus();
    await page.keyboard.press('Enter');
    // Working: the Button is busy and keeps its name and focus, the line says so, and the text gives way to a Skeleton
    await expect(update).toHaveAttribute('aria-busy', 'true');
    await expect(update).toBeFocused();
    await expect(age).toHaveText('Updating the summary.');
    await expect(cards(page)).toHaveCount(0);
    await expect(summary.locator('.animate-pulse').first()).toBeVisible();

    // The example's first request fails: a warning says how old the summary is, with 'Try Again' as its action.
    // The old summary and its age are back, and 'Update' is still there with focus
    const alert = page.locator('#record-summary-alert');
    await expect(alert).toContainText('Could not update. Showing the summary from 2 hours ago.');
    await expect(alert).toHaveClass(/bg-warning-alertBg/);
    await expect(alert.getByRole('button', { name: 'Try Again' })).toBeVisible();
    await expect(page.getByText('The summary could not be made.')).toHaveCount(0);
    await expect(tryAgain).toHaveCount(1);
    await expect(update).toBeFocused();
    await expect(update).not.toHaveAttribute('aria-busy', 'true');
    await expect(age).toHaveText('Summarized 2 hours ago. 3 comments are newer.');
    await expect(cards(page)).toHaveCount(2);
  });

  test('Try Again makes the new summary, says its age and moves focus to the heading', async ({ page }) => {
    await openSummary(page);
    const age = page.locator('#record-summary-age');
    const tryAgain = page.getByRole('button', { name: 'Try Again' });
    const update = page.getByRole('button', { name: 'Update' });
    await update.click();
    await expect(tryAgain).toBeVisible();
    await tryAgain.focus();
    await page.keyboard.press('Enter');
    // One of the two runs at a time: 'Try Again' is busy with its label, and 'Update' waits
    await expect(tryAgain).toHaveAttribute('aria-busy', 'true');
    await expect(tryAgain).toHaveText('Try Again');
    await expect(tryAgain).toBeFocused();
    await expect(update).toBeDisabled();
    await expect(age).toHaveText('Updating the summary.');
    // Done: the new summary, its age, no error, and no Button since nothing is newer
    await expect(age).toHaveText('Summarized just now.');
    await expect(cards(page)).toHaveCount(3);
    await expect(page.getByText('Ben Carter adds a note about the launch event to the report today.')).toBeVisible();
    await expect(page.locator('#record-summary-alert')).toHaveCount(0);
    await expect(page.locator('#record-summary-status')).toHaveText('Summary updated.');
    await expect(tryAgain).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Update' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Summary', level: 2 })).toBeFocused();
  });

  test("a decision's card opens its comment, marks it for 2 seconds and moves focus into it", async ({ page }) => {
    await openSummary(page);
    // The card is a link to the comment's own address
    const card = page.getByRole('link', { name: 'Dana Lee, Nov 16, 2026, 10:12 AM, Open' });
    await expect(card).toHaveAttribute('href', '#record-summary-c4');
    await card.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('tab', { name: 'Comments' })).toHaveAttribute('aria-selected', 'true');
    const row = page.locator('#record-summary-c4');
    const copyLink = row.getByRole('button', { name: 'Copy link to the comment from Dana Lee' });
    await expect(row).toBeInViewport();
    await expect(copyLink).toBeFocused();
    await expect(row).toHaveClass(/bg-background-accent100/);
    await expect(page.locator('article.bg-background-accent100')).toHaveCount(1);
    // The mark comes off; focus stays in the row
    await expect(row).not.toHaveClass(/bg-background-accent100/, { timeout: 3000 });
    await expect(copyLink).toBeFocused();
  });

  // Older messages. The page scrolls, not a box, and the thread opens with its newest 12 of 36 messages.
  const openOlder = async (page: Page, option: 'button' | 'auto') => {
    await page.goto(`/iframe.html?id=cases--older-messages-${option}&viewMode=story`);
    await page.getByRole('article').first().waitFor();
  };
  const olderMore = (page: Page) => page.locator('#older-messages-more');
  const olderSaid = (page: Page) => page.locator('#older-messages-status');
  const olderRow = (page: Page, text: string) => page.getByRole('article').filter({ hasText: text });
  const topOf = (row: Locator) => row.evaluate((el) => el.getBoundingClientRect().top);
  const dateLine = (page: Page, label: string) => page.getByText(label, { exact: true });
  const failedLine = (page: Page) => page.locator('p').filter({ hasText: 'Earlier messages could not load.' });
  const toTop = (page: Page) => page.evaluate(() => window.scrollTo(0, 0));
  // What sits right before and right after LoadMore in the list
  const aroundMore = (page: Page) =>
    olderMore(page).evaluate((el) => [el.parentElement!.previousElementSibling!.textContent, el.parentElement!.nextElementSibling!.tagName]);

  test('a press on Show Earlier Messages adds rows above and the first row in view stays where it is', async ({ page }) => {
    await openOlder(page, 'button');
    await expect(page.getByRole('article')).toHaveCount(12);
    await expect(olderSaid(page)).toHaveAttribute('role', 'status');
    await expect(olderSaid(page)).toHaveText('');
    // LoadMore is the sibling right before the first message, and the first date line is above it
    expect(await aroundMore(page)).toEqual(['Today', 'ARTICLE']);
    const first = olderRow(page, 'What time is the review?');
    const before = await topOf(first);
    await olderMore(page).focus();
    await page.keyboard.press('Enter');
    // While it loads the Button is busy, keeps its label and keeps focus
    await expect(olderMore(page)).toHaveAttribute('aria-busy', 'true');
    await expect(olderMore(page)).toHaveText('Show Earlier Messages');
    await expect(olderMore(page)).toBeFocused();
    await expect(page.getByRole('article')).toHaveCount(20);
    await expect(olderMore(page)).not.toHaveAttribute('aria-busy', 'true');
    // The row that was first is where it was on screen: the page scrolled by the height of the new rows
    expect(Math.abs((await topOf(first)) - before)).toBeLessThanOrEqual(1);
    await expect(first).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await expect(olderMore(page)).toBeFocused();
    await expect(olderSaid(page)).toHaveText('8 earlier messages shown.');
    // The page ended in the middle of today: still one 'Today' line, and one new line for Friday above the Button
    await expect(dateLine(page, 'Today')).toHaveCount(1);
    await expect(dateLine(page, 'Friday, November 13, 2026')).toHaveCount(1);
    expect(await aroundMore(page)).toEqual(['Friday, November 13, 2026', 'ARTICLE']);
    // 'Today' sits right above the first message of today
    expect(await dateLine(page, 'Today').evaluate((el) => el.parentElement!.nextElementSibling!.textContent)).toContain('Good morning. Sales sent its numbers last night.');
  });

  test('a failed load shows its line under the Button, and the Button stays and loads on the next press', async ({ page }) => {
    await openOlder(page, 'button');
    await olderMore(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('article')).toHaveCount(20);
    await toTop(page);
    const first = olderRow(page, 'Is there a limit for software this year?');
    const partHeight = () => olderMore(page).evaluate((el) => el.parentElement!.getBoundingClientRect().height);
    const start = await topOf(first);
    const partBefore = await partHeight();
    // The example's second request fails
    await page.keyboard.press('Enter');
    await expect(failedLine(page)).toBeVisible();
    // The failure is not held: the page has not scrolled, 'Try Again' is wholly in view, and the rows are lower
    // by the height the line added
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(olderMore(page)).toBeInViewport({ ratio: 1 });
    const grew = (await partHeight()) - partBefore;
    expect(grew).toBeGreaterThan(10);
    expect(Math.abs((await topOf(first)) - start - grew)).toBeLessThanOrEqual(1);
    // The line is under the Button, inside LoadMore, so the first message still comes right after LoadMore
    expect(await olderMore(page).evaluate((el) => el.nextElementSibling!.textContent)).toBe('Earlier messages could not load.');
    expect(await aroundMore(page)).toEqual(['Friday, November 13, 2026', 'ARTICLE']);
    await expect(olderMore(page)).toHaveText('Try Again');
    await expect(olderMore(page)).not.toHaveAttribute('aria-busy', 'true');
    await expect(olderMore(page)).toBeFocused();
    await expect(olderSaid(page)).toHaveText('Earlier messages could not load.');
    await expect(page.getByRole('article')).toHaveCount(20);
    // Nothing loads by itself
    await page.waitForTimeout(1200);
    await expect(page.getByRole('article')).toHaveCount(20);
    // The next press moves nothing: while it loads, the Button keeps 'Try Again' and the line stays
    const before = await topOf(first);
    await page.keyboard.press('Enter');
    await expect(olderMore(page)).toHaveAttribute('aria-busy', 'true');
    await expect(olderMore(page)).toHaveText('Try Again');
    await expect(failedLine(page)).toBeVisible();
    await expect(olderMore(page)).toBeFocused();
    expect(Math.abs((await topOf(first)) - before)).toBeLessThanOrEqual(1);
    // The rows arrive: the line and 'Try Again' go with them, and the first row has not moved
    await expect(page.getByRole('article')).toHaveCount(28);
    await expect(olderMore(page)).toHaveText('Show Earlier Messages');
    await expect(failedLine(page)).toHaveCount(0);
    expect(Math.abs((await topOf(first)) - before)).toBeLessThanOrEqual(1);
    await expect(olderMore(page)).toBeFocused();
    // This page ended in the middle of Friday: one line for Friday, one for Thursday
    await expect(dateLine(page, 'Friday, November 13, 2026')).toHaveCount(1);
    await expect(dateLine(page, 'Thursday, November 12, 2026')).toHaveCount(1);
    await expect(dateLine(page, 'Today')).toHaveCount(1);
  });

  test('when nothing is left the Button is gone, a line says where the thread begins, and focus goes to the heading', async ({ page }) => {
    await openOlder(page, 'button');
    await olderMore(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('article')).toHaveCount(20);
    await page.keyboard.press('Enter');
    await expect(olderMore(page)).toHaveText('Try Again');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('article')).toHaveCount(28);
    await toTop(page);
    const first = olderRow(page, 'Then design needs one more day to add the conference trip.');
    const before = await topOf(first);
    await expect(olderMore(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('article')).toHaveCount(36);
    await expect(olderMore(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Show Earlier Messages|Try Again/ })).toHaveCount(0);
    // One line at the very top says where the thread begins, and each day has one date line
    const begins = page.getByText('Ben Carter started this thread on Nov 12, 2026.');
    await expect(begins).toHaveCount(1);
    expect(await begins.evaluate((el) => [el.previousElementSibling, el.nextElementSibling!.textContent])).toEqual([null, 'Thursday, November 12, 2026']);
    await expect(dateLine(page, 'Thursday, November 12, 2026')).toHaveCount(1);
    await expect(dateLine(page, 'Friday, November 13, 2026')).toHaveCount(1);
    await expect(dateLine(page, 'Today')).toHaveCount(1);
    // Focus was on the Button, so it goes to the heading, and the rows in view have not moved
    await expect(page.getByRole('heading', { name: 'Budget review', level: 1 })).toBeFocused();
    expect(Math.abs((await topOf(first)) - before)).toBeLessThanOrEqual(1);
    await expect(first).toBeInViewport();
    await expect(olderSaid(page)).toHaveText('8 earlier messages shown. This is the start of the thread.');
  });

  test('the auto option loads when the top comes into view, once, and leaves focus in the message box', async ({ page }) => {
    await openOlder(page, 'auto');
    const field = page.getByRole('textbox', { name: 'Message' });
    // The thread opens at its end, so the top is out of view and nothing loads
    await expect(field).toBeFocused();
    await expect(olderMore(page)).not.toBeInViewport();
    await page.waitForTimeout(500);
    await expect(page.getByRole('article')).toHaveCount(12);
    const first = olderRow(page, 'What time is the review?');
    const before = await first.evaluate((el) => {
      window.scrollTo(0, 0);
      return el.getBoundingClientRect().top;
    });
    await expect(olderMore(page)).toHaveAttribute('aria-busy', 'true');
    await expect(page.getByRole('article')).toHaveCount(20);
    expect(Math.abs((await topOf(first)) - before)).toBeLessThanOrEqual(1);
    await expect(first).toBeInViewport();
    // The new rows moved the Button out of view, so it does not load again
    await expect(olderMore(page)).not.toBeInViewport();
    await page.waitForTimeout(1500);
    await expect(page.getByRole('article')).toHaveCount(20);
    await expect(field).toBeFocused();
    // The second request fails: the line shows, and it stops loading by itself while it is still in view
    await toTop(page);
    await expect(failedLine(page)).toBeVisible();
    await expect(olderMore(page)).toHaveText('Try Again');
    await expect(olderMore(page)).toBeInViewport();
    await page.waitForTimeout(1500);
    await expect(page.getByRole('article')).toHaveCount(20);
    await expect(olderMore(page)).not.toHaveAttribute('aria-busy', 'true');
    // A press loads it
    await olderMore(page).click();
    await expect(page.getByRole('article')).toHaveCount(28);
    await expect(failedLine(page)).toHaveCount(0);
    // The last page loads by itself too. Focus is in the message box and stays there.
    await field.focus({ preventScroll: true } as never);
    await toTop(page);
    await expect(page.getByRole('article')).toHaveCount(36);
    await expect(olderMore(page)).toHaveCount(0);
    await expect(page.getByText('Ben Carter started this thread on Nov 12, 2026.')).toHaveCount(1);
    await expect(field).toBeFocused();
  });

  test('in a window taller than the thread, auto loads one page at a time and stops at the failure', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 3200 });
    // Every count of rows the page has shown, so a page that comes between two checks is still seen
    await page.addInitScript(() => {
      const log: number[] = [];
      (window as unknown as { __rows: number[] }).__rows = log;
      new MutationObserver(() => {
        const n = document.querySelectorAll('article').length;
        if (n > 0 && log[log.length - 1] !== n) log.push(n);
      }).observe(document, { subtree: true, childList: true });
    });
    await openOlder(page, 'auto');
    // The Button is in view from the start: the first page loads, then the second request fails and it stops
    await expect(page.getByRole('article')).toHaveCount(20);
    await expect(failedLine(page)).toBeVisible();
    await expect(olderMore(page)).toBeInViewport();
    await page.waitForTimeout(1500);
    await expect(page.getByRole('article')).toHaveCount(20);
    // After a press it goes on by itself to the start of the thread, one page per load
    await olderMore(page).click();
    await expect(page.getByRole('article')).toHaveCount(36);
    await expect(olderMore(page)).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { __rows: number[] }).__rows)).toEqual([12, 20, 28, 36]);
  });

  // Long text in a thread
  test('Show More opens the rest and Show Less keeps the message top in view', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 500 });
    await page.goto('/iframe.html?id=cases--long-text-in-a-thread-long-message&viewMode=story');
    const row = page.getByRole('article', { name: 'Ben Carter' });
    const toggle = page.getByRole('button', { name: /Notes from the budget meeting/ });
    const code = page.getByRole('region', { name: 'Code' });
    // Cut: the Button is a link Button that says it is closed, and the cut is before the code block that line 15 opens
    await expect(toggle).toHaveText('Show More');
    await expect(toggle).toHaveAccessibleName('Show more: Notes from the budget meeting…');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(row.getByText('Finance works out the last two columns like this:')).toBeVisible();
    await expect(code).toHaveCount(0);
    await expect(row.getByText('Next steps:')).toHaveCount(0);
    // The agent's newest reply is 20 lines and is shown whole, with no Button
    await expect(page.getByRole('button', { name: /^Show (more|less)/i })).toHaveCount(1);
    await expect(page.getByRole('article', { name: 'Acme Agent, agent' }).getByText('I read the numbers from the budget sheet as it was at 2:36 PM.')).toBeVisible();
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveText('Show Less');
    await expect(toggle).toHaveAccessibleName('Show less: Notes from the budget meeting…');
    await expect(toggle).toBeFocused();
    await expect(code).toBeVisible();
    await expect(code).toContainText('percent_of_plan = spent / planned * 100');
    await expect(row.getByText('Omar adds the conference trip to the design numbers.')).toBeVisible();
    // Scrolled down to the Button, the top of the message is above the window
    await toggle.evaluate((el) => el.scrollIntoView({ block: 'end' }));
    expect(await topOf(row)).toBeLessThan(0);
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveText('Show More');
    await expect(toggle).toBeFocused();
    await expect(code).toHaveCount(0);
    // The top of the message is back in view, and so is the Button
    await expect.poll(() => topOf(row)).toBeGreaterThanOrEqual(0);
    expect(await topOf(row)).toBeLessThan(500);
    await expect(toggle).toBeInViewport();
  });

  const openPaste = async (page: Page) => {
    await page.goto('/iframe.html?id=cases--long-text-in-a-thread-long-paste&viewMode=story');
    await expect(page.getByRole('button', { name: 'Pasted text, 40 lines', exact: true })).toBeVisible();
  };
  const linesOf = (n: number) => Array.from({ length: n }, (_, i) => `line ${i + 1}`).join('\n');
  // A real paste: the text goes on the clipboard and the paste key is pressed in the field
  const pasteInto = async (page: Page, text: string) => {
    await page.evaluate((t) => navigator.clipboard.writeText(t), text);
    await page.getByRole('textbox', { name: 'Message' }).focus();
    await page.keyboard.press('ControlOrMeta+V');
  };

  test('a long paste becomes a chip and the field stays empty', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openPaste(page);
    const field = page.getByRole('textbox', { name: 'Message' });
    const said = page.locator('#long-text-in-a-thread-status');
    await expect(said).toHaveAttribute('role', 'status');
    await expect(said).toHaveText('');
    // 15 lines is long: a second chip, with its own name and its own remove button
    await pasteInto(page, linesOf(15));
    await expect(page.getByRole('button', { name: 'Pasted text 2, 15 lines', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Pasted text, 40 lines', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove Pasted text', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove Pasted text 2', exact: true })).toBeVisible();
    await expect(field).toHaveValue('');
    await expect(field).toBeFocused();
    await expect(said).toHaveText('Pasted text 2 added, 15 lines.');
    // A line break at the end is not a line: 14 lines and a line break go into the field as usual
    await pasteInto(page, `${linesOf(14)}\n`);
    await expect(field).toHaveValue(`${linesOf(14)}\n`);
    await expect(page.getByRole('button', { name: /^Remove Pasted text/ })).toHaveCount(2);
  });

  test('a chip opens its text in a Modal that gives focus back, and removing a chip moves focus to the next one', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openPaste(page);
    const field = page.getByRole('textbox', { name: 'Message' });
    const chip = page.getByRole('button', { name: 'Pasted text, 40 lines', exact: true });
    await chip.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Pasted text' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('region', { name: 'Pasted text' })).toContainText('team,month,planned,spent');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(chip).toBeFocused();
    await pasteInto(page, linesOf(20));
    const second = page.getByRole('button', { name: 'Pasted text 2, 20 lines', exact: true });
    await expect(second).toBeVisible();
    // The first chip goes: focus is on the one that is left
    await page.getByRole('button', { name: 'Remove Pasted text', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(chip).toHaveCount(0);
    await expect(second).toBeFocused();
    // The last chip goes: focus is in the message box
    await page.getByRole('button', { name: 'Remove Pasted text 2', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /Pasted text/ })).toHaveCount(0);
    await expect(field).toBeFocused();
    // With no chip waiting, the next one is 'Pasted text' again
    await pasteInto(page, linesOf(16));
    await expect(page.getByRole('button', { name: 'Pasted text, 16 lines', exact: true })).toBeVisible();
  });

  test('a pasted text alone can be sent, and the sent message carries it', async ({ page }) => {
    await openPaste(page);
    const field = page.getByRole('textbox', { name: 'Message' });
    await expect(field).toHaveValue('');
    await expect(page.getByRole('article')).toHaveCount(2);
    await field.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('article')).toHaveCount(3);
    const sent = page.getByRole('article', { name: 'Dana Lee' });
    const chip = sent.getByRole('button', { name: 'Pasted text, 40 lines', exact: true });
    await expect(chip).toBeVisible();
    // Nothing waits in the composer any more, and the sent chip has no remove button
    await expect(page.getByRole('button', { name: /^Remove Pasted text/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Pasted text/ })).toHaveCount(1);
    await expect(field).toBeFocused();
    await chip.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Pasted text' }).getByRole('region', { name: 'Pasted text' })).toContainText('Design,Aug,20000');
    await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(chip).toBeFocused();
  });
});

test.describe('State cases (batch 13)', () => {
  const openJob = async (page: Page, option: 'modal' | 'line') => {
    await page.goto(`/iframe.html?id=cases--long-job-${option}&viewMode=story`);
    await expect(page.getByRole('button', { name: 'Import Launch plans' })).toBeVisible();
  };

  test('closing the Modal keeps the job and shows the line', async ({ page }) => {
    await openJob(page, 'modal');
    const start = page.getByRole('button', { name: 'Import Launch plans' });
    const dialog = page.getByRole('dialog', { name: 'Import Files' });
    const line = page.locator('#long-job-modal-line');
    await start.focus();
    await page.keyboard.press('Enter');
    // The Modal: focus on 'Close', the phase as a polite status, a meter and the count line
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await expect(page.locator('#long-job-modal-phase')).toHaveAttribute('role', 'status');
    await expect(page.locator('#long-job-modal-phase')).toHaveText('Importing files.');
    await expect(page.locator('#long-job-modal-count')).toHaveText(/^\d+ of 12 files$/);
    await expect(dialog.getByRole('meter', { name: 'Import progress' })).toHaveAttribute('aria-valuetext', /^\d+ of 12 files$/);
    await expect(dialog.getByRole('button', { name: 'Stop Import' })).toBeVisible();
    await expect(line).toHaveCount(0);

    // Escape closes it. The job goes on: the Button that started it has focus and is still busy, with its own label
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(start).toBeFocused();
    await expect(start).toHaveAttribute('aria-busy', 'true');
    await expect(start).toHaveText('Import');
    await expect(line).toContainText(/Importing \d+ of 12 files\. You can keep working\./);
    await expect(line.getByRole('button', { name: 'Stop Import' })).toBeVisible();
    await expect(page.locator('#long-job-modal-status')).toHaveText('Importing Launch plans. You can keep working.');

    // It ends while the Modal is closed: the result is in the line, with each failed file and its reason
    await expect(line).toContainText('Imported 10 of 12 files.', { timeout: 10000 });
    await expect(page.getByText('2 files could not be imported:')).toBeVisible();
    await expect(page.getByText('Q3 numbers.csv: The connection dropped.')).toBeVisible();
    await expect(page.getByText('Launch video.mov: The file is larger than 25 MB.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Try Failed Again' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Done' })).toBeVisible();
    await expect(page.locator('#long-job-modal-status')).toHaveText('Imported 10 of 12 files. 2 files could not be imported.');
    // Focus was not taken from where the person was, the Modal did not come back, and there is no toast
    await expect(start).toBeFocused();
    await expect(start).not.toHaveAttribute('aria-busy', 'true');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(toasts(page)).toHaveCount(0);
  });

  test('Try Failed Again runs only the failed files', async ({ page }) => {
    await openJob(page, 'modal');
    const start = page.getByRole('button', { name: 'Import Launch plans' });
    const dialog = page.getByRole('dialog', { name: 'Import Files' });
    const phase = page.locator('#long-job-modal-phase');
    const count = page.locator('#long-job-modal-count');
    const retry = dialog.getByRole('button', { name: 'Try Failed Again' });
    const done = dialog.getByRole('button', { name: 'Done' });
    await start.click();
    // The first run ends in the Modal: the result took the place of 'Close', so focus is on 'Done'
    await expect(phase).toHaveText('Imported 10 of 12 files.', { timeout: 10000 });
    await expect(done).toBeFocused();
    await expect(dialog.getByText('2 files could not be imported:')).toBeVisible();
    await expect(dialog.getByRole('listitem')).toHaveText(['Q3 numbers.csv: The connection dropped.', 'Launch video.mov: The file is larger than 25 MB.']);

    // The second run counts the two failed files only, and focus is on 'Close'
    await retry.focus();
    await page.keyboard.press('Enter');
    await expect(phase).toHaveText('Trying the failed files again.');
    await expect(count).toHaveText(/^[12] of 2 files$/);
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    // One of them came in. The result counts all twelve and says the other failed again
    await expect(phase).toHaveText('Imported 11 of 12 files.');
    await expect(done).toBeFocused();
    await expect(dialog.getByText('1 file failed again:')).toBeVisible();
    await expect(dialog.getByRole('listitem')).toHaveText(['Launch video.mov: The file is larger than 25 MB.']);

    // A second 'Try Failed Again' fails again: one file runs, and the result reads the same
    await retry.focus();
    await page.keyboard.press('Enter');
    await expect(count).toHaveText('1 of 1 file');
    await expect(phase).toHaveText('Imported 11 of 12 files.');
    await expect(dialog.getByText('1 file failed again:')).toBeVisible();
    await expect(dialog.getByRole('listitem')).toHaveText(['Launch video.mov: The file is larger than 25 MB.']);
    await expect(done).toBeFocused();

    // 'Done' closes the Modal, and focus is back on the Button that started the job
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(start).toBeFocused();
    await expect(start).not.toHaveAttribute('aria-busy', 'true');
    await expect(page.getByText('12 files. 11 of 12 imported on Nov 16, 2026.')).toBeVisible();
    await expect(page.locator('#long-job-modal-line')).toHaveCount(0);
  });

  test('a job where every file fails shows no success line', async ({ page }) => {
    await openJob(page, 'line');
    const start = page.getByRole('button', { name: 'Import Old scans' });
    const line = page.locator('#long-job-line-line');
    const said = page.locator('#long-job-line-status');
    await start.focus();
    await page.keyboard.press('Enter');
    await expect(line).toContainText('None of the 3 files could be imported.', { timeout: 10000 });
    await expect(line).not.toContainText('Imported');
    await expect(page.getByText(/could not be imported:/)).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveText(['Contract scan.tif: This kind of file cannot be read.', 'Receipt scan.tif: This kind of file cannot be read.', 'Old notes.doc: The file is empty.']);
    await expect(said).toHaveText('None of the 3 files could be imported.');
    await expect(start).toBeFocused();

    // 'Try Failed Again' puts focus on 'Stop Import'. When all three fail again, the result says so and focus is on 'Done'
    await page.getByRole('button', { name: 'Try Failed Again' }).focus();
    await page.keyboard.press('Enter');
    await expect(line.getByRole('button', { name: 'Stop Import' })).toBeFocused();
    await expect(line).toContainText(/Importing [123] of 3 files\. You can keep working\./);
    await expect(page.getByText('3 files failed again:')).toBeVisible();
    await expect(line).toContainText('None of the 3 files could be imported.');
    await expect(line).not.toContainText('Imported');
    await expect(said).toHaveText('None of the 3 files could be imported. 3 files failed again.');
    await expect(page.getByRole('button', { name: 'Done' })).toBeFocused();
    await expect(toasts(page)).toHaveCount(0);
  });

  test('Stop Import asks first, and a confirmed stop says what was and was not imported', async ({ page }) => {
    await openJob(page, 'modal');
    const dialog = page.getByRole('dialog', { name: 'Import Files' });
    const confirm = page.getByRole('dialog', { name: 'Stop Import' });
    const stop = dialog.getByRole('button', { name: 'Stop Import' });
    const phase = page.locator('#long-job-modal-phase');
    await page.getByRole('button', { name: 'Import Launch plans' }).click();
    await expect(page.locator('#long-job-modal-count')).toBeVisible();
    await stop.focus();
    await page.keyboard.press('Enter');
    // The confirm: 'Cancel' first and focused, then 'Stop'. Nothing has stopped yet
    await expect(confirm).toBeVisible();
    await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await expect(confirm).toContainText("This stops the import of 'Launch plans'.");
    await expect(confirm).toContainText('Files that are already imported are kept.');
    await expect(phase).toHaveText('Importing files.');
    // Escape means Cancel: the job runs on and focus is back on 'Stop Import'
    await page.keyboard.press('Escape');
    await expect(confirm).toHaveCount(0);
    await expect(stop).toBeFocused();
    await expect(phase).toHaveText('Importing files.');

    await page.keyboard.press('Enter');
    await confirm.getByRole('button', { name: 'Stop', exact: true }).click();
    await expect(confirm).toHaveCount(0);
    // What was imported and what was not, with focus on 'Done' since 'Stop Import' is gone
    await expect(phase).toHaveText(/^Import stopped\. (Imported \d+ of 12 files|No files were imported)\. \d+ files? (was|were) not started\.$/);
    await expect(dialog.getByRole('button', { name: 'Done' })).toBeFocused();
    await expect(stop).toHaveCount(0);
    // It stays stopped
    const text = await phase.textContent();
    await page.waitForTimeout(700);
    await expect(phase).toHaveText(text!);
  });

  test('the line leaves focus where it is, shows no toast, and Done gives focus back', async ({ page }) => {
    await openJob(page, 'line');
    const start = page.getByRole('button', { name: 'Import Launch plans' });
    const other = page.getByRole('button', { name: 'Import Old scans' });
    const line = page.locator('#long-job-line-line');
    await start.focus();
    await page.keyboard.press('Enter');
    // No Modal: the Button is busy with its own label and keeps focus, and the line counts
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(start).toBeFocused();
    await expect(start).toHaveAttribute('aria-busy', 'true');
    await expect(start).toHaveText('Import');
    await expect(page.locator('#long-job-line-status')).toHaveText('Importing Launch plans. You can keep working.');
    await expect(line).toContainText(/Importing \d+ of 12 files\. You can keep working\./);
    // The line is not a live region of its own, so a screen reader does not hear every file
    await expect(line).not.toHaveAttribute('role', /.+/);
    // The person works on: focus moves to another control and stays there when the job ends
    await other.focus();
    await expect(line).toContainText('Imported 10 of 12 files.', { timeout: 10000 });
    await expect(other).toBeFocused();
    await expect(page.locator('#long-job-line-status')).toHaveText('Imported 10 of 12 files. 2 files could not be imported.');
    await expect(toasts(page)).toHaveCount(0);
    // 'Done' takes the result away and focus goes to the Button that started the job
    await page.getByRole('button', { name: 'Done' }).focus();
    await page.keyboard.press('Enter');
    await expect(line).toHaveCount(0);
    await expect(start).toBeFocused();
  });

  test('a job that ends while the stop confirm is open closes it and puts focus on Done', async ({ page }) => {
    await openJob(page, 'line');
    const confirm = page.getByRole('dialog', { name: 'Stop Import' });
    await page.getByRole('button', { name: 'Import Old scans' }).click();
    await page.locator('#long-job-line-line').getByRole('button', { name: 'Stop Import' }).click();
    await expect(confirm).toBeVisible();
    // The three files end by themselves: nothing is left to stop
    await expect(confirm).toHaveCount(0, { timeout: 10000 });
    await expect(page.locator('#long-job-line-line')).toContainText('None of the 3 files could be imported.');
    await expect(page.getByRole('button', { name: 'Done' })).toBeFocused();
  });

  // The job's timers run only when the test says so, so a press can land while the last file runs.
  // Returns with the twelfth file running: 300 ms are left.
  const toTheLastFile = async (page: Page) => {
    await page.clock.install();
    await openJob(page, 'modal');
    await page.clock.pauseAt(Date.now() + 1000);
    await page.getByRole('button', { name: 'Import Launch plans' }).click();
    await page.clock.runFor(200);
    await expect(page.getByRole('dialog', { name: 'Import Files' })).toBeVisible();
    // 500 ms to read the folder, less the 200 ms above, then 300 ms for each of eleven files. One step at a time:
    // the job sets each timer from an effect, so the page shows a step before the clock runs to the next one.
    await page.clock.runFor(300);
    await expect(page.locator('#long-job-modal-count')).toHaveText('1 of 12 files');
    for (let file = 2; file <= 12; file++) {
      await page.clock.runFor(300);
      await expect(page.locator('#long-job-modal-count')).toHaveText(`${file} of 12 files`);
    }
  };

  test('a stop confirm opened while the last file runs closes when the job ends, with focus on Done', async ({ page }) => {
    await toTheLastFile(page);
    const dialog = page.getByRole('dialog', { name: 'Import Files' });
    const confirm = page.getByRole('dialog', { name: 'Stop Import' });
    await dialog.getByRole('button', { name: 'Stop Import' }).click();
    await page.clock.runFor(100);
    await expect(confirm).toBeVisible();
    await expect(page.locator('#long-job-modal-phase')).toHaveText('Importing files.');
    // The last file ends: nothing is left to stop, so the confirm goes and the result shows in the Modal
    await page.clock.runFor(1000);
    await expect(confirm).toHaveCount(0);
    await expect(page.locator('#long-job-modal-phase')).toHaveText('Imported 10 of 12 files.');
    await expect(dialog.getByRole('button', { name: 'Done' })).toBeFocused();
    await expect(dialog.getByRole('button', { name: 'Stop Import' })).toHaveCount(0);
  });

  test('a Modal closed while the last file runs still says the result in the line', async ({ page }) => {
    await toTheLastFile(page);
    const start = page.getByRole('button', { name: 'Import Launch plans' });
    await page.keyboard.press('Escape');
    await page.clock.runFor(100);
    await expect(page.locator('#long-job-modal-status')).toHaveText('Importing Launch plans. You can keep working.');
    await page.clock.runFor(1000);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('#long-job-modal-line')).toContainText('Imported 10 of 12 files.');
    // The hidden status says the result, and focus is still on the Button that started the job
    await expect(page.locator('#long-job-modal-status')).toHaveText('Imported 10 of 12 files. 2 files could not be imported.');
    await expect(start).toBeFocused();
  });

  const openRefresh = async (page: Page) => {
    await page.goto('/iframe.html?id=cases--refresh-failure-line&viewMode=story');
    await expect(page.locator('#refresh-failure-line')).toBeVisible();
  };

  test('a failed refresh keeps the old rows under a warning line, and Try Again that fails keeps both', async ({ page }) => {
    await openRefresh(page);
    const line = page.locator('#refresh-failure-line');
    const tryAgain = line.getByRole('button', { name: 'Try Again' });
    const refresh = page.getByRole('button', { name: 'Refresh comments' });
    await expect(line).toContainText('Could not refresh. Showing comments from 2:40 PM.');
    await expect(line).toHaveAttribute('role', 'status');
    await expect(line).toHaveClass(/bg-warning-alertBg/);
    await expect(page.getByRole('article')).toHaveCount(3);
    await tryAgain.focus();
    await page.keyboard.press('Enter');
    // Busy with its own label and focus. One refresh at a time, so 'Refresh' waits
    await expect(tryAgain).toHaveAttribute('aria-busy', 'true');
    await expect(tryAgain).toHaveText('Try Again');
    await expect(tryAgain).toBeFocused();
    await expect(refresh).toBeDisabled();
    // The example's first try fails again: the rows, the line and its time stay, and a hidden status says so
    await expect(page.locator('#refresh-failure-status')).toHaveText('Could not refresh again.');
    await expect(page.locator('#refresh-failure-status')).toHaveAttribute('role', 'status');
    await expect(line).toContainText('Could not refresh. Showing comments from 2:40 PM.');
    await expect(page.getByRole('article')).toHaveCount(3);
    await expect(tryAgain).toBeFocused();
    await expect(tryAgain).not.toHaveAttribute('aria-busy', 'true');
    await expect(toasts(page)).toHaveCount(0);
  });

  test('Try Again that works removes the line with no toast and moves focus to Refresh, which keeps its name while it works', async ({ page }) => {
    await openRefresh(page);
    const line = page.locator('#refresh-failure-line');
    const tryAgain = line.getByRole('button', { name: 'Try Again' });
    const refresh = page.getByRole('button', { name: 'Refresh comments' });
    const said = page.locator('#refresh-failure-status');
    await tryAgain.focus();
    await page.keyboard.press('Enter');
    await expect(said).toHaveText('Could not refresh again.');
    await page.keyboard.press('Enter');
    // It works: the line and its Button are gone, the new rows are under the old ones, and focus is on 'Refresh'
    await expect(line).toHaveCount(0);
    await expect(page.getByRole('article')).toHaveCount(5);
    await expect(refresh).toBeFocused();
    await expect(said).toHaveText('Comments refreshed. 2 new comments.');
    await expect(toasts(page)).toHaveCount(0);

    // 'Refresh' is busy under the same name and keeps focus. This one fails: the line is back with the newer time
    await page.keyboard.press('Enter');
    await expect(refresh).toHaveAttribute('aria-busy', 'true');
    await expect(refresh).toHaveAttribute('aria-label', 'Refresh comments');
    await expect(refresh).toBeFocused();
    await expect(line).toContainText('Could not refresh. Showing comments from 2:52 PM.');
    await expect(page.getByRole('article')).toHaveCount(5);
    await expect(refresh).toBeFocused();
    // From 'Refresh' a refresh that works leaves focus where it is
    await page.keyboard.press('Enter');
    await expect(line).toHaveCount(0);
    await expect(refresh).toBeFocused();
    await expect(said).toHaveText('Comments refreshed. No new comments.');
    await expect(page.getByRole('article')).toHaveCount(5);
  });

  const mineShort = 'Ship the new billing page to every customer by Dec 4, 2026.';
  const theirsShort = 'Ship the new billing page to ten customers by Nov 30, 2026, then to everyone.';
  const conflictText = 'Ben Carter changed this plan at 2:40 PM. Your changes are not saved.';

  test("keep-mine keeps the person's text until they choose, and Copy My Text says Copied for 2 seconds", async ({ page }) => {
    // A clipboard that takes the text, and keeps it for the test to read
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: (t: string) => { (window as unknown as { copied: string }).copied = t; return Promise.resolve(); } },
      });
    });
    await page.goto('/iframe.html?id=cases--edit-conflict-keep-mine&viewMode=story');
    const field = page.getByRole('textbox', { name: 'Goal' });
    const alert = page.getByRole('alert');
    const save = page.getByRole('button', { name: 'Save', exact: true });
    await expect(alert).toHaveText(conflictText);
    await expect(alert.getByRole('button')).toHaveCount(0);
    await expect(field).toHaveValue(mineShort);
    // Save waits while the conflict is open, can still take focus, and points at the Alert
    await expect(save).toHaveAttribute('aria-disabled', 'true');
    await expect(save).toHaveAttribute('aria-describedby', 'edit-conflict-keep-mine-alert');
    await save.focus();
    await expect(save).toBeFocused();

    const copy = page.getByRole('button', { name: 'Copy My Text' });
    await copy.focus();
    await page.keyboard.press('Enter');
    const copied = page.getByRole('button', { name: 'Copied' });
    await expect(copied).toBeFocused();
    expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe(mineShort);
    // Nothing else changed, and the label comes back
    await expect(field).toHaveValue(mineShort);
    await expect(alert).toHaveText(conflictText);
    await expect(copy).toBeFocused({ timeout: 4000 });
    await expect(copied).toHaveCount(0);
  });

  test('Load Their Version replaces the field with no confirm, and Undo puts the text back', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--edit-conflict-keep-mine&viewMode=story');
    const field = page.getByRole('textbox', { name: 'Goal' });
    const alert = page.getByRole('alert');
    const load = page.getByRole('button', { name: 'Load Their Version' });
    const undo = page.getByRole('button', { name: "Undo loading Ben Carter's version" });
    await expect(alert).toHaveText(conflictText);
    await load.focus();
    await page.keyboard.press('Enter');
    // At once, with no Modal: their text is in the field, the conflict is over, and focus is on 'Undo'
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(field).toHaveValue(theirsShort);
    await expect(alert).toHaveCount(0);
    await expect(page.getByText("Your text was replaced with Ben Carter's version.")).toBeVisible();
    await expect(undo).toBeFocused();
    await expect(undo).toHaveText('Undo');

    // Undo: the person's text is back, the conflict is open again, and focus is on the Button that was pressed
    await page.keyboard.press('Enter');
    await expect(field).toHaveValue(mineShort);
    await expect(alert).toHaveText(conflictText);
    await expect(undo).toHaveCount(0);
    await expect(load).toBeFocused();

    // Typing after the load does not end the line: 'Undo' still puts the person's own text back, in place of what was typed
    await page.keyboard.press('Enter');
    await expect(undo).toBeFocused();
    await expect(page.getByText('Undo puts your text back and replaces what is in the field.')).toBeVisible();
    await field.fill(`${theirsShort} Dana Lee owns it.`);
    await expect(undo).toBeVisible();
    await undo.focus();
    await page.keyboard.press('Enter');
    await expect(field).toHaveValue(mineShort);
    await expect(alert).toHaveText(conflictText);
    await expect(load).toBeFocused();

    // Load, type and save: the line stays through the typing and goes on Save, which reads 'Saved' for 2 seconds
    await page.keyboard.press('Enter');
    await field.fill(`${theirsShort} Dana Lee owns it.`);
    await expect(undo).toBeVisible();
    const save = page.getByRole('button', { name: 'Save', exact: true });
    await expect(save).not.toHaveAttribute('aria-disabled', 'true');
    await save.focus();
    await page.keyboard.press('Enter');
    await expect(save).toHaveAttribute('aria-busy', 'true');
    const saved = page.getByRole('button', { name: 'Saved' });
    await expect(saved).toBeFocused();
    await expect(undo).toHaveCount(0);
    await expect(save).toBeFocused({ timeout: 4000 });
    await expect(alert).toHaveCount(0);
  });

  const openCompare = async (page: Page) => {
    await page.goto('/iframe.html?id=cases--edit-conflict-compare&viewMode=story');
    await expect(page.getByRole('alert')).toHaveText(conflictText);
  };

  test('compare shows their version against mine, and Discard Mine can be undone', async ({ page }) => {
    await openCompare(page);
    const field = page.getByRole('textbox', { name: 'Plan' });
    const diff = page.getByRole('region', { name: "Ben Carter's version against yours" });
    const discard = page.getByRole('button', { name: 'Discard Mine' });
    const undo = page.getByRole('button', { name: 'Undo discarding your text' });
    const mine = await field.inputValue();
    expect(mine).toContain('2. Test with five customers.');
    // Their lines are marked removed and mine added, in words as well as by the mark
    await expect(diff).toContainText('Removed: 2. Test with ten customers.');
    await expect(diff).toContainText('Added: 2. Test with five customers.');
    await expect(diff).toContainText('Removed: 4. Email every account owner.');
    // The Diff follows the field as the person types
    await field.fill(mine.replace('five customers', 'ten customers'));
    await expect(diff).not.toContainText('Added: 2. Test with five customers.');
    await field.fill(mine);
    await expect(diff).toContainText('Added: 2. Test with five customers.');

    await discard.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(field).toHaveValue(/2\. Test with ten customers\./);
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(diff).toHaveCount(0);
    await expect(undo).toBeFocused();
    // Typing after 'Discard Mine' keeps the line, and 'Undo' still puts the person's own text back
    await field.fill('Something else.');
    await expect(undo).toBeVisible();
    await undo.focus();
    await page.keyboard.press('Enter');
    await expect(field).toHaveValue(mine);
    await expect(page.getByRole('alert')).toHaveText(conflictText);
    await expect(discard).toBeFocused();
  });

  test('Save Mine Over Theirs is confirmed, and when it works focus goes to the Save Button, which reads Saved', async ({ page }) => {
    await openCompare(page);
    const field = page.getByRole('textbox', { name: 'Plan' });
    const mine = await field.inputValue();
    const open = page.getByRole('button', { name: 'Save Mine Over Theirs' });
    const confirm = page.getByRole('dialog', { name: 'Save Mine Over Theirs' });
    const cancel = confirm.getByRole('button', { name: 'Cancel' });
    const action = confirm.getByRole('button', { name: 'Save', exact: true });
    await open.focus();
    await page.keyboard.press('Enter');
    await expect(confirm).toBeVisible();
    await expect(cancel).toBeFocused();
    await expect(confirm).toContainText('This replaces the changes Ben Carter made at 2:40 PM with your text.');
    await expect(confirm).toContainText("Ben Carter's version stays in the plan's history.");
    // Escape means Cancel: nothing is saved and focus is back on the Button
    await page.keyboard.press('Escape');
    await expect(confirm).toHaveCount(0);
    await expect(open).toBeFocused();
    await expect(page.getByRole('alert')).toHaveText(conflictText);

    await page.keyboard.press('Enter');
    await action.focus();
    await page.keyboard.press('Enter');
    // While it saves the action is busy with its label, 'Cancel' waits and Escape does nothing
    await expect(action).toHaveAttribute('aria-busy', 'true');
    await expect(action).toHaveText('Save');
    await expect(cancel).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(confirm).toBeVisible();
    // Saved: the Modal closes, the conflict is over, the text is the person's, and focus is on 'Saved'
    await expect(confirm).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(field).toHaveValue(mine);
    await expect(page.getByRole('button', { name: 'Saved' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeFocused({ timeout: 4000 });
  });
});

test.describe('Source and setup cases (batch 13)', () => {
  // A clipboard that takes the text, and keeps it for the test to read
  const takeCopies = (page: Page) =>
    page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: (t: string) => { (window as unknown as { copied: string }).copied = t; return Promise.resolve(); } },
      });
    });

  test('Update that fails keeps the old text, and when it works the Button goes and focus is on the heading', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--behind-its-source-made-here&viewMode=story');
    const line = page.locator('#behind-its-source-made-here-line');
    const update = page.getByRole('button', { name: 'Update' });
    const tryAgain = page.getByRole('button', { name: 'Try Again' });
    await expect(line).toHaveAttribute('role', 'status');
    await expect(line).toHaveText('Written from this thread on Nov 12, 2026. 5 messages are newer.');
    await expect(page.getByText('Test with ten customers.')).toBeVisible();

    // The first update fails. While it works the Button is busy with its own label, and the line says so
    await update.focus();
    await page.keyboard.press('Enter');
    await expect(update).toHaveAttribute('aria-busy', 'true');
    await expect(update).toHaveText('Update');
    await expect(line).toHaveText('Updating the document.');
    // The old text is back under a warning that says how old it is. 'Update' is still there and kept focus
    const alert = page.locator('#behind-its-source-made-here-alert');
    await expect(alert).toContainText('Could not update. Showing the document from Nov 12, 2026.', { timeout: 4000 });
    await expect(page.getByText('Test with ten customers.')).toBeVisible();
    await expect(line).toHaveText('Written from this thread on Nov 12, 2026. 5 messages are newer.');
    await expect(update).toBeFocused();

    // 'Try Again' works: one of the two runs at a time, and it keeps its label
    await tryAgain.focus();
    await page.keyboard.press('Enter');
    await expect(tryAgain).toHaveAttribute('aria-busy', 'true');
    await expect(tryAgain).toHaveText('Try Again');
    await expect(update).toBeDisabled();
    // Nothing is newer now: the line says the new date, and there is no Button of any kind
    await expect(line).toHaveText('Written from this thread on Nov 16, 2026.', { timeout: 4000 });
    await expect(page.getByText('Test with five customers.')).toBeVisible();
    await expect(alert).toHaveCount(0);
    await expect(page.getByRole('button')).toHaveCount(0);
    await expect(page.getByText('Up to date')).toHaveCount(0);
    // The Buttons are gone, so focus is on the document's heading
    await expect(page.getByRole('heading', { name: 'Launch plan' })).toBeFocused();
  });

  test('Sync Again syncs a copy nobody edited with no confirm, and asks before it replaces edits', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--behind-its-source-imported&viewMode=story');
    const line = page.locator('#behind-its-source-imported-line');
    const sync = page.getByRole('button', { name: 'Sync Again' });
    const field = page.getByRole('textbox', { name: 'Document' });
    const confirm = page.getByRole('dialog', { name: 'Sync Again' });
    await expect(line).toHaveText('Imported from Notion on Nov 12, 2026.');
    await expect(field).toHaveValue(/ten customers/);

    // Not edited: it syncs at once. The Button is busy with its own label, and it keeps focus
    await sync.focus();
    await page.keyboard.press('Enter');
    await expect(confirm).toHaveCount(0);
    await expect(sync).toHaveAttribute('aria-busy', 'true');
    await expect(sync).toHaveText('Sync Again');
    await expect(line).toHaveText('Imported from Notion on Nov 16, 2026.', { timeout: 4000 });
    await expect(field).toHaveValue(/five customers/);
    await expect(page.locator('#behind-its-source-imported-status')).toHaveText('Synced with Notion.');
    await expect(sync).toBeFocused();
    await expect(toasts(page)).toHaveCount(0);

    // Edited: the confirm says the edits will be replaced, and focus is on 'Cancel'
    await field.fill('Ship it to everyone on Dec 1, 2026.');
    await sync.focus();
    await page.keyboard.press('Enter');
    await expect(confirm).toBeVisible();
    const cancel = confirm.getByRole('button', { name: 'Cancel' });
    const action = confirm.getByRole('button', { name: 'Sync', exact: true });
    await expect(cancel).toBeFocused();
    await expect(confirm).toContainText("This replaces your edits to 'Launch plan' with the page from Notion. Your edits are not kept.");
    await expect(confirm).toContainText('The page in Notion is not changed.');
    // The edits are not kept anywhere, so the action has the danger fill
    await expect(action).toHaveClass(/bg-error-main/);
    // Cancel keeps the edits and puts focus back on 'Sync Again'
    await page.keyboard.press('Enter');
    await expect(confirm).toHaveCount(0);
    await expect(field).toHaveValue('Ship it to everyone on Dec 1, 2026.');
    await expect(sync).toBeFocused();

    // Confirmed: the action is busy with its label, 'Cancel' waits, then the edits are replaced and focus is back
    await page.keyboard.press('Enter');
    await action.focus();
    await page.keyboard.press('Enter');
    await expect(action).toHaveAttribute('aria-busy', 'true');
    await expect(action).toHaveText('Sync');
    await expect(cancel).toBeDisabled();
    await expect(confirm).toHaveCount(0, { timeout: 4000 });
    await expect(field).toHaveValue(/five customers/);
    await expect(sync).toBeFocused();
  });

  test('a choice that is not ready cannot be picked by pointer or keyboard', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--not-ready-option-choice&viewMode=story');
    const group = page.getByRole('radiogroup', { name: 'Keep conversations' });
    const forever = group.getByRole('radio', { name: /^Forever/ });
    const ninety = group.getByRole('radio', { name: /^90 days/ });
    const notReady = group.getByRole('radio', { name: /^Until the task closes/ });
    await expect(group.getByText('Coming Soon')).toBeVisible();
    await expect(notReady).toBeDisabled();
    await expect(forever).toBeChecked();
    // A press on it picks nothing and starts no save: the group is not busy
    await group.getByText('Until the task closes').click({ force: true });
    await expect(notReady).not.toBeChecked();
    await expect(forever).toBeChecked();
    await expect(forever).toBeEnabled();
    // The arrow keys skip it: Up from the first choice goes round to the last choice that works, and saves it
    await forever.focus();
    await page.keyboard.press('ArrowUp');
    await expect(ninety).toBeChecked();
    await expect(notReady).not.toBeChecked();
    // The save ends, and the choice that is not ready was never the one
    await expect(ninety).toBeEnabled({ timeout: 4000 });
    await expect(group.getByRole('radio', { checked: true })).toHaveCount(1);
    await expect(notReady).not.toBeChecked();
    await expect(notReady).toBeDisabled();
  });

  test('a tile that is not ready has the Tag Coming Soon and no Button', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--not-ready-option-tile&viewMode=story');
    const row = page.getByRole('row').filter({ hasText: 'Figma' });
    await expect(row.getByText('Coming Soon')).toBeVisible();
    await expect(row.getByText('Will show a preview when someone pastes a Figma link.')).toBeVisible();
    await expect(row.getByRole('button')).toHaveCount(0);
    // The rows that work keep their Button
    await expect(page.getByRole('button', { name: 'Connect Slack' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Figma/ })).toHaveCount(0);
  });

  test('settings show the address whole, the first steps open, and Revoke is confirmed in the row', async ({ page }) => {
    await takeCopies(page);
    await page.goto('/iframe.html?id=cases--own-agent-setup-in-settings&viewMode=story');
    // The address, whole, and no password field anywhere
    await expect(page.getByRole('textbox', { name: 'Server address' })).toHaveValue('https://acme.example/mcp');
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
    // Copy says 'Copied' for 2 seconds, once the clipboard took the address
    const copy = page.getByRole('button', { name: 'Copy Server address' });
    await copy.focus();
    await page.keyboard.press('Enter');
    const copied = page.getByRole('button', { name: 'Copied Server address' });
    await expect(copied).toHaveText('Copied');
    await expect(copied).toBeFocused();
    expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe('https://acme.example/mcp');
    await expect(copy).toHaveText('Copy', { timeout: 4000 });

    // The first client's steps are open, the second's are closed
    await expect(page.getByRole('button', { name: 'A desktop assistant' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'A code editor' })).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByText('Choose Add server and paste the address.')).toBeVisible();

    // Revoke asks in the row: focus on 'Cancel', and 'Cancel' gives it back
    const revoke = page.getByRole('button', { name: 'Revoke Code editor' });
    await revoke.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Revoke Code editor? It stops working until you connect it again.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel revoking Code editor' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(revoke).toBeFocused();
    await expect(page.getByText('Connected by Dana Lee on Nov 2, 2026')).toBeVisible();
    // Confirmed: the app leaves the list, a toast names it, and focus is on the next row's 'Revoke'
    await page.keyboard.press('Enter');
    await revoke.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Connected by Dana Lee on Nov 2, 2026')).toHaveCount(0, { timeout: 4000 });
    await expect(toasts(page).getByText('Code editor revoked.').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Revoke Reporting script' })).toBeFocused();
  });

  test('Copy takes the whole address at 375px, and the page does not scroll sideways', async ({ page }) => {
    await takeCopies(page);
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['own-agent-setup-on-a-site', 'own-agent-setup-in-settings']) {
      await page.goto(`/iframe.html?id=cases--${id}&viewMode=story`);
      const field = page.getByRole('textbox', { name: 'Server address' });
      await expect(field).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      // The field may cut the end of the address on a phone, but it holds all of it, and so does the clipboard
      await expect(field).toHaveValue('https://acme.example/mcp');
      await page.getByRole('button', { name: 'Copy Server address' }).click();
      await expect(page.getByRole('button', { name: 'Copied Server address' })).toHaveText('Copied');
      expect(await page.evaluate(() => (window as unknown as { copied: string }).copied), id).toBe('https://acme.example/mcp');
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('Revoke on the last row moves focus to the row before it, and the last app of all to Setup Guide', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--own-agent-setup-in-settings&viewMode=story');
    // Revokes one app from its row: 'Revoke', then the danger 'Revoke' of the confirm, which has the same name
    const revoke = async (name: string) => {
      await page.getByRole('button', { name: `Revoke ${name}` }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: `Cancel revoking ${name}` })).toBeFocused();
      await page.getByRole('button', { name: `Revoke ${name}` }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: `Revoke ${name}` })).toHaveCount(0, { timeout: 4000 });
    };
    // The last row: no row is after it, so focus goes to the one before
    await revoke('Reporting script');
    await expect(page.getByRole('button', { name: 'Revoke Code editor' })).toBeFocused();
    await revoke('Code editor');
    await expect(page.getByRole('button', { name: 'Revoke Desktop assistant' })).toBeFocused();
    // The last app of all: the list is empty, and focus is on 'Setup Guide' in the empty box
    await revoke('Desktop assistant');
    await expect(page.getByText('No connected apps')).toBeVisible();
    const guide = page.getByRole('link', { name: 'Setup Guide' });
    await expect(guide).toBeFocused();
    await expect(guide).toHaveAttribute('href', '/docs/agents');
  });

  test('the section on a site copies the address and links to the guide, under one main action', async ({ page }) => {
    await takeCopies(page);
    await page.goto('/iframe.html?id=cases--own-agent-setup-on-a-site&viewMode=story');
    await expect(page.getByText('Your own agent can search and read your Acme workspace.')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Server address' })).toHaveValue('https://acme.example/mcp');
    await page.getByRole('button', { name: 'Copy Server address' }).click();
    await expect(page.getByRole('button', { name: 'Copied Server address' })).toHaveText('Copied');
    expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe('https://acme.example/mcp');
    // 'Setup Guide' is a link to a page of this site, in the same tab
    const guide = page.getByRole('link', { name: 'Setup Guide' });
    await expect(guide).toHaveAttribute('href', '/docs/agents');
    await expect(guide).not.toHaveAttribute('target', '_blank');
    // The page's main action is 'Sign Up'
    await expect(page.getByRole('link', { name: 'Sign Up' })).toBeVisible();
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
  });
});

test.describe('RiseLines', () => {
  const url = '/iframe.html?id=riselinesprobe--rise&viewMode=story';
  const lines = (page: Page, id: string) => page.locator(`#${id} > span > span`);
  // The CSS animation ends on translateY(0), the transition on none: both are in place
  const inPlace = (t: string) => t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)';
  const scrollTo = (page: Page, y: number) => page.evaluate((top) => window.scrollTo(0, top), y);

  test('rise: lines end in place and the heading is read once', async ({ page }) => {
    await page.goto(url);
    const top = lines(page, 'top');
    await expect(top).toHaveCount(2);
    for (const i of [0, 1]) {
      await expect(top.nth(i)).not.toHaveAttribute('data-rise-pending', '');
      await expect.poll(async () => inPlace(await top.nth(i).evaluate((el) => getComputedStyle(el).transform))).toBe(true);
    }
    await expect(page.getByRole('heading', { level: 1, name: 'Less noise. More living.', exact: true })).toBeVisible();
    await expect(page.locator('#top')).toHaveText('Less noise. More living.');
  });

  test('rise: a title in view at load moves, then ends in place', async ({ page }) => {
    await page.addInitScript(() => {
      const seen: string[] = [];
      (window as unknown as { seen: string[] }).seen = seen;
      const tick = () => {
        const el = document.querySelector('#top > span > span');
        if (el) {
          const cs = getComputedStyle(el);
          const v = `${cs.transform}|${cs.translate}`;
          if (seen[seen.length - 1] !== v) seen.push(v);
        }
        requestAnimationFrame(tick);
      };
      tick();
    });
    await page.goto(url);
    await expect.poll(async () => inPlace(await lines(page, 'top').first().evaluate((el) => getComputedStyle(el).transform))).toBe(true);
    const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
    expect(seen.length).toBeGreaterThan(1);
    expect(inPlace(seen[seen.length - 1].split('|')[0])).toBe(true);
  });

  test('rise: a title below the fold stays down until scrolled to, then ends in place', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    const far = lines(page, 'far');
    await page.waitForTimeout(1200);
    for (const i of [0, 1]) {
      await expect(far.nth(i)).toHaveAttribute('data-rise-pending', '');
      expect(await far.nth(i).evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    }
    await scrollTo(page, await page.locator('#far').evaluate((el) => el.getBoundingClientRect().top + window.scrollY - 200));
    for (const i of [0, 1]) {
      await expect(far.nth(i)).not.toHaveAttribute('data-rise-pending', '');
      await expect.poll(async () => inPlace(await far.nth(i).evaluate((el) => getComputedStyle(el).transform))).toBe(true);
      await expect(far.nth(i)).toBeVisible();
    }
  });

  test('rise: a heading below the fold waits down, then rises one line after another', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    const far = lines(page, 'far');
    for (const i of [0, 1]) await expect(far.nth(i)).toHaveAttribute('data-rise-pending', '');
    expect(await far.nth(0).evaluate((el) => getComputedStyle(el).transform)).not.toBe('none');
    await scrollTo(page, await page.locator('#far').evaluate((el) => el.getBoundingClientRect().top + window.scrollY - 200));
    for (const i of [0, 1]) await expect(far.nth(i)).not.toHaveAttribute('data-rise-pending', '');
    expect(await far.nth(0).evaluate((el) => getComputedStyle(el).transitionDelay)).toBe('0s');
    expect(await far.nth(1).evaluate((el) => getComputedStyle(el).transitionDelay)).toBe('0.08s');
    for (const i of [0, 1]) await expect.poll(async () => inPlace(await far.nth(i).evaluate((el) => getComputedStyle(el).transform))).toBe(true);
  });

  test('rise: reduced motion shows the lines at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      (window as unknown as { marked: number }).marked = 0;
      new MutationObserver((records) => {
        for (const r of records) if (r.attributeName === 'data-rise-pending') (window as unknown as { marked: number }).marked++;
      }).observe(document, { attributes: true, subtree: true });
    });
    await page.goto(url);
    await expect(page.locator('#far')).toBeAttached();
    for (const i of [0, 1]) {
      await expect(lines(page, 'far').nth(i)).not.toHaveAttribute('data-rise-pending', '');
      expect(inPlace(await lines(page, 'far').nth(i).evaluate((el) => getComputedStyle(el).transform))).toBe(true);
    }
    expect(await page.evaluate(() => (window as unknown as { marked: number }).marked)).toBe(0);
  });

  test('rise: scripts off shows every line', async ({ browser }) => {
    // The markup a server sends, with the CSS the package ships, and no script to run
    const markup = execFileSync(
      'node',
      [
        '-e',
        `require('./scripts/compile-dist');
const React = require('react');
const { RiseLines } = require('./dist/internal/riseLines.jsx');
const h = React.createElement;
process.stdout.write(require('react-dom/server').renderToStaticMarkup(
  h('h1', null, h(RiseLines, { lines: ['Less noise.', 'More living.'], motion: 'rise' }))));`,
      ],
      { cwd: root, encoding: 'utf8' },
    );
    const css = fs.readFileSync(path.join(root, 'dist', 'browser', 'ods-default.css'), 'utf8');
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.setContent(`<!doctype html><style>${css}</style><div style="height:2000px"></div>${markup}`);
    const spans = page.locator('h1 > span > span');
    await expect(spans).toHaveCount(2);
    const box = await page.locator('h1').boundingBox();
    for (const i of [0, 1]) {
      await expect(spans.nth(i)).toBeVisible();
      await expect.poll(async () => inPlace(await spans.nth(i).evaluate((el) => getComputedStyle(el).transform))).toBe(true);
      await expect(spans.nth(i)).toHaveCSS('translate', 'none');
      const lineBox = (await spans.nth(i).boundingBox())!;
      expect(lineBox.width).toBeGreaterThan(0);
      expect(lineBox.height).toBeGreaterThan(0);
      expect(lineBox.y).toBeGreaterThanOrEqual(box!.y - 1);
      expect(lineBox.y + lineBox.height).toBeLessThanOrEqual(box!.y + box!.height + 1);
    }
    await context.close();
  });
});

// The first pixel of a 1x1 PNG from page.screenshot: inflate the IDAT chunks, skip the filter byte, read RGB
const pixelOf = (png: Buffer) => {
  const chunks: Buffer[] = [];
  for (let at = 8; at < png.length; ) {
    const size = png.readUInt32BE(at);
    if (png.toString('ascii', at + 4, at + 8) === 'IDAT') chunks.push(png.subarray(at + 8, at + 8 + size));
    at += 12 + size;
  }
  const raw = inflateSync(Buffer.concat(chunks));
  return [raw[1], raw[2], raw[3]];
};

test.describe('SiteSection', () => {
  test('reveal: a section inside a reveal section claims its own children, so none is watched twice', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __watched: Element[] };
      w.__watched = [];
      const observe = IntersectionObserver.prototype.observe;
      IntersectionObserver.prototype.observe = function (target: Element) {
        w.__watched.push(target);
        return observe.call(this, target);
      };
    });
    await page.goto('/iframe.html?id=components-sitesection--nested-reveal&viewMode=story');
    await expect(page.locator('#inner')).toHaveAttribute('data-reveal-armed', '');
    await expect(page.locator('#outer')).toHaveAttribute('data-reveal-armed', '');
    const watched = await page.evaluate(() => (window as unknown as { __watched: Element[] }).__watched.map((el) => el.getAttribute('data-testid')));
    expect(watched.filter((id) => id === 'inner-1')).toHaveLength(1);
    expect(watched.filter((id) => id === 'inner-2')).toHaveLength(1);
    expect(watched.filter((id) => id === 'outer-1')).toHaveLength(1);
  });

  test('underHeader: a clear bar shows the section\'s panel behind it at the top of the page', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/iframe.html?id=components-sitesection--under-the-header&viewMode=story');
    const bar = page.locator('header');
    await expect(bar).toBeVisible();
    const box = (await bar.boundingBox())!;
    // The offset is on <html> once the bar has mounted
    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--os-header-offset'))).toBe(`${box.height}px`);
    const panel = page.locator('section > div').first();
    const panelBox = (await panel.boundingBox())!;
    expect(panelBox.y).toBeLessThanOrEqual(box.y);
    // The first child of the panel (the content) starts below the bar
    const first = (await page.locator('section > div > div').first().locator('> *').first().boundingBox())!;
    expect(first.y).toBeGreaterThanOrEqual(box.y + box.height);
    // The pixel under the bar's middle is the panel color, not the page color
    const shot = await page.screenshot({ clip: { x: Math.floor(box.x + box.width / 2), y: Math.floor(box.y + box.height / 2), width: 1, height: 1 } });
    const [r, g, b] = pixelOf(shot);
    const panelColor = await panel.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(panelColor).toBe(`rgb(${r}, ${g}, ${b})`);
    const pageColor = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(panelColor).not.toBe(pageColor);
    const barColor = await bar.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(barColor).toBe('rgba(0, 0, 0, 0)');
  });

  const url = (args = '') => `/iframe.html?id=components-sitesection--scrolling&viewMode=story${args ? `&args=${args}` : ''}`;
  const scrollTo = (page: Page, y: number) => page.evaluate((top) => window.scrollTo(0, top), y);
  const item = (page: Page, n: number) => page.getByTestId(`item-${n}`);
  // Scroll so that the top `visible` px of the item is at the foot of the window
  const showTop = async (page: Page, n: number, visible: number) => {
    const top = await item(page, n).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await scrollTo(page, top - (page.viewportSize()!.height - visible));
  };

  test('reveal: children fade in once 15% of each is in view, with a delay by place in the batch, at most 5 steps', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1000 });
    await page.goto(url());
    await expect(page.locator('#far')).toHaveAttribute('data-reveal-armed', '');
    await expect(item(page, 1)).toHaveCSS('opacity', '0');
    // 10% of the first child (8 of 80px) is in view: not yet
    await showTop(page, 1, 8);
    await page.waitForTimeout(300);
    await expect(item(page, 1)).not.toHaveAttribute('data-revealed', '');
    // 25% (20px): now, alone in its batch, so no delay
    await showTop(page, 1, 20);
    await expect(item(page, 1)).toHaveAttribute('data-revealed', '');
    await expect(item(page, 1)).toHaveCSS('opacity', '1');
    // The next batch counts from 0 again: the second child comes in first of its batch
    await scrollTo(page, await item(page, 1).evaluate((el) => el.getBoundingClientRect().top + window.scrollY - 100));
    for (const n of [2, 3]) await expect(item(page, n)).toHaveAttribute('data-revealed', '');
    expect(await item(page, 2).evaluate((el) => getComputedStyle(el).transitionDelay)).toBe('0s');
    expect(await item(page, 3).evaluate((el) => getComputedStyle(el).transitionDelay)).toBe('0.08s');
    // A fresh page: all eight come in at once, one batch. 80ms steps, the sixth and later wait the same 400ms
    await page.goto(url());
    await expect(item(page, 1)).toHaveCSS('opacity', '0');
    await scrollTo(page, await item(page, 1).evaluate((el) => el.getBoundingClientRect().top + window.scrollY - 100));
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) await expect(item(page, n)).toHaveAttribute('data-revealed', '');
    const delays = await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map((n) => item(page, n).evaluate((el) => getComputedStyle(el).transitionDelay)));
    expect(delays).toEqual(['0s', '0.08s', '0.16s', '0.24s', '0.32s', '0.4s', '0.4s', '0.4s']);
  });

  test('reveal: a child taller than the window shows once 15% of the window is covered by it', async ({ page }) => {
    await page.goto(url());
    const tall = page.getByTestId('tall');
    await expect(tall).toHaveCSS('opacity', '0');
    // 60px of a 6000px child is 1%, and 15% of the 720px window is 108px: not yet. At 200px it is.
    await scrollTo(page, await tall.evaluate((el, shown) => el.getBoundingClientRect().top + window.scrollY - (window.innerHeight - shown), 60));
    await page.waitForTimeout(300);
    await expect(tall).not.toHaveAttribute('data-revealed', '');
    await scrollTo(page, await tall.evaluate((el, shown) => el.getBoundingClientRect().top + window.scrollY - (window.innerHeight - shown), 200));
    await expect(tall).toHaveAttribute('data-revealed', '');
    await expect(tall).toHaveCSS('opacity', '1');
  });

  test('reveal: a child that mounts after the section armed is visible', async ({ page }) => {
    await page.goto(url());
    await expect(page.locator('#far')).toHaveAttribute('data-reveal-armed', '');
    await page.evaluate(() => {
      const el = document.createElement('div');
      el.setAttribute('data-reveal', '');
      el.setAttribute('data-testid', 'late');
      el.style.height = '80px';
      el.textContent = 'Late';
      document.getElementById('list')!.parentElement!.appendChild(el);
    });
    const late = page.getByTestId('late');
    await expect(late).toHaveCSS('opacity', '1');
    await late.scrollIntoViewIfNeeded();
    await expect(late).toHaveCSS('opacity', '1');
  });

  test('reveal: a child in view on load is never hidden', async ({ page }) => {
    // Sample the lowest opacity of any child on every frame from the first one
    await page.addInitScript(() => {
      const w = window as unknown as { lowest: number };
      w.lowest = 1;
      const tick = () => {
        document.querySelectorAll('[data-reveal]').forEach((el) => {
          w.lowest = Math.min(w.lowest, Number(getComputedStyle(el).opacity));
        });
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.goto('/iframe.html?id=components-sitesection--in-view&viewMode=story');
    await expect(page.locator('#top')).toHaveAttribute('data-reveal-armed', '');
    for (const n of [1, 2, 3]) await expect(item(page, n)).toHaveAttribute('data-revealed', '');
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => (window as unknown as { lowest: number }).lowest)).toBe(1);
  });

  test('reveal: a printed page shows every child', async ({ page }) => {
    await page.goto(url());
    await expect(item(page, 1)).toHaveCSS('opacity', '0');
    await page.emulateMedia({ media: 'print' });
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) await expect(item(page, n)).toHaveCSS('opacity', '1');
  });

  test('reveal: a child that was shown stays shown when it scrolls away', async ({ page }) => {
    await page.goto(url());
    await showTop(page, 1, 60);
    await expect(item(page, 1)).toHaveAttribute('data-revealed', '');
    await scrollTo(page, 0);
    await page.waitForTimeout(200);
    await expect(item(page, 1)).toHaveAttribute('data-revealed', '');
    await expect(item(page, 1)).toHaveCSS('opacity', '1');
  });

  test('reveal with reduced motion: never armed, children visible at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url());
    await expect(page.locator('#far')).toBeVisible();
    await expect(page.locator('#far')).not.toHaveAttribute('data-reveal-armed', '');
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) await expect(item(page, n)).toHaveCSS('opacity', '1');
  });

  test('reveal with scripts off: every child is visible', async ({ browser }) => {
    // The markup a server sends, with the CSS the package ships, and no script to run
    const markup = execFileSync(
      'node',
      [
        '-e',
        `require('./scripts/compile-dist');
const React = require('react');
const S = require('./dist/components/siteSection.jsx').default;
const h = React.createElement;
process.stdout.write(require('react-dom/server').renderToStaticMarkup(
  h(S, { reveal: true, id: 'far' }, h('p', { 'data-reveal': '' }, 'One'), h('p', { 'data-reveal': '' }, 'Two'))));`,
      ],
      { cwd: root, encoding: 'utf8' },
    );
    const css = fs.readFileSync(path.join(root, 'dist', 'browser', 'ods-default.css'), 'utf8');
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.setContent(`<!doctype html><style>${css}</style><div style="height:2000px"></div>${markup}`);
    const items = page.locator('[data-reveal]');
    await expect(items).toHaveCount(2);
    for (let i = 0; i < 2; i++) await expect(items.nth(i)).toHaveCSS('opacity', '1');
    await context.close();
  });

  test('inverse on a dark page looks like the page', async ({ page }) => {
    await page.goto('/iframe.html?id=components-sitesection--inverse&viewMode=story');
    const sections = page.locator('section');
    await expect(sections).toHaveCount(2);
    const bg = (sel: Locator) => sel.evaluate((el) => getComputedStyle(el).backgroundColor);
    const body = page.locator('body');
    // On a light page the inverse section is dark: not the page's color
    expect(await bg(sections.nth(1))).not.toBe(await bg(body));
    await page.goto('/iframe.html?id=components-sitesection--inverse&viewMode=story&globals=theme:dark');
    await expect(sections).toHaveCount(2);
    await expect(page.locator('html')).toHaveClass(/dark/);
    expect(await bg(sections.nth(1))).toBe(await bg(body));
  });

  test('a sticky child inside a glow section still sticks', async ({ page }) => {
    await page.goto(url('glow:soft;reveal:!false'));
    await expect(page.locator('#far')).toHaveCSS('overflow', 'clip');
    const gridTop = await page.locator('#stuck').evaluate((el) => el.parentElement!.getBoundingClientRect().top + window.scrollY);
    await scrollTo(page, gridTop + 150);
    await expect.poll(async () => Math.round((await page.locator('#stuck').boundingBox())!.y)).toBe(40);
  });

  test('glow and rings do not move with reduced motion', async ({ page }) => {
    const names = (glow: string) =>
      page.goto(url(`glow:${glow};reveal:!false`)).then(async () => {
        await page.locator('#far [aria-hidden="true"]').first().waitFor({ state: 'attached' });
        return page.locator('#far [aria-hidden="true"], #far [aria-hidden="true"] *').evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
      });
    expect(await names('soft')).toContain('os-glow-drift');
    expect(await names('rings')).toContain('os-rings-turn');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect((await names('soft')).filter((n) => n !== 'none')).toEqual([]);
    expect((await names('rings')).filter((n) => n !== 'none')).toEqual([]);
  });
});

test.describe('Hero', () => {
  for (const size of [{ width: 1024, height: 768 }, { width: 375, height: 812 }]) {
    test(`window height in a panel under a clear bar fills the window exactly, foot in view, at ${size.width}px`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/iframe.html?id=components-hero--window-in-a-panel&viewMode=story');
      const bar = page.locator('header');
      await expect(bar).toBeVisible();
      const barHeight = (await bar.boundingBox())!.height;
      await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--os-header-offset'))).toBe(`${barHeight}px`);
      const section = (await page.locator('section#top').boundingBox())!;
      expect(Math.abs(section.y + section.height - size.height)).toBeLessThanOrEqual(2);
      const foot = (await page.getByText('3 apps live today').boundingBox())!;
      expect(foot.y).toBeGreaterThanOrEqual(0);
      expect(foot.y + foot.height).toBeLessThanOrEqual(size.height);
      // The words start below the bar
      const title = (await page.locator('section#top h1').boundingBox())!;
      expect(title.y).toBeGreaterThanOrEqual(barHeight);
    });
  }

  test('window height: a long title on a phone grows the hero and cuts nothing', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-hero--long-title-on-a-phone&viewMode=story');
    const hero = page.locator('#hero');
    const title = hero.locator('h1');
    await expect(title).toBeVisible();
    // Six lines, each its own line box
    expect(await title.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)))).toBeGreaterThanOrEqual(6);
    const heroBox = (await hero.boundingBox())!;
    const titleBox = (await title.boundingBox())!;
    expect(titleBox.y + titleBox.height).toBeLessThan(heroBox.y + heroBox.height);
    expect(heroBox.height).toBeGreaterThan(812);
    // Nothing inside is clipped: the hero's content fits its box, and the foot is inside it
    expect(await hero.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);
    const footBox = (await hero.getByText('3 apps live today').boundingBox())!;
    expect(footBox.y + footBox.height).toBeLessThanOrEqual(heroBox.y + heroBox.height);
  });

  for (const size of [{ width: 1024, height: 768 }, { width: 375, height: 812 }]) {
    test(`landing-hero window case: the panel starts behind the bar and the hero fills the window, foot in view, at ${size.width}px`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/iframe.html?id=cases--landing-hero-window&viewMode=story');
      const bar = page.locator('header');
      await expect(bar).toBeVisible();
      const barHeight = (await bar.boundingBox())!.height;
      await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--os-header-offset'))).toBe(`${barHeight}px`);
      // Storybook pads the page by 1rem. Scroll past it, so the top of the page is the top of the window.
      const frame = await bar.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
      await page.evaluate((y) => window.scrollTo(0, y), frame);
      await expect.poll(async () => Math.round((await bar.boundingBox())!.y)).toBe(0);
      const section = page.locator('#window-main > section').first();
      const sectionBox = (await section.boundingBox())!;
      // The section starts at the top of the page, behind the bar, and its panel 8px in
      expect(Math.abs(sectionBox.y)).toBeLessThanOrEqual(1);
      const panel = (await section.locator('> div').boundingBox())!;
      expect(panel.y).toBeLessThan(barHeight);
      // 8px in from the section's side (the frame's 1rem side padding stays)
      expect(Math.round(panel.x - sectionBox.x)).toBe(8);
      expect(Math.abs(sectionBox.y + sectionBox.height - size.height)).toBeLessThanOrEqual(2);
      const foot = (await page.getByText('Made by Dana Lee and the Acme team').boundingBox())!;
      expect(foot.y).toBeGreaterThanOrEqual(barHeight);
      expect(foot.y + foot.height).toBeLessThanOrEqual(size.height);
      const scrollLink = (await page.getByRole('link', { name: 'Scroll to features' }).boundingBox())!;
      expect(scrollLink.y + scrollLink.height).toBeLessThanOrEqual(size.height);
    });
  }

  test('a window hero under the bar: the bar sets its height before the first paint', async ({ page }) => {
    // The story reads the offset and the hero's height in a layout effect of a sibling after the bar, which runs before
    // the first paint. A passive effect in the bar would only set the offset after it.
    await page.goto('/iframe.html?id=components-hero--read-before-first-paint&viewMode=story');
    const bar = page.locator('header');
    await expect(bar).toBeVisible();
    const barHeight = (await bar.boundingBox())!.height;
    const seen = await page.evaluate(() => (window as unknown as { beforePaint: { offset: string; hero: number } }).beforePaint);
    expect(seen.offset).toBe(`${barHeight}px`);
    // The section is already its final height, so nothing moves after the first paint
    const final = (await page.locator('section#top').boundingBox())!.height;
    expect(Math.abs(seen.hero - final)).toBeLessThanOrEqual(1);
  });
});

test.describe('SectionIntro', () => {
  const story = '/iframe.html?id=components-sectionintro--beside-in-a-glowing-section&viewMode=story';

  test('beside: the name sticks below the header inside a glowing section, and not on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(story);
    const bar = page.locator('header');
    await expect(bar).toBeVisible();
    const barHeight = (await bar.boundingBox())!.height;
    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--os-header-offset'))).toBe(`${barHeight}px`);
    const name = page.locator('h2#about-us');
    const startTop = (await name.boundingBox())!.y;
    // Scroll past the name's first place, but not past the section's end
    await page.evaluate((y) => window.scrollTo(0, y), startTop + 150);
    await expect.poll(async () => Math.round((await name.boundingBox())!.y)).toBe(Math.round(barHeight + 32));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(startTop);

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(story);
    await expect(page.locator('h2#about-us')).toBeVisible();
    const phoneTop = (await page.locator('h2#about-us').boundingBox())!.y;
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect.poll(async () => (await page.locator('h2#about-us').boundingBox())!.y).toBeLessThan(phoneTop - 300);
  });
});

test.describe('LinkRows', () => {
  const story = '/iframe.html?id=components-linkrows--numbered&viewMode=story';
  const tileOf = (page: import('@playwright/test').Page, n: number) => page.locator('nav ul li').nth(n).locator('[data-link-rows-tile]');
  // The tile's vertical offset against its row: -1 is one row height above, 1 one row height below, 0 filling the row
  const offset = (page: import('@playwright/test').Page, n: number) =>
    page.evaluate((i) => {
      const li = document.querySelectorAll('nav ul li')[i];
      const row = li.querySelector('a')!.getBoundingClientRect();
      const tile = li.querySelector('[data-link-rows-tile]')!.getBoundingClientRect();
      return (tile.top - row.top) / row.height;
    }, n);

  test('fill enters from the edge the pointer came in by', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(story);
    const row = page.locator('nav ul li').nth(1).locator('a');
    await expect(row).toBeVisible();
    // Slow the slide so the start can be read before it moves
    await page.addStyleTag({ content: '[data-link-rows-tile]{transition-duration:60s !important}' });
    const box = (await row.boundingBox())!;
    // From above: the tile starts at the top and is still near it a moment later
    await page.mouse.move(box.x + 50, box.y - 30);
    await page.mouse.move(box.x + 50, box.y + 4);
    await expect.poll(() => offset(page, 1)).toBeLessThan(-0.9);
    await page.mouse.move(box.x + 50, box.y - 30);
    await page.mouse.move(box.x + 50, box.y + box.height + 30);
    // From below: the tile starts at the bottom
    await page.mouse.move(box.x + 50, box.y + box.height - 4);
    await expect.poll(() => offset(page, 1)).toBeGreaterThan(0.9);
    // And the transform it set says the same
    expect(await tileOf(page, 1).evaluate((el) => (el as HTMLElement).style.transform)).toBe('translateY(0px)');
  });

  test('fill goes out by the edge the pointer leaves by, and fills the row at rest', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(story);
    const row = page.locator('nav ul li').nth(1).locator('a');
    const box = (await row.boundingBox())!;
    await page.mouse.move(box.x + 50, box.y + 4);
    await expect.poll(() => offset(page, 1)).toBe(0);
    await page.mouse.move(box.x + 50, box.y + box.height - 2);
    await page.mouse.move(box.x + 50, box.y + box.height + 40);
    await expect.poll(() => offset(page, 1)).toBeGreaterThan(0.95);
    expect(await tileOf(page, 1).evaluate((el) => (el as HTMLElement).style.transform)).toBe('translateY(100%)');
  });

  test('focus fills from the top and shows the focus ring', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(story);
    await expect(page.locator('nav ul li').first().locator('a')).toBeVisible();
    // Keyboard order is list order
    await page.keyboard.press('Tab');
    const first = page.locator('nav ul li').nth(0).locator('a');
    await expect(first).toBeFocused();
    await expect.poll(() => offset(page, 0)).toBe(0);
    const outline = await first.evaluate((el) => ({ style: getComputedStyle(el).outlineStyle, width: getComputedStyle(el).outlineWidth }));
    expect(outline.style).toBe('solid');
    expect(outline.width).toBe('2px');
    // The tile came from the top: leaving by Tab sends it back up, and the next row fills
    await page.keyboard.press('Tab');
    await expect(page.locator('nav ul li').nth(1).locator('a')).toBeFocused();
    await expect.poll(() => offset(page, 0)).toBeLessThan(-0.95);
    await expect.poll(() => offset(page, 1)).toBe(0);
    // The arrow shows with the fill
    await expect(page.locator('nav ul li').nth(1).locator('a > span[aria-hidden]').last()).toHaveCSS('opacity', '1');
  });

  test('reduced motion: no slide', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(story);
    const row = page.locator('nav ul li').nth(1).locator('a');
    await expect(row).toBeVisible();
    const arrow = row.locator('> span[aria-hidden]').last();
    expect(await tileOf(page, 1).evaluate((el) => getComputedStyle(el).transitionProperty)).toBe('none');
    expect(await arrow.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe('none');
    const box = (await row.boundingBox())!;
    await page.mouse.move(box.x + 50, box.y + 4);
    // It is there at once, with no frame in between, and the arrow does not move sideways
    expect(await offset(page, 1)).toBe(0);
    await expect(arrow).toHaveCSS('opacity', '1');
    expect(await arrow.evaluate((el) => getComputedStyle(el).transform)).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    expect(await arrow.evaluate((el) => getComputedStyle(el).translate)).toMatch(/^(none|0px)( 0px)?$/);
    await page.mouse.move(box.x + 50, box.y + box.height + 40);
    expect(await offset(page, 1)).toBeGreaterThan(0.95);
    await expect(arrow).toHaveCSS('opacity', '0');
  });

  test('numbers show by default and an external link says it opens in a new tab', async ({ page }) => {
    await page.goto('/iframe.html?id=components-linkrows--with-an-external-link&viewMode=story');
    const link = page.getByRole('link', { name: /Dana Lee on GitHub/ });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAccessibleName(/\(02\)\s*Dana Lee on GitHub \(opens in a new tab\)/);
    await expect(page.getByRole('navigation', { name: 'Find Acme' })).toBeVisible();
  });
});

test.describe('Card', () => {
  const linkStory = '/iframe.html?id=components-card--a-link-card&viewMode=story';
  // The picture's scale: 1 at rest, 1.04 when grown
  const scaleOf = (el: import('@playwright/test').Locator) =>
    el.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).a);

  test('a link card is one Tab stop, Enter follows it, and the focus ring goes around the card', async ({ page }) => {
    await page.goto(linkStory);
    const card = page.locator('article').first();
    const link = card.getByRole('link');
    await expect(link).toHaveAccessibleName('Planning board');
    // Only the title is a link: the lock tag is not a control
    await expect(card.locator('a, button, [role="button"], [tabindex]')).toHaveCount(1);
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    // The next Tab goes to the second card's link: nothing else in the first card takes focus
    await page.keyboard.press('Tab');
    await expect(page.locator('article').nth(1).getByRole('link')).toBeFocused();
    await expect(page.locator('article').nth(1).getByRole('link')).toHaveAccessibleName(/^Read the guide\s*, opens in a new tab$/);
    await page.keyboard.press('Shift+Tab');
    await expect(link).toBeFocused();
    // The ring is on the link's cover, which fills the card
    const ring = await link.evaluate((el) => {
      const after = getComputedStyle(el, '::after');
      return { style: after.outlineStyle, width: after.outlineWidth, position: after.position, inset: [after.top, after.right, after.bottom, after.left] };
    });
    expect(ring).toEqual({ style: 'solid', width: '2px', position: 'absolute', inset: ['0px', '0px', '0px', '0px'] });
    expect(await card.evaluate((el) => getComputedStyle(el).position)).toBe('relative');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#planning-board$/);
  });

  test('a click anywhere on the card follows the link', async ({ page }) => {
    await page.goto(linkStory);
    const card = page.locator('article').first();
    const box = (await card.boundingBox())!;
    // The picture, well away from the title
    await page.mouse.click(box.x + box.width / 2, box.y + 20);
    await expect(page).toHaveURL(/#planning-board$/);
  });

  test('a click on a picture at the foot follows the link, cropped or not, while it grows', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const [n, hash] of [[0, '#cropped'], [1, '#own-shape']] as const) {
      await page.goto('/iframe.html?id=components-card--link-cards-with-pictures-at-the-foot&viewMode=story');
      const card = page.locator('article').nth(n);
      const picture = card.locator('img').locator('..');
      await expect(picture).toBeVisible();
      const box = (await card.locator('img').boundingBox())!;
      // Hover first, so the picture has grown (a stacking context) when the click comes
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await expect.poll(() => scaleOf(picture)).toBeCloseTo(1.04, 3);
      // The point under the pointer is the link's cover, not the picture
      expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.tagName, [box.x + box.width / 2, box.y + box.height / 2])).toBe('A');
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page).toHaveURL(new RegExp(`${hash}$`));
    }
  });

  test('lead card: picture beside the words at 1024, above them at 375, and a click on the picture follows the link', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/iframe.html?id=components-card--lead-card&viewMode=story');
    const card = page.locator('article');
    const img = card.locator('img');
    const title = card.getByRole('heading');
    await expect(img).toBeVisible();
    let pic = (await img.boundingBox())!;
    let words = (await title.boundingBox())!;
    expect(pic.x + pic.width).toBeLessThanOrEqual(words.x);
    await page.setViewportSize({ width: 375, height: 800 });
    pic = (await img.boundingBox())!;
    words = (await title.boundingBox())!;
    expect(pic.y + pic.height).toBeLessThanOrEqual(words.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.setViewportSize({ width: 1024, height: 800 });
    pic = (await img.boundingBox())!;
    await page.mouse.click(pic.x + pic.width / 2, pic.y + pic.height / 2);
    await expect(page).toHaveURL(/#newest-post$/);
  });

  test('lead card: the picture fills its column when the words are taller', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/iframe.html?id=components-card--lead-card-with-long-words&viewMode=story');
    const card = (await page.locator('article').boundingBox())!;
    const pic = (await page.locator('article img').boundingBox())!;
    const padding = await page.locator('article').evaluate((el) => parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).paddingBottom));
    // Card padding is the only space above and below the picture
    expect(Math.abs(pic.height - (card.height - padding))).toBeLessThanOrEqual(2);
  });

  test('pictures at the foot line up on the bottom of the row', async ({ page }) => {
    await page.goto('/iframe.html?id=components-card--picture-at-the-foot-with-a-pro-tag&viewMode=story');
    await expect(page.locator('article img')).toHaveCount(3);
    const bottoms = await page.locator('article img').evaluateAll((imgs) => imgs.map((i) => Math.round(i.getBoundingClientRect().bottom)));
    expect(bottoms).toHaveLength(3);
    expect(new Set(bottoms).size).toBe(1);
  });

  test('a box link card fills on hover', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(linkStory);
    const card = page.locator('article').nth(1);
    const before = await card.evaluate((el) => getComputedStyle(el).backgroundColor);
    await card.hover();
    await expect.poll(() => card.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
  });

  test('the picture grows on hover and on focus', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(linkStory);
    const card = page.locator('article').first();
    const picture = card.locator('img').locator('..');
    await expect(picture).toBeVisible();
    expect(await scaleOf(picture)).toBe(1);
    await card.hover();
    await expect.poll(() => scaleOf(picture)).toBeCloseTo(1.04, 3);
    await page.mouse.move(0, 0);
    await expect.poll(() => scaleOf(picture)).toBe(1);
    await page.keyboard.press('Tab');
    await expect.poll(() => scaleOf(picture)).toBeCloseTo(1.04, 3);
  });

  test('reduced motion: the picture does not grow', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(linkStory);
    const card = page.locator('article').first();
    const picture = card.locator('img').locator('..');
    await expect(picture).toBeVisible();
    expect(await picture.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe('none');
    await card.hover();
    await page.keyboard.press('Tab');
    expect(await scaleOf(picture)).toBe(1);
  });

  test('a long title wraps on a phone and nothing scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-card--long-title-on-a-phone&viewMode=story');
    const card = page.locator('article');
    await expect(card).toBeVisible();
    const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(doc.scroll).toBeLessThanOrEqual(doc.client);
    const heading = card.getByRole('heading');
    const fits = await heading.evaluate((el) => el.scrollWidth <= el.clientWidth);
    expect(fits).toBe(true);
    const cardBox = (await card.boundingBox())!;
    expect(cardBox.x + cardBox.width).toBeLessThanOrEqual(375);
  });
});

test.describe('CardGrid', () => {
  const masonryStory = '/iframe.html?id=components-cardgrid--masonry&viewMode=story';
  const titles = ['Planning board', 'Mobile app', 'Help center', 'Team calendar', 'Notes search', 'Plan agent', 'Status page', 'Sign in', 'Billing', 'Reports', 'Onboarding', 'Settings'];

  // The story's list: Storybook keeps a hidden list of its own on the page
  const cards = 'ul.grid > li';
  // The pairs of cards whose boxes cross, as "i/j"; none when the layout is right
  const overlaps = (page: Page) =>
    page.locator(cards).evaluateAll((items) => {
      const boxes = items.map((el) => el.getBoundingClientRect());
      const hits: string[] = [];
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i];
          const b = boxes[j];
          if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) hits.push(`${i}/${j}`);
        }
      }
      return hits;
    });
  // The space from each card to the next one under it in its column. Spans measured for the current width keep it at the
  // 24px gap plus less than one 8px row; stale spans from a wider window leave it larger.
  const gapsBelow = (page: Page) =>
    page.locator(cards).evaluateAll((items) => {
      const boxes = items.map((el) => el.getBoundingClientRect());
      return boxes.flatMap((a) => {
        const below = boxes.filter((b) => Math.round(b.left) === Math.round(a.left) && b.top >= a.bottom - 0.5);
        return below.length ? [Math.round(Math.min(...below.map((b) => b.top)) - a.bottom)] : [];
      });
    });
  const tight = async (page: Page) => {
    const gaps = await gapsBelow(page);
    return gaps.length > 0 && gaps.every((g) => g >= 24 && g < 32);
  };
  // How many columns the cards sit in
  const columnCount = (page: Page) =>
    page.locator(cards).evaluateAll((items) => new Set(items.map((el) => Math.round(el.getBoundingClientRect().left))).size);
  const pictures = async (page: Page) => {
    const imgs = page.locator('ul.grid > li img');
    await expect(imgs).toHaveCount(12);
    await expect.poll(() => imgs.evaluateAll((all) => all.every((i) => (i as HTMLImageElement).complete))).toBe(true);
  };

  for (const [width, columns] of [[1024, 3], [375, 2]] as const) {
    test(`masonry cards do not overlap at ${width}px, in ${columns} columns`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(masonryStory);
      await pictures(page);
      await expect.poll(() => page.locator('ul.grid').evaluate((el) => el.style.gridAutoRows)).toBe('8px');
      expect(await columnCount(page)).toBe(columns);
      await expect.poll(() => overlaps(page)).toEqual([]);
      await expect.poll(() => tight(page)).toBe(true);
      // The cards stack: a card in the second row starts above the bottom of the tallest card in the first row
      const tops = await page.locator(cards).evaluateAll((items) => items.map((el) => el.getBoundingClientRect().top));
      const firstRowBottom = await page.locator(cards).evaluateAll((items, n) => Math.max(...items.slice(0, n).map((el) => el.getBoundingClientRect().bottom)), columns);
      expect(Math.min(...tops.slice(columns, columns * 2))).toBeLessThan(firstRowBottom);
    });
  }

  test('Tab goes through the cards in list order', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(masonryStory);
    await pictures(page);
    const order: string[] = [];
    for (let i = 0; i < titles.length; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => document.activeElement?.textContent ?? ''));
    }
    expect(order).toEqual(titles);
  });

  test('after the window narrows from 1024 to 600 no card overlaps', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(masonryStory);
    await pictures(page);
    await expect.poll(() => overlaps(page)).toEqual([]);
    await page.setViewportSize({ width: 600, height: 900 });
    await expect.poll(() => columnCount(page)).toBe(2);
    await expect.poll(() => overlaps(page)).toEqual([]);
    await expect.poll(() => tight(page)).toBe(true);
  });

  test('when a card grows taller, the cards under it move down', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(masonryStory);
    await pictures(page);
    await expect.poll(() => overlaps(page)).toEqual([]);
    // As a picture that loads late would
    await page.locator('ul.grid > li img').first().evaluate((img) => {
      (img as HTMLImageElement).style.height = '700px';
    });
    await expect.poll(() => overlaps(page)).toEqual([]);
    await expect.poll(() => tight(page)).toBe(true);
  });

  test('masonry with scripts off: a plain grid, every card shown, none overlapping', async ({ browser }) => {
    // The markup a server sends, with the CSS the package ships, and no script to run
    const markup = execFileSync(
      'node',
      [
        '-e',
        `require('./scripts/compile-dist');
const React = require('react');
const CardGrid = require('./dist/components/cardGrid.jsx').default;
const Card = require('./dist/components/card.jsx').default;
const h = React.createElement;
const sizes = [[400, 300], [300, 450], [400, 400], [400, 225], [300, 400], [400, 500]];
const svg = (w, hh) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + hh + '"><rect width="' + w + '" height="' + hh + '" fill="#dfe9f2"/></svg>');
process.stdout.write(require('react-dom/server').renderToStaticMarkup(
  h(CardGrid, { layout: 'masonry' }, sizes.map(([w, hh], i) => h(Card, { key: i, look: 'open', href: '#' + i, title: 'Card ' + (i + 1),
    picture: h('img', { src: svg(w, hh), width: w, height: hh, alt: '', style: { display: 'block', width: '100%', height: 'auto' } }) })))));`,
      ],
      { cwd: root, encoding: 'utf8' },
    );
    const css = fs.readFileSync(path.join(root, 'dist', 'browser', 'ods-default.css'), 'utf8');
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1024, height: 900 } });
    const page = await context.newPage();
    await page.setContent(`<!doctype html><style>${css}</style>${markup}`);
    const items = page.locator(cards);
    await expect(items).toHaveCount(6);
    for (let i = 0; i < 6; i++) await expect(items.nth(i)).toBeVisible();
    expect(await page.locator('ul.grid').evaluate((el) => getComputedStyle(el).gridAutoRows)).toBe('auto');
    expect(await overlaps(page)).toEqual([]);
    await context.close();
  });

  const changingStory = '/iframe.html?id=components-cardgrid--changing-cards&viewMode=story';
  // Every inline style the masonry script sets, on the list and on its items
  const inlineStyles = (page: Page) =>
    page.evaluate(() => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('.grid, .grid > *'));
      return els.flatMap((el) => ['grid-auto-rows', 'row-gap', 'grid-row-end'].filter((p) => el.style.getPropertyValue(p)));
    });

  test('a card swapped for a taller one, the count the same, gets its own span', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(changingStory);
    await expect(page.locator(cards)).toHaveCount(6);
    await expect.poll(() => overlaps(page)).toEqual([]);
    await page.getByRole('button', { name: 'Swap' }).click();
    await expect(page.getByRole('link', { name: 'Tall card' })).toBeVisible();
    await expect(page.locator(cards)).toHaveCount(6);
    await expect.poll(() => page.locator(cards).evaluateAll((items) => items.every((el) => /^span \d+$/.test((el as HTMLElement).style.gridRowEnd)))).toBe(true);
    await expect.poll(() => overlaps(page)).toEqual([]);
    await expect.poll(() => tight(page)).toBe(true);
  });

  test('a switch from ul to div measures the new list', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(changingStory);
    await page.getByRole('button', { name: 'As div' }).click();
    const items = page.locator('div.grid > div');
    await expect(items).toHaveCount(6);
    await expect.poll(() => page.locator('div.grid').evaluate((el) => el.style.gridAutoRows)).toBe('8px');
    await expect.poll(() => items.evaluateAll((all) => all.every((el) => /^span \d+$/.test((el as HTMLElement).style.gridRowEnd)))).toBe(true);
  });

  test('a switch from masonry to grid, and taking the grid away, leave no inline style', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(changingStory);
    await expect.poll(() => inlineStyles(page)).toContain('grid-row-end');
    await page.getByRole('button', { name: 'Grid' }).click();
    await expect(page.locator('ul.grid')).toHaveClass(/sm:grid-cols-2/);
    expect(await inlineStyles(page)).toEqual([]);
    // Unmount, on a fresh page: keep the list's node, so its cleanup can be checked after it leaves the page
    await page.goto(changingStory);
    await expect.poll(() => inlineStyles(page)).toContain('grid-row-end');
    const masonryList = await page.locator('ul.grid').elementHandle();
    await page.getByRole('button', { name: 'Remove' }).click();
    await expect(page.locator('ul.grid')).toHaveCount(0);
    const left = await masonryList!.evaluate((el) =>
      [el, ...Array.from(el.children)].flatMap((n) => ['grid-auto-rows', 'row-gap', 'grid-row-end'].filter((p) => (n as HTMLElement).style.getPropertyValue(p))),
    );
    expect(left).toEqual([]);
  });

  // In the grid layout a card fills its cell, so cards in a row are one height and words at the foot line up
  test('cards in a grid row are one height and their words end on one line', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/iframe.html?id=cases--feature-grid-points&viewMode=story');
    await expect(page.locator('ul.grid > li > article')).toHaveCount(4);
    const boxes = await page.locator('ul.grid > li > article').evaluateAll((cards) =>
      cards.map((card) => {
        const words = card.lastElementChild!.getBoundingClientRect();
        return { height: Math.round(card.getBoundingClientRect().height), wordsEnd: Math.round(words.bottom) };
      }),
    );
    expect(boxes).toHaveLength(4);
    expect(new Set(boxes.map((b) => b.height)).size).toBe(1);
    expect(new Set(boxes.map((b) => b.wordsEnd)).size).toBe(1);
  });
});

// A flow's arrows sit in the gaps between its boxes: across from lg, down on a phone. They are hidden from a screen reader.
test.describe('CardGrid flow', () => {
  for (const [width, dir] of [[1280, 'across'], [375, 'down']] as const) {
    test(`arrows sit between the boxes, ${dir} at ${width}px, and are not read`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/iframe.html?id=cases--own-agent-setup-flow&viewMode=story');
      const items = page.locator('ul.grid > li');
      await expect(items).toHaveCount(4);
      const boxes = await items.evaluateAll((lis) =>
        lis.map((li) => {
          const card = li.querySelector('article')!.getBoundingClientRect();
          const arrow = [...li.querySelectorAll('[aria-hidden="true"] svg')].find((svg) => svg.getBoundingClientRect().width > 0);
          const a = arrow?.getBoundingClientRect();
          return { card: { left: card.left, right: card.right, top: card.top, bottom: card.bottom }, arrow: a ? { left: a.left, right: a.right, top: a.top, bottom: a.bottom, cls: arrow!.getAttribute('class') } : null };
        }),
      );
      expect(boxes[3].arrow).toBeNull();
      for (let i = 0; i < 3; i++) {
        const { card, arrow } = boxes[i];
        const next = boxes[i + 1].card;
        expect(arrow).not.toBeNull();
        if (dir === 'across') {
          expect(arrow!.cls).toContain('lucide-arrow-right');
          expect(Math.round(next.top)).toBe(Math.round(card.top));
          expect(arrow!.left).toBeGreaterThanOrEqual(card.right);
          expect(arrow!.right).toBeLessThanOrEqual(next.left);
        } else {
          expect(arrow!.cls).toContain('lucide-arrow-down');
          expect(Math.round(next.left)).toBe(Math.round(card.left));
          expect(arrow!.top).toBeGreaterThanOrEqual(card.bottom);
          expect(arrow!.bottom).toBeLessThanOrEqual(next.top);
        }
      }
      // The list reads the four boxes in order, with no arrow
      const snapshot = await page.locator('ul.grid').ariaSnapshot();
      expect(snapshot).not.toMatch(/img|arrow/i);
      expect([...snapshot.matchAll(/heading "([^"]+)"/g)].map((m) => m[1])).toEqual(['Your agent', 'The address', 'Your Acme login', 'Your workspace']);
    });
  }
});

test.describe('MediaRow', () => {
  const rowsStory = '/iframe.html?id=components-mediarow--three-rows-alternating&viewMode=story';
  // The words' box and the media's box in each row
  const sides = (page: Page) =>
    page.locator('article').evaluateAll((rows) =>
      rows.map((row) => {
        const words = row.children[0].getBoundingClientRect();
        const media = row.children[1].getBoundingClientRect();
        return { wordsLeft: words.left, mediaLeft: media.left, wordsBottom: words.bottom, mediaTop: media.top };
      }),
    );

  test('on a phone the words come first and the media under them', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(rowsStory);
    await expect(page.locator('article')).toHaveCount(3);
    for (const row of await sides(page)) {
      expect(row.mediaTop).toBeGreaterThanOrEqual(row.wordsBottom - 0.5);
      expect(Math.round(row.mediaLeft)).toBe(Math.round(row.wordsLeft));
    }
    const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(doc.scroll).toBeLessThanOrEqual(doc.client);
  });

  test('from lg the media is beside the words and every second row swaps sides', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(rowsStory);
    await expect(page.locator('article')).toHaveCount(3);
    const rows = await sides(page);
    // The first row has its media at the end, the second at the start, the third at the end
    expect(rows.map((r) => r.mediaLeft > r.wordsLeft)).toEqual([true, false, true]);
    for (const row of rows) expect(row.mediaTop).toBeLessThan(row.wordsBottom);
  });

  test('reading order is list order, whichever side the media is on', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(rowsStory);
    await expect(page.locator('article')).toHaveCount(3);
    const titles = await page.locator('article h3').allTextContents();
    expect(titles).toEqual(['Channels and threads', 'Notes the whole team can search', 'Answers that show their source']);
  });
});

test.describe('LogoRow', () => {
  const longNames = '/iframe.html?id=components-logorow--long-names&viewMode=story';
  const ruled = '/iframe.html?id=components-logorow--ruled&viewMode=story';

  test('long names wrap and nothing scrolls sideways at 375', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(longNames);
    await expect(page.locator('#storybook-root li').first()).toBeVisible();
    const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(doc.scroll).toBeLessThanOrEqual(doc.client);
    // Every name stays inside its own item
    const inside = await page.locator('#storybook-root li').evaluateAll((items) =>
      items.every((li) => {
        const box = li.getBoundingClientRect();
        return Array.from(li.querySelectorAll('span')).every((s) => s.getBoundingClientRect().right <= box.right + 0.5);
      }),
    );
    expect(inside).toBe(true);
  });

  test('ruled is three across on a phone and one row from sm', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(ruled);
    await expect(page.locator('#storybook-root li')).toHaveCount(6);
    const tops = async () => page.locator('#storybook-root li').evaluateAll((items) => items.map((li) => Math.round(li.getBoundingClientRect().top)));
    expect(new Set(await tops()).size).toBe(2);
    await page.setViewportSize({ width: 1024, height: 768 });
    expect(new Set(await tops()).size).toBe(1);
  });

  test('ruled: the focus ring of a linked item is not clipped, edge items included', async ({ page }) => {
    for (const width of [1024, 375]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto('/iframe.html?id=components-logorow--linked-ruled&viewMode=story');
      await expect(page.locator('#storybook-root a')).toHaveCount(6);
      const list = await page.locator('#storybook-root ul').evaluate((ul) => {
        const r = ul.getBoundingClientRect();
        // The list clips 1px on its top and left
        return { left: r.left + 1, top: r.top + 1, right: r.right, bottom: r.bottom };
      });
      for (let n = 0; n < 6; n++) {
        await page.keyboard.press('Tab');
        const ring = await page.locator('#storybook-root a:focus-visible').evaluate((a) => {
          const r = a.getBoundingClientRect();
          const cs = getComputedStyle(a);
          const grow = parseFloat(cs.outlineOffset) + parseFloat(cs.outlineWidth);
          return { style: cs.outlineStyle, left: r.left - grow, top: r.top - grow, right: r.right + grow, bottom: r.bottom + grow };
        });
        expect(ring.style).not.toBe('none');
        expect(ring.left).toBeGreaterThanOrEqual(list.left - 0.01);
        expect(ring.top).toBeGreaterThanOrEqual(list.top - 0.01);
        expect(ring.right).toBeLessThanOrEqual(list.right + 0.01);
        expect(ring.bottom).toBeLessThanOrEqual(list.bottom + 0.01);
      }
    }
  });

  test('a linked item is one Tab stop and shows a focus ring', async ({ page }) => {
    await page.goto(longNames);
    await expect(page.locator('#storybook-root a')).toHaveCount(1);
    await page.keyboard.press('Tab');
    await expect(page.locator('#storybook-root a')).toBeFocused();
    expect(await page.locator('#storybook-root a').evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
  });
});

test.describe('PlanGrid', () => {
  const longPrice = '/iframe.html?id=components-plangrid--long-price&viewMode=story';
  const boxes = '/iframe.html?id=components-plangrid--boxes-border&viewMode=story';

  test('a long price, name and feature wrap and nothing scrolls sideways at 375', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(longPrice);
    await expect(page.locator('#storybook-root li').first()).toBeVisible();
    const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(doc.scroll).toBeLessThanOrEqual(doc.client);
    // Every price, name and feature stays inside its plan
    const inside = await page.locator('#storybook-root li[class*="flex-col"]').evaluateAll((plans) =>
      plans.every((li) => {
        const box = li.getBoundingClientRect();
        return Array.from(li.querySelectorAll('span, h3, li')).every((s) => s.getBoundingClientRect().right <= box.right + 0.5);
      }),
    );
    expect(inside).toBe(true);
  });

  test('plans are one column on a phone and three across from md', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(boxes);
    const plans = page.locator('#storybook-root li[class*="flex-col"]');
    await expect(plans).toHaveCount(3);
    const tops = async () => plans.evaluateAll((items) => items.map((li) => Math.round(li.getBoundingClientRect().top)));
    expect(new Set(await tops()).size).toBe(3);
    await page.setViewportSize({ width: 1024, height: 768 });
    expect(new Set(await tops()).size).toBe(1);
  });
});

test.describe('Accordion grow', () => {
  const growUrl = '/iframe.html?id=components-accordion--grow-deep-link&viewMode=story';
  const panel = (page: Page, item: string) => page.locator(`#grow-${item}-panel`);
  // Once the script runs, a closed answer leaves `hidden` for `inert`
  const ready = async (page: Page) => expect(panel(page, 'refunds')).toHaveAttribute('inert', '');
  // Opens an item and reads the answer's height mid-way and at the end, in the page so no round trip skews the timing
  const heights = (page: Page, item: string) =>
    page.evaluate(async (item) => {
      const region = document.getElementById(`grow-${item}-panel`)!;
      const grid = region.firstElementChild as HTMLElement;
      const full = (grid.firstElementChild!.firstElementChild as HTMLElement).scrollHeight;
      document.getElementById(`grow-${item}-button`)!.click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const first = grid.getBoundingClientRect().height;
      await new Promise((r) => setTimeout(r, 250));
      const mid = grid.getBoundingClientRect().height;
      await new Promise((r) => setTimeout(r, 700));
      return { full, first, mid, end: grid.getBoundingClientRect().height };
    }, item);

  test('boxed: a click in the top-left padding of a box toggles its item', async ({ page }) => {
    await page.goto('/iframe.html?id=components-accordion--boxes-plus-grow&viewMode=story');
    const button = page.locator('#accordion-boxes-refunds-button');
    await expect(page.locator('#accordion-boxes-refunds-panel')).toHaveAttribute('inert', '');
    const box = (await page.locator('#accordion-boxes-refunds').locator('..').boundingBox())!;
    // 6px in from the corner, well inside the padding and away from the words
    await page.mouse.click(box.x + 6, box.y + 6);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.mouse.click(box.x + 6, box.y + 6);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('a closed answer is not found by Tab and not in the accessibility tree', async ({ page }) => {
    await page.goto(growUrl);
    await ready(page);
    await expect(panel(page, 'refunds')).not.toHaveAttribute('hidden', /.*/);
    await expect(panel(page, 'refunds')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.getByRole('link', { name: 'hello@acme.example' })).toHaveCount(0);
    await expect(page.getByRole('region')).toHaveCount(0);
    const refunds = page.getByRole('button', { name: 'Can I get a refund?' });
    await refunds.focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'How do I add a member?' })).toBeFocused();
    // Open, the link is read and reached by Tab
    await refunds.click();
    await expect(panel(page, 'refunds')).not.toHaveAttribute('inert', '');
    await expect(panel(page, 'refunds')).not.toHaveAttribute('aria-hidden', /.*/);
    await expect(page.getByRole('region', { name: 'Can I get a refund?' })).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'hello@acme.example' })).toBeFocused();
  });

  test('opening grows the answer over time and ends at full height', async ({ page }) => {
    await page.goto(growUrl);
    await ready(page);
    const { full, first, mid, end } = await heights(page, 'members');
    expect(full).toBeGreaterThan(20);
    expect(first).toBeLessThan(full);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(full - 1);
    expect(Math.abs(end - full)).toBeLessThanOrEqual(1);
  });

  test('with reduced motion the answer opens at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(growUrl);
    await ready(page);
    const { full, first } = await heights(page, 'members');
    expect(Math.abs(first - full)).toBeLessThanOrEqual(1);
  });

  test('a deep link opens a growing item', async ({ page }) => {
    await page.goto(`${growUrl}#grow-refunds`);
    await expect(page.getByRole('button', { name: 'Can I get a refund?' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('link', { name: 'hello@acme.example' })).toBeVisible();
    await expect(panel(page, 'refunds')).not.toHaveAttribute('inert', '');
    await expect(panel(page, 'plans')).toHaveAttribute('inert', '');
  });

  test('Up, Down, Home and End still move between the questions', async ({ page }) => {
    await page.goto(growUrl);
    await ready(page);
    const buttons = page.getByRole('heading', { level: 3 }).getByRole('button');
    await buttons.nth(0).focus();
    await page.keyboard.press('ArrowDown');
    await expect(buttons.nth(1)).toBeFocused();
    await page.keyboard.press('End');
    await expect(buttons.nth(3)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(buttons.nth(0)).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(buttons.nth(3)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(buttons.nth(0)).toBeFocused();
  });
});

test.describe('useAutoAdvance', () => {
  const url = '/iframe.html?id=hooks-useautoadvance--probe&viewMode=story';
  const step = (page: Page) => page.getByTestId('step');
  // The clock is paused before the page loads, so the hook's first timer runs only when the test says so
  const open = async (page: Page, query = '') => {
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1000);
    await page.goto(url + query);
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  };

  test('moves at 6000ms and not before', async ({ page }) => {
    await open(page);
    await page.clock.runFor(5999);
    await expect(step(page)).toHaveText('0');
    await page.clock.runFor(1);
    await expect(step(page)).toHaveText('1');
    await page.clock.runFor(6000);
    await expect(step(page)).toHaveText('2');
    await page.clock.runFor(6000);
    await expect(step(page)).toHaveText('0');
  });

  test('an interval of 2000 still waits 6000ms', async ({ page }) => {
    await open(page, '&args=interval:2000');
    await page.clock.runFor(5999);
    await expect(step(page)).toHaveText('0');
    await page.clock.runFor(1);
    await expect(step(page)).toHaveText('1');
  });

  test('hover holds, leaving resumes, and the Button still reads Pause', async ({ page }) => {
    await open(page);
    await page.getByTestId('held').hover();
    await page.clock.runFor(12000);
    await expect(step(page)).toHaveText('0');
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    await page.mouse.move(1000, 700);
    await page.clock.runFor(6000);
    await expect(step(page)).toHaveText('1');
  });

  test('focus inside holds, Tab out resumes', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Connect' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Invite' })).toBeFocused();
    await page.clock.runFor(12000);
    await expect(step(page)).toHaveText('0');
    await page.getByRole('button', { name: 'Dismiss' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Remove' })).toBeFocused();
    await page.clock.runFor(6000);
    await expect(step(page)).toHaveText('1');
  });

  test('Pause stops it and Play starts it again', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Pause' }).click();
    await page.clock.runFor(12000);
    await expect(step(page)).toHaveText('0');
    await page.getByRole('button', { name: 'Play' }).click();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    await page.clock.runFor(6000);
    await expect(step(page)).toHaveText('1');
  });

  test('picking a step pauses', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Ship' }).click();
    await expect(step(page)).toHaveText('2');
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
    await page.mouse.move(1000, 700);
    await page.locator('body').evaluate((b) => (document.activeElement as HTMLElement | null)?.blur());
    await page.clock.runFor(12000);
    await expect(step(page)).toHaveText('2');
  });

  test('reduced motion starts stopped and never moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1000);
    await page.goto(url);
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
    await page.clock.runFor(20000);
    await expect(step(page)).toHaveText('0');
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  });

  // Counts the page's pending timers of 6000ms. Added after the clock, so it wraps the clock's setTimeout.
  const trackTimers = (page: Page) =>
    page.addInitScript(() => {
      const pending = new Set<unknown>();
      const set = window.setTimeout;
      const clear = window.clearTimeout;
      (window as unknown as { pendingSteps: () => number }).pendingSteps = () => pending.size;
      window.setTimeout = ((fn: () => void, ms?: number, ...rest: unknown[]) => {
        const id = set(() => {
          pending.delete(id);
          fn();
        }, ms, ...rest);
        if (ms === 6000) pending.add(id);
        return id;
      }) as typeof window.setTimeout;
      window.clearTimeout = ((id?: number) => {
        pending.delete(id);
        clear(id);
      }) as typeof window.clearTimeout;
    });
  const pendingSteps = (page: Page) => page.evaluate(() => (window as unknown as { pendingSteps: () => number }).pendingSteps());

  test('taken away, it leaves no timer behind', async ({ page }) => {
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1000);
    await trackTimers(page);
    await page.goto(url);
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    await expect.poll(() => pendingSteps(page)).toBe(1);
    await page.getByRole('button', { name: 'Remove' }).click();
    await expect(step(page)).toHaveCount(0);
    expect(await pendingSteps(page)).toBe(0);
  });

  test('a focused element that is removed does not hold it for good', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Dismiss' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Dismiss' })).toHaveCount(0);
    await page.clock.runFor(6000);
    await expect(step(page)).toHaveText('1');
    await page.clock.runFor(6000);
    await expect(step(page)).toHaveText('2');
  });

  test('paused: true starts stopped', async ({ page }) => {
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1000);
    await page.goto(`${url}&args=paused:!true`);
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
    await page.clock.runFor(20000);
    await expect(step(page)).toHaveText('0');
  });

  test('one step sets no timer', async ({ page }) => {
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1000);
    await trackTimers(page);
    await page.goto(`${url}&args=count:1`);
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    expect(await pendingSteps(page)).toBe(0);
    await page.clock.runFor(20000);
    await expect(step(page)).toHaveText('0');
  });
});

test.describe('TabbedPanels and side tabs', () => {
  const side = '/iframe.html?id=components-tabbedpanels--side&viewMode=story';
  const top = '/iframe.html?id=components-tabbedpanels--top&viewMode=story';
  const box = async (l: Locator) => (await l.boundingBox())!;
  // The pill is the track's first child; it sits behind the selected tab once it stops sliding
  const pillOnSelected = async (page: Page) => {
    const pill = page.locator('[role="tablist"] > span[aria-hidden]');
    const tab = page.locator('[role="tab"][aria-selected="true"]');
    await expect.poll(async () => {
      const [p, t] = [await box(pill), await box(tab)];
      return [p.x, p.y, p.width, p.height].map((n, i) => Math.round(n - [t.x, t.y, t.width, t.height][i]) + 0);
    }).toEqual([0, 0, 0, 0]);
  };

  test('at 1024 the tabs are a column with the panel to their right', async ({ page }) => {
    await page.goto(side);
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(5);
    const boxes = await Promise.all((await tabs.all()).map(box));
    for (let i = 1; i < boxes.length; i++) {
      expect(Math.round(boxes[i].x)).toBe(Math.round(boxes[0].x));
      expect(boxes[i].y).toBeGreaterThan(boxes[i - 1].y);
    }
    const panel = await box(page.getByRole('tabpanel'));
    expect(panel.x).toBeGreaterThanOrEqual(boxes[0].x + boxes[0].width);
    await pillOnSelected(page);
  });

  test('at 375 the tabs are one row that scrolls inside itself, and the page does not scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(side);
    await expect(page.getByRole('tab')).toHaveCount(5);
    const boxes = await Promise.all((await page.getByRole('tab').all()).map(box));
    for (let i = 1; i < boxes.length; i++) {
      expect(Math.round(boxes[i].y)).toBe(Math.round(boxes[0].y));
      expect(boxes[i].x).toBeGreaterThan(boxes[i - 1].x);
    }
    const track = page.getByRole('tablist');
    expect(await track.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const panel = await box(page.getByRole('tabpanel'));
    expect(panel.y).toBeGreaterThan(boxes[0].y + boxes[0].height);
    await pillOnSelected(page);
  });

  test('Arrow Down and Up move and select in side', async ({ page }) => {
    await page.goto(side);
    await page.getByRole('tab', { name: /Connect your inbox/ }).focus();
    await page.keyboard.press('ArrowDown');
    const second = page.getByRole('tab', { name: /Sort what comes in/ });
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'acme-sort-tab');
    await pillOnSelected(page);
    await page.keyboard.press('ArrowUp');
    const first = page.getByRole('tab', { name: /Connect your inbox/ });
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute('aria-selected', 'true');
  });

  test('side says vertical from md and nothing on a phone; a top row never does', async ({ page }) => {
    await page.goto(side);
    await expect(page.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(page.getByRole('tablist')).not.toHaveAttribute('aria-orientation', /.*/);
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(page.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    await page.goto(top);
    await expect(page.getByRole('tablist')).not.toHaveAttribute('aria-orientation', /.*/);
  });

  test('Arrow Down does nothing in a top row', async ({ page }) => {
    await page.goto(top);
    const first = page.getByRole('tab', { name: 'Inbox' });
    await first.focus();
    await page.keyboard.press('ArrowDown');
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute('aria-selected', 'true');
  });

  test('in top the pill follows a click, and Tab from the selected tab lands on its panel', async ({ page }) => {
    await page.goto(top);
    await pillOnSelected(page);
    await page.getByRole('tab', { name: 'Projects' }).click();
    await pillOnSelected(page);
    await expect(page.getByRole('tabpanel')).toHaveAttribute('id', 'acme-projects-panel');
    await page.keyboard.press('Tab');
    await expect(page.locator('#acme-projects-panel')).toBeFocused();
  });

  test('in side Tab from the selected tab lands on its panel', async ({ page }) => {
    await page.goto(side);
    await page.getByRole('tab', { name: /Connect your inbox/ }).focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#acme-connect-panel')).toBeFocused();
  });
});

test.describe('CardStrip', () => {
  const url = '/iframe.html?id=components-cardstrip--six-cards&viewMode=story';
  const strip = (page: Page) => page.getByRole('region', { name: 'What Acme can do' });
  const row = (page: Page) => strip(page).locator('ul');
  const playState = (page: Page) => row(page).evaluate((el) => getComputedStyle(el).animationPlayState);
  const open = async (page: Page) => {
    await page.goto(url);
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  };
  // Where the row is now, read from its transform
  const offset = (page: Page) => row(page).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

  test('moves with the strip keyframe, one cycle 60s for six cards', async ({ page }) => {
    await open(page);
    const anim = await row(page).evaluate((el) => {
      const s = getComputedStyle(el);
      return { name: s.animationName, duration: s.animationDuration, count: s.animationIterationCount, timing: s.animationTimingFunction };
    });
    expect(anim).toEqual({ name: 'os-strip-move', duration: '60s', count: 'infinite', timing: 'linear' });
    expect(await row(page).evaluate((el) => getComputedStyle(el).getPropertyValue('--os-strip-cards').trim())).toBe('6');
    // The row moves by one set (--os-strip-set), which is exactly where the first copy starts
    const [first, copy, set] = await row(page).evaluate((el) => {
      const lis = el.querySelectorAll(':scope > li');
      return [lis[0].getBoundingClientRect().x, lis[6].getBoundingClientRect().x, parseFloat(getComputedStyle(el).getPropertyValue('--os-strip-set'))];
    });
    expect(copy - first).toBeCloseTo(set, 0);
  });

  // Puts the strip's animation at each point of one loop and reads where the row is
  const acrossTheLoop = (page: Page) =>
    row(page).evaluate((el) => {
      const anim = el.getAnimations()[0];
      anim.pause();
      const duration = Number(anim.effect!.getTiming().duration);
      const viewport = el.parentElement!.getBoundingClientRect();
      const lis = el.querySelectorAll<HTMLElement>(':scope > li');
      const n = Number(getComputedStyle(el).getPropertyValue('--os-strip-cards'));
      const at = (t: number) => {
        anim.currentTime = t * duration;
        return { right: el.getBoundingClientRect().right, first: lis[0].getBoundingClientRect().x, copy: lis[n].getBoundingClientRect().x };
      };
      const points = [0, 0.25, 0.5, 0.75, 0.9999].map(at);
      return { viewportRight: viewport.right, points, copies: lis.length / n - 1 };
    });

  for (const [story, cards, width] of [['three-cards', 3, 1280], ['six-cards', 6, 2560]] as const) {
    test(`${cards} cards at ${width}px: no empty space before the loop starts over`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/iframe.html?id=components-cardstrip--${story}&viewMode=story`);
      await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
      await expect.poll(() => row(page).evaluate((el) => getComputedStyle(el).getPropertyValue('--os-strip-set'))).not.toBe('');
      const { viewportRight, points, copies } = await acrossTheLoop(page);
      expect(copies).toBeGreaterThan(1);
      for (const p of points) expect(p.right).toBeGreaterThanOrEqual(viewportRight);
      // At the end of the loop the first copy is where the first card started, so the wrap does not jump
      expect(points[4].copy).toBeCloseTo(points[0].first, 0);
      // The copies stay out of reach
      await expect(strip(page).getByRole('link')).toHaveCount(cards);
      for (const copy of await row(page).locator(':scope > li[aria-hidden="true"]').all()) await expect(copy).toHaveAttribute('inert', '');
    });
  }

  test('Tab through the cards and out leaves the viewport scrolled back to the start', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page);
    await page.keyboard.press('Tab');
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
    expect(await strip(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="region"]'))).toBe(false);
    expect(await strip(page).evaluate((el) => el.scrollLeft)).toBe(0);
  });

  test('reduced motion turning on while Pause has focus moves focus to the strip', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Pause' }).focus();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.getByRole('button')).toHaveCount(0);
    await expect(strip(page)).toBeFocused();
  });

  test("'Pause' is the first Tab stop, then the six cards once, then out of the strip", async ({ page }) => {
    await open(page);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Pause' })).toBeFocused();
    const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      seen.push(await page.evaluate(() => (document.activeElement as HTMLAnchorElement).getAttribute('href') ?? ''));
      expect(await page.evaluate(() => !!document.activeElement?.closest('li:not([aria-hidden])'))).toBe(true);
    }
    expect(seen).toEqual(['#plans', '#owners', '#notes', '#status', '#agent', '#summary']);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="region"]'))).toBe(false);
  });

  test('the copies are inert and out of the accessibility tree', async ({ page }) => {
    await open(page);
    const copies = row(page).locator(':scope > li[aria-hidden="true"]');
    await expect(copies).toHaveCount(6);
    for (const copy of await copies.all()) await expect(copy).toHaveAttribute('inert', '');
    await expect(strip(page).getByRole('link')).toHaveCount(6);
    await expect(strip(page).getByRole('heading')).toHaveCount(6);
    const snapshot = await strip(page).ariaSnapshot();
    expect(snapshot.match(/link "One plan for every team"/g)).toHaveLength(1);
  });

  test('hover and focus inside hold the strip', async ({ page }) => {
    await open(page);
    expect(await playState(page)).toBe('running');
    await strip(page).hover();
    expect(await playState(page)).toBe('paused');
    await page.mouse.move(0, 0);
    expect(await playState(page)).toBe('running');
    await strip(page).getByRole('link').first().focus();
    expect(await playState(page)).toBe('paused');
    await page.getByRole('button', { name: 'Pause' }).focus();
    expect(await playState(page)).toBe('running');
  });

  test("'Pause' pauses and reads 'Play' with focus kept; 'Play' starts it again", async ({ page }) => {
    await open(page);
    await page.mouse.move(0, 0);
    const button = page.getByRole('button', { name: 'Pause' });
    await button.focus();
    await page.keyboard.press('Enter');
    const play = page.getByRole('button', { name: 'Play' });
    await expect(play).toBeFocused();
    // Paused, the keyframe is off and the row is the still one that scrolls
    expect(await row(page).evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    const at = await offset(page);
    await page.waitForTimeout(300);
    expect(await offset(page)).toBe(at);
    // Focus stays on the Button, outside the held viewport, so the strip moves again
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Pause' })).toBeFocused();
    expect(await playState(page)).toBe('running');
    await expect.poll(() => offset(page)).toBeLessThan(at);
  });

  test("paused, the row stays where it was and scrolls, and Tab reaches the last card in view; 'Play' goes on from there", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await open(page);
    await page.mouse.move(0, 0);
    // Let the row move a little, so a jump on Pause would show
    await expect.poll(() => offset(page)).toBeLessThan(-20);
    const firstX = () => row(page).evaluate((el) => el.querySelector('li')!.getBoundingClientRect().x);
    await page.getByRole('button', { name: 'Pause' }).focus();
    const before = await firstX();
    const movedBy = await offset(page);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Play' })).toBeFocused();
    // The still row: no keyframe, a region that scrolls and takes focus, at the same place
    expect(await row(page).evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await expect(strip(page)).toHaveAttribute('tabindex', '0');
    await expect(strip(page)).toHaveCSS('overflow-x', 'auto');
    expect(Math.abs((await firstX()) - before)).toBeLessThan(40);
    // Tab: the region, then the six cards, and the last one is in view
    await page.keyboard.press('Tab');
    await expect(strip(page)).toBeFocused();
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
    const last = strip(page).getByRole('link').last();
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport({ ratio: 1 });
    const box = await last.boundingBox();
    const view = await strip(page).boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(view!.x - 1);
    expect(box!.x + box!.width).toBeLessThanOrEqual(view!.x + view!.width + 1);
    // Focus leaving a paused strip keeps its scroll
    const scrolled = await strip(page).evaluate((el) => el.scrollLeft);
    await page.getByRole('button', { name: 'Play' }).focus();
    expect(await strip(page).evaluate((el) => el.scrollLeft)).toBe(scrolled);
    // 'Play': the scroll goes back to the start and the keyframe runs again
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Pause' })).toBeFocused();
    expect(await strip(page).evaluate((el) => el.scrollLeft)).toBe(0);
    expect(await playState(page)).toBe('running');
    await expect(strip(page)).not.toHaveAttribute('tabindex', '0');
    // It goes on from where it paused, not from the start
    expect(Math.abs((await offset(page)) - movedBy)).toBeLessThan(40);
  });

  test('with reduced motion: no animation, no copy, no Button, and the row scrolls sideways at 375', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(url);
    await expect(strip(page)).toBeVisible();
    await expect(row(page).locator(':scope > li')).toHaveCount(6);
    await expect(page.getByRole('button')).toHaveCount(0);
    expect(await row(page).evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await expect(row(page).locator('[aria-hidden="true"]')).toHaveCount(0);
    await expect(strip(page)).toHaveAttribute('tabindex', '0');
    expect(await strip(page).evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    // A keyboard can scroll it
    await strip(page).focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => strip(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });
});

test.describe('SiteSection toneTurn', () => {
  const url = '/iframe.html?id=components-sitesection--a-section-that-turns&viewMode=story';
  const section = (page: Page) => page.locator('#turns');
  const mode = (page: Page) => section(page).evaluate((el) => getComputedStyle(el).getPropertyValue('--os-mode').trim());
  const background = (page: Page) => section(page).evaluate((el) => getComputedStyle(el).backgroundColor);
  // Scrolls so the section's top sits at this share of the window height from the window top
  const topAt = (page: Page, share: number) =>
    section(page).evaluate((el, share) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top - window.innerHeight * share);
    }, share);
  const turned = (page: Page, on: boolean) => expect.poll(() => section(page).evaluate((el) => el.classList.contains('dark'))).toBe(on);

  test('page tone with its top at 30% from the window top, dark at 20%, page again on the way up', async ({ page }) => {
    await page.goto(url);
    await section(page).waitFor();
    await topAt(page, 0.3);
    await page.waitForTimeout(200);
    expect(await mode(page)).toBe('light');
    await topAt(page, 0.2);
    await expect.poll(() => mode(page)).toBe('dark');
    await topAt(page, 0.3);
    await expect.poll(() => mode(page)).toBe('light');
  });

  test('the background eases between the two tones', async ({ page }) => {
    await page.goto(url);
    await section(page).waitFor();
    await expect(section(page)).toHaveCSS('transition-property', 'background-color, color');
    await expect(section(page)).toHaveCSS('transition-duration', '0.6s');
    const light = await background(page);
    // Scroll, wait in the page for the color transition to start, and hold it at 300ms of its 600ms
    const mid = await section(page).evaluate(async (el) => {
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.2);
      for (let i = 0; i < 20; i++) {
        const transition = el.getAnimations().find((a) => (a as CSSTransition).transitionProperty === 'background-color');
        if (transition) {
          transition.pause();
          transition.currentTime = 300;
          const color = getComputedStyle(el).backgroundColor;
          transition.finish();
          return color;
        }
        await new Promise((r) => requestAnimationFrame(r));
      }
      return null;
    });
    await turned(page, true);
    const dark = await background(page);
    expect(mid).not.toBeNull();
    expect(dark).not.toBe(light);
    expect(mid).not.toBe(light);
    expect(mid).not.toBe(dark);
  });

  test('one os-tone-change for each turn, the first on mount, none when it leaves at the top', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __tones: string[] };
      w.__tones = [];
      window.addEventListener('os-tone-change', (e) => w.__tones.push((e as CustomEvent).detail.tone));
    });
    const tones = () => page.evaluate(() => (window as unknown as { __tones: string[] }).__tones);
    await page.goto(url);
    await expect.poll(tones).toEqual(['page']);
    await topAt(page, 0.2);
    await expect.poll(tones).toEqual(['page', 'dark']);
    await topAt(page, 0.1);
    // Past the section: it has left at the top and stays dark
    await section(page).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY + 10));
    expect(await section(page).evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThan(0);
    await page.waitForTimeout(200);
    expect(await mode(page)).toBe('dark');
    expect(await tones()).toEqual(['page', 'dark']);
    await topAt(page, 0.3);
    await expect.poll(tones).toEqual(['page', 'dark', 'page']);
  });

  test('a jump scroll lands on the right tone', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __tones: string[] };
      w.__tones = [];
      window.addEventListener('os-tone-change', (e) => w.__tones.push((e as CustomEvent).detail.tone));
    });
    const tones = () => page.evaluate(() => (window as unknown as { __tones: string[] }).__tones);
    await page.goto(url);
    await expect.poll(tones).toEqual(['page']);
    // From the top to far below the section in one jump: dark
    await section(page).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY + 200));
    expect(await section(page).evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThan(0);
    await expect.poll(() => mode(page)).toBe('dark');
    await expect.poll(tones).toEqual(['page', 'dark']);
    // Back to the top in one jump: page tone
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => mode(page)).toBe('light');
    await expect.poll(tones).toEqual(['page', 'dark', 'page']);
  });

  test('reduced motion: the tone still changes, with no transition', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    await section(page).waitFor();
    await expect(section(page)).toHaveCSS('transition-duration', '0s');
    await topAt(page, 0.2);
    await expect.poll(() => mode(page)).toBe('dark');
    await expect(section(page)).toHaveCSS('transition-duration', '0s');
  });
});

test.describe('SiteSection fadeUnderHeader', () => {
  const url = '/iframe.html?id=components-sitesection--fade-scrolling&viewMode=story';
  const block = (page: Page, n: number) => page.getByTestId(`block-${n}`);
  const filter = (page: Page, n: number) => block(page, n).evaluate((el) => getComputedStyle(el).filter);
  // Scrolls so the block's bottom sits this many px from the window top
  const bottomAt = (page: Page, n: number, y: number) =>
    block(page, n).evaluate((el, y) => {
      window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY - y);
    }, y);
  const parse = (value: string) => {
    const m = value.match(/^blur\(([\d.]+)px\) opacity\(([\d.]+)\)$/);
    return m ? { blur: Number(m[1]), opacity: Number(m[2]) } : null;
  };

  test('a short block is sharp with its bottom at 200px, between at 110px, gone at 50px', async ({ page }) => {
    await page.goto(url);
    await block(page, 1).waitFor();
    await bottomAt(page, 1, 200);
    await expect.poll(() => filter(page, 1)).toBe('none');
    await bottomAt(page, 1, 110);
    await expect.poll(async () => {
      const f = parse(await filter(page, 1));
      return !!f && f.blur > 0 && f.blur < 8 && f.opacity > 0 && f.opacity < 1;
    }).toBe(true);
    await bottomAt(page, 1, 50);
    await expect.poll(() => filter(page, 1)).toBe('blur(8px) opacity(0)');
  });

  test('a block 800px tall is sharp while its bottom is at 400px', async ({ page }) => {
    await page.goto(url);
    await block(page, 2).waitFor();
    expect((await block(page, 2).boundingBox())!.height).toBe(800);
    await bottomAt(page, 2, 400);
    await page.waitForTimeout(100);
    expect(await block(page, 2).evaluate((el) => el.getBoundingClientRect().top)).toBeLessThan(0);
    expect(await filter(page, 2)).toBe('none');
  });

  test('nothing fades at the top of the page', async ({ page }) => {
    await page.goto('/iframe.html?id=components-sitesection--fade-under-the-header&viewMode=story');
    await block(page, 5).waitFor();
    await page.waitForTimeout(100);
    for (const n of [1, 2, 3, 4, 5]) expect(await filter(page, n)).toBe('none');
  });

  test('reduced motion: nothing fades', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    await block(page, 1).waitFor();
    await bottomAt(page, 1, 50);
    await page.waitForTimeout(100);
    expect(await filter(page, 1)).toBe('none');
  });
});

test.describe('SiteHeader followTone', () => {
  const url = (args = '') => `/iframe.html?id=components-siteheader--follows-the-tone-probe&viewMode=story${args ? `&args=${args}` : ''}`;
  const bar = (page: Page) => page.getByRole('banner');
  const isDark = (page: Page) => bar(page).evaluate((el) => el.classList.contains('dark'));
  const mode = (page: Page) => bar(page).evaluate((el) => getComputedStyle(el).getPropertyValue('--os-mode').trim());
  // Scrolls so the section's top (or bottom) sits this many px from the bar's bottom edge
  const edgeAt = (page: Page, id: string, offset: number, side: 'top' | 'bottom' = 'top') =>
    page.evaluate(
      ([id, offset, side]) => {
        const el = document.getElementById(id as string)!;
        const barBottom = document.querySelector('header')!.getBoundingClientRect().bottom;
        window.scrollTo(0, el.getBoundingClientRect()[side as 'top' | 'bottom'] + window.scrollY - barBottom - (offset as number));
      },
      [id, offset, side] as const,
    );

  test('dark while an inverse section is under its bottom edge, and light before and after', async ({ page }) => {
    await page.goto(url());
    await bar(page).waitFor();
    expect(await isDark(page)).toBe(false);
    expect(await mode(page)).toBe('light');
    // The inverse section's top just under the bar: the bar is still over the page
    await edgeAt(page, 'inverse', 20);
    await page.waitForTimeout(100);
    expect(await isDark(page)).toBe(false);
    // Its top just above the bar's bottom edge
    await edgeAt(page, 'inverse', -10);
    await expect.poll(() => isDark(page)).toBe(true);
    expect(await mode(page)).toBe('dark');
    // Its bottom above the bar's bottom edge: the next section is under it
    await edgeAt(page, 'inverse', -10, 'bottom');
    await expect.poll(() => isDark(page)).toBe(false);
    expect(await mode(page)).toBe('light');
  });

  test('mid-page, it turns with a toneTurn section once a scroll puts it under the bar, and back', async ({ page }) => {
    await page.goto(url());
    await bar(page).waitFor();
    await edgeAt(page, 'turns', -10);
    await expect.poll(() => page.locator('#turns').evaluate((el) => el.classList.contains('dark'))).toBe(true);
    await expect.poll(() => isDark(page)).toBe(true);
    // The section's top back at 30% of the window: it has turned back, and the page is under the bar
    await page.locator('#turns').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3));
    await expect.poll(() => isDark(page)).toBe(false);
  });

  test('over a toneTurn section already under it, it turns when the section does, from the event, with no scroll', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __scrolls: number; __tones: string[] };
      w.__scrolls = 0;
      w.__tones = [];
      window.addEventListener('scroll', () => w.__scrolls++, { capture: true });
      window.addEventListener('os-tone-change', (e) => w.__tones.push((e as CustomEvent).detail.tone));
    });
    await page.goto(url('turnFirst:!true'));
    await bar(page).waitFor();
    await expect.poll(() => isDark(page)).toBe(true);
    expect(await mode(page)).toBe('dark');
    const seen = await page.evaluate(() => {
      const w = window as unknown as { __scrolls: number; __tones: string[] };
      return { scrolls: w.__scrolls, tones: w.__tones };
    });
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(seen.scrolls).toBe(0);
    expect(seen.tones).toContain('dark');
  });

  test('the opened phone menu keeps the page tone while the bar is dark', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(url('turnFirst:!true'));
    await expect.poll(() => isDark(page)).toBe(true);
    await page.getByRole('button', { name: 'Menu' }).click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await expect(menu).toBeVisible();
    expect(await menu.evaluate((el) => el.closest('.dark'))).toBeNull();
    expect(await menu.evaluate((el) => getComputedStyle(el).getPropertyValue('--os-mode').trim())).toBe('light');
    expect(await isDark(page)).toBe(true);
  });

  test('a resize while the phone menu is open keeps the bar dark, and it is still dark after closing', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(url('turnFirst:!true'));
    await expect.poll(() => isDark(page)).toBe(true);
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('os-tone-change', { detail: { tone: 'page' } })));
    await page.waitForTimeout(100);
    expect(await isDark(page)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    await page.waitForTimeout(100);
    expect(await isDark(page)).toBe(true);
  });

  test('a fixed light layer at the bar bottom edge is skipped', async ({ page }) => {
    await page.goto(url('turnFirst:!true'));
    await expect.poll(() => isDark(page)).toBe(true);
    // A banner fixed across the bar's bottom edge, in the page tone, above everything
    await page.evaluate(() => {
      const bottom = document.querySelector('header')!.getBoundingClientRect().bottom;
      const banner = document.createElement('div');
      banner.id = 'fixed-banner';
      banner.style.cssText = `position:fixed;left:0;right:0;top:${bottom - 8}px;height:16px;z-index:9999;background:white`;
      banner.appendChild(document.createElement('span')).textContent = 'Cookies';
      document.body.appendChild(banner);
    });
    expect(await page.evaluate(() => document.elementsFromPoint(innerWidth / 2, document.querySelector('header')!.getBoundingClientRect().bottom - 1)[0].id)).toBe('fixed-banner');
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    await page.waitForTimeout(100);
    expect(await isDark(page)).toBe(true);
  });

  test('the bar and its links ease their colors', async ({ page }) => {
    await page.goto(url());
    await bar(page).waitFor();
    await expect(bar(page)).toHaveCSS('transition-property', /(^|, )color(,|$)/);
    await expect(bar(page)).toHaveCSS('transition-duration', '0.2s');
    const link = bar(page).getByRole('link', { name: 'Pricing' });
    await expect(link).toHaveCSS('transition-property', /(^|, )color(,|$)/);
    await expect(link).toHaveCSS('transition-duration', '0.2s');
  });

  test('reduced motion: the class still changes, with no transition', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url());
    await bar(page).waitFor();
    await expect(bar(page)).toHaveCSS('transition-duration', '0s');
    await expect(bar(page).getByRole('link', { name: 'Pricing' })).toHaveCSS('transition-duration', '0s');
    await edgeAt(page, 'inverse', -10);
    await expect.poll(() => isDark(page)).toBe(true);
    await expect(bar(page)).toHaveCSS('transition-duration', '0s');
  });

  test('a glass bar follows too', async ({ page }) => {
    await page.goto(url('surface:glass'));
    await bar(page).waitFor();
    const light = await bar(page).evaluate((el) => getComputedStyle(el).backgroundColor);
    await edgeAt(page, 'inverse', -10);
    await expect.poll(() => isDark(page)).toBe(true);
    await expect(bar(page)).toHaveCSS('backdrop-filter', /blur/);
    // Wait out the 200ms color transition, then the glass is the dark page color
    await page.waitForTimeout(400);
    expect(await bar(page).evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(light);
  });

  test('clear-until-scrolled keeps one transition, with color added to its list', async ({ page }) => {
    await page.goto(url('surface:clear-until-scrolled'));
    await expect(bar(page)).toHaveAttribute('data-first-read', 'false');
    await expect(bar(page)).toHaveCSS('transition-property', 'background-color, border-color, backdrop-filter, color');
    await expect(bar(page)).toHaveCSS('transition-duration', '0.6s');
    await edgeAt(page, 'inverse', -10);
    await expect.poll(() => isDark(page)).toBe(true);
    await expect(bar(page)).toHaveAttribute('data-scrolled', 'true');
  });
});

test.describe('Product demo prompts, clickable app and product steps', () => {
  const prompts = '/iframe.html?id=cases--product-demo-prompts&viewMode=story';
  const app = '/iframe.html?id=cases--product-demo-clickable-app&viewMode=story';
  const steps = '/iframe.html?id=cases--product-steps-beside&viewMode=story';
  const first = 'The new pricing page goes live on Nov 20, 2026. Ben moved it two days to finish the plan table.';
  const second = 'Mia Chen owns the launch email. She sends the draft to Dana on Nov 18, and it goes out with the pricing page.';
  const third = 'Pro goes from $12 to $15 a member each month. A new Team plan adds shared folders and a monthly report. Free stays the same.';
  // The clock is paused before the page loads, so the demo's timers run only when the test says so
  const openPaused = async (page: Page, url: string) => {
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1000);
    await page.goto(url);
  };
  const root = (page: Page) => page.locator('#storybook-root');

  test('prompts: the first answer is whole on load and nothing plays until a press', async ({ page }) => {
    await openPaused(page, prompts);
    await expect(root(page).getByText(first, { exact: true })).toBeVisible();
    await expect(page.getByText('Launch plan', { exact: true })).toBeVisible();
    await page.clock.runFor(10000);
    await expect(root(page).getByText(first, { exact: true })).toBeVisible();
    await expect(page.getByText('Thinking', { exact: true })).toHaveCount(0);
    // No live region and no field to type in
    await expect(page.locator('#storybook-root [role="status"], #storybook-root [aria-live], #storybook-root input, #storybook-root textarea')).toHaveCount(0);
    await expect(page.getByText('Example', { exact: true })).toBeVisible();
  });

  test('prompts: a press shows thinking at 700ms, the tool step at 1700ms and the whole reply by 5000ms', async ({ page }) => {
    await openPaused(page, prompts);
    await page.getByRole('button', { name: 'Who owns the launch email?' }).click();
    const thinking = page.getByText('Thinking', { exact: true });
    // The step's text starts with its status for a screen reader ('Running: ')
    const tool = page.getByRole('list', { name: "Acme Agent's steps" }).getByText(/Read the task list$/);
    // The question is in the thread at once, and nothing of the agent yet
    await expect(root(page).locator('p', { hasText: 'Who owns the launch email?' })).toBeVisible();
    await expect(page.getByLabel('Acme Agent, agent')).toHaveCount(0);
    await page.clock.runFor(699);
    await expect(thinking).toHaveCount(0);
    await page.clock.runFor(1);
    await expect(thinking).toBeVisible();
    await page.clock.runFor(999);
    await expect(tool).toHaveCount(0);
    await page.clock.runFor(1);
    await expect(tool).toBeVisible();
    await expect(thinking).toHaveCount(0);
    // The reply starts at 2600ms and is typed out, a few characters at a time
    await page.clock.runFor(1000);
    const partial = root(page).getByText(/^Mia Chen/);
    await expect(partial).toBeVisible();
    const typed = (await partial.textContent())!.length;
    expect(typed).toBeGreaterThan(0);
    expect(typed).toBeLessThan(second.length);
    await page.clock.runFor(2300);
    await expect(root(page).getByText(second, { exact: true })).toBeVisible();
    await expect(page.getByText('Email draft', { exact: true })).toBeVisible();
  });

  test('prompts: a press while one plays starts the new one', async ({ page }) => {
    await openPaused(page, prompts);
    await page.getByRole('button', { name: 'Who owns the launch email?' }).click();
    await page.clock.runFor(3000);
    await page.getByRole('button', { name: 'What changed in the plans?' }).click();
    await page.clock.runFor(5000);
    await expect(root(page).getByText(third, { exact: true })).toBeVisible();
    await expect(root(page).getByText(/^Mia Chen owns/)).toHaveCount(0);
    await expect(page.getByText('Plan table review', { exact: true })).toBeVisible();
  });

  test('prompts: with reduced motion a press shows the answer whole at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openPaused(page, prompts);
    await page.getByRole('button', { name: 'What changed in the plans?' }).click();
    await expect(root(page).getByText(third, { exact: true })).toBeVisible();
    await expect(page.getByText('Plan table review', { exact: true })).toBeVisible();
    await expect(page.getByText('Thinking', { exact: true })).toHaveCount(0);
  });

  test('prompts: at 375 no question is cut and the page does not scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(prompts);
    const labels = page.locator('#storybook-root button span.truncate');
    await expect(labels).toHaveCount(3);
    await page.evaluate(() => document.fonts.ready);
    for (const label of await labels.all()) {
      const m = await label.evaluate((el) => ({ text: el.textContent, scroll: el.scrollWidth, client: el.clientWidth }));
      expect(m.scroll, m.text!).toBeLessThanOrEqual(m.client);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });

  test('clickable app: areas switch by click and by arrow keys, and nothing moves by itself', async ({ page }) => {
    await openPaused(page, app);
    const tab = (name: string) => page.getByRole('tab', { name });
    await expect(page.getByRole('tab')).toHaveCount(4);
    await expect(tab('Inbox')).toHaveAttribute('aria-selected', 'true');
    await page.clock.runFor(10000);
    await expect(tab('Inbox')).toHaveAttribute('aria-selected', 'true');
    await tab('Projects').click();
    await expect(tab('Projects')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveAttribute('id', 'acme-app-projects-panel');
    await page.keyboard.press('ArrowDown');
    await expect(tab('Ask')).toBeFocused();
    await expect(tab('Ask')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel').getByText('The new pricing page goes live on Nov 20, 2026.')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(tab('Settings')).toHaveAttribute('aria-selected', 'true');
    const summary = page.getByRole('switch', { name: 'Weekly summary' });
    await summary.click();
    await expect(summary).toHaveAttribute('aria-checked', 'false');
    await tab('Settings').focus();
    await page.keyboard.press('ArrowUp');
    await expect(tab('Ask')).toBeFocused();
    await expect(tab('Ask')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText('Example', { exact: true })).toBeVisible();
  });

  test('clickable app and product steps do not scroll sideways at 375', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const url of [app, steps]) {
      await page.goto(url);
      await page.getByRole('tab').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), url).toBe(true);
    }
  });

  test('product steps: Pause is the first Tab stop, steps move at 6s, and picking a step pauses', async ({ page }) => {
    await openPaused(page, steps);
    const pause = page.getByRole('button', { name: 'Pause' });
    const play = page.getByRole('button', { name: 'Play' });
    const tab = (name: string) => page.getByRole('tab', { name });
    await expect(pause).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(pause).toBeFocused();
    await expect(tab('Make a workspace')).toHaveAttribute('aria-selected', 'true');
    await page.clock.runFor(5999);
    await expect(tab('Make a workspace')).toHaveAttribute('aria-selected', 'true');
    await page.clock.runFor(1);
    await expect(tab('Invite your team')).toHaveAttribute('aria-selected', 'true');
    await page.clock.runFor(6000);
    await expect(tab('Connect your docs')).toHaveAttribute('aria-selected', 'true');
    // Not a live region
    await expect(page.locator('#storybook-root [role="status"], #storybook-root [aria-live]')).toHaveCount(0);
    // Picking a step shows it and pauses
    await tab('Check the answer').click();
    await expect(tab('Check the answer')).toHaveAttribute('aria-selected', 'true');
    await expect(play).toBeVisible();
    await page.mouse.move(0, 0);
    await page.clock.runFor(13000);
    await expect(tab('Check the answer')).toHaveAttribute('aria-selected', 'true');
  });

  test('product steps: with reduced motion they start stopped, with Play', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openPaused(page, steps);
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
    await page.clock.runFor(13000);
    await expect(page.getByRole('tab', { name: 'Make a workspace' })).toHaveAttribute('aria-selected', 'true');
  });
});

// Scrolls so the element's top sits 10px above the bar's bottom edge, so page text is under the bar.
// The bar is shorter once the page scrolls, so the scroll is set twice.
const textUnderBar = async (page: Page, selector: string) => {
  const go = () =>
    page.locator(selector).first().evaluate((el) => {
      const barBottom = document.querySelector('header')!.getBoundingClientRect().bottom;
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - barBottom + 10);
    });
  await go();
  await page.waitForTimeout(100);
  await go();
};
const barBackground = (page: Page) => page.getByRole('banner').evaluate((el) => getComputedStyle(el).backgroundColor);
const CLEAR = 'rgba(0, 0, 0, 0)';

test.describe('Site home page', () => {
  test('no option scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['panels', 'product-first', 'features', 'rails']) {
      await page.goto(`/iframe.html?id=cases--site-home-page-${id}&viewMode=story`);
      // The story rendered: a missing story shows Storybook's error page, which never scrolls sideways
      await expect(page.locator('#storybook-root h1')).toHaveCount(1);
      await page.waitForTimeout(150);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('panels: the header turns dark over the turned section, and back at the top', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--site-home-page-panels&viewMode=story');
    const bar = page.getByRole('banner');
    const isDark = () => bar.evaluate((el) => el.classList.contains('dark'));
    const about = page.locator('#panels-about');
    await bar.waitFor();
    await page.waitForTimeout(100);
    expect(await isDark()).toBe(false);
    expect(await about.evaluate((el) => el.classList.contains('dark'))).toBe(false);
    // The section's top just above the bar's bottom edge: it has turned, and the bar over it turns too.
    // The bar is shorter once the page scrolls, so the scroll is set twice.
    const edgeUnderBar = () =>
      about.evaluate((el) => {
        const barBottom = document.querySelector('header')!.getBoundingClientRect().bottom;
        window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - barBottom + 10);
      });
    await edgeUnderBar();
    await page.waitForTimeout(100);
    await edgeUnderBar();
    await expect.poll(() => about.evaluate((el) => el.classList.contains('dark'))).toBe(true);
    await expect.poll(isDark).toBe(true);
    // Back at the top the hero panel is under the bar again, in the page tone
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(isDark).toBe(false);
  });

  test('panels: the bar is clear over the hero panel at the top, and glass where page text sits under it', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--site-home-page-panels&viewMode=story');
    const bar = page.getByRole('banner');
    await expect(bar).toHaveAttribute('data-first-read', 'false');
    expect(await barBackground(page)).toBe(CLEAR);
    await textUnderBar(page, 'text=Each app does one thing well.');
    await expect(bar).toHaveAttribute('data-scrolled', 'true');
    await expect.poll(() => barBackground(page)).not.toBe(CLEAR);
    await expect(bar).toHaveCSS('backdrop-filter', /blur/);
  });
});

test.describe('Content home page', () => {
  test('no option scrolls sideways at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of ['docs', 'portfolio']) {
      await page.goto(`/iframe.html?id=cases--content-home-page-${id}&viewMode=story`);
      // The story rendered: a missing story shows Storybook's error page, which never scrolls sideways
      await expect(page.locator('#storybook-root h1')).toHaveCount(1);
      await page.waitForTimeout(150);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(wide, id).toBe(false);
    }
  });

  test('portfolio: the hero tiles sit two across on a phone and four across at 1024px', async ({ page }) => {
    const across = async () => {
      const tiles = page.locator('#portfolio-main section').first().locator('li');
      await expect(tiles).toHaveCount(4);
      const tops = await tiles.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
      return tops.filter((t) => t === tops[0]).length;
    };
    await page.goto('/iframe.html?id=cases--content-home-page-portfolio&viewMode=story');
    expect(await across()).toBe(4);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(150);
    expect(await across()).toBe(2);
  });

  test('portfolio: the bar is clear over the panel at the top, and glass where the projects sit under it', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--content-home-page-portfolio&viewMode=story');
    const bar = page.getByRole('banner');
    await expect(bar).toHaveAttribute('data-first-read', 'false');
    expect(await barBackground(page)).toBe(CLEAR);
    await textUnderBar(page, '#portfolio-projects-heading');
    await expect(bar).toHaveAttribute('data-scrolled', 'true');
    await expect.poll(() => barBackground(page)).not.toBe(CLEAR);
    await expect(bar).toHaveCSS('backdrop-filter', /blur/);
  });

  test('portfolio: a tab filters the projects and the count says so', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--content-home-page-portfolio&viewMode=story');
    await expect(page.getByRole('status')).toHaveText('Showing 9 of 9');
    await page.getByRole('tab', { name: 'Studies' }).click();
    await expect(page.getByRole('status')).toHaveText('Showing 2 of 9');
    await expect(page.getByRole('tabpanel').getByRole('link')).toHaveCount(2);
  });

  test('docs: the media rows zigzag at 1024px, and the words come first on a phone', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--content-home-page-docs&viewMode=story');
    const rows = page.locator('article');
    await expect(rows).toHaveCount(3);
    const mediaRight = () =>
      rows.evaluateAll((els) =>
        els.map((el) => {
          const [words, media] = Array.from(el.children).map((c) => c.getBoundingClientRect());
          return media.left > words.left;
        }),
      );
    expect(await mediaRight()).toEqual([true, false, true]);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(150);
    const wordsFirst = await rows.evaluateAll((els) =>
      els.every((el) => {
        const [words, media] = Array.from(el.children).map((c) => c.getBoundingClientRect());
        return words.bottom <= media.top;
      }),
    );
    expect(wordsFirst).toBe(true);
  });
});

test.describe('blog-index lead', () => {
  test('page two has four cards, all level 2, none with the picture beside the words, and no sideways scroll at 375', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=cases--blog-index-lead&viewMode=story');
    await expect(page.locator('#storybook-root article')).toHaveCount(10);
    await page.getByRole('navigation', { name: 'Blog pages' }).getByText('Next').click();
    const cards = page.locator('#storybook-root article');
    await expect(cards).toHaveCount(4);
    await expect(page.locator('#storybook-root article h2')).toHaveCount(4);
    await expect(page.locator('#storybook-root article h3')).toHaveCount(0);
    for (const cls of await cards.evaluateAll((els) => els.map((el) => el.className))) expect(cls).not.toContain('md:grid-cols-2');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe('long-form-page with-posts', () => {
  const open = async (page: Page, width = 1440) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/iframe.html?id=cases--long-form-page-with-posts&viewMode=story');
    await expect(page.locator('#storybook-root h1')).toHaveCount(1);
  };
  const filter = (page: Page) => page.getByRole('searchbox', { name: 'Filter posts' });
  const links = (page: Page) => page.getByRole('navigation', { name: 'Posts' }).getByRole('link');

  test('typing narrows the list, and Escape brings it back', async ({ page }) => {
    await open(page);
    await expect(links(page)).toHaveCount(14);
    await filter(page).fill('NOTES');
    await expect(links(page)).toHaveText(['Take your notes with you']);
    await filter(page).press('Escape');
    await expect(filter(page)).toHaveValue('');
    await expect(links(page)).toHaveCount(14);
    await expect(links(page).and(page.locator('[aria-current="page"]'))).toHaveCount(1);
  });

  test('no match shows the words searched for in a status and the article stays', async ({ page }) => {
    await open(page);
    const status = page.getByRole('status');
    await expect(status).toBeEmpty();
    // The same element keeps its place, so a screen reader hears its words change
    await status.evaluate((el) => el.setAttribute('data-kept', ''));
    await filter(page).fill('  Zzz top ');
    await expect(status).toHaveText('No posts match "Zzz top"');
    await expect(status).toHaveAttribute('data-kept', '');
    await expect(links(page)).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await filter(page).fill('');
    await expect(status).toBeEmpty();
    await expect(links(page)).toHaveCount(14);
    // Spaces alone are not a search
    await filter(page).fill('   ');
    await expect(filter(page)).toHaveValue('   ');
    await expect(status).toBeEmpty();
    await expect(links(page)).toHaveCount(14);
  });

  test('at 1280 a long word that matches nothing wraps inside the list', async ({ page }) => {
    await open(page, 1280);
    const word = 'internationalization'.repeat(4);
    await filter(page).fill(word);
    const status = page.getByRole('status');
    await expect(status).toHaveText(`No posts match "${word}"`);
    const box = await status.evaluate((el) => {
      const words = document.createRange();
      words.selectNodeContents(el);
      let aside = el.parentElement!;
      while (getComputedStyle(aside).overflowY !== 'auto') aside = aside.parentElement!;
      return { words: words.getBoundingClientRect().right, line: el.getBoundingClientRect().right, sideways: aside.scrollWidth - aside.clientWidth };
    });
    expect(box.words).toBeLessThanOrEqual(box.line + 0.5);
    expect(box.sideways).toBe(0);
  });

  test('Cmd+K does not move focus to the filter', async ({ page }) => {
    await open(page);
    for (const key of ['Meta+k', 'Control+k']) {
      await page.keyboard.press(key);
      await expect(filter(page)).not.toBeFocused();
    }
  });

  test('the focus outline of the filter is not cut off by the aside', async ({ page }) => {
    await open(page);
    await filter(page).focus();
    const room = await filter(page).evaluate((el) => {
      let box = el.parentElement!;
      while (getComputedStyle(box).overflowY !== 'auto') box = box.parentElement!;
      const [a, b] = [el.getBoundingClientRect(), box.getBoundingClientRect()];
      return Math.min(a.left - b.left, b.right - a.right, a.top - b.top);
    });
    // 1px of outline, 2px away from the field
    expect(room).toBeGreaterThanOrEqual(3);
  });

  test('Back to top goes to the top, and Tab goes on from there', async ({ page }) => {
    await open(page);
    await page.getByRole('link', { name: 'Back to top' }).focus();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await page.keyboard.press('Enter');
    // Storybook pads the body by 16px, so the top of the page is the top of <main> and not scrollY 0
    await expect.poll(() => page.locator('main').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(0);
    await page.keyboard.press('Tab');
    await expect(filter(page)).toBeFocused();
  });

  test('at 375 the list is hidden, the cards and Back to top are there, and the page does not scroll sideways', async ({ page }) => {
    await open(page, 375);
    await expect(filter(page)).toBeHidden();
    await expect(page.locator('nav[aria-label="Posts"]')).toBeHidden();
    await expect(page.getByRole('link', { name: /Newer$/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Older$/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to top' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe('A stacked highlighted cell', () => {
  test('at 375 its fill has 8px on each side of the words, which stay in line, and nothing scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/iframe.html?id=components-table--highlighted-column&viewMode=story');
    const cell = (name: string) =>
      page.locator('[role="cell"]', { hasText: name }).first().evaluate((el) => {
        const [box, label, row] = [el, el.firstElementChild!, el.parentElement!].map((e) => e.getBoundingClientRect());
        return { left: box.left, right: box.right, words: label.left, row: [row.left, row.right] };
      });
    const on = await cell('Up to 10');
    const off = await cell('Unlimited');
    expect(on.words).toBe(off.words);
    expect(on.words - on.left).toBe(8);
    expect([on.left, on.right]).toEqual(on.row);
    const region = page.getByRole('region', { name: 'Plans' });
    expect(await region.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe('changelog month-row', () => {
  for (const [width, height] of [[1024, 768], [1440, 1080], [375, 812]]) {
    test(`a month link changes the address, marks the month and lands its heading below the row (${width} by ${height})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/iframe.html?id=cases--changelog-month-row&viewMode=story');
      const row = page.getByRole('navigation', { name: 'Months' });
      const link = row.getByRole('link', { name: 'October 2026' });
      await expect(row.getByRole('link')).toHaveCount(3);
      await expect(row.getByRole('link', { name: 'November 2026' })).toHaveAttribute('aria-current', 'location');
      await link.click();
      await expect(page).toHaveURL(/#changelog-month-2026-10$/);
      const top = () => page.locator('#changelog-month-2026-10').evaluate((el) => el.getBoundingClientRect().top);
      const under = () => row.evaluate((el) => el.getBoundingClientRect().bottom);
      // 16px under the row, with the row at the top of the window
      await expect.poll(async () => Math.round((await top()) - (await under()))).toBe(16);
      expect(await row.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(0);
      await settled(page);
      await expect(link).toHaveAttribute('aria-current', 'location');
      await expect(row.locator('[aria-current]')).toHaveCount(1);
      // The last month is marked too, and the first one again on the way up
      await row.getByRole('link', { name: 'September 2026' }).click();
      await expect(row.getByRole('link', { name: 'September 2026' })).toHaveAttribute('aria-current', 'location');
      await page.goBack();
      await expect(page).toHaveURL(/#changelog-month-2026-10$/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }

  test('each entry has the scroll margin that lands it below the row', async ({ page }) => {
    await page.goto('/iframe.html?id=cases--changelog-month-row&viewMode=story');
    const row = page.getByRole('navigation', { name: 'Months' });
    await row.waitFor();
    const margins = () =>
      page.locator('#storybook-root :is(h2, h3)').evaluateAll((els) => els.map((el) => Math.round(parseFloat(getComputedStyle(el).scrollMarginTop))));
    const height = await row.evaluate((el) => el.getBoundingClientRect().height);
    await expect.poll(async () => [...new Set(await margins())]).toEqual([Math.round(height + 16)]);
    expect((await margins()).length).toBe(11);
  });
});

test.describe('comparison-page highlight', () => {
  const open = async (page: Page, width = 1024) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/iframe.html?id=cases--comparison-page-highlight&viewMode=story');
    await expect(page.getByRole('radio', { name: 'Both' })).toHaveAttribute('aria-checked', 'true');
  };
  // For each row of the table, which of its three cells are filled
  const filled = (page: Page) =>
    page.locator('[role="table"] [role="row"]').evaluateAll((rows) =>
      rows.map((row) => Array.from(row.children).map((cell) => getComputedStyle(cell).backgroundColor !== 'rgba(0, 0, 0, 0)')),
    );
  const all = (cells: boolean[]) => Array(8).fill(cells);

  test('Arrow Right picks Acme and fills its header and every cell in the column, and no cell is faded or hidden', async ({ page }) => {
    await open(page);
    expect(await filled(page)).toEqual(all([false, false, false]));
    await page.getByRole('radio', { name: 'Both' }).focus();
    for (const [name, cells] of [['Acme', [false, true, false]], ['Plumvale', [false, false, true]], ['Both', [false, false, false]]] as const) {
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('radio', { name })).toBeFocused();
      await expect(page.getByRole('radio', { name })).toHaveAttribute('aria-checked', 'true');
      await settled(page);
      expect(await filled(page), name).toEqual(all([...cells]));
      const seen = await page.locator('[role="table"] [role="row"] > *').evaluateAll((els) =>
        els.map((el) => {
          let opacity = 1;
          for (let e: Element | null = el; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity);
          return opacity === 1 && el.checkVisibility({ visibilityProperty: true });
        }),
      );
      expect(seen, name).toEqual(Array(24).fill(true));
    }
  });

  test('at 375 both products are in view beside the switch, a pick moves nothing, and nothing scrolls sideways', async ({ page }) => {
    await open(page, 375);
    const region = page.getByRole('region', { name: 'Acme and Plumvale compared' });
    expect(await region.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    const boxes = () =>
      page.locator('[role="table"] [role="row"] > *').evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
    await page.getByRole('radiogroup', { name: 'Highlight' }).evaluate((el) => el.scrollIntoView());
    const before = await boxes();
    await page.getByRole('radio', { name: 'Plumvale' }).click();
    await settled(page);
    expect(await boxes()).toEqual(before);
    await expect(page.getByRole('radio', { name: 'Plumvale' })).toBeInViewport();
    for (const cell of await page.locator('[role="table"] [role="row"]:nth-child(-n+3) > :last-child').all()) await expect(cell).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe('support-page questions', () => {
  const url = '/iframe.html?id=cases--support-page-questions&viewMode=story';

  test('a link to one answer opens that answer and no other, on load and on change', async ({ page }) => {
    await page.goto(`${url}#support-page-list-cancel`);
    const questions = page.getByRole('heading', { level: 3 }).getByRole('button');
    await expect(questions).toHaveCount(6);
    const cancel = page.locator('#support-page-list-cancel-button');
    await expect(cancel).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#support-page-list-cancel-panel')).not.toHaveAttribute('inert', '');
    await expect(page.locator('#support-page-list-cancel-panel').getByText('End Plan')).toBeVisible();
    await expect(page.locator('#storybook-root [aria-expanded="true"]')).toHaveCount(1);
    // A second answer opens beside the first, so a person can keep both
    await page.evaluate(() => { window.location.hash = 'support-page-list-loading'; });
    await expect(page.locator('#support-page-list-loading-button')).toHaveAttribute('aria-expanded', 'true');
    await expect(cancel).toHaveAttribute('aria-expanded', 'true');
  });

  test('at 375 nothing scrolls sideways with every answer open', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(url);
    const questions = page.getByRole('heading', { level: 3 }).getByRole('button');
    await expect(questions).toHaveCount(6);
    for (const q of await questions.all()) await q.click();
    await expect(page.locator('#storybook-root [aria-expanded="true"]')).toHaveCount(6);
    await settled(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});
