// Site sections batch 3: the parts for the middle of a page (Card, and the parts later tasks add).
// `h` makes elements, `html` renders them to markup; `htmlWhenReady` waits for an icon looked up by name.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist, htmlWhenReady } = require('./compile-dist');

const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);
const rootClass = (markup) => markup.match(/^<article class="([^"]*)"/)[1].split(/\s+/);

// CheckList (internal helper)
const { CheckList } = require(path.join(dist, 'internal', 'checkList.jsx'));

test('CheckList is a list with one hidden check per line', () => {
  const out = html(h(CheckList, { items: ['Ten seats', 'Shared plans'] }));
  assert.match(out, /^<ul class="[^"]*text-body2[^"]*">/);
  assert.equal((out.match(/<li /g) || []).length, 2);
  assert.equal((out.match(/<svg[^>]*lucide-check[^>]*aria-hidden="true"/g) || []).length, 2);
  assert.match(out, /text-success-main/);
  assert.match(html(h(CheckList, { items: ['a'], size: 'body1' })), /^<ul class="[^"]*text-body1/);
});

// Card
const cardModule = require(path.join(dist, 'components', 'card.jsx'));
const Card = cardModule.default;
const base = { title: 'Plans that grow with Acme' };
const picture = h('img', { alt: '', src: 'data:,', 'data-testid': 'picture' });

test('Card exports Card as default and by name', () => {
  assert.equal(cardModule.Card, Card);
});

test('Card box look has the panel fill and open look has none', () => {
  const box = rootClass(html(h(Card, base)));
  assert.ok(box.includes('bg-background-panel'));
  assert.ok(box.includes('rounded-container'));
  // Surface's medium padding
  assert.ok(box.includes('p-large') && box.includes('md:p-xxlarge'));
  const open = rootClass(html(h(Card, { ...base, look: 'open' })));
  assert.ok(!open.some((c) => c.startsWith('bg-')), open.join(' '));
  assert.ok(!open.some((c) => /^(md:)?p-/.test(c)), open.join(' '));
});

test('Card accent uses the accent fill in place of the panel, with words in the primary color', () => {
  const out = html(h(Card, { ...base, accent: true, label: 'Step', meta: 'Acme', body: 'Dana Lee sets it up once.', number: 1 }));
  const classes = rootClass(out);
  assert.ok(classes.includes('bg-background-accent200'));
  assert.ok(!classes.includes('bg-background-panel'));
  // Secondary text is under 4.5:1 on accent200 in dark mode
  assert.doesNotMatch(out, /text-fg-secondary/);
});

test('Card title is a heading at the level asked, h3 by default', () => {
  assert.match(html(h(Card, base)), /<h3 class="text-h6 [^"]*">Plans that grow with Acme<\/h3>/);
  assert.match(html(h(Card, { ...base, headingLevel: 2 })), /<h2 [^>]*>Plans that grow/);
});

test('Card with href renders one link, named by the title only', () => {
  const tag = h('span', null, 'Pro');
  const out = html(h(Card, { ...base, href: '/plans', picture, label: 'Guide', tag, locked: 'Password', checks: ['Ten seats'], body: 'Dana Lee sets it up once.' }));
  const links = out.match(/<a [^>]*>.*?<\/a>/g) || [];
  assert.equal(links.length, 1);
  assert.match(links[0], /^<a class="[^"]*after:absolute after:inset-0[^"]*" href="\/plans">Plans that grow with Acme<\/a>$/);
  assert.doesNotMatch(out, /<button|role="button"|tabindex=/);
  // The cover fills the card, so the card is the positioned box
  assert.ok(rootClass(out).includes('relative'));
  // The focus ring is drawn on the cover, around the card
  assert.match(links[0], /focus-visible:after:outline-2/);
});

test('Card external link opens a new tab and says so', () => {
  const out = html(h(Card, { ...base, href: 'https://acme.example', external: true }));
  assert.match(out, /<a href="https:\/\/acme\.example" target="_blank" rel="noopener noreferrer" class="[^"]*after:inset-0[^"]*">Plans that grow with Acme<span class="sr-only">, opens in a new tab<\/span><\/a>/);
});

test('Card without href has no link', () => {
  assert.doesNotMatch(html(h(Card, { ...base, picture })), /<a /);
});

test('Card number shows two digits', () => {
  assert.match(html(h(Card, { ...base, number: 1 })), /<span class="font-mono [^"]*">01<\/span>/);
  assert.match(html(h(Card, { ...base, number: 12 })), />12<\/span>/);
});

test('Card icon shows the named icon above the words', async () => {
  const out = await htmlWhenReady(h(Card, { ...base, icon: 'Sparkles' }));
  assert.match(out, /lucide-sparkles/);
  assert.ok(out.indexOf('lucide-sparkles') < out.indexOf('<h3'));
});

test('Card checks render a list with one check icon per item', () => {
  const out = html(h(Card, { ...base, checks: ['Ten seats', 'Shared plans', 'Help by mail'] }));
  assert.equal((out.match(/<ul /g) || []).length, 1);
  assert.equal((out.match(/<li /g) || []).length, 3);
  assert.equal((out.match(/lucide-check/g) || []).length, 3);
});

test('Card locked shows a lock tag with the words', () => {
  const out = html(h(Card, { ...base, locked: 'Password' }));
  assert.match(out, /lucide-lock[^>]*>.*<span>Password<\/span>/);
  assert.doesNotMatch(out, /role="button"/);
});

