// Site sections batch 2: openers (Heading sizes, and the parts later tasks add).
// Released markup comes from scripts/fixtures/opener-parts-2.39.0.json. `h` makes elements, `html` renders them to markup.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const Heading = require(path.join(dist, 'components', 'heading.jsx')).default;
const SiteSection = require(path.join(dist, 'components', 'siteSection.jsx')).default;
const { headingCases, siteSectionCases } = require('./fixtures/opener-parts-props');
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

// SiteSection: underHeader
test('SiteSection without new props matches 2.39.0', () => {
  for (const [name, props] of siteSectionCases) {
    assert.equal(html(h(SiteSection, props())), fixture.siteSection[name], name);
  }
});

test('SiteSection underHeader pulls the section under the header and pads its content back', () => {
  for (const frame of ['open', 'panel', 'rails']) {
    const out = html(h(SiteSection, { frame, underHeader: true }, 'c'));
    assert.match(out, /^<section class="[^"]*mt-\[calc\(-1\*var\(--os-header-offset,0px\)\)\]/, frame);
    assert.match(out, /pt-\[calc\(var\(--os-spacing-section\)\+var\(--os-header-offset,0px\)\)\]/, frame);
  }
  // In a panel the panel's own box starts at the section top, so its color shows behind the bar
  const panel = html(h(SiteSection, { frame: 'panel', underHeader: true }, 'c'));
  assert.match(panel, /<div class="rounded-container bg-background-panel[^"]*"><div class="[^"]*pt-\[calc/);
});

test('SiteSection underHeader sets no hero variable', () => {
  for (const frame of ['open', 'panel', 'rails']) {
    assert.doesNotMatch(html(h(SiteSection, { frame, underHeader: true }, 'c')), /--os-hero-/, frame);
  }
  assert.doesNotMatch(html(h(SiteSection, { underHeader: true }, 'c')), /\sstyle=/);
});

