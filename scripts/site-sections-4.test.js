// Site sections batch 4 (moving parts). Released markup comes from scripts/fixtures/moving-parts-2.41.0.json.
// The SiteHeader fixtures differ from that release in one class: since 2.47.2 a bar with no Menu starts with `pl-4`, not `pl-2`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { dist, htmlWhenReady } = require('./compile-dist');
const { siteSectionCases, siteHeaderCases, tabsCases } = require('./fixtures/moving-parts-props');
const fixture = require('./fixtures/moving-parts-2.41.0.json');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const SiteSection = load('siteSection');
const SiteHeader = load('siteHeader');
const parts = { TabsContainer: load('tabsContainer'), Tab: load('tab') };

test('SiteSection released cases are unchanged', async () => {
  assert.equal(siteSectionCases.length, Object.keys(fixture.siteSection).length);
  for (const [name, props] of siteSectionCases) {
    assert.equal(await htmlWhenReady(React.createElement(SiteSection, props())), fixture.siteSection[name], name);
  }
});

test('SiteHeader released cases are unchanged', async () => {
  assert.equal(siteHeaderCases.length, Object.keys(fixture.siteHeader).length);
  for (const [name, props] of siteHeaderCases) {
    assert.equal(await htmlWhenReady(React.createElement(SiteHeader, props())), fixture.siteHeader[name], name);
  }
});

test('TabsContainer and Tab released cases are unchanged', async () => {
  assert.equal(tabsCases.length, Object.keys(fixture.tabs).length);
  for (const [name, make] of tabsCases) {
    assert.equal(await htmlWhenReady(make(parts)), fixture.tabs[name], name);
  }
});

test('useAutoAdvance starts at the first step, stopped, in server markup', async () => {
  const useAutoAdvance = require(path.join(dist, 'components', 'useAutoAdvance.js')).default;
  const Probe = () => {
    const { index, playing } = useAutoAdvance(3);
    return React.createElement('p', null, `${index} ${playing}`);
  };
  assert.equal(await htmlWhenReady(React.createElement(Probe)), '<p>0 false</p>');
});

// TabsContainer layout="side" and TabbedPanels
const { renderToStaticMarkup } = require('react-dom/server');
const h = React.createElement;
const trackClass = (markup) => markup.match(/role="tablist"[^>]*class="([^"]*)"/)[1].split(/\s+/);
const sideClasses = ['md:flex-col', 'md:overflow-x-visible', 'md:w-full'];
const threeTabs = (props) =>
  h(parts.TabsContainer, { 'aria-label': 'Acme', ...props },
    ['Overview', 'Plans', 'Members'].map((label, i) => h(parts.Tab, { key: label, label, isSelected: i === 0, onClickTab: () => {} })));

test('TabsContainer side stacks the tabs from md, and the row does not', () => {
  const side = renderToStaticMarkup(threeTabs({ layout: 'side' }));
  for (const c of sideClasses) assert.ok(trackClass(side).includes(c), c);
  assert.match(side, /md:whitespace-normal/);
  assert.match(side, /md:text-left/);
  assert.equal((side.match(/role="tab"[^>]*class="[^"]*md:w-full/g) || []).length, 3);
  assert.doesNotMatch(side, /aria-orientation/);
  for (const layout of [undefined, 'top']) {
    const row = renderToStaticMarkup(threeTabs({ layout }));
    for (const c of sideClasses) assert.ok(!trackClass(row).includes(c), c);
    assert.doesNotMatch(row, /md:whitespace-normal|md:text-left/);
  }
});

const tabbedModule = require(path.join(dist, 'components', 'tabbedPanels.jsx'));
const TabbedPanels = tabbedModule.default;
const steps = ['plan', 'build', 'ship'].map((id, i) => ({ id, label: `Step ${i + 1}`, panel: h('p', null, `Panel ${id}`) }));
const panels = (props = {}) =>
  renderToStaticMarkup(h(TabbedPanels, { id: 'acme', items: steps, selected: 'build', onSelect: () => {}, 'aria-label': 'Acme steps', ...props }));

test('TabbedPanels exports TabbedPanels as default and by name', () => {
  assert.equal(tabbedModule.TabbedPanels, TabbedPanels);
});

