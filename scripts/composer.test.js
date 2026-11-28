// Composer's pure helpers and the auto-grow it shares with Textarea, from the compiled dist/internal/.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');

const { shouldSubmit, isComposing } = require(path.join(dist, 'internal', 'composer.js'));
const { fitHeight } = require(path.join(dist, 'internal', 'autoGrow.js'));

const enter = {
  key: 'Enter', shiftKey: false, metaKey: false, ctrlKey: false, isComposing: false,
  canSubmit: true, disabled: false, sending: false, submitOnEnter: true,
};

test('Enter with something to send submits', () => {
  assert.equal(shouldSubmit(enter), true);
});

test('Shift+Enter adds a line, it does not submit', () => {
  assert.equal(shouldSubmit({ ...enter, shiftKey: true }), false);
});

test('Enter while an input method is composing does not submit, with any modifier', () => {
  assert.equal(shouldSubmit({ ...enter, isComposing: true }), false);
  assert.equal(shouldSubmit({ ...enter, isComposing: true, metaKey: true }), false);
});

test('nothing to send (canSubmit false) does not submit', () => {
  assert.equal(shouldSubmit({ ...enter, canSubmit: false }), false);
  assert.equal(shouldSubmit({ ...enter, canSubmit: false, ctrlKey: true }), false);
});

test('disabled or sending does not submit, even with canSubmit', () => {
  assert.equal(shouldSubmit({ ...enter, disabled: true }), false);
  assert.equal(shouldSubmit({ ...enter, sending: true }), false);
  assert.equal(shouldSubmit({ ...enter, sending: true, metaKey: true }), false);
});

test('another key does not submit', () => {
  for (const key of ['a', 'Tab', 'Escape', 'ArrowUp', 'Process']) assert.equal(shouldSubmit({ ...enter, key }), false, key);
  assert.equal(shouldSubmit({ ...enter, key: 'a', metaKey: true }), false);
});

test('submitOnEnter: the key table', () => {
  // [submitOnEnter, shiftKey, metaKey, ctrlKey] -> submits
  const table = [
    [true, false, false, false, true], // Enter
    [true, true, false, false, false], // Shift+Enter adds a line
    [true, false, true, false, true], // Cmd+Enter
    [true, false, false, true, true], // Ctrl+Enter
    [false, false, false, false, false], // Enter adds a line
    [false, true, false, false, false], // Shift+Enter adds a line
    [false, false, true, false, true], // Cmd+Enter
    [false, false, false, true, true], // Ctrl+Enter
    [false, true, true, false, true], // Cmd+Shift+Enter
  ];
  for (const [submitOnEnter, shiftKey, metaKey, ctrlKey, expected] of table) {
    assert.equal(shouldSubmit({ ...enter, submitOnEnter, shiftKey, metaKey, ctrlKey }), expected, JSON.stringify({ submitOnEnter, shiftKey, metaKey, ctrlKey }));
  }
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