test('SiteSection spacing none drops the vertical padding and keeps the horizontal', () => {
  for (const frame of ['open', 'panel', 'rails']) {
    const out = html(h(SiteSection, { frame, spacing: 'none' }, 'c'));
    assert.doesNotMatch(out, /py-section|pt-\[|pb-/, frame);
    assert.match(out, /<div class="mx-auto w-full max-w-page-wide px-xlarge md:px-xxlarge[^"]*">c<\/div>/, frame);
  }
  assert.match(html(h(SiteSection, { frame: 'rails', spacing: 'none' }, 'c')), /border-x border-misc-divider border-t/);
  assert.match(html(h(SiteSection, { frame: 'panel', spacing: 'none' }, 'c')), /<div class="rounded-container bg-background-panel/);
});

test('SiteSection spacing none sets --os-hero-inset: 0px, or 1rem in a panel with its 8px inset above and below', () => {
  assert.match(html(h(SiteSection, { spacing: 'none' }, 'c')), /^<section class="\[--os-hero-inset:0px\]"/);
  assert.match(html(h(SiteSection, { frame: 'rails', spacing: 'none' }, 'c')), /^<section class="\[--os-hero-inset:0px\]"/);
  assert.match(html(h(SiteSection, { frame: 'panel', spacing: 'none' }, 'c')), /^<section class="px-2 py-2 \[--os-hero-inset:1rem\]"/);
  assert.doesNotMatch(html(h(SiteSection, { frame: 'panel' }, 'c')), /--os-hero-inset|py-2/);
  assert.doesNotMatch(html(h(SiteSection, { spacing: 'section' }, 'c')), /--os-hero-inset/);
});

test('SiteSection spacing none under the header keeps only the bar as top padding', () => {
  for (const frame of ['open', 'panel', 'rails']) {
    const out = html(h(SiteSection, { frame, spacing: 'none', underHeader: true }, 'c'));
    assert.match(out, /^<section class="[^"]*mt-\[calc\(-1\*var\(--os-header-offset,0px\)\)\]/, frame);
    assert.match(out, /<div class="mx-auto w-full max-w-page-wide px-xlarge md:px-xxlarge pt-\[var\(--os-header-offset,0px\)\]/, frame);
    assert.doesNotMatch(out, /os-spacing-section|py-section/, frame);
  }
});

test('SiteSection spacing section is the default and draws the same markup', () => {
  for (const frame of ['open', 'panel', 'rails']) {
    for (const underHeader of [false, true]) {
      assert.equal(html(h(SiteSection, { frame, underHeader, spacing: 'section' }, 'c')), html(h(SiteSection, { frame, underHeader }, 'c')));
    }
  }
});

test('RiseLines server markup rises each line on first paint with no script, in place at the end', () => {
  const markup = html(h(RiseLines, { lines: twoLines, motion: 'rise' }));
  assert.equal((markup.match(/os-line-rise/g) || []).length, 2);
  assert.match(markup, /style="animation-delay:0ms"/);
  assert.match(markup, /style="animation-delay:80ms"/);
});

test('Pill with an outside address opens in a new tab and says so', () => {
  const link = html(h(Pill, { href: 'https://acme.example' }, 'New'));
  assert.match(link, /target="_blank"/);
  assert.match(link, /rel="noopener noreferrer"/);
  assert.match(link, /\(opens in a new tab\)/);
  assert.match(link, /hover:bg-background-accent100/);
  assert.doesNotMatch(html(h(Pill, { href: '/docs' }, 'New')), /target=|opens in a new tab/);
});

// Hero
const heroModule = require(path.join(dist, 'components', 'hero.jsx'));
const Hero = heroModule.default;
const heroBase = { title: 'Plans that grow with Acme' };
const heroPicture = h('img', { alt: 'The Acme workspace', src: 'data:,', 'data-testid': 'media' });

test('Hero exports Hero as default and by name', () => {
  assert.equal(heroModule.Hero, Hero);
});

test('Hero renders one h1 with the title', () => {
  const out = html(h(Hero, heroBase));
  assert.equal((out.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(out, /<h1 class="[^"]*break-words text-fg-primary[^"]*">Plans that grow with Acme<\/h1>/);
});

test('Hero with an array title and no motion puts a <br> between lines', () => {
  const out = html(h(Hero, { title: ['Less noise.', 'More living.'] }));
  assert.match(out, /<h1 class="[^"]*">Less noise\.<br\/>More living\.<\/h1>/);
});

test('Hero centered centers the words', () => {
  const out = html(h(Hero, { ...heroBase, lede: 'Dana Lee sets it up once.', actions: h('a', { href: '#a' }, 'Go') }));
  assert.match(out, /class="[^"]*items-center text-center/);
  assert.match(out, /<p class="[^"]*max-w-measure-lede[^"]*mx-auto/);
  assert.match(out, /class="flex flex-wrap[^"]*justify-center/);
});

test('Hero left does not center the words', () => {
  const out = html(h(Hero, { ...heroBase, layout: 'left', lede: 'Dana Lee sets it up once.', actions: h('a', { href: '#a' }, 'Go') }));
  assert.doesNotMatch(out, /text-center|items-center text-center|mx-auto|justify-center/);
  assert.match(out, /<h1 class="text-h3 md:text-h2 break-words text-fg-primary">/);
});

test('Hero split puts media beside the words from md', () => {
  const out = html(h(Hero, { ...heroBase, layout: 'split', media: heroPicture }));
  // One grid of two columns from md: the words first, then the media
  assert.match(out, /<div class="grid grid-cols-1 md:grid-cols-2[^"]*"><div[^>]*>.*<h1.*<\/div><img[^>]*data-testid="media"\/><\/div>/);
  assert.doesNotMatch(out, /text-center/);
  // centered and left keep the media below, outside any grid
  for (const layout of ['centered', 'left']) {
    const below = html(h(Hero, { ...heroBase, layout, media: heroPicture, mediaPlacement: 'beside' }));
    assert.doesNotMatch(below, /grid-cols/, layout);
    assert.ok(below.indexOf('<h1') < below.indexOf('data-testid="media"'), layout);
  }
});

test('Hero titleSize display sets text-h3 md:text-h1; page sets text-h3 md:text-h2', () => {
  assert.match(html(h(Hero, { ...heroBase, titleSize: 'display' })), /<h1 class="text-h3 md:text-h1 /);
  assert.match(html(h(Hero, heroBase)), /<h1 class="text-h3 md:text-h2 /);
  assert.match(html(h(Hero, { ...heroBase, titleSize: 'page' })), /<h1 class="text-h3 md:text-h2 /);
});

test('Hero pill with href is a link, without href a label', () => {
  const link = html(h(Hero, { ...heroBase, pill: { label: 'New: shared plans', href: '/news' } }));
  assert.match(link, /<a class="inline-flex items-center rounded-full[^"]*" href="\/news">New: shared plans/);
  const label = html(h(Hero, { ...heroBase, pill: { label: 'New: shared plans' } }));
  assert.match(label, /<span class="inline-flex items-center rounded-full[^"]*">New: shared plans<\/span>/);
});

test('Hero mark comes before the pill and the title', () => {
  const out = html(h(Hero, { ...heroBase, pill: { label: 'News' }, mark: h('svg', { 'data-testid': 'mark' }) }));
  const mark = out.indexOf('data-testid="mark"');
  assert.ok(mark >= 0);
  assert.ok(mark < out.indexOf('News'));
  assert.ok(out.indexOf('News') < out.indexOf('<h1'));
});

test('Hero keeps the order: lede, actions, note, then media', () => {
  const out = html(h(Hero, { ...heroBase, lede: 'LEDE', actions: h('a', { href: '#a' }, 'ACTION'), note: 'NOTE', media: heroPicture }));
  const at = ['<h1', 'LEDE', 'ACTION', 'NOTE', 'data-testid="media"'].map((s) => out.indexOf(s));
  assert.deepEqual([...at].sort((a, b) => a - b), at);
  assert.match(out, /<p class="text-body2 text-fg-secondary\s*">NOTE<\/p>/);
  assert.match(out, /gap-xxlarge/);
});

const windowClass = 'min-h-[calc(100svh-var(--os-header-offset,0px)-var(--os-hero-inset,0px))]';

test('Hero height window uses min-height, not height', () => {
  const out = html(h(Hero, { ...heroBase, height: 'window' }));
  assert.ok(out.includes(windowClass), 'the window min-height class');
  assert.doesNotMatch(out, /(^|[\s"])h-\[|(^|[\s"])h-screen|(^|[\s"])h-svh/);
  assert.ok(!html(h(Hero, heroBase)).includes('min-h-'), 'content height sets no min-height');
  assert.doesNotMatch(out, /--os-hero-offset/);
});

test('Hero foot sits at the bottom of a window hero and is ignored without height window', () => {
  const foot = h('span', { 'data-testid': 'foot' }, '3 apps live today');
  const tall = html(h(Hero, { ...heroBase, height: 'window', foot }));
  assert.match(tall, /data-testid="foot"/);
  assert.ok(tall.indexOf('<h1') < tall.indexOf('data-testid="foot"'));
  assert.doesNotMatch(html(h(Hero, { ...heroBase, foot })), /data-testid="foot"/);
});

test('Hero titleMotion rise uses RiseLines', () => {
  const lines = ['Less noise.', 'More living.'];
  const out = html(h(Hero, { title: lines, titleMotion: 'rise' }));
  assert.ok(out.includes(html(h(RiseLines, { lines, motion: 'rise' }))));
  assert.equal((out.match(/<span class="block overflow-clip">/g) || []).length, 2);
});

test('Hero id lands on its root', () => {
  assert.match(html(h(Hero, { ...heroBase, id: 'top' })), /^<div id="top"/);
});

// SectionIntro
const SectionIntro = require(path.join(dist, 'components', 'sectionIntro.jsx')).default;
const { sectionIntroCases } = require('./fixtures/opener-parts-props');
const introBase = { name: 'Our approach', statement: 'Acme builds tools that stay out of the way.' };

test('SectionIntro released markup is unchanged when the new props are not used', () => {
  for (const [name, props] of sectionIntroCases) {
    assert.equal(html(h(SectionIntro, props())), fixture.sectionIntro[name], name);
  }
});

test('SectionIntro beside is a 12-column grid from md: the name in 3 columns and sticky below the header, the rest in 9', () => {
  const out = html(h(SectionIntro, { ...introBase, layout: 'beside' }, h('p', { 'data-testid': 'more' }, 'Dana Lee started Acme in 2020.')));
  assert.match(out, /^<div class="[^"]*\bgrid\b[^"]*\bmd:grid-cols-12\b/);
  assert.match(out, /<div class="md:col-span-3"><h2 id="our-approach" class="[^"]*\bmd:sticky\b[^"]*md:top-\[calc\(var\(--os-header-offset,0px\)\+2rem\)\]/);
  const body = out.slice(out.indexOf('md:col-span-9'));
  assert.ok(body.includes('Acme builds tools') && body.includes('data-testid="more"'), 'statement and children are in the 9 columns');
  assert.doesNotMatch(out, /md:col-span-3[^]*Acme builds tools[^]*<h2/);
});

test('SectionIntro stacked is not sticky and has no grid', () => {
  assert.doesNotMatch(html(h(SectionIntro, introBase)), /sticky|grid/);
});

test('SectionIntro centered centers the name, statement and quiet line, mx-auto', () => {
  const out = html(h(SectionIntro, { ...introBase, layout: 'centered', quiet: 'No card needed.' }));
  assert.match(out, /^<div class="mx-auto [^"]*\bitems-center\b[^"]*\btext-center\b/);
});

test('SectionIntro quiet is inside the statement element, on its own line, in the quiet color', () => {
  const out = html(h(SectionIntro, { ...introBase, quiet: 'The team is small on purpose.' }));
  assert.match(out, /<p class="text-h4 text-fg-primary md:text-h3">Acme builds tools that stay out of the way\.<span class="block text-fg-secondary">The team is small on purpose\.<\/span><\/p>/);
});

test('SectionIntro keeps the name as the h2 with its id in every layout', () => {
  for (const layout of ['stacked', 'beside', 'centered']) {
    for (const nameStyle of ['plain', 'pill']) {
      assert.match(html(h(SectionIntro, { ...introBase, layout, nameStyle })), /<h2 id="our-approach" class="[^"]*">/, `${layout} ${nameStyle}`);
    }
  }
  assert.match(html(h(SectionIntro, { ...introBase, layout: 'beside', id: 'approach' })), /<h2 id="approach"/);
});

test('SectionIntro nameStyle pill wraps the name text in the pill, inside the h2', () => {
  const out = html(h(SectionIntro, { ...introBase, nameStyle: 'pill' }));
  assert.ok(out.includes(html(h(Pill, null, 'Our approach'))));
  assert.match(out, /<h2 [^>]*><span class="inline-flex [^"]*rounded-full[^"]*">Our approach<\/span><\/h2>/);
  assert.doesNotMatch(html(h(SectionIntro, introBase)), /rounded-full/);
});

test('SectionIntro statement array with no motion puts a <br> between lines', () => {
  const out = html(h(SectionIntro, { name: 'Our approach', statement: twoLines }));
  assert.match(out, /Less noise\.<br\/>More living\./);
});

test('SectionIntro statement array with titleMotion rise uses RiseLines', () => {
  const out = html(h(SectionIntro, { name: 'Our approach', statement: twoLines, titleMotion: 'rise' }));
  assert.ok(out.includes(html(h(RiseLines, { lines: twoLines, motion: 'rise' }))));
  assert.equal((out.match(/<span class="block overflow-clip">/g) || []).length, 2);
  // A single string is one plain line, even with rise
  const one = html(h(SectionIntro, { ...introBase, titleMotion: 'rise' }));
  assert.equal(one, fixture.sectionIntro.statement);
});

// LinkRows
const linkRowsModule = require(path.join(dist, 'components', 'linkRows.jsx'));
const LinkRows = linkRowsModule.default;
const rowItems = [
  { label: 'See our products', href: '/products' },
  { label: 'How we build', href: '/approach' },
  { label: 'Dana Lee on GitHub', href: 'https://example.com/dana', external: true },
];

test('LinkRows exports LinkRows as default and by name', () => {
  assert.equal(linkRowsModule.LinkRows, LinkRows);
});

test('LinkRows renders one link per item, in list order, in a list', () => {
  const out = html(h(LinkRows, { items: rowItems }));
  assert.match(out, /^<ul class="[^"]*border-t[^"]*">/);
  assert.equal((out.match(/<li>/g) || []).length, 3);
  const hrefs = [...out.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, ['/products', '/approach', 'https://example.com/dana']);
  const at = rowItems.map((i) => out.indexOf(i.label));
  assert.deepEqual([...at].sort((a, b) => a - b), at);
});

test('LinkRows numbers the rows (01) to (03), and numbered false drops them', () => {
  const out = html(h(LinkRows, { items: rowItems }));
  for (const n of ['(01)', '(02)', '(03)']) assert.ok(out.includes(`>${n}<`), n);
  assert.match(out, /<span class="text-caption text-fg-secondary">\(01\)<\/span>/);
  assert.doesNotMatch(html(h(LinkRows, { items: rowItems, numbered: false })), /\(0\d\)/);
});

test('LinkRows external links open in a new tab and say so; internal ones do not', () => {
  const out = html(h(LinkRows, { items: rowItems }));
  const rows = out.split('<li>').slice(1);
  assert.doesNotMatch(rows[0], /target=|opens in a new tab/);
  assert.match(rows[2], /target="_blank"/);
  assert.match(rows[2], /rel="noopener noreferrer"/);
  assert.match(rows[2], /<span class="sr-only"> \(opens in a new tab\)<\/span>/);
});

test('LinkRows fill tile and arrow are hidden from assistive tech', () => {
  const out = html(h(LinkRows, { items: rowItems }));
  assert.equal((out.match(/<span aria-hidden="true" data-link-rows-tile=""/g) || []).length, 3);
  assert.equal((out.match(/<span aria-hidden="true" class="relative shrink-0 /g) || []).length, 3);
});

test('LinkRows aria-label makes the list a named nav; without it there is no nav', () => {
  assert.match(html(h(LinkRows, { items: rowItems, 'aria-label': 'Page sections' })), /^<nav aria-label="Page sections"><ul /);
  assert.doesNotMatch(html(h(LinkRows, { items: rowItems })), /<nav/);
});

test('LinkRows rows move only with motion-safe transitions', () => {
  const out = html(h(LinkRows, { items: rowItems }));
  assert.match(out, /data-link-rows-tile="" class="[^"]*motion-reduce:transition-none" style="transform:translateY\(-100%\)"/);
  assert.match(out, /group-focus-visible:opacity-100[^"]*motion-reduce:translate-x-0 motion-reduce:transition-none/);
});

// PageShell sections: a page of SiteSections, so a window hero can start right under the bar
const PageShell = require(path.join(dist, 'components', 'pageShell.jsx')).default;

test('PageShell sections is a bare main: no column and no padding', () => {
  assert.equal(html(h(PageShell, { sections: true, id: 'm', tabIndex: -1 }, 'x')), '<main class="min-h-screen " id="m" tabindex="-1">x</main>');
});

test('the landing-hero window case puts its window hero first in a PageShell with sections', () => {
  const fs = require('node:fs');
  const src = fs.readFileSync(path.join(__dirname, '..', 'cases', 'landing-hero', 'window.tsx'), 'utf8');
  assert.match(src, /<PageShell sections id="window-main" tabIndex=\{-1\}>\s*(\{\/\*[^]*?\*\/\}\s*)?<SiteSection frame="panel" glow="soft" underHeader spacing="none">/);
  // Every #link goes to an id on the page, and the second section is named by its heading
  const ids = new Set([...src.matchAll(/\bid[=:]\s*["'{]?["']?([\w-]+)/g)].map((m) => m[1]));
  for (const [, target] of src.matchAll(/href[=:]\s*["'{]?["']?#([\w-]+)/g)) assert.ok(ids.has(target), `#${target} is on the page`);
  const label = src.match(/aria-labelledby="([\w-]+)"/)[1];
  assert.match(src, new RegExp(`<Heading [^>]*id="${label}"`));
});
