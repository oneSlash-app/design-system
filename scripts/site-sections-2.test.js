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
