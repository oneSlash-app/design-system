// Site sections batch 1 (2.39.0): RollText, SiteSection, SiteHeader and SiteFooter additions.
// Later tasks of the batch append their tests below. `h` makes elements, `html` renders them to markup.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const { RollText } = require(path.join(dist, 'internal', 'rollText.jsx'));
const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);

test('RollText says its words once and draws each letter hidden', () => {
  const out = html(h('a', { href: '/a', className: 'group' }, h(RollText, { text: 'Pricing' })));
  assert.match(out, /<span class="sr-only">Pricing<\/span>/);
  assert.equal((out.match(/data-roll-letter/g) || []).length, 7);
  assert.match(out, /<span aria-hidden="true"[^>]*>/);
});

test('RollText keeps spaces and moves only without reduced motion', () => {
  const out = html(h(RollText, { text: 'Log in' }));
  assert.match(out, /<span data-roll-letter="" style="[^"]*" class="[^"]*whitespace-pre[^"]*"> <\/span>/);
  assert.match(out, /group-hover:-translate-y-\[1\.3em\]/);
  assert.match(out, /group-focus-visible:-translate-y-\[1\.3em\]/);
  assert.match(out, /motion-reduce:transition-none/);
  assert.match(out, /motion-reduce:group-hover:translate-y-0/);
  assert.match(out, /motion-reduce:group-focus-visible:translate-y-0/);
});