test('Card tag sits beside the label, or beside the title with no label', () => {
  const tag = h('span', { 'data-testid': 'tag' }, 'Pro');
  const withLabel = html(h(Card, { ...base, label: 'Guide', tag }));
  assert.match(withLabel, /<div class="flex flex-wrap items-center gap-medium"><span class="font-mono text-caption[^"]*">Guide<\/span><span data-testid="tag">Pro<\/span><\/div>/);
  const noLabel = html(h(Card, { ...base, tag }));
  assert.match(noLabel, /<div class="flex flex-wrap items-center gap-medium"><h3 [^>]*>Plans that grow with Acme<\/h3><span data-testid="tag">Pro<\/span><\/div>/);
});

test('Card wordsAt foot pushes the words to the bottom', () => {
  const foot = html(h(Card, { ...base, number: 1, wordsAt: 'foot' }));
  assert.ok(rootClass(foot).includes('flex') && rootClass(foot).includes('flex-col'));
  assert.match(foot, /<div class="flex flex-col gap-medium mt-auto"><h3/);
  assert.doesNotMatch(html(h(Card, { ...base, number: 1 })), /mt-auto/);
});

test('Card picture sits on top by default and at the foot when asked', () => {
  const top = html(h(Card, { ...base, picture }));
  assert.ok(top.indexOf('data-testid="picture"') < top.indexOf('<h3'));
  const foot = html(h(Card, { ...base, picture, picturePlacement: 'foot' }));
  assert.ok(foot.indexOf('data-testid="picture"') > foot.indexOf('<h3'));
  // At the foot the frame sits on the card's bottom, cropped or not
  assert.match(foot, /<div class="mt-auto overflow-hidden rounded-container">/);
  assert.match(html(h(Card, { ...base, picture, picturePlacement: 'foot', pictureRatio: 2 })), /<div class="mt-auto relative overflow-hidden/);
  assert.doesNotMatch(top, /mt-auto/);
});

test('Card wordsAt foot with the picture at the foot: only the words take mt-auto, so the free space sits above the words', () => {
  const out = html(h(Card, { ...base, picture, wordsAt: 'foot', picturePlacement: 'foot' }));
  assert.equal((out.match(/mt-auto/g) || []).length, 1);
  assert.match(out, /<div class="flex flex-col gap-medium mt-auto"><h3/);
  assert.match(out, /<div class="overflow-hidden rounded-container">/);
  // Words first, then the picture
  assert.ok(out.indexOf('<h3') < out.indexOf('data-testid="picture"'));
});

test('Card picture keeps its shape, or is cropped with pictureRatio', () => {
  const own = html(h(Card, { ...base, picture }));
  assert.match(own, /<div class="overflow-hidden rounded-container"><div><img/);
  assert.doesNotMatch(own, /aspect-ratio/);
  const cropped = html(h(Card, { ...base, picture, pictureRatio: 4 / 3 }));
  assert.match(cropped, /<div class="relative overflow-hidden rounded-container \[&amp;_img\]:absolute[^"]*object-cover" style="aspect-ratio:1.3333333333333333">/);
});

test('Card picture grows only without reduced motion', () => {
  const out = html(h(Card, { ...base, picture, href: '/plans' }));
  const grow = out.match(/<div class="([^"]*scale-\[1\.04\][^"]*)"><img/)[1].split(/\s+/);
  for (const c of ['motion-safe:group-hover/card:scale-[1.04]', 'motion-safe:group-focus-within/card:scale-[1.04]', 'motion-reduce:transition-none', 'duration-[var(--os-duration-section)]', 'ease-section']) {
    assert.ok(grow.includes(c), c);
  }
  // The scale is on the picture only, and the card is the named group
  assert.equal((out.match(/scale-\[1\.04\]/g) || []).length, 2);
  assert.ok(rootClass(out).includes('group/card'));
  assert.doesNotMatch(out, /group-hover:|group-focus-within:/);
});

test('Card picture grows only in a link card', () => {
  for (const props of [{ picture }, { picture, pictureRatio: 2 }]) {
    assert.doesNotMatch(html(h(Card, { ...base, ...props })), /scale-/);
  }
});

test('Card link cover sits above the picture', () => {
  assert.match(html(h(Card, { ...base, picture, picturePlacement: 'foot', href: '/plans' })), /<a class="[^"]*after:z-\[1\][^"]*"/);
});

test('Card box link fills on hover as LinkCard does; open and accent cards do not', () => {
  const box = rootClass(html(h(Card, { ...base, href: '/plans' })));
  for (const c of ['transition-colors', 'hover:bg-background-accent200', 'motion-reduce:transition-none']) assert.ok(box.includes(c), c);
  assert.ok(!rootClass(html(h(Card, base))).includes('hover:bg-background-accent200'));
  assert.ok(!rootClass(html(h(Card, { ...base, look: 'open', href: '/plans' }))).some((c) => c.startsWith('hover:')));
  assert.ok(!rootClass(html(h(Card, { ...base, accent: true, href: '/plans' }))).some((c) => c.startsWith('hover:')));
});


test('Card accent keeps the box corners and padding with the open look', () => {
  const classes = rootClass(html(h(Card, { ...base, accent: true, look: 'open' })));
  for (const c of ['bg-background-accent200', 'rounded-container', 'p-large', 'md:p-xxlarge']) assert.ok(classes.includes(c), c);
});

test('Card class names have no stray spaces', () => {
  const variants = [base, { ...base, look: 'open' }, { ...base, picture, picturePlacement: 'foot' }, { ...base, picture, pictureRatio: 2, href: '/p' }, { ...base, wordsAt: 'foot', number: 1 }];
  for (const props of variants) {
    for (const [, cls] of html(h(Card, props)).matchAll(/class="([^"]*)"/g)) {
      assert.equal(cls, cls.trim().replace(/\s+/g, ' '), cls);
    }
  }
});

