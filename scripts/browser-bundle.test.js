// dist/browser/ and the MCP tool that tells a page how to load it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tools, badArgs, pkg } = require('../mcp/tools');

const browser = path.join(__dirname, '..', 'dist', 'browser');
const setup = tools.find((t) => t.name === 'get_browser_setup');
const textOf = (args) => setup.run(args).content[0].text;
const THEMES = ['default', 'forest', 'clay', 'indigo', 'wine'];

test('the build writes the two scripts and one stylesheet per theme, and nothing else', () => {
  assert.deepEqual(fs.readdirSync(browser).sort(), ['ods-cases.js', ...THEMES.map((t) => `ods-${t}.css`), 'ods.js'].sort());
});

test('the scripts are safe inside a script tag and name no path of the build machine', () => {
  for (const file of ['ods.js', 'ods-cases.js']) {
    const js = fs.readFileSync(path.join(browser, file), 'utf8');
    assert.doesNotMatch(js, /<\/script/i, file);
    assert.ok(!js.includes(path.join(__dirname, '..')), file);
  }
});

test('ods-cases.js holds every example of every design case', () => {
  const js = fs.readFileSync(path.join(browser, 'ods-cases.js'), 'utf8');
  const { cases } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dist', 'cases.json'), 'utf8'));
  for (const c of cases) for (const o of c.options || []) assert.ok(js.includes(`"${c.id}/${o.id}"`), `${c.id}/${o.id}`);
});

test('each stylesheet follows the light or dark setting and carries its theme', () => {
  const sheets = THEMES.map((t) => fs.readFileSync(path.join(browser, `ods-${t}.css`), 'utf8'));
  for (const css of sheets) {
    assert.match(css, /prefers-color-scheme:\s*dark/);
    assert.match(css, /--os-color-background-default/);
  }
  assert.equal(new Set(sheets).size, THEMES.length, 'the five themes differ');
});

test('get_browser_setup gives tags for the installed version that point at files the build wrote', () => {
  for (const theme of THEMES) {
    const text = textOf({ theme });
    const urls = [...text.matchAll(/https:\/\/cdn\.jsdelivr\.net\/npm\/[^"\s]+/g)].map((m) => m[0]);
    assert.ok(urls.length >= 3, theme);
    for (const url of urls) {
      const prefix = `https://cdn.jsdelivr.net/npm/${pkg.name}@${pkg.version}/dist/browser/`;
      assert.ok(url.startsWith(prefix), url);
      assert.ok(fs.existsSync(path.join(browser, url.slice(prefix.length))), url);
    }
    assert.ok(text.includes(`ods-${theme}.css`), theme);
  }
});

test('get_browser_setup uses the default theme when none is given and refuses an unknown one', () => {
  assert.ok(textOf({}).includes('ods-default.css'));
  const bad = setup.run({ theme: 'neon' });
  assert.equal(bad.isError, true);
  assert.match(bad.content[0].text, /Unknown theme "neon"/);
  assert.equal(badArgs(setup, { colour: 'x' }), 'Unknown argument "colour". Allowed: theme.');
});

test('the starter page is one HTML document that loads the script before it uses OneSlash', () => {
  const text = textOf({});
  const page = text.slice(text.lastIndexOf('<!DOCTYPE html>'), text.lastIndexOf('</html>') + 7);
  assert.ok(page.startsWith('<!DOCTYPE html>'));
  assert.ok(page.indexOf('/ods.js"></script>') < page.indexOf('= OneSlash;'));
  assert.doesNotMatch(text, /—/);
});
