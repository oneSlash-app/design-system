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

const React = require('react');
const h = React.createElement;
const html = (props) => htmlWhenReady(h(load('card'), { picture: h('img', { src: 'a.png', alt: '' }), title: 'Newest post', body: 'Words.', href: '/post', ...props }));

test('Card start sets the picture beside the words from md', async () => {
  const out = await html({ picturePlacement: 'start', headingLevel: 2 });
  const article = out.match(/<article class="([^"]*)"/)[1];
  assert.match(article, /\bmd:grid\b/);
  assert.match(article, /\bmd:grid-cols-2\b/);
  assert.match(out, /<h2 class="text-h4 /);
  assert.match(out, /<p class="[^"]*text-body1/);
  assert.ok(out.indexOf('<img') < out.indexOf('Newest post'));
  assert.equal((out.match(/<a [^>]*href=/g) || []).length, 1);
});

test('Card start keeps label, tag, checks, number and external in the second column', async () => {
  const out = await html({ picturePlacement: 'start', number: 1, label: 'News', tag: h('span', null, 'Pro'), checks: ['One'], external: true });
  assert.ok(out.includes('<img') && out.indexOf('<img') < out.indexOf('01'));
  for (const s of ['01', 'News', 'Pro', 'One', 'opens in a new tab']) assert.ok(out.includes(s), s);
  assert.match(out, /target="_blank"/);
});

test('Card start without a picture is one column', async () => {
  const out = await htmlWhenReady(h(load('card'), { picturePlacement: 'start', title: 'Newest post' }));
  assert.doesNotMatch(out, /md:grid/);
});
