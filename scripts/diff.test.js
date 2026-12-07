// The pure helper behind Diff: a line-based diff with line numbers.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');

const { diffLines, diffWords, tooLongToDiff, MAX_DIFF_WORDS } = require(path.join(dist, 'internal', 'diff.js'));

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

test('diffWords keeps spaces as tokens, and removes before it adds', () => {
  assert.deepEqual(diffWords('the quick fox', 'the slow fox'), [
    { kind: 'same', text: 'the ' },
    { kind: 'removed', text: 'quick' },
    { kind: 'added', text: 'slow' },
    { kind: 'same', text: ' fox' },
  ]);
});

test('diffWords of equal texts is one same, and an empty side gives one removed or added', () => {
  assert.deepEqual(diffWords('a b  c', 'a b  c'), [{ kind: 'same', text: 'a b  c' }]);
  assert.deepEqual(diffWords('', 'a b'), [{ kind: 'added', text: 'a b' }]);
  assert.deepEqual(diffWords('a b', ''), [{ kind: 'removed', text: 'a b' }]);
  assert.deepEqual(diffWords('', ''), []);
});

test('diffWords marks a change at the very start and the very end, and a change in spacing only', () => {
  assert.deepEqual(diffWords('a b', 'x b y').map((w) => w.kind + ':' + w.text), ['removed:a', 'added:x', 'same: b', 'added: y']);
  assert.deepEqual(diffWords('a b', 'a  b').map((w) => w.kind + ':' + w.text), ['same:a', 'removed: ', 'added:  ', 'same:b']);
});

test('diffWords keeps newlines in the text and joins what it gives back to both texts', () => {
  const before = 'one\ntwo three';
  const after = 'one\ntwo four five';
  const out = diffWords(before, after);
  assert.equal(out.filter((w) => w.kind !== 'added').map((w) => w.text).join(''), before);
  assert.equal(out.filter((w) => w.kind !== 'removed').map((w) => w.text).join(''), after);
  assert.ok(out.every((w, i) => i === 0 || out[i - 1].kind !== w.kind));
});

test('diffWords past 2,000 tokens on either side removes all of before, then adds all of after', () => {
  assert.equal(MAX_DIFF_WORDS, 2000);
  const long = Array.from({ length: 1001 }, (_, i) => `w${i}`).join(' '); // 2,001 tokens
  assert.deepEqual(diffWords(long, 'a b'), [{ kind: 'removed', text: long }, { kind: 'added', text: 'a b' }]);
  assert.deepEqual(diffWords('a b', long), [{ kind: 'removed', text: 'a b' }, { kind: 'added', text: long }]);
  const ok = Array.from({ length: 1000 }, (_, i) => `w${i}`).join(' '); // 1,999 tokens
  assert.deepEqual(diffWords(ok, ok), [{ kind: 'same', text: ok }]);
});

test('tooLongToDiff is false at 2,000 tokens and one under, true one over, on either side, and agrees with diffWords', () => {
  // n words joined by single spaces are 2n - 1 tokens; a trailing space adds one
  const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
  const under = words(1000); // 1,999 tokens
  const at = `${under} `; // 2,000 tokens
  const over = words(1001); // 2,001 tokens
  assert.equal(tooLongToDiff(under, 'a b'), false);
  assert.equal(tooLongToDiff(at, 'a b'), false);
  assert.equal(tooLongToDiff(over, 'a b'), true);
  assert.equal(tooLongToDiff('a b', at), false);
  assert.equal(tooLongToDiff('a b', over), true);
  assert.equal(tooLongToDiff('', ''), false);
  // At the limit diffWords still matches word by word; one over it gives up
  assert.deepEqual(diffWords(at, at), [{ kind: 'same', text: at }]);
  assert.deepEqual(diffWords(over, over), [{ kind: 'removed', text: over }, { kind: 'added', text: over }]);
});

test('diffWords treats a text with no spaces as one token', () => {
  assert.deepEqual(diffWords('今日は晴れです', '今日は雨です'), [{ kind: 'removed', text: '今日は晴れです' }, { kind: 'added', text: '今日は雨です' }]);
});

test('tooLongToDiff goes out with DiffText and the package index, and the limit itself stays internal', () => {
  const fs = require('node:fs');
  const part = fs.readFileSync(path.join(dist, 'components', 'diffText.d.ts'), 'utf8');
  assert.match(part, /export \{[^}]*\btooLongToDiff\b[^}]*\} from '\.\.\/internal\/diff'/);
  assert.doesNotMatch(part, /MAX_DIFF_WORDS/);
  assert.match(fs.readFileSync(path.join(dist, 'index.d.ts'), 'utf8'), /export \* from '\.\/components\/diffText'/);
  assert.match(fs.readFileSync(path.join(dist, 'internal', 'diff.d.ts'), 'utf8'), /export declare function tooLongToDiff\(before: string, after: string\): boolean;/);
});