test('TabbedPanels has one tablist and a panel per item in order, one shown', () => {
  const out = panels();
  assert.equal((out.match(/role="tablist"/g) || []).length, 1);
  assert.match(out, /role="tablist" aria-label="Acme steps"/);
  const shown = [...out.matchAll(/<div role="tabpanel" id="([^"]*)"([^>]*)>/g)];
  assert.deepEqual(shown.map((m) => m[1]), ['acme-plan-panel', 'acme-build-panel', 'acme-ship-panel']);
  assert.deepEqual(shown.map((m) => / hidden=""/.test(m[2])), [true, false, true]);
  assert.match(out, /Panel plan[\s\S]*Panel build[\s\S]*Panel ship/);
});

test('TabbedPanels tab and panel ids pair up', () => {
  const out = panels();
  for (const { id } of steps) {
    assert.match(out, new RegExp(`role="tab" id="acme-${id}-tab" aria-controls="acme-${id}-panel"`));
    assert.match(out, new RegExp(`id="acme-${id}-panel" aria-labelledby="acme-${id}-tab"`));
  }
  assert.match(out, /id="acme-build-tab" aria-controls="acme-build-panel" aria-selected="true"/);
});

test('TabbedPanels top is a column, side a grid from md', () => {
  const rootOf = (markup) => markup.match(/^<div class="([^"]*)"/)[1];
  assert.equal(rootOf(panels()), 'flex flex-col gap-large');
  assert.equal(rootOf(panels({ layout: 'side' })), 'grid gap-large md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:items-start');
  assert.ok(trackClass(panels({ layout: 'side' })).includes('md:flex-col'));
  assert.ok(!trackClass(panels()).includes('md:flex-col'));
});

test('TabbedPanels passes the hold handlers to its root', () => {
  const seen = [];
  const hold = Object.fromEntries(['onPointerEnter', 'onPointerLeave', 'onFocus', 'onBlur'].map((k) => [k, () => seen.push(k)]));
  const root = TabbedPanels({ id: 'acme', items: steps, selected: 'plan', onSelect: () => {}, ...hold });
  for (const k of Object.keys(hold)) {
    assert.equal(typeof root.props[k], 'function', k);
    root.props[k]({});
  }
  assert.deepEqual(seen, Object.keys(hold));
});

// CardStrip
const fs = require('node:fs');
const Card = load('card');
const stripCards = ['Plans', 'Notes', 'Owners'].map((title) => h(Card, { key: title, title, body: `${title} for Acme.` }));
const strip = (props) => h(load('cardStrip'), { 'aria-label': 'What Acme can do', ...props }, stripCards);

test('CardStrip exports CardStrip as default and by name', () => {
  const mod = require(path.join(dist, 'components', 'cardStrip.jsx'));
  assert.equal(mod.CardStrip, mod.default);
});

test('CardStrip server markup is a still row: the cards once, in a named region that scrolls, no Button, no copy', async () => {
  const markup = await htmlWhenReady(strip());
  const region = markup.match(/<div[^>]*role="region"[^>]*>/);
  assert.ok(region, 'a region');
  assert.match(region[0], /aria-label="What Acme can do"/);
  assert.match(region[0], /tabindex="0"/);
  assert.match(region[0], /overflow-x-auto/);
  assert.doesNotMatch(region[0], /overflow-hidden/);
  assert.equal((markup.match(/<li /g) || []).length, 3);
  const titles = [...markup.matchAll(/<h3[^>]*>([^<]*)<\/h3>/g)].map((m) => m[1]);
  assert.deepEqual(titles, ['Plans', 'Notes', 'Owners']);
  assert.doesNotMatch(markup, /<button/);
  assert.doesNotMatch(markup, /aria-hidden="true"/);
  assert.doesNotMatch(markup, /inert/);
  assert.doesNotMatch(markup, /os-strip-move/);
});

test('CardStrip sets --os-strip-cards to the number of cards', async () => {
  const markup = await htmlWhenReady(strip());
  assert.match(markup, /<ul[^>]*style="--os-strip-cards:3"/);
});

