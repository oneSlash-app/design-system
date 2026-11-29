// The pure date maths behind DateField and Calendar, on ISO day strings. `npm run test:dates` runs
// this file again under two time zones with daylight-saving changes, so local time can never move a day.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');

const { parseTyped, shortYear, readTyped, toTyped, formatLong, addDays, addMonths, compare, todayIso, monthGrid } = require(path.join(dist, 'internal', 'date.js'));

test('parseTyped accepts three forms and rejects days that do not exist', () => {
  assert.equal(parseTyped('11/16/2026'), '2026-11-16');
  assert.equal(parseTyped('1/5/2026'), '2026-01-05');
  assert.equal(parseTyped('2026-11-16'), '2026-11-16');
  assert.equal(parseTyped(' 11/16/2026 '), '2026-11-16');
  assert.equal(parseTyped('2/29/2028'), '2028-02-29');
  for (const bad of ['02/30/2026', '2/29/2027', '11/16/26', 'tomorrow', '13/01/2026', '00/10/2026', '11/00/2026', '4/31/2026', '2/29/1900', '', '2026-11-16T00:00']) {
    assert.equal(parseTyped(bad), null, bad);
  }
  assert.equal(parseTyped('2/29/2000'), '2000-02-29');
});

test('formatLong and toTyped', () => {
  assert.equal(formatLong('2026-11-16'), 'Nov 16, 2026');
  assert.equal(formatLong('2026-01-05'), 'Jan 5, 2026');
  assert.equal(toTyped('2026-11-16'), '11/16/2026');
  assert.equal(toTyped('2026-01-05'), '01/05/2026');
});

test('addMonths clamps Jan 31 to Feb 28', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2026-03-31', -1), '2026-02-28');
  assert.equal(addMonths('2026-11-16', 2), '2027-01-16');
  assert.equal(addMonths('2026-11-16', -12), '2025-11-16');
  assert.equal(addMonths('2028-02-29', 12), '2029-02-28');
});

test('monthGrid for Nov 2026 starts on Sunday Nov 1 and has 5 weeks', () => {
  const grid = monthGrid('2026-11-16');
  assert.equal(grid.length, 5);
  assert.ok(grid.every((week) => week.length === 7));
  assert.equal(grid[0][0], '2026-11-01');
  assert.equal(grid[4][1], '2026-11-30');
  assert.deepEqual(grid[4].slice(2), [null, null, null, null, null]);
  // Feb 2026 starts on a Sunday and fills exactly four weeks; Aug 2026 starts on a Saturday and needs six
  assert.equal(monthGrid('2026-02-10').length, 4);
  const aug = monthGrid('2026-08-01');
  assert.equal(aug.length, 6);
  assert.deepEqual(aug[0], [null, null, null, null, null, null, '2026-08-01']);
  assert.equal(aug[5][1], '2026-08-31');
});

test('addDays crosses daylight-saving changes', () => {
  assert.equal(addDays('2026-03-01', 7), '2026-03-08');
  assert.equal(addDays('2026-11-01', 1), '2026-11-02');
  // Auckland changes on Apr 5 and Sep 27, 2026; New York on Mar 8 and Nov 1
  assert.equal(addDays('2026-04-04', 1), '2026-04-05');
  assert.equal(addDays('2026-04-05', 1), '2026-04-06');
  assert.equal(addDays('2026-09-26', 2), '2026-09-28');
  assert.equal(addDays('2026-03-08', -1), '2026-03-07');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});

test('compare orders ISO days', () => {
  assert.equal(compare('2026-11-15', '2026-11-16'), -1);
  assert.equal(compare('2026-11-16', '2026-11-16'), 0);
  assert.equal(compare('2027-01-01', '2026-12-31'), 1);
});

test('todayIso is the local date, also just before midnight', () => {
  const RealDate = Date;
  // 23:59 local on Nov 16, 2026: in UTC it may already be Nov 17 (New York) or still Nov 16 (Auckland)
  const late = new RealDate(2026, 10, 16, 23, 59, 30);
  const early = new RealDate(2026, 10, 16, 0, 0, 30);
  try {
    for (const at of [late, early]) {
      global.Date = class extends RealDate {
        constructor(...args) { if (args.length) super(...args); else super(at.getTime()); }
        static now() { return at.getTime(); }
      };
      assert.equal(todayIso(), '2026-11-16');
    }
  } finally {
    global.Date = RealDate;
  }
});

test('a year must have four digits', () => {
  for (const bad of ['11/16/26', '11/16/6', '11/16/202', '11/16/0050', '0050-01-01']) assert.equal(parseTyped(bad), null, bad);
  for (const short of ['11/16/26', '1/5/6', '11/16/202', ' 11/16/26 ']) assert.equal(shortYear(short), true, short);
  for (const other of ['11/16/2026', '02/30/2026', 'tomorrow', '11/16', '11/16/20266', '']) assert.equal(shortYear(other), false, other);
});

test('readTyped tells an empty field from a date typed wrong', () => {
  // Empty, or only spaces: no day and no error, so an optional date means "none"
  assert.deepEqual(readTyped(''), { value: '', text: '', error: null });
  assert.deepEqual(readTyped('   '), { value: '', text: '', error: null });
  // Typed but not a real date: no day, and the reason
  assert.deepEqual(readTyped('02/30/2026'), { value: '', text: '02/30/2026', error: 'Enter a real date as MM/DD/YYYY.' });
  assert.deepEqual(readTyped('tomorrow'), { value: '', text: 'tomorrow', error: 'Enter a real date as MM/DD/YYYY.' });
  assert.deepEqual(readTyped('11/16/26'), { value: '', text: '11/16/26', error: 'Enter the year in four digits, like 2026.' });
  // A real date: the ISO day, the text in MM/DD/YYYY, no error
  assert.deepEqual(readTyped('1/5/2027'), { value: '2027-01-05', text: '01/05/2027', error: null });
  // Out of range: no day, and the limit in words
  assert.deepEqual(readTyped('11/15/2026', '2026-11-16'), { value: '', text: '11/15/2026', error: 'Choose Nov 16, 2026 or later.' });
  assert.deepEqual(readTyped('11/17/2026', undefined, '2026-11-16'), { value: '', text: '11/17/2026', error: 'Choose Nov 16, 2026 or earlier.' });
  assert.deepEqual(readTyped('11/16/2026', '2026-11-16', '2026-11-16'), { value: '2026-11-16', text: '11/16/2026', error: null });
});
