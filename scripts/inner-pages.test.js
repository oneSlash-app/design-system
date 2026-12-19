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

// The markup of each direct child of the article
const articleChildren = (out) => {
  const inner = out.match(/<article [^>]*>([\s\S]*)<\/article>/)[1];
  const children = [];
  let depth = 0;
  let start = 0;
  for (const tag of inner.matchAll(/<(\/?)([a-z0-9]+)[^>]*?(\/?)>/gi)) {
    if (tag[1]) depth--;
    else if (!tag[3]) depth++;
    if (depth === 0) {
      children.push(inner.slice(start, tag.index + tag[0].length));
      start = tag.index + tag[0].length;
    }
  }
  return children;
};

test('Card start sets the icon, the number and the title in one wrapper after the picture', async () => {
  const children = articleChildren(await html({ picturePlacement: 'start', icon: 'Star', number: 1 }));
  assert.equal(children.length, 2);
  assert.match(children[0], /<img /);
  for (const part of [/<svg /, />01</, /Newest post/]) {
    assert.doesNotMatch(children[0], part);
    assert.match(children[1], part);
  }
});

test('Card start without a picture is one column', async () => {
  const out = await htmlWhenReady(h(load('card'), { picturePlacement: 'start', title: 'Newest post' }));
  assert.doesNotMatch(out, /md:grid/);
});

const shell = (props) => htmlWhenReady(h(load('pageShell'), { aside: h('nav', null, 'Posts'), ...props }, h('p', null, 'Page words')));

test('PageShell asideSide start puts the aside before the page in the markup', async () => {
  const out = await shell({ asideSide: 'start' });
  assert.ok(out.indexOf('Posts') < out.indexOf('Page words'));
  assert.match(out, /\bml-xxlarge\b/);
  assert.doesNotMatch(out, /\bmr-xxlarge\b/);
  // A long word wraps in the narrow column. The rest is the same as on the right
  const asideClasses = (html) => html.match(/<div class="(sticky [^"]*)"/)[1].split(' ').filter((c) => !['ml-xxlarge', 'mr-xxlarge', 'break-words'].includes(c)).sort();
  assert.deepEqual(asideClasses(out), asideClasses(await shell({})));
});

test('PageShell asideSide end equals the default aside', async () => {
  assert.equal(await shell({ asideSide: 'end' }), await shell({}));
});

test('PageShell asideSide does nothing without aside or with sections', async () => {
  const plain = await htmlWhenReady(h(load('pageShell'), null, h('p', null, 'Page words')));
  assert.equal(await htmlWhenReady(h(load('pageShell'), { asideSide: 'start' }, h('p', null, 'Page words'))), plain);
  const sections = await htmlWhenReady(h(load('pageShell'), { sections: true }, h('p', null, 'Page words')));
  assert.equal(await shell({ sections: true, asideSide: 'start' }), sections);
});

const months = [
  { id: 'nov', label: 'November' },
  { id: 'nov-menu', label: 'New menu', level: 3 },
  { id: 'oct', label: 'October' },
  { id: 'sep', label: 'September' },
];
const row = (props) => htmlWhenReady(h(load('onThisPage'), { layout: 'row', items: months, 'aria-label': 'Months', ...props }));

test('OnThisPage row is a sticky nav of links', async () => {
  const out = await row({});
  const [, label, classes] = out.match(/^<nav aria-label="([^"]*)"[^>]* class="([^"]*)"/);
  assert.equal(label, 'Months');
  for (const c of ['sticky', 'top-[var(--os-header-offset,0px)]', 'overflow-x-auto', 'bg-background-default', 'border-b']) assert.ok(classes.split(' ').includes(c), c);
  for (const id of ['nov', 'oct', 'sep']) assert.equal(out.split(`href="#${id}"`).length, 2, id);
  assert.equal((out.match(/aria-current="location"/g) || []).length, 1);
  assert.doesNotMatch(out, /role="tab/);
});

test('OnThisPage row does not draw level 3 items', async () => {
  assert.doesNotMatch(await row({}), /New menu/);
  assert.equal(await row({ items: months.slice(0, 2) }), '');
});

test('OnThisPage row in a root sticks to the top of that root', async () => {
  const classes = (await row({ root: 'pane' })).match(/class="([^"]*)"/)[1].split(' ');
  assert.ok(classes.includes('top-0'));
  assert.ok(!classes.includes('top-[var(--os-header-offset,0px)]'));
});