test('CardStrip keyframe classes are all motion-safe', () => {
  const source = fs.readFileSync(path.join(dist, 'components', 'cardStrip.jsx'), 'utf8');
  const keyframe = source.match(/[^\s'"`]*(os-strip-move|animation:)[^\s'"`]*/g) || [];
  assert.ok(keyframe.length > 0, 'the strip has a keyframe class');
  for (const c of keyframe) assert.ok(c.startsWith('motion-safe:'), c);
});

// SiteSection toneTurn and fadeUnderHeader
const plainProps = () => siteSectionCases.find(([name]) => name === 'plain')[1]();
const sectionTag = (markup) => markup.match(/^<section[^>]*>/)[0];
const unescape = (text) => text.replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
const classesOf = (tag) => unescape((tag.match(/class="([^"]*)"/) || [, ''])[1]).split(/\s+/).filter(Boolean);
const turnClasses = [
  'bg-background-default',
  'text-fg-primary',
  'motion-safe:transition-[background-color,color]',
  'motion-safe:duration-[var(--os-duration-section)]',
  'motion-safe:ease-section',
];

test('SiteSection toneTurn server markup is the page tone, with the transition behind motion-safe', async () => {
  const classes = classesOf(sectionTag(await htmlWhenReady(h(SiteSection, { ...plainProps(), toneTurn: true }))));
  assert.ok(!classes.includes('dark'), 'no dark');
  for (const c of turnClasses) assert.ok(classes.includes(c), c);
  assert.ok(!classes.some((c) => c.startsWith('motion-reduce:')), 'no motion-reduce class');
});

test('SiteSection toneTurn does nothing on an inverse section', async () => {
  assert.equal(await htmlWhenReady(h(SiteSection, { ...plainProps(), tone: 'inverse', toneTurn: true })), fixture.siteSection.inverse);
});

const fadeGuard = 'motion-safe:supports-[animation-timeline:view()]:[&>*]:';
const fadeClasses = [
  '[animation-name:os-fade-under-header]',
  '[animation-timing-function:ease-in]',
  '[animation-fill-mode:forwards]',
  '[animation-duration:auto]',
  '[animation-timeline:view()]',
  '[animation-range-start:exit-crossing_calc(100%_-_160px)]',
  '[animation-range-end:exit-crossing_calc(100%_-_60px)]',
].map((c) => fadeGuard + c);

test('SiteSection fadeUnderHeader puts guarded longhand animation classes on the inner wrapper', async () => {
  const markup = await htmlWhenReady(h(SiteSection, { ...plainProps(), fadeUnderHeader: true }));
  assert.equal(sectionTag(markup), '<section>');
  const inner = classesOf(markup.match(/^<section[^>]*><div[^>]*>/)[0].replace(/^<section[^>]*>/, ''));
  for (const c of fadeClasses) assert.ok(inner.includes(c), c);
  for (const c of inner.filter((c) => c.includes('animation'))) assert.ok(c.startsWith(fadeGuard), c);
  assert.doesNotMatch(markup, /\[animation:/);
});

test('SiteSection fadeUnderHeader compiles to the range with spaces in calc', () => {
  const css = fs.readFileSync(path.join(dist, 'browser', 'ods-default.css'), 'utf8');
  assert.ok(css.includes('{animation-range-start:exit-crossing calc(100% - 160px)}'));
  assert.ok(css.includes('{animation-range-end:exit-crossing calc(100% - 60px)}'));
  assert.ok(css.includes('animation-timeline:view()'));
  assert.match(css, /@supports \(animation-timeline:view\(\)\)/);
});

// SiteHeader followTone
const headerProps = (extra) => ({
  brand: { href: '#top', name: 'Acme' },
  links: [{ label: 'Features', href: '#features', current: true }, { label: 'Pricing', href: '#pricing' }],
  ...extra,
});
const headerClasses = (markup) => classesOf(markup.match(/<header[^>]*>/)[0]);
// The links in the bar: inside the Main nav before the header closes
const barLinkClasses = (markup) =>
  [...markup.slice(0, markup.indexOf('</header>')).matchAll(/<a href="#(?:features|pricing)"[^>]*>/g)].map((m) => classesOf(m[0]));
const followClasses = ['motion-safe:transition-colors', 'motion-safe:duration-[var(--os-duration-slide)]', 'motion-safe:ease-out'];

test('SiteHeader followTone server markup has no dark, and the bar and its links ease their colors behind motion-safe', async () => {
  for (const surface of ['solid', 'glass', 'clear']) {
    const markup = await htmlWhenReady(h(SiteHeader, headerProps({ surface, followTone: true })));
    const bar = headerClasses(markup);
    assert.ok(!bar.includes('dark'), `${surface}: no dark`);
    for (const c of followClasses) assert.ok(bar.includes(c), `${surface}: ${c}`);
    assert.ok(!bar.some((c) => c.startsWith('motion-reduce:')), `${surface}: no motion-reduce class`);
    const links = barLinkClasses(markup);
    assert.equal(links.length, 2);
    for (const link of links) for (const c of followClasses) assert.ok(link.includes(c), `${surface} link: ${c}`);
  }
});

test('SiteHeader followTone on clear-until-scrolled adds color to its one transition', async () => {
  const markup = await htmlWhenReady(h(SiteHeader, headerProps({ surface: 'clear-until-scrolled', followTone: true })));
  const bar = headerClasses(markup);
  assert.ok(!bar.includes('dark'));
  assert.ok(bar.includes('transition-[background-color,border-color,backdrop-filter,color]'));
  assert.ok(!bar.includes('transition-[background-color,border-color,backdrop-filter]'));
  // One duration and one transition set on the bar
  assert.deepEqual(bar.filter((c) => /(^|:)duration-/.test(c)), ['duration-[var(--os-duration-section)]']);
  assert.deepEqual(bar.filter((c) => /(^|:)transition-(colors|\[)/.test(c)), ['transition-[background-color,border-color,backdrop-filter,color]']);
  for (const link of barLinkClasses(markup)) for (const c of followClasses) assert.ok(link.includes(c), c);
});

test('SiteHeader followTone leaves the phone menu links plain', async () => {
  const markup = await htmlWhenReady(h(SiteHeader, headerProps({ followTone: true })));
  // The Drawer is closed in server markup; the only links with the classes are the two in the bar
  assert.equal((markup.match(/motion-safe:transition-colors/g) || []).length, 3);
});

// Cases: product-demo prompts and clickable-app, product-steps
const casesDir = path.join(__dirname, '..', 'cases');
const example = (id, option) => require(path.join(dist, 'cases', id, `${option}.jsx`));
const render = (id, option) => htmlWhenReady(h(example(id, option).default));

test('product-demo prompts: questions are at most 28 characters and replies at most 220', () => {
  const { prompts } = example('product-demo', 'prompts');
  assert.equal(prompts.length, 3);
  for (const p of prompts) {
    assert.ok(p.question.length <= 28, `${p.question} is ${p.question.length}`);
    assert.ok(p.reply.length <= 220, `${p.reply.length}: ${p.reply}`);
  }
});

test('product-demo prompts server markup shows the first answer whole, with its sources, and no field or live region', async () => {
  const { prompts } = example('product-demo', 'prompts');
  const markup = await render('product-demo', 'prompts');
  for (const p of prompts) assert.ok(markup.includes(`>${p.question}</span>`), p.question);
  assert.ok(markup.includes(prompts[0].reply));
  for (const s of prompts[0].sources) assert.ok(markup.includes(s.title), s.title);
  assert.ok(!markup.includes(prompts[1].reply));
  assert.ok(markup.includes('>Example<'));
  assert.doesNotMatch(markup, /aria-live|role="status"|role="log"|<input|<textarea/);
});

test('product-demo clickable-app server markup has the four areas as side tabs, Inbox shown, and no timer Button', async () => {
  const markup = await render('product-demo', 'clickable-app');
  const tabs = [...markup.matchAll(/role="tab"[^>]*>/g)];
  assert.equal(tabs.length, 4);
  for (const name of ['Inbox', 'Projects', 'Ask', 'Settings']) assert.ok(markup.includes(`id="acme-app-${name.toLowerCase()}-tab"`), name);
  assert.match(markup, /id="acme-app-inbox-tab"[^>]*aria-selected="true"/);
  assert.equal((markup.match(/role="tabpanel"/g) || []).length, 4);
  assert.ok(markup.includes('>Example<'));
  assert.doesNotMatch(markup, />(Pause|Play)</);
});

test('product-steps beside server markup is stopped: Play first, then five side tabs on the first step', async () => {
  const markup = await render('product-steps', 'beside');
  const firstButton = markup.match(/<button[^>]*>[\s\S]*?<\/button>/)[0];
  assert.match(firstButton, />Play</);
  assert.equal((markup.match(/role="tab"/g) || []).length, 5);
  assert.match(markup, /id="product-steps-workspace-tab"[^>]*aria-selected="true"/);
  assert.doesNotMatch(markup, /aria-live|role="status"/);
});

test('product-steps passes validate', () => {
  const { loadCases } = require('./cases/load');
  const { validateCases } = require('./cases/validate');
  const all = loadCases(casesDir);
  const steps = all.find((c) => c.id === 'product-steps');
  assert.ok(steps);
  assert.doesNotThrow(() => validateCases([steps]));
  assert.deepEqual(steps.options.map((o) => o.id), ['beside']);
  const demo = all.find((c) => c.id === 'product-demo');
  assert.deepEqual(demo.options.map((o) => o.id), ['still', 'scripted', 'prompts', 'clickable-app']);
  assert.doesNotThrow(() => validateCases([demo]));
});

// Case: site-home-page, four whole pages
const homeOptions = ['panels', 'product-first', 'features', 'rails'];

test('site-home-page passes validate, with four options in order', () => {
  const { loadCases } = require('./cases/load');
  const { validateCases } = require('./cases/validate');
  const home = loadCases(casesDir).find((c) => c.id === 'site-home-page');
  assert.ok(home);
  assert.doesNotThrow(() => validateCases([home]));
  assert.deepEqual(home.options.map((o) => o.id), homeOptions);
  assert.equal(new Set(home.options.map((o) => o.useWhen)).size, 4);
});

test('site-home-page examples are built from ODS only, with no className', () => {
  const fs = require('node:fs');
  const { odsViolations } = require('./cases/ods-only');
  for (const option of homeOptions) {
    const file = path.join(casesDir, 'site-home-page', `${option}.tsx`);
    const source = fs.readFileSync(file, 'utf8');
    assert.deepEqual(odsViolations(source, file), [], option);
    assert.doesNotMatch(source, /className/, option);
  }
});

test('site-home-page: each option renders on the server with one header, one main, one h1 and one footer', async () => {
  for (const option of homeOptions) {
    const markup = await render('site-home-page', option);
    assert.equal((markup.match(/<h1[\s>]/g) || []).length, 1, `${option} h1`);
    assert.equal((markup.match(/<header[\s>]/g) || []).length, 1, `${option} header`);
    assert.equal((markup.match(/<main[\s>]/g) || []).length, 1, `${option} main`);
    assert.equal((markup.match(/<footer[\s>]/g) || []).length, 1, `${option} footer`);
  }
});

test('site-home-page panels: the first section is under the bar, and only a later one turns and fades', async () => {
  const markup = await render('site-home-page', 'panels');
  const sections = [...markup.matchAll(/<section[^>]*>/g)].map((m) => m[0]);
  assert.match(sections[0], /mt-\[calc\(-1\*var\(--os-header-offset,0px\)\)\]/);
  const turning = sections.map((t, i) => (t.includes('motion-safe:ease-section') ? i : -1)).filter((i) => i >= 0);
  assert.deepEqual(turning, [1]);
  assert.match(sections[1], /id="panels-about"/);
  assert.equal((markup.match(/\[animation-name:os-fade-under-header\]/g) || []).length, 1);
  assert.ok(markup.indexOf('[animation-name:os-fade-under-header]') > markup.indexOf('id="panels-about"'));
});

test('site-home-page product-first keeps the prompts demo the same as product-demo prompts: timings and limits', () => {
  const fs = require('node:fs');
  const timings = (file) => {
    const source = fs.readFileSync(path.join(casesDir, file), 'utf8');
    return Object.fromEntries(['thinkingAt', 'toolAt', 'replyAt', 'typeEvery', 'typeChars'].map((name) => {
      const m = source.match(new RegExp(`const ${name} = (\\d+);`));
      assert.ok(m, `${file} declares ${name}`);
      return [name, Number(m[1])];
    }));
  };
  const copy = timings('site-home-page/product-first.tsx');
  assert.deepEqual(copy, timings('product-demo/prompts.tsx'));
  assert.deepEqual(copy, { thinkingAt: 700, toolAt: 1700, replyAt: 2600, typeEvery: 18, typeChars: 2 });
  const { prompts } = example('site-home-page', 'product-first');
  const original = example('product-demo', 'prompts').prompts;
  assert.ok(prompts.length >= 1);
  for (const p of prompts) {
    assert.ok(p.question.length <= 28, `${p.question} is ${p.question.length}`);
    assert.ok(p.reply.length <= 220, `${p.reply.length}: ${p.reply}`);
    // Each question in the copy is one of the original's, with the same answer
    assert.deepEqual(p, original.find((o) => o.question === p.question), p.question);
  }
});

// Case: content-home-page, two whole pages
const contentOptions = ['docs', 'portfolio'];

test('content-home-page passes validate, with two options in order and use-when lines of their own', () => {
  const { loadCases } = require('./cases/load');
  const { validateCases } = require('./cases/validate');
  const all = loadCases(casesDir);
  const content = all.find((c) => c.id === 'content-home-page');
  assert.ok(content);
  assert.doesNotThrow(() => validateCases([content]));
  assert.deepEqual(content.options.map((o) => o.id), contentOptions);
  const home = all.find((c) => c.id === 'site-home-page');
  const lines = [...content.options, ...home.options].map((o) => o.useWhen);
  assert.equal(new Set(lines).size, lines.length);
});

test('content-home-page examples are built from ODS only, with no className', () => {
  const fs = require('node:fs');
  const { odsViolations } = require('./cases/ods-only');
  for (const option of contentOptions) {
    const file = path.join(casesDir, 'content-home-page', `${option}.tsx`);
    const source = fs.readFileSync(file, 'utf8');
    assert.deepEqual(odsViolations(source, file), [], option);
    assert.doesNotMatch(source, /className/, option);
  }
});

test('content-home-page: each option renders on the server with one header, one main and one h1; only docs has a footer', async () => {
  for (const option of contentOptions) {
    const markup = await render('content-home-page', option);
    assert.equal((markup.match(/<h1[\s>]/g) || []).length, 1, `${option} h1`);
    assert.equal((markup.match(/<header[\s>]/g) || []).length, 1, `${option} header`);
    assert.equal((markup.match(/<main[\s>]/g) || []).length, 1, `${option} main`);
    assert.equal((markup.match(/<footer[\s>]/g) || []).length, option === 'docs' ? 1 : 0, `${option} footer`);
  }
});

test('content-home-page docs: three media rows that zigzag, each with one check line, then six section links', async () => {
  const markup = await render('content-home-page', 'docs');
  const rows = [...markup.matchAll(/<article[^>]*>[\s\S]*?<\/article>/g)].map((m) => m[0]);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows.map((r) => r.includes('lg:order-2')), [false, true, false]);
  for (const r of rows) assert.equal((r.match(/<li/g) || []).length, 1);
  const tail = markup.slice(markup.indexOf('id="docs-places"'));
  assert.equal((tail.match(/<a [^>]*href="#(start|parts|cases|tokens|motion|changes)"/g) || []).length >= 6, true);
});

test('content-home-page portfolio: a clear-until-scrolled bar over a panel under it, four tiles with two locked, then tabs over masonry', async () => {
  const markup = await render('content-home-page', 'portfolio');
  assert.match(markup, /<header class="sticky top-0 z-10 [^"]*data-\[scrolled=true\]:backdrop-blur-md" data-scrolled="false"/);
  const sections = [...markup.matchAll(/<section[^>]*>/g)].map((m) => m[0]);
  assert.match(sections[0], /mt-\[calc\(-1\*var\(--os-header-offset,0px\)\)\]/);
  const hero = markup.slice(markup.indexOf(sections[0]), markup.indexOf(sections[1]));
  assert.equal((hero.match(/<li[\s>]/g) || []).length, 4);
  assert.equal((hero.match(/>Password</g) || []).length, 2);
  assert.match(hero, /lg:grid-cols-4/);
  assert.equal((markup.match(/role="tab"/g) || []).length, 5);
  assert.match(markup, /id="portfolio-tab-all"[^>]*aria-selected="true"/);
  assert.match(markup, /aria-labelledby="portfolio-projects-heading"/);
});

test('content-home-page portfolio keeps the projects of work-index masonry, and each hero tile counts its own', async () => {
  const { projects } = example('content-home-page', 'portfolio');
  assert.deepEqual(projects, example('work-index', 'masonry').projects);
  const markup = await render('content-home-page', 'portfolio');
  // The hero: from the main to the end of its first section
  const hero = markup.slice(markup.indexOf('<main'), markup.indexOf('</section>'));
  for (const kind of ['agents', 'products', 'systems', 'studies']) {
    const n = projects.filter((p) => p.category === kind).length;
    assert.match(hero, new RegExp(`href="#${kind}"[\\s\\S]*?>${n} projects<`), kind);
  }
  // Each tile's title is an h2, so no level is skipped before 'Projects'
  assert.equal((hero.match(/<h2[\s>]/g) || []).length, 4);
  assert.doesNotMatch(hero, /<h3[\s>]/);
});
