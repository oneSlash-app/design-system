// Site sections batch 1 (2.39.0): RollText, SiteSection, SiteHeader and SiteFooter additions.
// Later tasks of the batch append their tests below. `h` makes elements, `html` renders them to markup.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist, htmlWhenReady } = require('./compile-dist');

const { RollText } = require(path.join(dist, 'internal', 'rollText.jsx'));
const SiteSection = require(path.join(dist, 'components', 'siteSection.jsx')).default;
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

// SiteSection
test('SiteSection is a <section> with the page width and section padding', () => {
  const out = html(h(SiteSection, { id: 'about' }, 'c'));
  assert.match(out, /^<section id="about"[^>]*>/);
  assert.match(out, /max-w-page-wide/);
  assert.match(out, /py-section/);
});

test('SiteSection puts id, then aria-labelledby on the section', () => {
  const out = html(h(SiteSection, { id: 'about', 'aria-labelledby': 'about-title', frame: 'panel' }, 'c'));
  assert.match(out, /^<section id="about" aria-labelledby="about-title" class="/);
});

test('SiteSection panel is a rounded panel 8px from the window edge', () => {
  const out = html(h(SiteSection, { frame: 'panel' }, 'c'));
  assert.match(out, /class="[^"]*px-2[^"]*".*class="[^"]*rounded-container[^"]*bg-background-panel/s);
});

test('SiteSection rails draws a hairline on each side and on top', () => {
  assert.match(html(h(SiteSection, { frame: 'rails' }, 'c')), /border-x border-misc-divider border-t/);
});

test('SiteSection inverse puts .dark on the section and paints its own background', () => {
  assert.match(html(h(SiteSection, { tone: 'inverse' }, 'c')), /^<section class="[^"]*\bdark\b[^"]*bg-background-default[^"]*text-fg-primary/);
});

test('SiteSection glow is hidden from readers, clips without breaking sticky, and stops with reduced motion', () => {
  for (const glow of ['soft', 'rings']) {
    const out = html(h(SiteSection, { glow }, 'c'));
    assert.match(out, /aria-hidden="true"/, glow);
    assert.match(out, /overflow-clip/, glow);
    assert.doesNotMatch(out, /overflow-hidden/, glow);
    assert.match(out, /motion-reduce:\[animation:none\]/, glow);
  }
  assert.match(html(h(SiteSection, { glow: 'soft' }, 'c')), /os-glow-drift_24s/);
  assert.match(html(h(SiteSection, { glow: 'rings' }, 'c')), /os-rings-turn_120s/);
});

test('SiteSection without glow draws no glow and does not clip', () => {
  const out = html(h(SiteSection, {}, 'c'));
  assert.doesNotMatch(out, /aria-hidden|overflow-clip|isolate/);
});

test('SiteSection panel with glow keeps the glow inside the panel', () => {
  const out = html(h(SiteSection, { frame: 'panel', glow: 'soft' }, 'c'));
  assert.match(out, /rounded-container[^"]*overflow-clip[^"]*"[^>]*><div aria-hidden="true"/);
});

test('SiteSection reveal hides nothing in the server markup', () => {
  const out = html(h(SiteSection, { reveal: true }, h('p', { 'data-reveal': '' }, 'Hello')));
  assert.doesNotMatch(out, /<section[^>]*\sdata-reveal-armed[=\s>]/);
  assert.doesNotMatch(out, /data-revealed=/);
  assert.match(out, /<p data-reveal="">Hello<\/p>/);
  // Hides only what a script has claimed, and only on screen
  assert.match(out, /\[@media_screen\]:\[&amp;_\[data-reveal-pending\]\]:opacity-0/);
  assert.doesNotMatch(out, /data-reveal-pending=|data-revealed=/);
});

test('SiteSection without reveal carries no reveal classes', () => {
  assert.doesNotMatch(html(h(SiteSection, {}, 'c')), /data-reveal/);
});

// Closing
const Closing = require(path.join(dist, 'components', 'closing.jsx')).default;

test('Closing band is today\'s cta-band: a Surface, an h2, a lede and the actions', () => {
  const out = html(h(Closing, { title: 'Bring your team', lead: 'Start on Free.', actions: h('a', { href: '#s' }, 'Sign Up') }));
  assert.match(out, /<h2[^>]*>Bring your team<\/h2>/);
  assert.match(out, /Start on Free\./);
  assert.match(out, /<a href="#s">Sign Up<\/a>/);
});

test('Closing centered centers its words, and the mark comes first, hidden when it is a picture', () => {
  const out = html(h(Closing, { layout: 'centered', title: 'T', actions: 'a', mark: h('img', { alt: '' }) }));
  assert.match(out, /text-center/);
  assert.ok(out.indexOf('<img') < out.indexOf('<h2'));
});

test('Closing note sits under the actions', () => {
  const out = html(h(Closing, { title: 'T', actions: h('span', null, 'ACT'), note: 'No card needed.' }));
  assert.ok(out.indexOf('ACT') < out.indexOf('No card needed.'));
});

test('Closing headingLevel sets the element and draws no section', () => {
  const out = html(h(Closing, { headingLevel: 3, title: 'T', actions: 'a' }));
  assert.match(out, /<h3[^>]*>T<\/h3>/);
  assert.doesNotMatch(out, /<section/);
});

test('Closing centered sets its title larger than the band, with the type styles PageHeader uses', () => {
  const centered = html(h(Closing, { layout: 'centered', title: 'T', actions: 'a' }));
  assert.match(centered, /<h2 class="text-h4 md:text-h3[^"]*">T<\/h2>/);
  assert.match(html(h(Closing, { title: 'T', actions: 'a' })), /<h2 class="text-h4 [^"]*">T<\/h2>/);
});
