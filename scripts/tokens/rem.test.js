const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const tokens = require('../../designTokens.js');
const { toRem } = require('./rem');
const { emitPreset } = require('./emit-preset');
const { emitTypographyV4 } = require('./emit-v4');

test('toRem divides by 16, keeps zero and refuses other units', () => {
  assert.equal(toRem('16px'), '1rem');
  assert.equal(toRem('115px'), '7.1875rem');
  assert.equal(toRem('-1.5px'), '-0.09375rem');
  assert.equal(toRem('0px'), '0px');
  assert.throws(() => toRem('1em'), /not a px value/);
});

test('no web text style is fixed in px', () => {
  assert.doesNotMatch(emitTypographyV4(tokens), /[1-9]\d*(\.\d+)?px/);
  const m = { exports: {} };
  new Function('module', emitPreset(tokens))(m);
  const { fontSize, lineHeight, letterSpacing } = m.exports.theme.extend;
  assert.doesNotMatch(JSON.stringify([fontSize, lineHeight, letterSpacing]), /[1-9]\d*(\.\d+)?px/);
});

test('no component fixes a line height or a text size in px', () => {
  for (const dir of ['components', 'internal']) {
    const root = path.join(__dirname, '../..', dir);
    for (const f of fs.readdirSync(root).filter((name) => /\.tsx?$/.test(name))) {
      assert.doesNotMatch(fs.readFileSync(path.join(root, f), 'utf8'), /(leading|text)-\[[\d.]+px\]/, f);
    }
  }
});