test('Card picture to words is the large step, lines the medium step', () => {
  const out = html(h(Card, { ...base, picture, meta: 'Acme' }));
  assert.ok(rootClass(out).includes('gap-large'));
  assert.match(out, /<div class="flex flex-col gap-medium">/);
});

// Masonry math (internal helper)
const { spanFor } = require(path.join(dist, 'internal', 'masonry.js'));

test('spanFor counts the rows a card of a height takes, at least one', () => {
  assert.equal(spanFor(100, 8, 24), 4);
  assert.equal(spanFor(0, 8, 24), 1);
  assert.equal(spanFor(8, 8, 24), 1);
  assert.equal(spanFor(41, 8, 24), 3);
  assert.equal(spanFor(124, 8, 0), 16);
});

// CardGrid
const cardGridModule = require(path.join(dist, 'components', 'cardGrid.jsx'));
const CardGrid = cardGridModule.default;
const listClass = (markup) => markup.match(/^<(?:ul|div) class="([^"]*)"/)[1].split(/\s+/);
const three = [h('p', { key: 'a' }, 'One'), h('p', { key: 'b' }, 'Two'), h('p', { key: 'c' }, 'Three')];

test('CardGrid exports CardGrid as default and by name', () => {
  assert.equal(cardGridModule.CardGrid, CardGrid);
});

test('CardGrid is a list with each card in an li, in list order', () => {
  const out = html(h(CardGrid, null, ...three));
  assert.match(out, /^<ul class="[^"]*">/);
  assert.equal((out.match(/<li[ >]/g) || []).length, 3);
  assert.ok(out.indexOf('One') < out.indexOf('Two') && out.indexOf('Two') < out.indexOf('Three'));
  const div = html(h(CardGrid, { as: 'div' }, ...three));
  assert.match(div, /^<div class="[^"]*">/);
  assert.doesNotMatch(div, /<li|<ul/);
});

test('CardGrid grid has one column on a phone, two from sm and the columns asked from lg', () => {
  for (const columns of [2, 3, 4]) {
    const classes = listClass(html(h(CardGrid, { columns }, ...three)));
    for (const c of ['grid', 'grid-cols-1', 'sm:grid-cols-2', `lg:grid-cols-${columns}`, 'gap-large']) assert.ok(classes.includes(c), `${columns}: ${c}`);
  }
  assert.ok(listClass(html(h(CardGrid, null, ...three))).includes('lg:grid-cols-3'));
});

test('CardGrid grid item is a one-cell grid, so a card fills its row; a masonry item is not', () => {
  const items = (markup) => [...markup.matchAll(/<li class="([^"]*)"/g)].map((m) => m[1].split(/\s+/));
  for (const props of [null, { ruled: true }]) {
    const li = items(html(h(CardGrid, props, ...three)));
    assert.equal(li.length, 3);
    assert.ok(li.every((c) => c.includes('grid') && c.includes('min-w-0')), JSON.stringify(li));
  }
  const masonry = items(html(h(CardGrid, { layout: 'masonry' }, ...three)));
  assert.ok(masonry.every((c) => !c.includes('grid')), JSON.stringify(masonry));
});

test('CardGrid masonry has two columns on a phone and the columns asked from lg, 16px across and 24px down', () => {
  for (const columns of [2, 3, 4]) {
    const classes = listClass(html(h(CardGrid, { columns, layout: 'masonry' }, ...three)));
    for (const c of ['grid', 'grid-cols-2', `lg:grid-cols-${columns}`, 'gap-x-large', 'gap-y-xlarge', 'items-start']) assert.ok(classes.includes(c), `${columns}: ${c}`);
    assert.ok(!classes.includes('grid-cols-1') && !classes.some((c) => c.startsWith('sm:')), classes.join(' '));
  }
});

test('CardGrid masonry server markup is a plain grid with no row sizes or spans', () => {
  const out = html(h(CardGrid, { layout: 'masonry' }, ...three));
  assert.doesNotMatch(out, /style=|grid-auto-rows|auto-rows|row-end|row-span|dense/);
});

test('CardGrid ruled draws hairlines between cards with no gap', () => {
  const out = html(h(CardGrid, { ruled: true }, ...three));
  const classes = listClass(out);
  assert.ok(!classes.some((c) => /^gap-/.test(c)), classes.join(' '));
  // Each cell draws its top and left line, and the list hides the ones on its outer edge
  assert.ok(classes.some((c) => c.startsWith('[clip-path:inset(1px_0_0_1px)]')), classes.join(' '));
  const items = out.match(/<li class="([^"]*)"/g) || [];
  assert.equal(items.length, 3);
  for (const li of items) for (const c of ['border-t', 'border-l', 'border-misc-divider']) assert.ok(li.includes(c), `${li} ${c}`);
  // Not ruled: no lines
  assert.doesNotMatch(html(h(CardGrid, null, ...three)), /border-/);
});

