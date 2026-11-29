// The pure picking behind OnThisPage: which heading is current.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');

const { isAtBottom, pickCurrent, hashId } = require(path.join(dist, 'internal', 'scrollSpy.js'));

test('the current item is the last heading at or above the offset', () => {
  assert.equal(pickCurrent([-300, -20, 40, 400], 40, false), 2);
  assert.equal(pickCurrent([-300, -20, 41, 400], 40, false), 1);
  assert.equal(pickCurrent([-10, 500, 900], 40, false), 0);
});

test('above every heading the first item is current', () => {
  assert.equal(pickCurrent([200, 600, 900], 40, false), 0);
});

test('a heading that is not on the page is skipped; none at all gives -1', () => {
  assert.equal(pickCurrent([null, 10, null], 40, false), 1);
  assert.equal(pickCurrent([null, 200], 40, false), 1);
  assert.equal(pickCurrent([null, null], 40, false), -1);
  assert.equal(pickCurrent([], 40, false), -1);
});

test('a last section shorter than the window: the last item at the bottom, not before', () => {
  // The last heading sits 300px below the offset and can never scroll up to it
  const tops = [-900, -400, 120, 300];
  assert.equal(pickCurrent(tops, 40, false), 1);
  assert.equal(pickCurrent(tops, 40, true), 3);
});

test('at the bottom skips headings that are not on the page', () => {
  assert.equal(pickCurrent([-50, 100, null], 40, true), 1);
});

test('isAtBottom: within 2px of the end; a page that does not scroll is never at its end', () => {
  assert.equal(isAtBottom({ scrollTop: 1200, clientHeight: 800, scrollHeight: 2000 }), true);
  assert.equal(isAtBottom({ scrollTop: 1198, clientHeight: 800, scrollHeight: 2000 }), true);
  assert.equal(isAtBottom({ scrollTop: 1197, clientHeight: 800, scrollHeight: 2000 }), false);
  assert.equal(isAtBottom({ scrollTop: 0, clientHeight: 800, scrollHeight: 800 }), false);
  assert.equal(isAtBottom({ scrollTop: 0, clientHeight: 800, scrollHeight: 801 }), false);
});

test('hashId: the id a #hash names, when it is an item', () => {
  const ids = ['intro', 'set-up', 'a b'];
  assert.equal(hashId('#set-up', ids), 'set-up');
  assert.equal(hashId('#a%20b', ids), 'a b');
  assert.equal(hashId('#missing', ids), null);
  assert.equal(hashId('', ids), null);
  assert.equal(hashId('#', ids), null);
  assert.equal(hashId('#%E0%A4%A', ids), null);
});
