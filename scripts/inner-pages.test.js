// Site sections batch 5 (inner pages). Released markup comes from scripts/fixtures/inner-pages-2.42.1.json.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist, htmlWhenReady } = require('./compile-dist');
const { cardCases, pageShellCases, onThisPageCases, tableCases } = require('./fixtures/inner-pages-props');
const fixture = require('./fixtures/inner-pages-2.42.1.json');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;

const check = async (group, cases, arg) => {
  assert.equal(cases.length, Object.keys(fixture[group]).length);
  for (const [name, make] of cases) assert.equal(await htmlWhenReady(make(arg)), fixture[group][name], name);
};

test('Card renders as in 2.42.1 without the new props', () => check('card', cardCases, load('card')));
test('PageShell renders as in 2.42.1 without the new props', () => check('pageShell', pageShellCases, load('pageShell')));
test('OnThisPage renders as in 2.42.1 without the new props', () => check('onThisPage', onThisPageCases, load('onThisPage')));
test('TableCell and TableHeaderCell render as in 2.42.1 without the new props', () =>
  check('table', tableCases, {
    TableContainer: load('tableContainer'),
    TableHeader: load('tableHeader'),
    TableRow: load('tableRow'),
    TableHeaderCell: load('tableHeaderCell'),
    TableCell: load('tableCell'),
  }));