test('CardGrid flow is one column with arrows down, and one row per card from lg with arrows across', () => {
  const four = [...three, h('p', { key: 'd' }, 'Four')];
  for (const [cards, across] of [[three, 3], [four, 4], [three.slice(0, 2), 2]]) {
    // `columns` is not used: the row has a column per card
    const out = html(h(CardGrid, { layout: 'flow', columns: 2 }, ...cards));
    const classes = listClass(out);
    for (const c of ['grid', 'grid-cols-1', `lg:grid-cols-${across}`, 'gap-xlarge']) assert.ok(classes.includes(c), `${across}: ${c}`);
    assert.ok(!classes.some((c) => c.startsWith('sm:')), classes.join(' '));
    assert.match(out, /^<ul /);
    assert.equal((out.match(/<li[ >]/g) || []).length, cards.length);
    // An arrow after every card but the last, each hidden from a screen reader, with a down arrow below lg and a right arrow from it
    const arrows = out.match(/<span aria-hidden="true"[^>]*>.*?<\/span>/g) || [];
    assert.equal(arrows.length, cards.length - 1, out);
    for (const arrow of arrows) {
      assert.match(arrow, /lucide-arrow-down[^"]*lg:hidden|lg:hidden[^"]*lucide-arrow-down/);
      assert.match(arrow, /lucide-arrow-right[^"]*hidden lg:block|hidden lg:block[^"]*lucide-arrow-right/);
    }
    const li = [...out.matchAll(/<li class="([^"]*)">(.*?)<\/li>/g)];
    assert.doesNotMatch(li[li.length - 1][2], /aria-hidden/);
    assert.ok(li.every((m) => m[1].split(' ').includes('relative')));
  }
  // The text of the list is the cards alone, in order
  const text = html(h(CardGrid, { layout: 'flow' }, ...three)).replace(/<span aria-hidden="true".*?<\/span>/g, '').replace(/<[^>]+>/g, '');
  assert.equal(text, 'OneTwoThree');
});

test('CardGrid flow past 4 cards: the arrow at the end of a full row shows only in the column', () => {
  const six = ['A', 'B', 'C', 'D', 'E', 'F'].map((t) => h('p', { key: t }, t));
  const out = html(h(CardGrid, { layout: 'flow' }, ...six));
  assert.ok(listClass(out).includes('lg:grid-cols-4'));
  const arrows = out.match(/<span aria-hidden="true" class="([^"]*)"/g) || [];
  assert.equal(arrows.length, 5);
  // The 4th card ends the first row: its arrow is hidden from lg. The others show.
  arrows.forEach((a, i) => assert.equal(/\blg:hidden"/.test(a) || / lg:hidden /.test(a), i === 3, `${i}: ${a}`));
});

test('CardGrid grid and masonry markup has no arrows and no relative item', () => {
  for (const props of [null, { ruled: true }, { layout: 'masonry' }]) {
    const out = html(h(CardGrid, props, ...three));
    assert.doesNotMatch(out, /aria-hidden|lucide|relative/);
  }
});

// MediaRow
const mediaRowModule = require(path.join(dist, 'components', 'mediaRow.jsx'));
const MediaRow = mediaRowModule.default;
const { MediaRows } = mediaRowModule;
const rowBase = { title: 'Plans that grow with Acme', media: h('img', { alt: '', src: 'data:,' }) };
const mediaClasses = (markup) => markup.match(/<div class="([^"]*)"><img/)[1].split(/\s+/);
const wordsClasses = (markup) => markup.match(/^<article[^>]*><div class="([^"]*)"/)[1].split(/\s+/);

test('MediaRow exports MediaRow and MediaRows, MediaRow as default and by name', () => {
  assert.equal(mediaRowModule.MediaRow, MediaRow);
  assert.equal(typeof MediaRows, 'function');
});

test('MediaRow is one column on a phone and two from lg', () => {
  const classes = rootClass(html(h(MediaRow, rowBase)));
  for (const c of ['grid', 'grid-cols-1', 'lg:grid-cols-2']) assert.ok(classes.includes(c), c);
  assert.ok(!classes.some((c) => /^(sm|md):grid-cols/.test(c)), classes.join(' '));
});

