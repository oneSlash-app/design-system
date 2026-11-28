// Composer's pure helpers and the auto-grow it shares with Textarea, from the compiled dist/internal/.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');

const { shouldSubmit, isComposing } = require(path.join(dist, 'internal', 'composer.js'));
const { fitHeight } = require(path.join(dist, 'internal', 'autoGrow.js'));

const enter = { key: 'Enter', shiftKey: false, isComposing: false, value: 'Hello', disabled: false, sending: false };

test('Enter with text submits', () => {
  assert.equal(shouldSubmit(enter), true);
});

test('Shift+Enter adds a line, it does not submit', () => {
  assert.equal(shouldSubmit({ ...enter, shiftKey: true }), false);
});

test('Enter while an input method is composing does not submit', () => {
  assert.equal(shouldSubmit({ ...enter, isComposing: true }), false);
});

test('an empty or whitespace-only value does not submit', () => {
  for (const value of ['', ' ', '\n', ' \n\t ']) assert.equal(shouldSubmit({ ...enter, value }), false, JSON.stringify(value));
});

test('disabled or sending does not submit', () => {
  assert.equal(shouldSubmit({ ...enter, disabled: true }), false);
  assert.equal(shouldSubmit({ ...enter, sending: true }), false);
});

test('another key does not submit', () => {
  for (const key of ['a', 'Tab', 'Escape', 'ArrowUp', 'Process']) assert.equal(shouldSubmit({ ...enter, key }), false, key);
});

test('composing: any one sign is enough', () => {
  const none = { composing: false, nativeIsComposing: false, keyCode: 13 };
  assert.equal(isComposing(none), false);
  // Between compositionstart and compositionend
  assert.equal(isComposing({ ...none, composing: true }), true);
  // Chrome and Firefox: the Enter that ends a composition reports isComposing
  assert.equal(isComposing({ ...none, nativeIsComposing: true }), true);
  // Safari: compositionend has already fired and isComposing is false, but keyCode is 229
  assert.equal(isComposing({ ...none, keyCode: 229 }), true);
});

const box = { lineHeight: 22, paddingY: 16, borderY: 2, maxRows: 6 };

test('auto-grow starts at one line', () => {
  assert.deepEqual(fitHeight({ ...box, scrollHeight: 0 }), { height: 22 + 16 + 2, scroll: false });
  assert.deepEqual(fitHeight({ ...box, scrollHeight: 22 + 16 }), { height: 22 + 16 + 2, scroll: false });
});

test('auto-grow fits the content up to maxRows, then scrolls', () => {
  assert.deepEqual(fitHeight({ ...box, scrollHeight: 3 * 22 + 16 }), { height: 3 * 22 + 16 + 2, scroll: false });
  assert.deepEqual(fitHeight({ ...box, scrollHeight: 6 * 22 + 16 }), { height: 6 * 22 + 16 + 2, scroll: false });
  assert.deepEqual(fitHeight({ ...box, scrollHeight: 9 * 22 + 16 }), { height: 6 * 22 + 16 + 2, scroll: true });
  // No padding or border: Composer's text area
  assert.deepEqual(fitHeight({ lineHeight: 22, paddingY: 0, borderY: 0, maxRows: 2, scrollHeight: 66 }), { height: 44, scroll: true });
});
