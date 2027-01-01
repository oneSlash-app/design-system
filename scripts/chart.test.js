// The pure helpers behind BarChart and LineChart: ticks, x labels, keys, the line path and the number text.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');

const { niceTicks, labelEvery, nextPoint, linePath, axisText, exactText, seriesReadout, stackDays, stackReadout } = require(path.join(dist, 'internal', 'chart.js'));

test('niceTicks starts at 0 and covers the max in 3 to 5 round steps', () => {
  assert.deepEqual(niceTicks(72), [0, 20, 40, 60, 80]);
  assert.deepEqual(niceTicks(1_234_567), [0, 500000, 1000000, 1500000]);
  assert.deepEqual(niceTicks(0), [0, 1]);
  assert.deepEqual(niceTicks(-5), [0, 1]);
  assert.deepEqual(niceTicks(NaN), [0, 1]);
  assert.deepEqual(niceTicks(3), [0, 1, 2, 3]);
  assert.deepEqual(niceTicks(10), [0, 2.5, 5, 7.5, 10]);
  assert.deepEqual(niceTicks(0.3), [0, 0.1, 0.2, 0.3]);
  for (const max of [1, 2, 7, 9.99, 18.4, 41, 99, 100, 101, 999, 12_400, 3_500_000]) {
    const ticks = niceTicks(max);
    assert.equal(ticks[0], 0, String(max));
    assert.ok(ticks.length >= 3 && ticks.length <= 5, `${max}: ${ticks}`);
    assert.ok(ticks.at(-1) >= max, `${max}: ${ticks}`);
    const step = ticks[1];
    const mantissa = step / 10 ** Math.floor(Math.log10(step));
    assert.ok([1, 2, 2.5, 5].some((m) => Math.abs(m - mantissa) < 1e-9), `${max}: step ${step}`);
    ticks.forEach((t, i) => assert.ok(Math.abs(t - i * step) < 1e-9, `${max}: ${ticks}`));
  }
});

test('niceTicks with integer never gives a count a fractional tick', () => {
  assert.deepEqual(niceTicks(1, 4, { integer: true }), [0, 1]);
  assert.deepEqual(niceTicks(2, 4, { integer: true }), [0, 1, 2]);
  assert.deepEqual(niceTicks(3, 4, { integer: true }), [0, 1, 2, 3]);
  assert.deepEqual(niceTicks(9, 4, { integer: true }), [0, 5, 10]);
  assert.deepEqual(niceTicks(10, 4, { integer: true }), [0, 5, 10]);
  assert.deepEqual(niceTicks(7, 4, { integer: true }), [0, 2, 4, 6, 8]);
  assert.deepEqual(niceTicks(72, 4, { integer: true }), [0, 20, 40, 60, 80]);
  assert.deepEqual(niceTicks(0, 4, { integer: true }), [0, 1]);
  for (let max = 1; max <= 2000; max++) {
    const ticks = niceTicks(max, 4, { integer: true });
    assert.ok(ticks.every(Number.isInteger), `${max}: ${ticks}`);
    assert.ok(ticks.at(-1) >= max, `${max}: ${ticks}`);
    assert.ok(ticks.length <= 5 && (ticks.length >= 3 || max === 1), `${max}: ${ticks}`);
  }
  // Money may still step in fractions
  assert.deepEqual(niceTicks(10), [0, 2.5, 5, 7.5, 10]);
});

test('labelEvery keeps first and last and at most six labels', () => {
  const thirty = labelEvery(30);
  assert.equal(thirty.length, 6);
  assert.equal(thirty[0], 0);
  assert.equal(thirty.at(-1), 29);
  assert.deepEqual(thirty, [0, 5, 10, 15, 20, 29]);
  assert.deepEqual(labelEvery(5), [0, 1, 2, 3, 4]);
  assert.deepEqual(labelEvery(7), [0, 2, 4, 6]);
  // The last is kept and its neighbour dropped when they would touch
  assert.deepEqual(labelEvery(8), [0, 2, 4, 7]);
  assert.deepEqual(labelEvery(1), [0]);
  assert.deepEqual(labelEvery(0), []);
  for (let n = 1; n <= 120; n++) {
    const ids = labelEvery(n);
    assert.ok(ids.length <= 6, `${n}: ${ids}`);
    assert.equal(ids[0], 0);
    assert.equal(ids.at(-1), n - 1);
  }
});

test('labelEvery with four labels spaces thirty points 8 apart', () => {
  assert.deepEqual(labelEvery(30, 4), [0, 8, 16, 29]);
});