test('MediaRow puts the words before the media in the markup, so a phone reads words then media', () => {
  const out = html(h(MediaRow, { ...rowBase, body: 'Dana Lee sets it up once.' }));
  assert.ok(out.indexOf('Plans that grow') < out.indexOf('<img'));
  assert.ok(out.indexOf('Dana Lee') < out.indexOf('<img'));
  // No order class below lg
  assert.doesNotMatch(out, /(^|[\s"])order-/);
});

test('MediaRow side end leaves the media at the end and side start moves it first from lg', () => {
  const end = html(h(MediaRow, rowBase));
  assert.ok(!wordsClasses(end).some((c) => c.includes('order-')) && !mediaClasses(end).some((c) => c.includes('order-')));
  assert.equal(html(h(MediaRow, { ...rowBase, side: 'end' })), end);
  const start = html(h(MediaRow, { ...rowBase, side: 'start' }));
  assert.ok(wordsClasses(start).includes('lg:order-2'));
  assert.ok(mediaClasses(start).includes('lg:order-1'));
});

test('MediaRow title is a heading at the level asked, h3 by default, and icon row titles take the next level', () => {
  const items = [{ icon: 'Zap', title: 'Fast', body: 'Opens at once.' }];
  assert.match(html(h(MediaRow, { ...rowBase, items })), /<h3 [^>]*>Plans that grow[^]*<h4 [^>]*>Fast<\/h4>/);
  assert.match(html(h(MediaRow, { ...rowBase, headingLevel: 2, items })), /<h2 [^>]*>Plans that grow[^]*<h3 [^>]*>Fast<\/h3>/);
});

test('MediaRow icon rows are a list of an icon, a title and a line', async () => {
  const items = [
    { icon: 'Zap', title: 'Fast', body: 'Opens at once.' },
    { icon: 'Lock', title: 'Private' },
  ];
  const out = await htmlWhenReady(h(MediaRow, { ...rowBase, items }));
  assert.equal((out.match(/<li /g) || []).length, 2);
  assert.match(out, /Opens at once\./);
  assert.equal((out.match(/<svg[^>]*aria-hidden="true"/g) || []).length, 2);
  // No list without items
  assert.doesNotMatch(html(h(MediaRow, rowBase)), /<ul|<li/);
});

test('MediaRow proof is one line with a check', () => {
  const out = html(h(MediaRow, { ...rowBase, proof: 'Set up in ten minutes.' }));
  assert.equal((out.match(/<li /g) || []).length, 1);
  assert.match(out, /<svg[^>]*lucide-check[^>]*aria-hidden="true"[^]*Set up in ten minutes\./);
  assert.doesNotMatch(html(h(MediaRow, rowBase)), /lucide-check/);
});

test('MediaRows stacks rows in list order, with every row on the same side unless alternate', () => {
  const rows = [1, 2, 3].map((n) => h(MediaRow, { key: n, title: `Row ${n}`, media: h('img', { alt: '', src: 'data:,' }) }));
  const out = html(h(MediaRows, null, ...rows));
  assert.ok(out.indexOf('Row 1') < out.indexOf('Row 2') && out.indexOf('Row 2') < out.indexOf('Row 3'));
  assert.doesNotMatch(out, /order-/);
});

test('MediaRows alternate switches the media of every second row', () => {
  const rows = [1, 2, 3, 4].map((n) => h(MediaRow, { key: n, title: `Row ${n}`, media: h('img', { alt: '', src: 'data:,' }) }));
  const out = html(h(MediaRows, { alternate: true }, ...rows));
  const articles = out.split('<article').slice(1);
  assert.equal(articles.length, 4);
  assert.deepEqual(
    articles.map((a) => a.includes('lg:order-1')),
    [false, true, false, true],
  );
  // A row's own side wins
  const own = html(h(MediaRows, { alternate: true }, h(MediaRow, { title: 'A', media: 'm', side: 'start' }), h(MediaRow, { title: 'B', media: 'm' })));
  assert.deepEqual(own.split('<article').slice(1).map((a) => a.includes('lg:order-1')), [true, true]);
});

test('MediaRows alternate counts and changes only MediaRow children; other children pass through as they are', () => {
  const row = (n) => h(MediaRow, { key: `r${n}`, title: `Row ${n}`, media: 'm' });
  const out = html(h(MediaRows, { alternate: true }, row(1), 'Some text', h('div', { key: 'd', 'data-testid': 'other' }, 'Other'), row(2), row(3)));
  // The text and the div do not shift the zigzag
  assert.deepEqual(out.split('<article').slice(1).map((a) => a.includes('lg:order-1')), [false, true, false]);
  // The div gets no side attribute, and the text is still there
  assert.match(out, /<div data-testid="other">Other<\/div>/);
  assert.doesNotMatch(out, /side=/);
  assert.match(out, /Some text/);
});

test('MediaRows takes a className and adds none without one', () => {
  const rows = [h(MediaRow, { key: 1, title: 'A', media: 'm' })];
  assert.match(html(h(MediaRows, { className: 'mt-giant' }, ...rows)), /^<div class="flex flex-col gap-giant mt-giant">/);
  assert.match(html(h(MediaRows, null, ...rows)), /^<div class="flex flex-col gap-giant">/);
});

// LogoRow
const logoModule = require(path.join(dist, 'components', 'logoRow.jsx'));
const LogoRow = logoModule.default;
const logos = [
  { logo: h('svg', { 'data-testid': 'logo' }), name: 'Kestrelby' },
  { logo: h('svg', { 'data-testid': 'logo' }), name: 'Velloway' },
  { logo: h('svg', { 'data-testid': 'logo' }), name: 'Paperline' },
];
const listClasses = (markup) => markup.match(/^<ul class="([^"]*)"/)[1].split(/\s+/);
const itemClasses = (markup) => markup.match(/<li class="[^"]*"><div class="([^"]*)"/)[1].split(/\s+/);

test('LogoRow exports LogoRow as default and by name', () => {
  assert.equal(logoModule.LogoRow, LogoRow);
});

test('LogoRow is a list in every layout, wrap by default', () => {
  for (const layout of [undefined, 'wrap', 'boxed', 'ruled']) {
    const out = html(h(LogoRow, { items: logos, layout }));
    assert.match(out, /^<ul /);
    assert.equal((out.match(/<li /g) || []).length, 3);
  }
  const wrap = listClasses(html(h(LogoRow, { items: logos })));
  assert.ok(wrap.includes('flex') && wrap.includes('flex-wrap'));
  assert.deepEqual(wrap, listClasses(html(h(LogoRow, { items: logos, layout: 'wrap' }))));
  assert.doesNotMatch(html(h(LogoRow, { items: logos })), /bg-background-panel|border-misc-divider/);
});

test('LogoRow boxed has square boxes on the panel fill, logo over name', () => {
  const out = html(h(LogoRow, { items: logos, layout: 'boxed' }));
  const item = itemClasses(out);
  for (const c of ['aspect-square', 'bg-background-panel', 'rounded-container', 'flex-col']) assert.ok(item.includes(c), c);
  assert.ok(listClasses(out).includes('grid'));
});

test('LogoRow ruled is one row from sm, three across on a phone, with hairlines and none on the outer edge', () => {
  const out = html(h(LogoRow, { items: logos, layout: 'ruled' }));
  const list = listClasses(out);
  for (const c of ['grid-cols-3', 'sm:grid-flow-col', 'sm:auto-cols-fr', '[clip-path:inset(1px_0_0_1px)]']) assert.ok(list.includes(c), c);
  const item = itemClasses(out);
  for (const c of ['border-l', 'border-t', 'border-misc-divider']) assert.ok(item.includes(c), c);
  // The classes carry no outer edge of their own
  assert.ok(!item.includes('border-r') && !item.includes('border-b'));
});

test('LogoRow names are text and logos are hidden from screen readers', () => {
  const out = html(h(LogoRow, { items: logos }));
  for (const name of ['Kestrelby', 'Velloway', 'Paperline']) assert.match(out, new RegExp(`<span class="[^"]*">${name}</span>`));
  assert.equal((out.match(/<span aria-hidden="true"[^>]*><svg data-testid="logo"/g) || []).length, 3);
  // The name sits beside the hidden wrapper, in the same box, not inside it
  assert.match(out, /<div class="[^"]*"><span aria-hidden="true"[^>]*><svg data-testid="logo"><\/svg><\/span><span class="[^"]*">Kestrelby<\/span><\/div>/);
});

test('LogoRow names wrap: a long name cannot widen its box', () => {
  const out = html(h(LogoRow, { items: [{ logo: null, name: 'Kestrelbyindustrialholdings' }] }));
  assert.match(out, /<span class="[^"]*min-w-0[^"]*break-words[^"]*">Kestrelbyindustrialholdings/);
  assert.match(out, /<li class="min-w-0">/);
});

test('LogoRow item with href is one link named by the name, with a focus ring', () => {
  const out = html(h(LogoRow, { items: [{ logo: h('svg'), name: 'Kestrelby', href: '/customers/kestrelby' }, logos[1]] }));
  assert.equal((out.match(/<a /g) || []).length, 1);
  assert.match(out, /<a class="[^"]*focus-visible:outline-2[^"]*" href="\/customers\/kestrelby">/);
  assert.match(out, /<a [^>]*>[^]*Kestrelby<\/span><\/a>/);
  // The item without href is not a link and takes no focus ring
  assert.doesNotMatch(out.split('</li>')[1], /<a |focus-visible/);
});

test('LogoRow web address opens in a new tab and says so', () => {
  const out = html(h(LogoRow, { items: [{ logo: h('svg'), name: 'Kestrelby', href: 'https://example.com/kestrelby' }] }));
  assert.match(out, /<a href="https:\/\/example.com\/kestrelby" target="_blank" rel="noopener noreferrer"/);
  assert.match(out, /<span class="sr-only">, opens in a new tab<\/span>/);
});

test('LogoRow keeps a class on the list and adds none without props', () => {
  assert.ok(listClasses(html(h(LogoRow, { items: logos, className: 'mt-large' }))).includes('mt-large'));
  assert.doesNotMatch(html(h(LogoRow, { items: logos })), /class="[^"]* "/);
});

// PlanGrid
const planModule = require(path.join(dist, 'components', 'planGrid.jsx'));
const PlanGrid = planModule.default;
const planList = [
  { id: 'free', name: 'Free', price: '$0', period: 'per month', features: ['3 members', '1 GB of storage'], action: h('a', { href: '/free' }, 'Sign Up for Free') },
  { id: 'pro', name: 'Pro', price: '$8', period: 'per member per month', tag: h('span', null, 'Save 33%'), features: ['Unlimited members'], action: h('a', { href: '/pro' }, 'Sign Up for Pro'), highlight: true },
  { id: 'business', name: 'Business', price: '$16', features: ['Priority support'] },
];
// The class list of each plan's <li> (a feature's <li> is not a flex column)
const planItems = (markup) => [...markup.matchAll(/<li class="([^"]*flex-col[^"]*)"/g)].map((m) => m[1].split(/\s+/));

test('PlanGrid exports PlanGrid as default and by name', () => {
  assert.equal(planModule.PlanGrid, PlanGrid);
});

test('PlanGrid has a heading per plan at the level given, 3 by default', () => {
  const out = html(h(PlanGrid, { plans: planList }));
  assert.deepEqual([...out.matchAll(/<h3 [^>]*>([^<]*)<\/h3>/g)].map((m) => m[1]), ['Free', 'Pro', 'Business']);
  assert.equal((html(h(PlanGrid, { plans: planList, headingLevel: 2 })).match(/<h2 /g) || []).length, 3);
});

test('PlanGrid is one column on a phone and one per plan from md, 2 to 4', () => {
  const cols = (n) => html(h(PlanGrid, { plans: Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: 'P', price: '$1', features: [] })) })).match(/^<ul class="([^"]*)"/)[1].split(/\s+/);
  for (const n of [2, 3, 4]) {
    const c = cols(n);
    assert.ok(c.includes('grid-cols-1') && c.includes(`md:grid-cols-${n}`), String(n));
  }
});