test('OnThisPage layout column equals the default', async () => {
  assert.equal(await row({ layout: 'column' }), await row({ layout: undefined }));
});

const cellClasses = (out) => out.match(/class="([^"]*)"/)[1].split(' ');
const stackedCell = (props) => htmlWhenReady(h(load('tableContainer'), { stackOnPhone: true }, h(load('tableRow'), null, h(load('tableCell'), { label: 'Created', ...props }, 'May 3'))));

test('highlighted fills the cell, and the header turns primary', async () => {
  const cell = cellClasses(await htmlWhenReady(h(load('tableCell'), { highlighted: true }, 'Yes')));
  assert.ok(cell.includes('bg-background-accent200'));
  assert.ok(cell.includes('transition-colors') && cell.includes('motion-reduce:transition-none'));
  const head = cellClasses(await htmlWhenReady(h(load('tableHeaderCell'), { highlighted: true }, 'Plan')));
  assert.ok(head.includes('bg-background-accent200'));
  assert.ok(head.includes('text-fg-primary'));
  assert.ok(!head.includes('text-fg-secondary'));
  const stacked = (await stackedCell({ highlighted: true })).match(/<div role="cell" class="([^"]*)"/)[1].split(' ');
  assert.ok(stacked.includes('bg-background-accent200'));
  assert.ok(stacked.includes('max-sm:border-t-0') && stacked.includes('max-sm:flex'));
  assert.match(await stackedCell({ highlighted: true }), /text-fg-primary[^"]*max-sm:block">Created/);
});

test('highlighted false has no fill but keeps the transition, undefined is released markup', async () => {
  for (const [name, props] of [['tableCell', {}], ['tableHeaderCell', {}]]) {
    const off = cellClasses(await htmlWhenReady(h(load(name), { ...props, highlighted: false }, 'x')));
    assert.ok(!off.includes('bg-background-accent200'), name);
    assert.ok(off.includes('transition-colors'), name);
    assert.equal(await htmlWhenReady(h(load(name), { highlighted: undefined }, 'x')), await htmlWhenReady(h(load(name), null, 'x')), name);
  }
  assert.ok(cellClasses(await htmlWhenReady(h(load('tableHeaderCell'), { highlighted: false }, 'x'))).includes('text-fg-secondary'));
});

test('a stacked highlighted cell has room inside its fill, and its words stay in line with the rows around it', async () => {
  const classes = async (props) => (await stackedCell(props)).match(/<div role="cell" class="([^"]*)"/)[1].split(' ');
  // The side padding and the opposite margin are the same size, so the words do not move
  const on = await classes({ highlighted: true });
  for (const c of ['max-sm:-mx-2', 'max-sm:px-2']) assert.ok(on.includes(c), c);
  assert.ok(!on.includes('max-sm:px-0'));
  // False has the same box, so only the fill fades
  const fill = (c) => c !== 'bg-background-accent200';
  assert.deepEqual(await classes({ highlighted: false }), on.filter(fill));
  const unset = await classes({});
  assert.ok(unset.includes('max-sm:px-0'));
  assert.ok(!unset.includes('max-sm:-mx-2') && !unset.includes('max-sm:px-2'));
});

// Cases: blog-index lead, section-index pictures, legal-page plain
const casesDir = path.join(__dirname, '..', 'cases');
const render = (id, option) => htmlWhenReady(h(require(path.join(dist, 'cases', id, `${option}.jsx`)).default));
const headings = (out, level) => [...out.matchAll(new RegExp(`<h${level}[ >][\\s\\S]*?</h${level}>`, 'g'))].map((m) => m[0].replace(/<[^>]+>/g, ''));

test('blog-index lead shows ten posts on page one, all level 2 headings, with no count or label', async () => {
  const out = await render('blog-index', 'lead');
  assert.equal(headings(out, 2).length, 10);
  assert.equal(headings(out, 3).length, 0);
  assert.equal(headings(out, 1).length, 1);
  assert.equal((out.match(/<article /g) || []).length, 10);
  assert.ok(out.indexOf('How task threads work') < out.indexOf('Pin what people need'));
  assert.match(out.match(/<article class="([^"]*)"/)[1], /\bmd:grid-cols-2\b/);
  assert.doesNotMatch(out, /Latest|Try|\d+ posts/);
  assert.match(out, /aria-label="Blog pages"/);
  assert.match(out, /1 of 2|page 1/i);
});

