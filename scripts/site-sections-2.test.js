// Site sections batch 2: openers (Heading sizes, and the parts later tasks add).
// Released markup comes from scripts/fixtures/opener-parts-2.39.0.json. `h` makes elements, `html` renders them to markup.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const Heading = require(path.join(dist, 'components', 'heading.jsx')).default;
const { headingCases } = require('./fixtures/opener-parts-props');
const fixture = require('./fixtures/opener-parts-2.39.0.json');
const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);

// Heading: sizes h1 to h3
test('Heading size h1, h2, h3 set text-h1, text-h2, text-h3', () => {
  for (const size of ['h1', 'h2', 'h3']) {
    assert.match(html(h(Heading, { size }, 'Acme')), new RegExp(`class="text-${size} `), size);
  }
});

test('Heading released sizes are unchanged', () => {
  for (const [name, props] of headingCases) {
    assert.equal(html(h(Heading, props())), fixture.heading[name], name);
  }
});

// RiseLines and Pill (internal helpers)
const { RiseLines } = require(path.join(dist, 'internal', 'riseLines.jsx'));
const { Pill } = require(path.join(dist, 'internal', 'pill.jsx'));
const twoLines = ['Less noise.', 'More living.'];

test('RiseLines joins lines with a space so the heading reads as one sentence', () => {
  const markup = html(h('h1', null, h(RiseLines, { lines: twoLines, motion: 'rise' })));
  assert.equal(markup.replace(/<[^>]*>/g, ''), 'Less noise. More living.');
  assert.equal((markup.match(/<span class="block overflow-clip">/g) || []).length, 2);
});

test('RiseLines server markup hides nothing', () => {
  const markup = html(h(RiseLines, { lines: twoLines, motion: 'rise' }));
  assert.doesNotMatch(markup, /(^|[\s"])opacity-0|\sdata-rise-pending/);
  assert.doesNotMatch(markup, /(^|[\s"])translate-y-full/);
});

test('RiseLines with motion none keeps the author\'s line breaks', () => {
  const markup = html(h('h1', null, h(RiseLines, { lines: twoLines, motion: 'none' })));
  assert.equal(markup, '<h1>Less noise.<br/>More living.</h1>');
});

test('RiseLines with a plain string renders the text as given', () => {
  assert.equal(html(h('h1', null, h(RiseLines, { lines: 'Less noise.', motion: 'rise' }))), '<h1>Less noise.</h1>');
});

test('Pill with href is a link with the focus ring and an arrow, without href a span', () => {
  const link = html(h(Pill, { href: '/docs' }, 'New'));
  assert.match(link, /^<a class="[^"]*focus-visible:outline-2[^"]*" href="\/docs">/);
  assert.match(link, /<svg/);
  const span = html(h(Pill, null, 'New'));
  assert.match(span, /^<span class="inline-flex items-center rounded-full border border-misc-divider px-3 py-1 text-caption text-fg-primary">New<\/span>$/);
});
