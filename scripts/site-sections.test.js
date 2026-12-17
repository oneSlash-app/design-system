// Site sections batch 1 (2.39.0): RollText, SiteSection, SiteHeader and SiteFooter additions.
// Later tasks of the batch append their tests below. `h` makes elements, `html` renders them to markup.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist, htmlWhenReady } = require('./compile-dist');

const { RollText } = require(path.join(dist, 'internal', 'rollText.jsx'));
const SiteHeader = require(path.join(dist, 'components', 'siteHeader.jsx')).default;
const { headerCases } = require('./fixtures/site-parts-props');
const fixture = require('./fixtures/site-parts-2.38.0.json');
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

// SiteHeader: surface, linksAlign, linkMotion
const headerFull = headerCases.find(([name]) => name === 'full')[1]();

test('SiteHeader without the new props matches 2.38.0 byte for byte', async () => {
  for (const [name, props] of headerCases) {
    assert.equal(await htmlWhenReady(h(SiteHeader, props())), fixture.siteHeader[name], name);
  }
});

test('SiteHeader glass is see-through page color with blur and a hairline', () => {
  const out = html(h(SiteHeader, { ...headerFull, surface: 'glass' }));
  assert.match(out, /<header[^>]*class="[^"]*bg-background-default\/80[^"]*backdrop-blur-md[^"]*border-b/);
});

test('SiteHeader clear has no bar color and no hairline', () => {
  const header = html(h(SiteHeader, { ...headerFull, surface: 'clear' })).match(/<header[^>]*>/)[0];
  assert.doesNotMatch(header, /bg-background-default|border-b/);
});

test('SiteHeader clear-until-scrolled is clear on the server and says so', () => {
  const header = html(h(SiteHeader, { ...headerFull, surface: 'clear-until-scrolled' })).match(/<header[^>]*>/)[0];
  assert.match(header, /data-scrolled="false"/);
  assert.match(header, /data-\[scrolled=true\]:bg-background-default\/80/);
  assert.match(header, /motion-reduce:transition-none/);
});

test('SiteHeader sets data-scrolled only for clear-until-scrolled', () => {
  for (const surface of [undefined, 'solid', 'glass', 'clear']) {
    assert.doesNotMatch(html(h(SiteHeader, { ...headerFull, surface })), /data-scrolled/);
  }
});

test('SiteHeader linksAlign center puts the Main nav in the middle from md', () => {
  assert.match(html(h(SiteHeader, { ...headerFull, linksAlign: 'center' })), /<nav aria-label="Main" class="[^"]*md:flex[^"]*justify-center/);
});

test('SiteHeader linksAlign center wraps the brand in a flex box that does not shrink', () => {
  const out = html(h(SiteHeader, { ...headerFull, linksAlign: 'center' }));
  assert.match(out, /<div class="flex shrink-0 md:flex-1"><a href="#top"/);
});

test('SiteHeader linkMotion roll rolls the links in the Main nav and none without it', () => {
  const out = html(h(SiteHeader, { ...headerFull, linkMotion: 'roll' }));
  assert.match(out, /<nav aria-label="Main"[^>]*>.*data-roll-letter/s);
  assert.doesNotMatch(html(h(SiteHeader, headerFull)), /data-roll-letter/);
});