test('PlanGrid boxes sit on the panel fill with a check list and a small price', () => {
  const out = html(h(PlanGrid, { plans: planList }));
  const items = planItems(out);
  for (const item of items) for (const c of ['bg-background-panel', 'rounded-container']) assert.ok(item.includes(c), c);
  assert.equal((out.match(/lucide-check/g) || []).length, 4);
  assert.match(out, /<span class="[^"]*text-h5[^"]*">\$8<\/span>/);
  assert.doesNotMatch(out, /divide-y|text-h3/);
});

test('PlanGrid columns have hairlines between the features and a large price', () => {
  const out = html(h(PlanGrid, { plans: planList, layout: 'columns' }));
  assert.match(out, /<ul class="[^"]*divide-y[^"]*divide-misc-divider[^"]*border-y[^"]*border-misc-divider/);
  assert.match(out, /<span class="[^"]*text-h3[^"]*">\$8<\/span>/);
  assert.doesNotMatch(out, /bg-background-panel|lucide-check/);
  assert.ok(planItems(out).every((c) => c.includes('border-t-2') && !c.includes('rounded-container')));
});

test('PlanGrid border and raised classes land on the highlighted plan only', () => {
  const border = planItems(html(h(PlanGrid, { plans: planList })));
  assert.deepEqual(border.map((c) => c.includes('border-fg-primary')), [false, true, false]);
  assert.ok(border.every((c) => !c.includes('shadow-overlay')));
  const raisedItems = planItems(html(h(PlanGrid, { plans: planList, highlight: 'raised' })));
  assert.deepEqual(raisedItems.map((c) => c.includes('shadow-overlay')), [false, true, false]);
  assert.ok(raisedItems.every((c) => !c.includes('border-fg-primary')));
  // Every plan keeps the same border width, so nothing moves when a plan is highlighted
  assert.ok(raisedItems.every((c) => c.includes('border-2')));
  const none = planItems(html(h(PlanGrid, { plans: planList.map((p) => ({ ...p, highlight: false })), highlight: 'raised' })));
  assert.ok(none.every((c) => !c.includes('shadow-overlay') && !c.includes('border-fg-primary')));
});

test('PlanGrid columns with raised: only the raised plan gets corners and the shadow, every plan keeps its top rule', () => {
  const items = planItems(html(h(PlanGrid, { plans: planList, layout: 'columns', highlight: 'raised' })));
  assert.deepEqual(items.map((c) => c.includes('rounded-container')), [false, true, false]);
  assert.deepEqual(items.map((c) => c.includes('shadow-overlay')), [false, true, false]);
  assert.ok(items.every((c) => c.includes('border-t-2') && !c.includes('border-fg-primary') && !c.includes('bg-background-panel')));
});

test('PlanGrid with 1 plan is one column, and with 4 plans is four across from md', () => {
  const make = (n) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Plan ${i}`, price: '$1', features: ['One'] }));
  const one = html(h(PlanGrid, { plans: make(1) }));
  assert.ok(one.match(/^<ul class="([^"]*)"/)[1].split(/\s+/).includes('md:grid-cols-1'));
  assert.equal(planItems(one).length, 1);
  const four = html(h(PlanGrid, { plans: make(4) }));
  assert.ok(four.match(/^<ul class="([^"]*)"/)[1].split(/\s+/).includes('md:grid-cols-4'));
  assert.equal(planItems(four).length, 4);
});

test('PlanGrid tag and period show, and a plan without an action has no empty wrapper', () => {
  const out = html(h(PlanGrid, { plans: planList }));
  assert.match(out, /Save 33%/);
  assert.match(out, /per member per month/);
  assert.equal((out.match(/class="mt-auto"/g) || []).length, 2);
  assert.doesNotMatch(html(h(PlanGrid, { plans: [planList[2]] })), /mt-auto|<div class="[^"]*"><\/div>/);
});

test('PlanGrid prices wrap, and it keeps a class on the list and adds none without props', () => {
  const out = html(h(PlanGrid, { plans: planList }));
  assert.match(out, /<span class="min-w-0 break-words text-fg-primary text-h5">\$0<\/span>/);
  assert.ok(html(h(PlanGrid, { plans: planList, className: 'mt-large' })).match(/^<ul class="([^"]*)"/)[1].split(/\s+/).includes('mt-large'));
  assert.doesNotMatch(out, /class="[^"]* "|class=" /);
});

test('LogoRow ruled linked items draw the focus ring inside; other layouts keep it outside', () => {
  const linked = [{ logo: null, name: 'Kestrelby', href: '/n' }];
  assert.match(html(h(LogoRow, { items: linked, layout: 'ruled' })), /focus-visible:-outline-offset-4/);
  assert.doesNotMatch(html(h(LogoRow, { items: linked, layout: 'ruled' })), /focus-visible:outline-offset-2/);
  for (const layout of ['wrap', 'boxed']) assert.match(html(h(LogoRow, { items: linked, layout })), /focus-visible:outline-offset-2/);
});

test('LogoRow items are keyed by name, so a reorder moves them', () => {
  const src = require('node:fs').readFileSync(path.join(__dirname, '..', 'components', 'logoRow.tsx'), 'utf8');
  assert.match(src, /key=\{item\.name\}/);
});

// Accordion: look, icon and grow. Released markup comes from scripts/fixtures/middle-parts-2.40.0.json.
const accordionModule = require(path.join(dist, 'components', 'accordion.jsx'));
const Accordion = accordionModule.default;
const { accordionCases } = require('./fixtures/middle-parts-props');
const middleFixture = require('./fixtures/middle-parts-2.40.0.json');
const faqItems = [
  { id: 'refunds', title: 'Can I get a refund?', content: 'Acme refunds any plan in the first 30 days.' },
  { id: 'plans', title: 'Can I change plans?', content: 'You can change plans at any time.' },
];
const accordion = (props) => html(h(Accordion, { id: 'faq', items: faqItems, ...props }));
const panelOf = (markup, item) => markup.match(new RegExp(`<div id="faq-${item}-panel"[^>]*>`))[0];

test('Accordion released cases are unchanged', () => {
  assert.equal(accordionCases.length, Object.keys(middleFixture.accordion).length);
  for (const [name, props] of accordionCases) {
    assert.equal(html(h(Accordion, props())), middleFixture.accordion[name], name);
  }
});

test('Accordion boxed has no rules: each item is a panel box with a gap between', () => {
  const out = accordion({ look: 'boxed' });
  const root = out.match(/^<div class="([^"]*)"/)[1].split(/\s+/);
  for (const ruled of ['border-y', 'divide-y']) assert.ok(!root.includes(ruled), ruled);
  assert.ok(root.some((c) => c.startsWith('gap-')));
  const boxes = out.match(/<div class="[^"]*rounded-container bg-background-panel[^"]*"><h3/g) || [];
  assert.equal(boxes.length, 2);
});

test('Accordion boxed: the button and the answer carry Card box padding, so the whole top of a box toggles', () => {
  const out = accordion({ look: 'boxed', defaultOpen: ['refunds'] });
  const boxes = [...out.matchAll(/<div class="([^"]*)"><h3/g)].map((m) => m[1].split(/\s+/));
  assert.equal(boxes.length, 2);
  // The box has its fill and corners and no padding of its own
  for (const box of boxes) assert.deepEqual(box, ['rounded-container', 'bg-background-panel']);
  const [open, closed] = [...out.matchAll(/<button[^>]*class="([^"]*)"/g)].map((m) => m[1].split(/\s+/));
  // Card's box padding is p-large md:p-xxlarge: a closed button takes all of it, an open one the top and sides
  assert.deepEqual(rootClass(html(h(Card, { title: 'Plans' }))).filter((c) => /^(md:)?p-/.test(c)), ['p-large', 'md:p-xxlarge']);
  for (const c of ['px-large', 'pt-large', 'pb-large', 'md:px-xxlarge', 'md:pt-xxlarge', 'md:pb-xxlarge']) assert.ok(closed.includes(c), c);
  for (const c of ['px-large', 'pt-large', 'md:px-xxlarge', 'md:pt-xxlarge', 'pb-medium']) assert.ok(open.includes(c), c);
  assert.ok(!open.some((c) => /^(md:)?pb-(large|xxlarge)$/.test(c)), open.join(' '));
  const panel = out.match(/<div id="faq-refunds-panel"[^>]*class="([^"]*)"/)[1].split(/\s+/);
  for (const c of ['px-large', 'pb-large', 'md:px-xxlarge', 'md:pb-xxlarge']) assert.ok(panel.includes(c), c);
  // With grow the answer's padding sits inside the growing grid, so a closed answer has no height, and the button's
  // padding moves with the answer, off under reduced motion
  const grown = accordion({ look: 'boxed', grow: true });
  assert.match(grown, /<div class="overflow-hidden"><div class="px-large pb-large md:px-xxlarge md:pb-xxlarge text-body1 text-fg-secondary">/);
  const grownButton = grown.match(/<button[^>]*class="([^"]*)"/)[1].split(/\s+/);
  for (const c of ['transition-[padding]', 'motion-reduce:transition-none']) assert.ok(grownButton.includes(c), c);
  assert.ok(!open.includes('transition-[padding]'));
});

test('Accordion plus icon turns 45 degrees when open, with the chevron transition and reduced motion', () => {
  const out = accordion({ icon: 'plus', defaultOpen: ['refunds'] });
  const icons = out.match(/<svg[^>]*>/g);
  assert.equal(icons.length, 2);
  for (const svg of icons) {
    assert.match(svg, /lucide-plus/);
    assert.match(svg, /aria-hidden="true"/);
    assert.match(svg, /transition-transform duration-\[var\(--os-duration-fast\)\] ease-out motion-reduce:transition-none/);
    assert.doesNotMatch(svg, /lucide-chevron-down|rotate-180/);
  }
  assert.match(icons[0], /rotate-45/);
  assert.doesNotMatch(icons[1], /rotate-45/);
});

test('Accordion grow: server markup keeps a closed answer hidden, inside a grid that grows rows', () => {
  const out = accordion({ grow: true, defaultOpen: ['refunds'] });
  const open = panelOf(out, 'refunds');
  const closed = panelOf(out, 'plans');
  assert.doesNotMatch(open, /hidden/);
  assert.match(closed, / hidden=""/);
  for (const panel of [open, closed]) {
    assert.match(panel, /role="region"/);
    assert.doesNotMatch(panel, /inert|aria-hidden/);
  }
  const grids = out.match(/<div class="grid [^"]*">/g);
  assert.equal(grids.length, 2);
  for (const grid of grids) {
    assert.match(grid, /transition-\[grid-template-rows\] duration-\[var\(--os-duration-section\)\] ease-section motion-reduce:transition-none/);
  }
  assert.match(grids[0], /grid-rows-\[1fr\]/);
  assert.match(grids[1], /grid-rows-\[0fr\]/);
  assert.match(out, /<div class="grid [^"]*"><div class="overflow-hidden"><div class="pb-4 text-body1 text-fg-secondary">Acme refunds/);
});
