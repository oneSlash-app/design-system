// The pure helper behind drag to reorder: moving one item in a list.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');

const { moveItem, ITEM_DRAG_TYPE } = require(path.join(dist, 'internal', 'reorder.js'));

test('moveItem moves an item later and earlier', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 1, 2), ['a', 'c', 'b']);
});

test('moveItem clamps the place to the list', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, -1), ['c', 'a', 'b']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, 9), ['b', 'c', 'a']);
});

test('moveItem returns a new, unchanged list for a place that is not in the list', () => {
  const items = ['a', 'b'];
  const same = moveItem(items, 5, 0);
  assert.deepEqual(same, ['a', 'b']);
  assert.notEqual(same, items);
  assert.deepEqual(moveItem(items, -1, 0), ['a', 'b']);
  assert.deepEqual(moveItem(items, 1, 1), ['a', 'b']);
});

test('moveItem does not change the list it is given', () => {
  const items = Object.freeze(['a', 'b', 'c']);
  assert.deepEqual(moveItem(items, 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(items, ['a', 'b', 'c']);
});

test('the drag type is the one a drop target reads', () => {
  assert.equal(ITEM_DRAG_TYPE, 'application/x-ods-item');
});