test('section-index pictures has six links named by their titles, and every picture is decoration', async () => {
  const out = await render('section-index', 'pictures');
  const links = [...out.matchAll(/<a [^>]*href="#[^"]*"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
  assert.deepEqual(links, ['Get started', 'Channels', 'Tasks', 'Notes', 'The agent', 'Plans and billing']);
  const imgs = out.match(/<img [^>]*>/g) || [];
  assert.equal(imgs.length, 6);
  for (const img of imgs) assert.match(img, /alt=""/);
});

test('legal-page plain has five level 2 headings, no list of sections, and the sample text first', async () => {
  const out = await render('legal-page', 'plain');
  assert.equal(headings(out, 2).length, 5);
  assert.doesNotMatch(out, /<nav/);
  // The Alert shows after mount, so server markup has none. Its place in the source is the first child.
  const source = require('node:fs').readFileSync(path.join(casesDir, 'legal-page', 'plain.tsx'), 'utf8');
  assert.match(source, /<Alert type="info"[^>]*message="Sample text\. This is not a real agreement\."[^>]*autoDismiss=\{false\}/);
  assert.ok(source.indexOf('<Alert') < source.indexOf('<PageHeader'));
});

test('the three new options pass validate, last in their cases, and use ODS only', () => {
  const fs = require('node:fs');
  const { loadCases } = require('./cases/load');
  const { validateCases } = require('./cases/validate');
  const { odsViolations } = require('./cases/ods-only');
  const all = loadCases(casesDir);
  for (const [id, option, count] of [['blog-index', 'lead', 3], ['section-index', 'pictures', 3], ['legal-page', 'plain', 2]]) {
    const c = all.find((x) => x.id === id);
    assert.doesNotThrow(() => validateCases([c]), id);
    assert.equal(c.options.length, count);
    assert.equal(c.options[c.options.length - 1].id, option);
    const file = path.join(casesDir, id, `${option}.tsx`);
    const source = fs.readFileSync(file, 'utf8');
    assert.deepEqual(odsViolations(source, file), [], id);
    assert.doesNotMatch(source, /className/, id);
  }
});

// Cases: page-end newer-older, long-form-page with-posts
const plainText = (markup) => markup.replace(/<[^>]+>/g, '');
// The LinkCards of a page: the links with a mono caption line
const linkCards = (out) =>
  [...out.matchAll(/<a [^>]*href="(#[^"]*)"[^>]*>((?:(?!<\/a>)[\s\S])*)<\/a>/g)]
    .filter((m) => /font-mono/.test(m[2]))
    .map((m) => ({ href: m[1], title: plainText(m[2].match(/text-subtitle1[^>]*>([^<]*)/)[1]), caption: m[2].match(/font-mono[^>]*>([^<]*)/)[1] }));
// The blog's posts, newest first, from the blog index example
const blogPosts = () =>
  [...require('node:fs').readFileSync(path.join(casesDir, 'blog-index', 'lead.tsx'), 'utf8').matchAll(/\{ id: '([^']*)', date: '([^']*)', title: '([^']*)'/g)].map(([, id, date, title]) => ({ id, date, title }));

test('page-end newer-older has two cards named for the posts on each side, the newer one first', async () => {
  const out = await render('page-end', 'newer-older');
  const cards = linkCards(out);
  assert.deepEqual(cards.map((c) => c.caption), ['Newer', 'Older']);
  const titles = blogPosts().map((p) => p.title);
  const at = titles.indexOf(headings(out, 1)[0]);
  assert.ok(at > 0);
  assert.deepEqual(cards.map((c) => c.title), [titles[at - 1], titles[at + 1]]);
  assert.match(out, /\bmd:grid-cols-2\b/);
});

test('long-form-page with-posts has the list before the article, one current post, and ends on newer, older and Back to top', async () => {
  const out = await render('long-form-page', 'with-posts');
  const nav = out.match(/<nav aria-label="Posts"[\s\S]*?<\/nav>/)[0];
  assert.ok(nav.indexOf('type="search"') > 0 && nav.indexOf('type="search"') < nav.indexOf('<a '));
  assert.ok(out.indexOf(nav) < out.indexOf('<h1'));
  assert.equal((out.match(/aria-current="page"/g) || []).length, 1);

  // The list is the blog's posts in date order, and the open post is the page's title and date
  const posts = blogPosts();
  const links = [...nav.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({ current: /aria-current="page"/.test(m[1]), title: plainText(m[2]) }));
  assert.deepEqual(links.map((l) => l.title), posts.map((p) => p.title));
  const at = links.findIndex((l) => l.current);
  assert.deepEqual(headings(out, 1), [posts[at].title]);
  assert.ok(out.includes(posts[at].date));

  assert.deepEqual(linkCards(out).map(({ caption, title, href }) => [caption, title, href]), [
    ['Newer', posts[at - 1].title, `#${posts[at - 1].id}`],
    ['Older', posts[at + 1].title, `#${posts[at + 1].id}`],
  ]);
  const all = [...out.matchAll(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)];
  const last = all[all.length - 1];
  assert.equal(last[1], '#long-form-page-top');
  assert.match(out, /^<main [^>]*id="long-form-page-top"/);
  assert.equal(plainText(last[2]), 'Back to top');

  // The status is on the page, empty, before the words in it change
  assert.match(out, /<p role="status"[^>]*><\/p>/);
  assert.equal(headings(out, 3).length, 0);
});

test('newer-older and with-posts pass validate, last in their cases, and use ODS only', () => {
  const fs = require('node:fs');
  const { loadCases } = require('./cases/load');
  const { validateCases } = require('./cases/validate');
  const { odsViolations } = require('./cases/ods-only');
  const all = loadCases(casesDir);
  for (const [id, option] of [['page-end', 'newer-older'], ['long-form-page', 'with-posts']]) {
    const c = all.find((x) => x.id === id);
    assert.doesNotThrow(() => validateCases([c]), id);
    assert.equal(c.options.length, 4);
    assert.equal(c.options[3].id, option);
    const file = path.join(casesDir, id, `${option}.tsx`);
    assert.deepEqual(odsViolations(fs.readFileSync(file, 'utf8'), file), [], id);
  }
});

// Cases: changelog month-row, comparison-page highlight
test('changelog month-row has three months at level 2 and their entries at level 3, newest first, under a nav of months', async () => {
  const out = await render('changelog', 'month-row');
  const found = [...out.matchAll(/<h([123])[^>]*?(?: id="([^"]*)")?[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: Number(m[1]), id: m[0].match(/ id="([^"]*)"/)?.[1], text: plainText(m[3]) }));
  assert.equal(found[0].level, 1);
  const months = found.filter((x) => x.level === 2);
  assert.deepEqual(months.map((x) => x.id), ['changelog-month-2026-11', 'changelog-month-2026-10', 'changelog-month-2026-09']);
  assert.deepEqual(months.map((x) => x.text), ['November 2026', 'October 2026', 'September 2026']);
  const entries = found.filter((x) => x.level === 3);
  for (const x of entries) assert.match(x.id, /^changelog-month-row-/);
  assert.equal(new Set(found.map((x) => x.id)).size, found.length);

  // Each entry's date is in the month it is under, and no entry is older than the next
  const parts = out.split(/<h2 /).slice(1);
  const dates = parts.map((part) => [...part.matchAll(/>((?:Nov|Oct|Sep) \d+, 2026)</g)].map((m) => m[1]));
  assert.equal(dates.flat().length, entries.length);
  ['Nov', 'Oct', 'Sep'].forEach((m, i) => assert.ok(dates[i].length && dates[i].every((d) => d.startsWith(m)), m));
  const times = dates.flat().map((d) => Date.parse(d));
  assert.deepEqual(times, [...times].sort((a, b) => b - a));

  const nav = out.match(/<nav aria-label="Months"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...nav.matchAll(/href="#([^"]*)"/g)].map((m) => m[1]), months.map((x) => x.id));
  assert.ok(out.indexOf('<h1') < out.indexOf(nav) && out.indexOf(nav) < out.indexOf('<h2'));
});

test('comparison-page highlight starts on Both with no fill, and has three cards with the middle one in accent', async () => {
  const out = await render('comparison-page', 'highlight');
  const group = out.match(/<div role="radiogroup" aria-label="Highlight"[\s\S]*?<\/div><\/button><\/div>/)[0];
  assert.deepEqual([...group.matchAll(/<button [^>]*aria-checked="(true|false)"[^>]*>([\s\S]*?)<\/button>/g)].map((m) => [plainText(m[2]), m[1]]), [['Both', 'true'], ['Acme', 'false'], ['Plumvale', 'false']]);
  const table = out.match(/<div role="table"[\s\S]*?<h2/)[0];
  assert.doesNotMatch(table, /bg-background-accent200/);
  assert.ok(out.indexOf(group) < out.indexOf('role="table"'));

  const cards = [...out.matchAll(/<article class="([^"]*)"[\s\S]*?<\/article>/g)];
  assert.deepEqual(cards.map((m) => headings(m[0], 3)[0]), ['Pick Acme when', 'Pick both when', 'Pick Plumvale when']);
  assert.deepEqual(cards.map((m) => m[1].includes('bg-background-accent200')), [false, true, false]);
  assert.ok(out.indexOf('role="table"') < out.indexOf('<article'));
});

test('comparison-page highlight has the rows, the sources and the date of table', async () => {
  const facts = (out) => ({
    cells: [...out.matchAll(/<div role="(columnheader|rowheader|cell)"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => [m[1], plainText(m[2])]),
    sources: [...out.matchAll(/<a [^>]*href="(https:[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], plainText(m[2])]),
    checked: out.match(/Checked on [^<]*/)[0],
  });
  const table = facts(await render('comparison-page', 'table'));
  assert.equal(table.cells.length, 24);
  assert.equal(table.sources.length, 6);
  assert.deepEqual(facts(await render('comparison-page', 'highlight')), table);
});

test('month-row and highlight pass validate, last in their cases, and use ODS only', () => {
  const fs = require('node:fs');
  const { loadCases } = require('./cases/load');
  const { validateCases } = require('./cases/validate');
  const { odsViolations } = require('./cases/ods-only');
  const all = loadCases(casesDir);
  for (const [id, option, count] of [['changelog', 'month-row', 3], ['comparison-page', 'highlight', 2]]) {
    const c = all.find((x) => x.id === id);
    assert.doesNotThrow(() => validateCases([c]), id);
    assert.equal(c.options.length, count);
    assert.equal(c.options[count - 1].id, option);
    const file = path.join(casesDir, id, `${option}.tsx`);
    assert.deepEqual(odsViolations(fs.readFileSync(file, 'utf8'), file), [], id);
  }
});

// Case: support-page questions
test('support-page questions has the address before the first question, and headings in order', async () => {
  const out = await render('support-page', 'questions');
  assert.deepEqual(headings(out, 1), ['Support']);
  assert.deepEqual(headings(out, 2), ['Common questions']);
  assert.equal(headings(out, 3).length, 6);
  assert.equal([...out.matchAll(/<h([1-6])[ >]/g)].map((m) => m[1]).join(''), '12333333');
  // The words of the link are the address, and a field to copy it comes after
  const address = out.match(/<a [^>]*href="mailto:help@acme\.example"[^>]*>([^<]*)<\/a>/);
  assert.equal(address[1], 'help@acme.example');
  const copy = out.match(/<input [^>]*id="support-page-address"[^>]*>/);
  assert.match(copy[0], /value="help@acme\.example"/);
  assert.ok(address.index < copy.index && copy.index < out.indexOf('<h3'));
  assert.match(out, /id="support-page-list-cancel"/);
  assert.doesNotMatch(out, /<details/);
  // Each question says what a person sees, so none is asked as a question
  for (const q of headings(out, 3)) assert.doesNotMatch(q, /\?$/);
  const links = [...out.matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1]);
  assert.equal(links[links.length - 1], '#privacy');
});

test('support-page passes validate with one option, and uses ODS only', () => {
  const fs = require('node:fs');
  const { loadCases } = require('./cases/load');
  const { validateCases } = require('./cases/validate');
  const { odsViolations } = require('./cases/ods-only');
  const c = loadCases(casesDir).find((x) => x.id === 'support-page');
  assert.doesNotThrow(() => validateCases([c]));
  assert.deepEqual(c.options.map((o) => o.id), ['questions']);
  const file = path.join(casesDir, 'support-page', 'questions.tsx');
  assert.deepEqual(odsViolations(fs.readFileSync(file, 'utf8'), file), []);
});
