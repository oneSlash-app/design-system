// The pure helper behind Diff: a line-based diff with line numbers.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');

const { diffLines } = require(path.join(dist, 'internal', 'diff.js'));

test('diffLines keeps same lines, and removes before it adds, with line numbers', () => {
  assert.deepEqual(diffLines('a\nb\nc', 'a\nx\nc'), [
    { kind: 'same', text: 'a', oldNumber: 1, newNumber: 1 },
    { kind: 'removed', text: 'b', oldNumber: 2 },
    { kind: 'added', text: 'x', newNumber: 2 },
    { kind: 'same', text: 'c', oldNumber: 3, newNumber: 3 },
  ]);
});

test('diffLines of equal texts gives only same lines, and an empty before gives only added lines', () => {
  assert.ok(diffLines('a\nb', 'a\nb').every((l) => l.kind === 'same'));
  assert.deepEqual(diffLines('', 'a\nb'), [
    { kind: 'added', text: 'a', newNumber: 1 },
    { kind: 'added', text: 'b', newNumber: 2 },
  ]);
  assert.deepEqual(diffLines('', ''), []);
  assert.deepEqual(diffLines('a', ''), [{ kind: 'removed', text: 'a', oldNumber: 1 }]);
});

test('diffLines matches an inserted and a deleted line in the middle of a file', () => {
  const out = diffLines('a\nb\nc\nd', 'a\nc\nd\ne');
  assert.deepEqual(out.map((l) => l.kind + ':' + l.text), ['same:a', 'removed:b', 'same:c', 'same:d', 'added:e']);
});

test('diffLines drops one trailing newline, so a text ending in a newline adds no empty line', () => {
  assert.deepEqual(diffLines('a', 'a\n'), [{ kind: 'same', text: 'a', oldNumber: 1, newNumber: 1 }]);
  assert.deepEqual(diffLines('a\nb\n', 'a\nc\n').map((l) => l.kind + ':' + l.text), ['same:a', 'removed:b', 'added:c']);
  // Only one: a second newline is an empty last line
  assert.deepEqual(diffLines('a\n', 'a\n\n').map((l) => l.kind + ':' + l.text), ['same:a', 'added:']);
  // A lone newline is one empty line
  assert.deepEqual(diffLines('', '\n'), [{ kind: 'added', text: '', newNumber: 1 }]);
});

test('diffLines reads \\r\\n and \\n line ends as the same', () => {
  assert.ok(diffLines('a\r\nb\r\n', 'a\nb\n').every((l) => l.kind === 'same'));
  assert.deepEqual(diffLines('a\r\nb', 'a\nc').map((l) => l.kind + ':' + l.text), ['same:a', 'removed:b', 'added:c']);
});

test('diffLines past 2,000 lines on either side matches nothing', () => {
  const big = Array.from({ length: 2001 }, (_, i) => `line ${i}`).join('\n');
  const out = diffLines(big, big);
  assert.equal(out.length, 4002);
  assert.equal(out.filter((l) => l.kind === 'removed').length, 2001);
  assert.equal(out.filter((l) => l.kind === 'added').length, 2001);
  assert.equal(out.some((l) => l.kind === 'same'), false);
  assert.deepEqual(out[0], { kind: 'removed', text: 'line 0', oldNumber: 1 });
  assert.deepEqual(out[4001], { kind: 'added', text: 'line 2000', newNumber: 2001 });
  // 2,000 lines is still matched
  const edge = Array.from({ length: 2000 }, (_, i) => `line ${i}`).join('\n');
  assert.ok(diffLines(edge, edge).every((l) => l.kind === 'same'));
});
