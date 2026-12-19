// Captures the 2.42.1 markup of Card, PageShell, OnThisPage and the table cells into inner-pages-2.42.1.json.
// Run once on the untouched 2.42.1 build. Do not re-run after the parts change: the fixture is the proof
// that they render the same without the new props.
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
if (require('../../package.json').version !== '2.42.1') {
  throw new Error('This fixture is of 2.42.1 markup. Do not capture it from another version.');
}
const { dist, htmlWhenReady } = require('../compile-dist');
const { cardCases, pageShellCases, onThisPageCases, tableCases } = require('./inner-pages-props');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const tableParts = () => ({
  TableContainer: load('tableContainer'),
  TableHeader: load('tableHeader'),
  TableRow: load('tableRow'),
  TableHeaderCell: load('tableHeaderCell'),
  TableCell: load('tableCell'),
});

(async () => {
  const out = { card: {}, pageShell: {}, onThisPage: {}, table: {} };
  const Card = load('card');
  const PageShell = load('pageShell');
  const OnThisPage = load('onThisPage');
  const parts = tableParts();
  for (const [name, make] of cardCases) out.card[name] = await htmlWhenReady(make(Card));
  for (const [name, make] of pageShellCases) out.pageShell[name] = await htmlWhenReady(make(PageShell));
  for (const [name, make] of onThisPageCases) out.onThisPage[name] = await htmlWhenReady(make(OnThisPage));
  for (const [name, make] of tableCases) out.table[name] = await htmlWhenReady(make(parts));
  fs.writeFileSync(path.join(__dirname, 'inner-pages-2.42.1.json'), JSON.stringify(out, null, 2) + '\n');
})();
