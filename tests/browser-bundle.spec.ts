// dist/browser/ in a plain page under the rules a claude.ai artifact runs by: only inline code,
// the listed hosts, and no other request. The CDN is answered from dist/browser/, so this checks
// the files a release would publish. Run: npm run build, then npm run test:browser-bundle
import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { tools, pkg } = require('../mcp/tools');

const root = path.resolve(__dirname, '..');
const browser = path.join(root, 'dist', 'browser');
const origin = 'https://artifact.test';
const cdn = `https://cdn.jsdelivr.net/npm/${pkg.name}@${pkg.version}/dist/browser/`;
const csp =
  "default-src 'none'; script-src 'unsafe-inline' https://cdn.jsdelivr.net/npm/; style-src 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net/npm/; font-src https://fonts.gstatic.com; img-src data: blob:; connect-src 'none'";

const setupText = (theme?: string): string =>
  tools.find((t: { name: string }) => t.name === 'get_browser_setup').run(theme ? { theme } : {}).content[0].text;
const starterPage = (theme?: string) => {
  const text = setupText(theme);
  return text.slice(text.lastIndexOf('<!DOCTYPE html>'), text.lastIndexOf('</html>') + '</html>'.length);
};

// Serves `html` as the page and the bundle from disk. Returns the errors the page logs.
const open = async (page: Page, html: string) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url === `${origin}/`) return route.fulfill({ contentType: 'text/html', headers: { 'Content-Security-Policy': csp }, body: html });
    if (url.startsWith(cdn)) {
      const file = path.join(browser, url.slice(cdn.length));
      return route.fulfill({ contentType: file.endsWith('.css') ? 'text/css' : 'text/javascript', body: fs.readFileSync(file) });
    }
    if (url.startsWith('https://fonts.googleapis.com/')) return route.fulfill({ contentType: 'text/css', body: '' });
    return route.abort();
  });
  await page.goto(`${origin}/`);
  return errors;
};

const withCases = (html: string, script: string) =>
  html
    .replace(`<script src="${cdn}ods.js"></script>`, `<script src="${cdn}ods.js"></script>\n<script src="${cdn}ods-cases.js"></script>`)
    .replace(/<script>\n[\s\S]*<\/script>\n<\/body>/, `<script>\n${script}\n</script>\n</body>`);

test.describe('Browser bundle', () => {
  test('the starter page from get_browser_setup renders and reacts to a press', async ({ page }) => {
    const errors = await open(page, starterPage());
    await expect(page.getByRole('heading', { level: 1, name: 'Hello' })).toBeVisible();
    await page.getByRole('button', { name: 'Press' }).click();
    await expect(page.getByText('Pressed 1 times.')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('every part named by list_parts is on window.OneSlash', async ({ page }) => {
    await open(page, starterPage());
    const text: string = tools.find((t: { name: string }) => t.name === 'list_parts').run({}).content[0].text;
    const names: string[] = JSON.parse(text.slice(text.indexOf('{'))).parts.map((p: { name: string }) => p.name);
    const missing = await page.evaluate((list) => list.filter((n) => (window as unknown as { OneSlash: Record<string, unknown> }).OneSlash[n] === undefined), names);
    expect(missing).toEqual([]);
  });

  test('the page follows the dark setting, and each theme has its own accent', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page, starterPage('forest'));
    await expect(page.locator('html')).toHaveClass(/dark/);
    const read = () => page.evaluate(() => [getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector('button')!).backgroundColor]);
    const [darkBackground, forestAccent] = await read();
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    const [lightBackground] = await read();
    expect(darkBackground).not.toBe(lightBackground);
    await page.unrouteAll();
    await open(page, starterPage('default'));
    const [, defaultAccent] = await read();
    expect(forestAccent).not.toBe(defaultAccent);
  });

  test('a shipped example works: Archive, then Undo', async ({ page }) => {
    const script = "  const { createRoot, html, cases } = OneSlash;\n  createRoot(document.getElementById('root')).render(html`<${cases['undo-action/in-the-row']} />`);";
    const errors = await open(page, withCases(starterPage(), script));
    await page.getByRole('button', { name: 'Archive Hiring plan' }).click();
    await expect(page.getByRole('button', { name: 'Undo archiving Hiring plan' })).toBeFocused();
    await page.getByRole('button', { name: 'Undo archiving Hiring plan' }).click();
    await expect(page.getByRole('button', { name: 'Archive Hiring plan' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('every shipped example mounts without an error', async ({ page }) => {
    test.setTimeout(180000);
    const script = "  window.mountCase = (key) => {\n    const el = document.createElement('div');\n    document.body.append(el);\n    const root = OneSlash.createRoot(el);\n    root.render(OneSlash.html`<${OneSlash.cases[key]} />`);\n    return new Promise((done) => setTimeout(() => { const empty = el.childElementCount === 0 && document.body.childElementCount <= 3; root.unmount(); el.remove(); done(empty); }, 30));\n  };";
    const errors = await open(page, withCases(starterPage(), script));
    const { cases } = JSON.parse(fs.readFileSync(path.join(root, 'dist', 'cases.json'), 'utf8'));
    const keys: string[] = cases.flatMap((c: { id: string; options?: { id: string }[] }) => (c.options || []).map((o) => `${c.id}/${o.id}`));
    expect(await page.evaluate(() => Object.keys((window as unknown as { OneSlash: { cases: object } }).OneSlash.cases).length)).toBe(keys.length);
    const failed: string[] = [];
    for (const key of keys) {
      const before = errors.length;
      await page.evaluate((k) => (window as unknown as { mountCase: (k: string) => Promise<boolean> }).mountCase(k), key);
      if (errors.length > before) failed.push(`${key}: ${errors[before].slice(0, 160)}`);
    }
    expect(failed).toEqual([]);
  });
});