test('nextPoint moves without wrapping', () => {
  assert.equal(nextPoint('ArrowRight', 2, 7), 3);
  assert.equal(nextPoint('ArrowLeft', 2, 7), 1);
  assert.equal(nextPoint('ArrowRight', 6, 7), 6);
  assert.equal(nextPoint('ArrowLeft', 0, 7), 0);
  assert.equal(nextPoint('Home', 4, 7), 0);
  assert.equal(nextPoint('End', 1, 7), 6);
  assert.equal(nextPoint('ArrowUp', 3, 7), 3);
  assert.equal(nextPoint('a', 3, 7), 3);
  // -1 is no point yet: Right starts at the first, Left at the last
  assert.equal(nextPoint('ArrowRight', -1, 7), 0);
  assert.equal(nextPoint('ArrowLeft', -1, 7), 6);
  assert.equal(nextPoint('Tab', -1, 7), -1);
});

test('linePath breaks at a null', () => {
  const d = linePath([1, null, 3], 4);
  assert.equal((d.match(/M/g) || []).length, 2);
  assert.equal(d, 'M0 75M100 25');
  assert.equal(linePath([0, 2, 4], 4), 'M0 100L50 50L100 0');
  assert.equal(linePath([null, null], 4), '');
  // Below 0 is drawn on the axis, never under the plot
  assert.equal(linePath([-3, 2, 4], 4), 'M0 100L50 50L100 0');
  // One point sits in the middle, as one bar does
  assert.equal(linePath([5], 10), 'M50 50');
  assert.equal(linePath([1, 2, 3, 3], 3), 'M0 66.67L33.33 33.33L66.67 0L100 0');
});

test('axisText is compact from 10,000 and exactText is exact with its unit', () => {
  assert.equal(axisText(1_234_567, 'count'), '1.2M');
  assert.equal(axisText(12_400, 'count'), '12.4K');
  assert.equal(axisText(9_999, 'count'), '9,999');
  assert.equal(axisText(0, 'count'), '0');
  assert.equal(axisText(20, 'money'), '$20.00');
  assert.equal(axisText(12_400, 'money'), '$12.4K');
  assert.equal(exactText(1_234_567, 'count', 'comments'), '1,234,567 comments');
  assert.equal(exactText(18.4, 'money'), '$18.40');
  assert.equal(exactText(0, 'count', 'comments'), '0 comments');
  assert.equal(exactText(58, 'count'), '58');
  assert.equal(exactText(null, 'count', 'comments'), 'No data');
  assert.equal(exactText(null, 'money'), 'No data');
});

test('seriesReadout reads No data for a gap, with a unit or a value that is not a number', () => {
  assert.equal(seriesReadout('Nov 14', [{ name: 'opened', value: null }, { name: 'done', value: null }], 'count', 'tasks'), 'Nov 14: No data');
  assert.equal(seriesReadout('Nov 14', [{ name: 'opened', value: NaN }, { name: 'done', value: Infinity }]), 'Nov 14: No data');
  assert.equal(seriesReadout('Nov 14', [{ name: 'opened', value: 58 }, { name: 'done', value: NaN }], 'count', 'tasks'), 'Nov 14: 58 tasks opened, No data for done');
  // A value below 0 keeps its value in words
  assert.equal(seriesReadout('Nov 14', [{ name: 'in', value: -3 }]), 'Nov 14: -3 in');
});

test('stackDays sums complete days only', () => {
  const s = stackDays(3, [{ values: [30, 5, -2] }, { values: [18, null, 6] }]);
  assert.deepEqual(s.days.map((d) => d.total), [48, null, 4]);
  assert.deepEqual(s.days.map((d) => d.height), [48, 0, 6]);
  assert.deepEqual(s.totals, [28, 24]);
  assert.equal(s.total, 52);
  assert.equal(s.gaps, true);
});

test('stackDays reads a short array as missing, and no complete day as no total', () => {
  const s = stackDays(2, [{ values: [1] }, { values: [NaN, 2] }]);
  assert.deepEqual(s.days.map((d) => d.values), [[1, null], [null, 2]]);
  assert.deepEqual(s.totals, [null, null]);
  assert.equal(s.total, null);
});

test('stackReadout gives the total and then each source', () => {
  const parts = [{ name: 'Figma', value: 30 }, { name: 'Jira', value: 28 }];
  assert.equal(stackReadout('Nov 14', parts, 'count', 'comments'), 'Nov 14: 58 comments. Figma 30, Jira 28.');
  assert.equal(stackReadout('Nov 14', [parts[0], { name: 'Jira', value: null }], 'count', 'comments'), 'Nov 14: Figma 30, No data for Jira.');
  assert.equal(stackReadout('Nov 14', [{ name: 'Figma', value: null }, { name: 'Jira', value: null }]), 'Nov 14: No data');
  assert.equal(stackReadout('Nov 14', [{ name: 'OpenAI', value: 10 }, { name: 'Google', value: 8.4 }], 'money'), 'Nov 14: $18.40. OpenAI $10.00, Google $8.40.');
});
