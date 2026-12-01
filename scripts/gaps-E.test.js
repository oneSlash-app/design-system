// Group E: MenuItem level 3, disabled and the link row's onClick; TitleBar actionsWrap.
// AppShell skipping a disabled choice needs a browser: tests/interactions.spec.ts covers it.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const MenuItem = load('menuItem');
const TitleBar = load('titleBar');

const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);
const icon = h('b', null, 'i');
const item = (props) => ({ label: 'Task', icon, ...props });
const rowClass = (markup) => markup.match(/<div (?:id="[^"]*" )?(?:role|tabindex)=[^>]*class="([^"]*)"/)[1].split(/\s+/).filter(Boolean);

// MenuItem has no hooks, so calling it gives its elements, with the handlers on them
const parts = (props) => {
  const out = MenuItem(props);
  return typeof out.props.href === 'string' ? { link: out, row: out.props.children } : { link: null, row: out };
};
const press = (row, key) => {
  const seen = { prevented: false, clicked: 0 };
  const target = { click: () => { seen.clicked += 1; } };
  row.props.onKeyDown({ key, target, currentTarget: target, preventDefault: () => { seen.prevented = true; } });
  return seen;
};

// Output captured from 2.26.0 (git show HEAD:components/menuItem.tsx and titleBar.tsx)
const menu226 = {
  row: "<div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-5 h-5 flex-shrink-0 flex items-center justify-center\"><b>i</b></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body2 text-fg-primary\">Copy</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div>",
  rowFull: "<div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        bg-primary-dark text-primary-contrast\n        \n      \" style=\"width:100%\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><b>i</b></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-primary-contrast\">Inbox</span><span class=\"truncate text-body2 opacity-70 text-primary-contrast\">Two</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"><div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5  text-primary-contrast border border-transparent    \"><div class=\"flex flex-col text-center\"><span>3</span></div></div><div><i></i></div></div></div>",
  option: "<div role=\"option\" tabindex=\"-1\" aria-selected=\"false\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 bg-background-accent200\n        \n      \" style=\"width:100%\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><b>i</b></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Ana</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div>",
  link: "<a aria-label=\"Docs page\" aria-current=\"page\" class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/docs\"><div class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><b>i</b></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Docs</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></a>",
  level2: "<div class=\"pl-6\"><div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><b>i</b></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Task</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></div>",
  level2Link: "<div class=\"pl-6\"><a class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/t\"><div class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><b>i</b></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Task</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></a></div>",
};
const bar226 = {
  plain: "<div class=\"flex min-w-0 items-center gap-2\"><h1 tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Website</h1></div>",
  actions: "<div class=\"flex min-w-0 items-center gap-2\"><h1 tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Website</h1><div class=\"flex shrink-0 items-center gap-2\"><i></i></div></div>",
  back: "<div class=\"flex min-w-0 items-center gap-2 flex-wrap md:flex-nowrap\"><div class=\"flex shrink-0 basis-full items-center md:basis-auto\"><b></b></div><h1 tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Website</h1><div class=\"flex shrink-0 items-center gap-2\"><i></i></div></div>",
  below: "<div class=\"flex min-w-0 items-center gap-2 flex-wrap md:flex-nowrap\"><h1 tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Website</h1><div class=\"flex shrink-0 items-center gap-2 basis-full md:basis-auto\"><i></i></div></div>",
  meta: "<div class=\"flex min-w-0 items-center gap-2\"><div class=\"flex min-w-0 flex-1 flex-col gap-1\"><h2 id=\"t\" tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 break-words outline-none\">Website</h2><div class=\"flex flex-wrap items-center gap-small text-body2 text-fg-secondary\">Due</div></div><div class=\"flex shrink-0 items-center gap-2\"><i></i></div></div>",
  phone: "<div class=\"flex min-w-0 items-center gap-2\"><h1 tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Website</h1><div class=\"hidden md:flex shrink-0 items-center gap-2\"><i></i></div><div class=\"flex shrink-0 items-center gap-2 md:hidden\"><u></u></div></div>",
};

const menuProps = {
  row: { label: 'Copy', icon, size: 'small' },
  rowFull: { label: 'Inbox', icon, isSelected: true, secondLabel: 'Two', tag: { label: '3', variant: 'textOnly' }, rightAction: h('i'), onClick: () => {} },
  option: { label: 'Ana', icon, role: 'option', isActive: true, tabIndex: -1 },
  link: { label: 'Docs', icon, href: '/docs', onClick: () => {}, 'aria-current': 'page', 'aria-label': 'Docs page' },
  level2: item({ level: 2 }),
  level2Link: item({ level: 2, href: '/t' }),
};
const barProps = {
  plain: { title: 'Website' },
  actions: { title: 'Website', actions: h('i') },
  back: { title: 'Website', back: h('b'), actions: h('i') },
  below: { title: 'Website', actions: h('i'), actionsBelow: true },
  meta: { title: 'Website', level: 2, id: 't', meta: 'Due', actions: h('i') },
  phone: { title: 'Website', actions: h('i'), phoneActions: h('u'), actionsBelow: true },
};

test('MenuItem renders byte for byte as 2.26.0 without disabled and level 3', () => {
  for (const [name, props] of Object.entries(menuProps)) {
    assert.equal(html(h(MenuItem, props)), menu226[name], name);
    assert.equal(html(h(MenuItem, { ...props, disabled: false })), menu226[name], `${name}, disabled false`);
  }
  assert.equal(html(h(MenuItem, { ...menuProps.row, level: 1 })), menu226.row);
});

test('MenuItem level 3 wraps the same row two steps in, as a button or a link', () => {
  for (const [two, props] of [['level2', menuProps.level2], ['level2Link', menuProps.level2Link]]) {
    assert.equal(html(h(MenuItem, { ...props, level: 3 })), menu226[two].replace('<div class="pl-6">', '<div class="pl-12">'));
  }
});

test('MenuItem disabled: aria-disabled, tabIndex -1 over the caller one, one dimmed look, no hover or press', () => {
  const out = html(h(MenuItem, item({ disabled: true, tabIndex: 0, isActive: true, onClick: () => {} })));
  assert.match(out, /^<div role="menuitem" tabindex="-1" aria-disabled="true" /);
  const classes = rowClass(out);
  assert.ok(classes.includes('cursor-not-allowed'));
  assert.ok(classes.includes('opacity-50'));
  assert.ok(!classes.includes('cursor-pointer'));
  assert.ok(!classes.some((c) => /^(hover:|active:)/.test(c) || c === 'bg-background-accent200'), classes.join(' '));
});

test('MenuItem disabled keeps a selected fill', () => {
  const classes = rowClass(html(h(MenuItem, item({ disabled: true, isSelected: true }))));
  assert.ok(classes.includes('bg-primary-dark'));
  assert.ok(classes.includes('opacity-50'));
});

test('MenuItem disabled with href renders no link; role and aria props go on the row', () => {
  const out = html(h(MenuItem, item({ disabled: true, href: '/t', role: 'button', 'aria-current': 'page', 'aria-label': 'Task, closed', 'aria-expanded': false })));
  assert.doesNotMatch(out, /<a |href=/);
  assert.match(out, /^<div role="button" tabindex="-1" aria-disabled="true" aria-current="page" aria-label="Task, closed" aria-expanded="false" /);
  assert.match(html(h(MenuItem, item({ disabled: true, href: '/t', role: 'menuitemradio', isSelected: true }))), /role="menuitemradio"[^>]*aria-checked="true"/);
  assert.match(html(h(MenuItem, item({ disabled: true, href: '/t', level: 3 }))), /^<div class="pl-12"><div role="menuitem" /);
});

test('MenuItem disabled never calls onClick, and Enter and Space send no click', () => {
  for (const href of [undefined, '/t']) {
    const { link, row } = parts(item({ disabled: true, href, onClick: () => assert.fail('called') }));
    assert.equal(link, null);
    assert.equal(row.props.onClick, undefined);
    for (const key of ['Enter', ' ']) assert.deepEqual(press(row, key), { prevented: true, clicked: 0 });
  }
});

test('MenuItem: Enter and Space still click a plain row', () => {
  const onClick = () => {};
  const { row } = parts(item({ onClick }));
  assert.equal(row.props.onClick, onClick);
  for (const key of ['Enter', ' ']) assert.deepEqual(press(row, key), { prevented: true, clicked: 1 });
});

test("MenuItem link row: onClick is on the link only, so a click and Enter each run it once", () => {
  const onClick = () => {};
  const { link, row } = parts(item({ href: '/t', onClick }));
  assert.equal(link.props.onClick, onClick);
  assert.equal(row.props.onClick, undefined);
  // The browser's own Enter on the <a> sends the click, so the row adds none
  assert.deepEqual(press(row, 'Enter'), { prevented: false, clicked: 0 });
  assert.equal(parts(item({ href: '/t' })).link.props.onClick, undefined);
});

test('TitleBar renders byte for byte as 2.26.0 without actionsWrap', () => {
  for (const [name, props] of Object.entries(barProps)) {
    assert.equal(html(h(TitleBar, props)), bar226[name], name);
    assert.equal(html(h(TitleBar, { ...props, actionsWrap: false })), bar226[name], `${name}, actionsWrap false`);
  }
});

test('TitleBar actionsWrap: the row wraps at every width, the title keeps 15rem, the actions wrap', () => {
  const out = html(h(TitleBar, { ...barProps.actions, actionsWrap: true }));
  assert.equal(
    out,
    bar226.actions
      .replace('gap-2">', 'gap-2 flex-wrap">')
      .replace('break-words outline-none"', 'break-words outline-none basis-60"')
      .replace('flex shrink-0 items-center gap-2', 'flex max-w-full flex-wrap items-center gap-2'),
  );
});

test('TitleBar actionsWrap with meta puts the basis on the title column; Back keeps its classes', () => {
  const withMeta = html(h(TitleBar, { ...barProps.meta, actionsWrap: true }));
  assert.match(withMeta, /<div class="flex min-w-0 flex-1 flex-col gap-1 basis-60"><h2 [^>]*class="text-h5 text-fg-primary min-w-0 break-words outline-none"/);
  const withBack = html(h(TitleBar, { ...barProps.back, actionsWrap: true }));
  assert.match(withBack, /^<div class="flex min-w-0 items-center gap-2 flex-wrap"><div class="flex shrink-0 basis-full items-center md:basis-auto"><b><\/b><\/div>/);
  assert.doesNotMatch(withBack, /md:flex-nowrap/);
  const withBelow = html(h(TitleBar, { ...barProps.below, actionsWrap: true }));
  assert.match(withBelow, /class="flex max-w-full flex-wrap items-center gap-2 basis-full md:basis-auto"/);
});

test('TitleBar ignores actionsWrap with phoneActions', () => {
  assert.equal(html(h(TitleBar, { ...barProps.phone, actionsWrap: true })), bar226.phone);
});
