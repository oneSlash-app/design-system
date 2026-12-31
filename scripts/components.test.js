// Renders the compiled components (dist/) on the server and checks what an app gets:
// the element, its attributes, and that the icon set stays out of the static import graph.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { Plus } = require('lucide-react');
const { dist, htmlWhenReady } = require('./compile-dist');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const Alert = load('alert');
const BrandIcon = load('brandIcon');
const { shouldAutoDismiss } = require(path.join(dist, 'internal', 'alert.js'));
const Button = load('button');
const EmptyBox = load('emptyBox');
const Form = load('form');
const IconButton = load('iconButton');
const LoadingScreen = load('loadingScreen');
const { LoadingSmall } = require(path.join(dist, 'components', 'loadingScreen.jsx'));
const ImageEl = load('image');
const Line = load('line');
const PageHeader = load('pageHeader');
const Icon = load('icon');
const Tag = load('tag');
const TextField = load('textField');
const Textarea = load('textarea');
const UserImage = load('userImage');
const { Center, Cluster, Grid, Split } = require(path.join(dist, 'components', 'layout.jsx'));

const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);

const base = { size: 'medium', type: 'primary', state: 'enabled', label: 'Save' };
const classOf = (markup) => markup.match(/class="([^"]*)"/)[1].split(/\s+/).filter(Boolean);
const inner = (markup) => markup.replace(/^<[^>]+>/, '').replace(/<\/\w+>$/, '');

test('Button is a <button type="button"> unless told otherwise', () => {
  assert.match(html(h(Button, base)), /^<button type="button"/);
  assert.match(html(h(Button, { ...base, htmlType: 'submit' })), /^<button type="submit"/);
});

test('Button centers a lone label and keeps label and action icon apart', () => {
  assert.ok(classOf(html(h(Button, base))).includes('justify-center'));
  assert.ok(classOf(html(h(Button, { ...base, decoIcon: Plus }))).includes('justify-center'));
  const withAction = classOf(html(h(Button, { ...base, actionIcon: Plus })));
  assert.ok(withAction.includes('justify-between'));
  assert.ok(!withAction.includes('justify-center'));
});

test('Button with href is a link with the same inside and the same look', () => {
  const button = html(h(Button, { ...base, decoIcon: Plus }));
  const link = html(h(Button, { ...base, decoIcon: Plus, href: '/gallery' }));
  assert.match(link, /^<a [^>]*href="\/gallery"/);
  assert.equal(inner(link), inner(button));
  // Only the class that depends on the element differs
  const only = (a, b) => a.filter((c) => !b.includes(c));
  assert.deepEqual(only(classOf(button), classOf(link)), []);
  assert.deepEqual(only(classOf(link), classOf(button)), ['[:where(&amp;)]:w-fit']);
});

test('Button link: other sites are a plain <a>, a new tab is opt-in, disabled has no href', () => {
  const external = html(h(Button, { ...base, href: 'https://example.com' }));
  assert.match(external, /^<a href="https:\/\/example.com"/);
  assert.doesNotMatch(external, /target=/);
  assert.match(html(h(Button, { ...base, href: 'https://example.com', openInNewTab: true })), /target="_blank" rel="noopener noreferrer"/);
  const disabled = html(h(Button, { ...base, state: 'disabled', href: '/gallery' }));
  assert.match(disabled, /^<a role="link" aria-disabled="true"/);
  assert.doesNotMatch(disabled, /href=/);
});

test('an icon given as a component or an element renders at once, without the icon set', () => {
  assert.match(html(h(Button, { ...base, decoIcon: Plus })), /<svg[^>]*class="lucide lucide-plus w-5 h-5 flex-shrink-0"/);
  assert.match(html(h(Button, { ...base, decoIcon: h('i', { id: 'mark', className: 'size-3' }) })), /<i id="mark" class="size-3"><\/i>/);
  assert.match(html(h(IconButton, { color: 'primary', state: 'enabled', size: 'medium', icon: Plus, ariaLabel: 'Add' })), /^<button [^>]*aria-label="Add"[^>]*><svg[^>]*lucide-plus size-6/);
  assert.match(html(h(Tag, { variant: 'contained', size: 'medium', label: 'New', icon: Plus })), /lucide-plus w-4 h-4/);
  assert.match(html(h(Icon, { icon: Plus, size: 'small' })), /<svg[^>]*width="16" height="16"[^>]*lucide-plus text-fg-primary/);
});

test('an element icon without a class is sized like a component; with a class it is left alone', () => {
  // What a Server Component passes: it cannot hand a component to a client component
  assert.equal(html(h(Button, { ...base, decoIcon: h(Plus) })), html(h(Button, { ...base, decoIcon: Plus })));
  assert.equal(html(h(Button, { ...base, actionIcon: h(Plus) })), html(h(Button, { ...base, actionIcon: Plus })));
  assert.equal(
    html(h(IconButton, { color: 'primary', state: 'enabled', size: 'small', icon: h(Plus), ariaLabel: 'Add' })),
    html(h(IconButton, { color: 'primary', state: 'enabled', size: 'small', icon: Plus, ariaLabel: 'Add' })),
  );
  assert.equal(html(h(Tag, { variant: 'contained', size: 'medium', label: 'New', icon: h(Plus) })), html(h(Tag, { variant: 'contained', size: 'medium', label: 'New', icon: Plus })));
  assert.equal(html(h(Icon, { icon: h(Plus), size: 'small' })), html(h(Icon, { icon: Plus, size: 'small' })));
  // The caller's own size and stroke win; a class that sets no size is kept and the size added
  const own = html(h(Button, { ...base, decoIcon: h(Plus, { className: 'w-8 h-8' }) }));
  assert.match(own, /class="lucide lucide-plus w-8 h-8"/);
  assert.match(html(h(Button, { ...base, decoIcon: h(Plus, { className: 'md:size-8' }) })), /class="lucide lucide-plus md:size-8"/);
  assert.match(html(h(Button, { ...base, decoIcon: h(Plus, { className: 'text-error-main' }) })), /class="lucide lucide-plus text-error-main w-5 h-5 flex-shrink-0"/);
  assert.match(html(h(Button, { ...base, decoIcon: h(Plus, { strokeWidth: 1 }) })), /stroke-width="1"[^>]*class="lucide lucide-plus w-5 h-5 flex-shrink-0"/);
  // A plain tag gets the size class and nothing else
  assert.match(html(h(Button, { ...base, decoIcon: h('i') })), /<i class="w-5 h-5 flex-shrink-0"><\/i>/);
});

test('a Lucide icon a Server Component rendered arrives as an <svg> and is still sized', () => {
  // What crosses from the server: the icon's output, not the icon. Lucide has set its classes and 24px.
  const fromServer = () => h('svg', { className: 'lucide lucide-plus', width: 24, height: 24, strokeWidth: 2, 'aria-hidden': 'true' });
  assert.match(html(h(Button, { ...base, decoIcon: fromServer() })), /class="lucide lucide-plus w-5 h-5 flex-shrink-0"/);
  assert.match(html(h(Button, { ...base, size: 'small', actionIcon: fromServer() })), /class="lucide lucide-plus w-4 h-4 flex-shrink-0"/);
  assert.match(html(h(IconButton, { color: 'tertiary', state: 'enabled', size: 'small', icon: fromServer(), ariaLabel: 'Add' })), /class="lucide lucide-plus size-5"/);
  assert.match(html(h(Tag, { variant: 'contained', size: 'medium', label: 'New', icon: fromServer() })), /class="lucide lucide-plus w-4 h-4 flex-shrink-0"/);
  assert.match(html(h(Icon, { icon: fromServer(), size: 'small' })), /<svg[^>]*class="lucide lucide-plus text-fg-primary"[^>]*width="16" height="16"|<svg[^>]*width="16" height="16"[^>]*class="lucide lucide-plus text-fg-primary"/);
});

test('an icon given by name still renders, and is the same icon', async () => {
  // First use of a name: until the icon set has loaded, a box of the icon's size holds its place
  assert.match(html(h(Button, { ...base, decoIcon: 'Plus' })), /<span aria-hidden="true" class="inline-block w-5 h-5 flex-shrink-0"><\/span>/);
  const strip = (s) => s.replace(/<!--.*?-->/g, '');
  assert.equal(strip(await htmlWhenReady(h(Button, { ...base, decoIcon: 'Plus' }))), html(h(Button, { ...base, decoIcon: Plus })));
  assert.equal(
    strip(await htmlWhenReady(h(IconButton, { color: 'primary', state: 'enabled', size: 'medium', iconName: 'Plus' }))),
    html(h(IconButton, { color: 'primary', state: 'enabled', size: 'medium', icon: Plus, ariaLabel: 'Plus' })),
  );
  assert.equal(strip(await htmlWhenReady(h(Icon, { name: 'Plus' }))), html(h(Icon, { icon: Plus })));
});

test('IconButton with href is a link named by its label', () => {
  const link = html(h(IconButton, { color: 'tertiary', state: 'enabled', size: 'small', icon: Plus, ariaLabel: 'Add', href: '/new' }));
  assert.match(link, /^<a [^>]*href="\/new"/);
  assert.match(link, /aria-label="Add"/);
  assert.ok(classOf(link).includes('hover:bg-background-accent200/75'));
  assert.ok(!classOf(link).some((c) => c.startsWith('enabled:')));
});

test('only namedIcon imports the whole icon set, and only iconSlot loads it, lazily', () => {
  const dir = path.join(dist, 'components');
  const wholeSet = /import\s+\*\s+as\s+\w+\s+from\s+['"]lucide-react['"]|import\s*\{[^}]*\bicons\b[^}]*\}\s*from\s+['"]lucide-react['"]/;
  for (const file of fs.readdirSync(dir).filter((f) => /\.jsx?$/.test(f))) {
    const source = fs.readFileSync(path.join(dir, file), 'utf8');
    if (file === 'namedIcon.jsx') {
      assert.match(source, wholeSet);
      continue;
    }
    assert.doesNotMatch(source, wholeSet, `${file} imports the whole icon set`);
    assert.doesNotMatch(source, /from\s+['"]\.\/namedIcon['"]/, `${file} imports namedIcon statically`);
    if (file === 'iconSlot.jsx') assert.match(source, /import\(['"]\.\/namedIcon['"]\)/);
    else assert.doesNotMatch(source, /namedIcon/, `${file} reaches namedIcon without iconSlot`);
  }
});

test('TextField and Textarea pass length limits and spellCheck to the element', () => {
  const field = { id: 'f', value: '', onChange() {} };
  const input = html(h(TextField, { ...field, maxLength: 20, minLength: 3, spellCheck: false }));
  assert.match(input, /<input [^>]*maxLength="20"[^>]*minLength="3"[^>]*spellCheck="false"/i);
  const multiline = html(h(TextField, { ...field, multiline: true, maxLength: 20, minLength: 3, spellCheck: false }));
  assert.match(multiline, /<textarea [^>]*maxLength="20"[^>]*minLength="3"[^>]*spellCheck="false"/i);
  assert.match(html(h(Textarea, { ...field, maxLength: 280, spellCheck: false })), /<textarea [^>]*maxLength="280"[^>]*spellCheck="false"/i);
  // Not set, not rendered
  assert.doesNotMatch(html(h(TextField, field)), /maxLength|minLength|spellCheck/i);
  assert.doesNotMatch(html(h(Textarea, field)), /maxLength|spellCheck/i);
});

test('UserImage takes a size and a referrerPolicy', () => {
  const plain = html(h(UserImage, { userHandle: 'Alice' }));
  assert.match(plain, /w-6 h-6/);
  assert.doesNotMatch(plain, /width:/);
  assert.match(html(h(UserImage, { userHandle: 'Alice', size: 48 })), /width:48px;height:48px;font-size:32px/);
  const photo = html(h(UserImage, { userHandle: 'Alice', userImgUrl: 'https://example.com/a.png', referrerPolicy: 'no-referrer' }));
  assert.match(photo, /<img [^>]*referrerPolicy="no-referrer"/);
  assert.doesNotMatch(html(h(UserImage, { userHandle: 'Alice', userImgUrl: 'https://example.com/a.png' })), /referrerPolicy/i);
});

test('every file dist/index.js imports is in dist', () => {
  const source = fs.readFileSync(path.join(dist, 'index.js'), 'utf8');
  const specifiers = [...source.matchAll(/(?:from|import)\s+['"](\.[^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(specifiers.length > 10);
  for (const spec of specifiers) {
    const file = path.join(dist, spec);
    const found = ['', '.js', '.jsx'].some((ext) => fs.existsSync(file + ext) && fs.statSync(file + ext).isFile());
    assert.ok(found, `dist/index.js imports ${spec}, which is not in dist`);
  }
});

test('Form renders a <form> and submits without a page load', () => {
  assert.match(html(h(Form, { onSubmit() {}, children: 'x' })), /^<form novalidate=""/i);
});
test('Line with a label renders the label between two lines', () => {
  const out = html(h(Line, { label: 'or' }));
  assert.equal(out.match(/bg-misc-divider/g).length, 2);
  assert.match(out, />or</);
});
test('Line without a label is unchanged', () => assert.equal(html(h(Line, {})), '<div class="bg-misc-divider h-px w-full "></div>'));
test('Form is a client component', () => {
  const first = fs.readFileSync(path.join(dist, 'components', 'form.jsx'), 'utf8').split('\n')[0];
  assert.match(first, /^['"]use client['"];?$/);
});

test('Center is a centered column at the form width by default', () => {
  const c = classOf(html(h(Center, { children: 'x' })));
  for (const k of ['mx-auto', 'w-full', 'max-w-form', 'px-xlarge', 'gap-xlarge']) assert.ok(c.includes(k), k);
  assert.ok(!c.includes('min-h-screen'));
});
test('Center takes the page width, and with fill the window height', () => {
  assert.ok(classOf(html(h(Center, { width: 'page', children: 'x' }))).includes('max-w-page'));
  const outer = classOf(html(h(Center, { fill: true, children: 'x' })));
  for (const k of ['min-h-screen', 'justify-center']) assert.ok(outer.includes(k), k);
});
test('Split shows the aside only from md up', () => {
  const out = html(h(Split, { aside: 'A', children: 'B' }));
  assert.match(out, /hidden md:flex[^"]*"[^>]*>A</);
  assert.match(out, /md:grid-cols-2/);
  assert.match(out, /bg-background-panel/);
  assert.match(out, />B</);
  assert.ok(!classOf(out).includes('min-h-screen'));
  assert.ok(classOf(html(h(Split, { aside: 'A', fill: true, children: 'B' }))).includes('min-h-screen'));
});

test('Image renders an <img> with alt, width and height', () => {
  assert.match(html(h(ImageEl, { src: '/a.png', alt: 'A', width: 40, height: 20 })), /^<img [^>]*alt="A"[^>]*width="40"[^>]*height="20"/);
  assert.match(html(h(ImageEl, { src: '/a.png', alt: '' })), /alt=""/);
  assert.match(html(h(ImageEl, { src: '/a.png', alt: 'A', fit: 'contain', loading: 'lazy' })), /class="object-contain"/);
  assert.match(html(h(ImageEl, { src: '/a.png', alt: 'A', loading: 'lazy' })), /loading="lazy"/);
  assert.doesNotMatch(html(h(ImageEl, { src: '/a.png', alt: 'A' })), /class=|loading=|width=/);
});
test('BrandIcon is hidden from assistive tech unless it has a title', () => {
  assert.match(html(h(BrandIcon, { name: 'github' })), /aria-hidden="true"/);
  const named = html(h(BrandIcon, { name: 'github', title: 'GitHub' }));
  assert.match(named, /<title>GitHub<\/title>/);
  assert.match(named, /role="img"/);
  assert.doesNotMatch(named, /aria-hidden/);
});
test('BrandIcon github and apple draw in currentColor; google keeps its four colors', () => {
  for (const name of ['github', 'apple']) {
    const out = html(h(BrandIcon, { name }));
    assert.equal(out.match(/<path /g).length, 1);
    assert.match(out, /fill="currentColor"/);
  }
  const google = html(h(BrandIcon, { name: 'google' }));
  assert.equal(google.match(/<path /g).length, 4);
  for (const c of ['#4285F4', '#34A853', '#FBBC05', '#EA4335']) assert.ok(google.includes(c), c);
  assert.doesNotMatch(google, /currentColor/);
});
test('BrandIcon takes size, or a size class, and ignores props it does not use', () => {
  assert.match(html(h(BrandIcon, { name: 'apple' })), /^<svg [^>]*width="16" height="16"/);
  assert.match(html(h(BrandIcon, { name: 'apple', size: 24 })), /width="24" height="24"/);
  const byClass = html(h(BrandIcon, { name: 'apple', className: 'w-5 h-5' }));
  assert.match(byClass, /class="w-5 h-5"/);
  assert.doesNotMatch(byClass, /width=|height=/);
  assert.doesNotMatch(html(h(BrandIcon, { name: 'apple', strokeWidth: 2 })), /stroke/i);
});
test('a Button takes a BrandIcon as its decoIcon and sizes it like a named icon', () => {
  const brand = html(h(Button, { ...base, decoIcon: h(BrandIcon, { name: 'github' }) }));
  const lucide = html(h(Button, { ...base, decoIcon: h(Plus) }));
  assert.equal(brand.match(/<svg /g).length, 1);
  const sizeOf = (m) => m.match(/<svg [^>]*class="([^"]*)"/)[1].split(/\s+/).filter((c) => /^(w|h)-/.test(c));
  assert.deepEqual(sizeOf(brand), sizeOf(lucide));
  assert.doesNotMatch(brand, /<svg [^>]*(width|height|stroke)/i);
});

// React 18 logs through console.error when a server render runs into something it cannot do, such as useLayoutEffect
test('TabsContainer and Tooltip render on the server without a console.error', async () => {
  const TabsContainer = load('tabsContainer');
  const Tab = load('tab');
  const Tooltip = load('tooltip');
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    await htmlWhenReady(h(TabsContainer, null, h(Tab, { label: 'One', isSelected: true, onClickTab: () => {} })));
    await htmlWhenReady(h(Tooltip, { title: 'Hint' }, h('span', null, 'Hover')));
  } finally {
    console.error = original;
  }
  assert.deepEqual(errors, []);
});

// Output captured before heading level 1, TabsContainer fill and TextField readOnly existed.
// Without the new props the markup must stay byte for byte the same.
const before = {
 "heading": "<h3 class=\"text-h6 text-fg-primary \">Hi</h3>",
 "heading2": "<h2 class=\"text-h4 text-fg-primary \">Hi</h2>",
 "tabs": "<div role=\"tablist\" class=\"\n          relative flex gap-0.5 p-1 rounded-container overflow-x-auto\n          bg-background-accent100\n        \" style=\"scrollbar-width:none;-ms-overflow-style:none\"><div data-tab-selected=\"true\" role=\"tab\" aria-selected=\"true\" tabindex=\"0\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-primary-contrast\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">A</span></div></div><div data-tab-selected=\"false\" role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-fg-primary hover:bg-background-accent200\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">B</span></div></div></div>",
 "tf": "<div class=\"flex flex-col w-full\"><label for=\"f\" class=\"mb-1 text-body2 text-fg-secondary\">L</label><div class=\"relative\"><input id=\"f\" type=\"text\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\" value=\"v\"/></div></div>",
 "tfm": "<div class=\"flex flex-col w-full\"><label for=\"f\" class=\"mb-1 text-body2 text-fg-secondary\">L</label><div class=\"relative\"><textarea id=\"f\" rows=\"6\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\">v</textarea></div></div>",
 "tfd": "<div class=\"flex flex-col w-full\"><label for=\"f\" class=\"mb-1 text-body2 text-fg-secondary\">L</label><div class=\"relative\"><input id=\"f\" type=\"text\" class=\"\n    bg-transparent text-fg-disabled cursor-not-allowed\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n  \" disabled=\"\" autoComplete=\"off\" value=\"v\"/></div></div>"
};

test('Heading, TabsContainer and TextField render unchanged without the new props', () => {
  const Heading = load('heading');
  const TabsContainer = load('tabsContainer');
  const Tab = load('tab');
  const f = { id: 'f', label: 'L', value: 'v', onChange() {} };
  const tab = (label, isSelected) => h(Tab, { label, isSelected, onClickTab() {} });
  assert.equal(html(h(Heading, null, 'Hi')), before.heading);
  assert.equal(html(h(Heading, { level: 2, size: 'h4' }, 'Hi')), before.heading2);
  assert.equal(html(h(TabsContainer, null, tab('A', true), tab('B', false))), before.tabs);
  assert.equal(html(h(TextField, f)), before.tf);
  assert.equal(html(h(TextField, { ...f, multiline: true })), before.tfm);
  assert.equal(html(h(TextField, { ...f, disabled: true })), before.tfd);
});

test('Heading level 1 is an <h1>', () => {
  const Heading = load('heading');
  assert.match(html(h(Heading, { level: 1, size: 'h4' }, 'Hi')), /^<h1 /);
  assert.match(html(h(Heading, null, 'Hi')), /^<h3 /);
});

test('TabsContainer fill: full-width container, every tab grows equally and centers its label', () => {
  const TabsContainer = load('tabsContainer');
  const Tab = load('tab');
  const tab = (label, isSelected) => h(Tab, { label, isSelected, onClickTab() {} });
  const markup = html(h(TabsContainer, { fill: true }, tab('Log In', true), tab('Sign Up', false)));
  assert.ok(classOf(markup).includes('w-full'));
  const tabs = markup.split('role="tab"').slice(1).map((s) => s.match(/class="([^"]*)"/)[1].split(/\s+/));
  assert.equal(tabs.length, 2);
  for (const classes of tabs) {
    assert.ok(classes.includes('flex-1'));
    assert.ok(classes.includes('justify-center'));
    assert.ok(!classes.includes('justify-start'));
  }
  // Not filled: neither the container nor a tab grows
  const plain = html(h(TabsContainer, null, tab('Log In', true)));
  assert.ok(!classOf(plain).includes('w-full'));
  assert.doesNotMatch(plain, /flex-1/);
});

test('TextField readOnly reaches the element and keeps the normal colors', () => {
  const field = { id: 'f', value: 'v', onChange() {} };
  const input = html(h(TextField, { ...field, readOnly: true }));
  assert.match(input, /<input [^>]*readOnly=""/i);
  assert.match(html(h(TextField, { ...field, readOnly: true, multiline: true })), /<textarea [^>]*readOnly=""/i);
  assert.doesNotMatch(input, /disabled=|cursor-not-allowed|bg-transparent/);
  const inputClasses = input.match(/<input [^>]*class="([^"]*)"/)[1].split(/\s+/);
  assert.ok(inputClasses.includes('text-fg-primary'));
  assert.ok(inputClasses.includes('bg-background-default'));
  assert.ok(!inputClasses.includes('text-fg-disabled'));
  assert.doesNotMatch(html(h(TextField, field)), /readOnly/i);
});

// Captured from the 2.15.0 build, before EmptyBox took an action or an icon
const EMPTY_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert size-6 text-fg-disabled" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg>';
const emptyBefore = (height, second) =>
  `<div class="flex flex-col space-y-2 justify-center items-center w-full ${height}">${EMPTY_ICON}<div class="flex flex-col text-center"><p class="text-body1 text-fg-secondary">No items</p>${
    second ? '<p class="text-body2 text-fg-secondary">Add one</p>' : ''
  }</div></div>`;

test('EmptyBox without action or icon renders exactly what 2.15.0 did', () => {
  assert.equal(html(h(EmptyBox, { text: 'No items', size: 'small' })), emptyBefore('py-6', false));
  assert.equal(html(h(EmptyBox, { text: 'No items', secondText: 'Add one', size: 'small' })), emptyBefore('py-6', true));
  assert.equal(html(h(EmptyBox, { text: 'No items', size: 'large' })), emptyBefore('h-full', false));
  assert.equal(html(h(EmptyBox, { text: 'No items', secondText: 'Add one', size: 'large' })), emptyBefore('h-full', true));
});

test('EmptyBox puts the action after the text', () => {
  const action = h(Button, { ...base, label: 'Add one' });
  const markup = html(h(EmptyBox, { text: 'No items', secondText: 'More', size: 'small', action }));
  assert.ok(markup.indexOf('Add one') > markup.indexOf('More'));
  assert.ok(markup.endsWith(`${html(action)}</div>`));
  assert.ok(classOf(markup).includes('items-center'));
});

test('EmptyBox icon takes a name, a component or an element and keeps the default size and color', async () => {
  const strip = (s) => s.replace(/<!--.*?-->/g, '');
  const props = { text: 'No items', size: 'small' };
  const byComponent = html(h(EmptyBox, { ...props, icon: Plus }));
  assert.equal(strip(await htmlWhenReady(h(EmptyBox, { ...props, icon: 'Plus' }))), byComponent);
  assert.equal(html(h(EmptyBox, { ...props, icon: h(Plus) })), byComponent);
  assert.match(byComponent, /lucide-plus size-6 text-fg-disabled/);
  assert.doesNotMatch(byComponent, /circle-alert/);
  const search = strip(await htmlWhenReady(h(EmptyBox, { ...props, icon: 'Search' })));
  assert.match(search, /lucide-search size-6 text-fg-disabled/);
});

test('Alert shouldAutoDismiss: unset follows the close button, false never, true always', () => {
  assert.equal(shouldAutoDismiss({ showCloseButton: false }), true);
  assert.equal(shouldAutoDismiss({ showCloseButton: true }), false);
  assert.equal(shouldAutoDismiss({ autoDismiss: false, showCloseButton: false }), false);
  assert.equal(shouldAutoDismiss({ autoDismiss: true, showCloseButton: true }), true);
});
// Checks that a server render of Toaster is empty even while the module's store holds a toast
test('Toaster renders nothing on the server even with a toast in the store, and toast() there does not throw', () => {
  const { default: Toaster, toast, dismissToast } = require(path.join(dist, 'components', 'toaster.jsx'));
  assert.equal(typeof toast('Saved'), 'string');
  // toast() only fills the store where window exists, as in a browser
  globalThis.window = {};
  let id;
  try {
    id = toast('In the client store');
  } finally {
    delete globalThis.window;
  }
  try {
    assert.equal(html(h(Toaster)), '');
  } finally {
    dismissToast(id);
  }
});
test('Toaster is a client component', () => {
  const first = fs.readFileSync(path.join(dist, 'components', 'toaster.jsx'), 'utf8').split('\n')[0];
  assert.match(first, /^['"]use client['"];?$/);
});

// Changed in 2.21.0 (the 2.20.0 known issue): below sm the Modal header wraps and the actions take their own line,
// end-aligned. Each added class is undone from sm up (flex-wrap/sm:flex-nowrap, gap-y-2/sm:gap-y-0 on one line,
// basis-full/sm:basis-auto, justify-end/sm:justify-start), so from sm up the header means what it did on 2.20.0.
const MODAL_HEADER_PHONE = ' flex-wrap gap-y-2 sm:flex-nowrap sm:gap-y-0';
const MODAL_ACTIONS_PHONE = ' basis-full justify-end sm:basis-auto sm:justify-start';
const modalHeader221 = (markup) => markup
  .replace('border-misc-divider flex justify-between items-start"', `border-misc-divider flex justify-between items-start${MODAL_HEADER_PHONE}"`)
  .replace('<div class="flex space-x-2">', `<div class="flex space-x-2${MODAL_ACTIONS_PHONE}">`);

// Output captured before aria-label on Select and RadioGroup and Modal initialFocus existed.
// Without the new props the markup must stay byte for byte the same.
const beforeLabels = {
  select: "<div class=\"relative \" style=\"width:100%\"><div role=\"combobox\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-controls=\":R0:\" class=\"\n          rounded-control\n          border border-actionOutlinedBorder-enabled bg-background-default\n      hover:border-fg-secondary hover:bg-action-hover\n          cursor-pointer\n          transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        \" tabindex=\"0\"><div class=\"flex items-center justify-between px-2 py-[7px] text-fg-primary\"><div class=\"flex items-center gap-2 flex-1 overflow-hidden\"><span class=\"text-body1 truncate\">A</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down \n              w-6 h-6 flex-shrink-0 ml-1\n              text-fg-secondary\n              transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></div></div></div>",
  radioGroup: "<div role=\"radiogroup\" class=\"flex flex-col gap-2\"><label class=\"group relative flex items-start cursor-pointer\"><input type=\"radio\" name=\":R0:\" class=\"peer sr-only\" checked=\"\" value=\"a\"/><span class=\"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n                group-hover:bg-action-selected\n                peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\"><span class=\"relative flex justify-center items-center w-4 h-4 rounded-full border-2 transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n                  border-fg-primary\n                \"><span class=\"absolute w-2 h-2 rounded-full bg-fg-primary transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none scale-100\"></span></span></span><span class=\"flex flex-col ml-2\"><span class=\"text-body1 text-fg-primary\">A</span></span></label><label class=\"group relative flex items-start cursor-pointer\"><input type=\"radio\" name=\":R0:\" class=\"peer sr-only\" value=\"b\"/><span class=\"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n                group-hover:bg-action-selected\n                peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\"><span class=\"relative flex justify-center items-center w-4 h-4 rounded-full border-2 transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n                  border-fg-secondary\n                \"><span class=\"absolute w-2 h-2 rounded-full bg-fg-primary transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none scale-0\"></span></span></span><span class=\"flex flex-col ml-2\"><span class=\"text-body1 text-fg-primary\">B</span><span class=\"text-body2 opacity-70 text-fg-primary\">x</span></span></label></div>",
  modal: "<div class=\"fixed bg-misc-scrim/40 flex items-center justify-center z-[var(--os-z-overlay)]\n        transition-opacity duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none opacity-0\" style=\"top:0;left:0;right:0;bottom:0\"><div role=\"dialog\" aria-modal=\"true\" aria-labelledby=\":R0:\" tabindex=\"-1\" class=\"bg-background-elevated dark:ring-1 dark:ring-misc-divider rounded-control w-[37.5rem] flex flex-col outline-none\n          transition-[opacity,transform] duration-[var(--os-duration-fast)] ease-emphasized motion-reduce:transition-none opacity-0 scale-[0.96]\" style=\"max-width:37.5rem;width:calc(100vw - 64px);max-height:90vh;overflow:hidden\"><div class=\"px-6 py-3 border-b border-misc-divider flex justify-between items-start\" style=\"flex-shrink:0\"><div class=\"flex flex-col\"><h2 id=\":R0:\" class=\"text-h5 text-fg-primary\">T</h2></div><div class=\"flex space-x-2\"><button>Cancel</button></div></div><div class=\"text-body1 space-y-4 text-fg-primary p-6\" style=\"overflow-y:auto;flex-grow:1;min-height:0;scrollbar-width:thin\"><input/></div></div></div>",
};
const selectOptions = { options: [{ value: 'a', label: 'A' }], value: 'a' };
const radioProps = { options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B', secondLabel: 'x' }], selectedValue: 'a', onChange() {} };
const modalProps = { isOpen: true, title: 'T', onClose() {}, actions: h('button', null, 'Cancel') };

test('Select without aria-label renders as before; with it the combobox carries the label', () => {
  const Select = load('select');
  assert.equal(selectBefore225(html(h(Select, selectOptions))), beforeLabels.select);
  const labelled = html(h(Select, { ...selectOptions, 'aria-label': 'Category' }));
  assert.match(labelled, /^<div class="relative "[^>]*><div role="combobox" aria-label="Category"/);
  assert.equal(labelled.split('aria-label="').length, 2);
});

test('RadioGroup without aria-label renders as before; with it the radiogroup carries the label', () => {
  const RadioGroup = load('radioGroup');
  assert.equal(html(h(RadioGroup, radioProps)), beforeLabels.radioGroup);
  const labelled = html(h(RadioGroup, { ...radioProps, 'aria-label': 'Category' }));
  assert.match(labelled, /^<div role="radiogroup" aria-label="Category" class=/);
  assert.equal(labelled.split('aria-label').length, 2);
});

// Output captured before Cluster justify and align, UserImage icon and RadioGroup variant existed.
// Without the new props the markup must stay byte for byte the same.
const beforeBatch3 = {
  cluster: "<div class=\"flex flex-wrap items-center gap-large x\"><span>a</span></div>",
  userImage: "<div style=\"--light-bg:hsl(225, 80%, 80%);--dark-bg:hsl(225, 80%, 30%)\" class=\"flex items-center justify-center w-6 h-6 rounded-full overflow-hidden bg-[var(--light-bg)] dark:bg-[var(--dark-bg)] text-fg-primary\"><span class=\"text-body1 text-fg-primary\">A</span></div>",
  userImageSized: "<div style=\"--light-bg:hsl(225, 80%, 80%);--dark-bg:hsl(225, 80%, 30%);width:32px;height:32px;font-size:21.333333333333332px\" class=\"flex items-center justify-center w-6 h-6 rounded-full overflow-hidden bg-[var(--light-bg)] dark:bg-[var(--dark-bg)] text-fg-primary\"><span class=\"leading-none text-fg-primary\">A</span></div>",
};

test('Cluster renders as before; justify and align add one class each', () => {
  const kids = h('span', null, 'a');
  assert.equal(html(h(Cluster, { gap: 'large', className: 'x' }, kids)), beforeBatch3.cluster);
  assert.equal(html(h(Cluster, { gap: 'large', className: 'x', justify: 'start' }, kids)), beforeBatch3.cluster);
  assert.equal(html(h(Cluster, { gap: 'large', className: 'x', align: 'center' }, kids)), beforeBatch3.cluster);
  assert.ok(classOf(html(h(Cluster, { justify: 'between' }, kids))).includes('justify-between'));
  assert.ok(classOf(html(h(Cluster, { justify: 'end' }, kids))).includes('justify-end'));
  const top = classOf(html(h(Cluster, { align: 'start' }, kids)));
  assert.ok(top.includes('items-start') && !top.includes('items-center'));
});

test('UserImage renders as before; an icon replaces the picture and the initial', () => {
  assert.equal(html(h(UserImage, { userHandle: 'Alice Brown' })), beforeBatch3.userImage);
  assert.equal(html(h(UserImage, { userHandle: 'Alice Brown', size: 32 })), beforeBatch3.userImageSized);
  const agent = html(h(UserImage, { userHandle: 'Acme Agent', icon: h(Plus), userImgUrl: 'https://example.com/a.png' }));
  assert.match(agent, /<svg /);
  assert.match(agent, /role="img" aria-label="Acme Agent"/);
  assert.match(agent, /bg-secondary-main/);
  assert.doesNotMatch(agent, /<img|<span|--light-bg|hsl\(/);
  // The icon is about half the circle
  assert.match(html(h(UserImage, { userHandle: 'Acme Agent', icon: Plus, size: 40 })), /<svg [^>]*width="20" height="20"/);
  assert.match(html(h(UserImage, { userHandle: 'Acme Agent', icon: Plus })), /<svg [^>]*width="12" height="12"/);
});

test('RadioGroup variant="card" draws each option as a bordered label; default is unchanged', () => {
  const RadioGroup = load('radioGroup');
  assert.equal(html(h(RadioGroup, radioProps)), beforeLabels.radioGroup);
  assert.equal(html(h(RadioGroup, { ...radioProps, variant: 'default' })), beforeLabels.radioGroup);
  const cards = html(h(RadioGroup, {
    ...radioProps,
    variant: 'card',
    options: [
      { value: 'a', label: 'A', secondLabel: 'First', badge: 'New' },
      { value: 'b', label: 'B', disabled: true },
    ],
  }));
  const labels = cards.match(/<label [^>]*>/g);
  assert.equal(labels.length, 2);
  for (const label of labels) assert.match(label, /border/);
  assert.match(labels[0], /border-accent-main/);
  // Focus never repaints the border: a ring on a span after the input shows keyboard focus only
  for (const label of labels) assert.doesNotMatch(label, /focus-within/);
  const rings = cards.match(/<input [^>]*\/><span aria-hidden="true" class="pointer-events-none absolute inset-0 [^"]*peer-focus-visible:outline /g);
  assert.equal(rings.length, 2);
  assert.doesNotMatch(labels[1], /border-accent-main/);
  assert.match(cards, />New</);
  assert.match(cards, /bg-info-fill/);
  assert.match(cards, /font-medium[^>]*>A</);
  assert.match(cards, /First/);
  assert.equal(cards.match(/<input /g).length, 2);
  assert.doesNotMatch(cards.match(/<input [^>]*value="a"[^>]*>/)[0], /disabled/);
  assert.match(cards.match(/<input [^>]*value="b"[^>]*>/)[0], /disabled=""/);
});

test('RadioGroup disabled applies to every option in both variants', () => {
  const RadioGroup = load('radioGroup');
  for (const variant of ['default', 'card']) {
    const off = html(h(RadioGroup, { ...radioProps, variant, disabled: true }));
    assert.equal(off.match(/disabled=""/g).length, 2);
    assert.match(off, /cursor-not-allowed/);
    const one = html(h(RadioGroup, { ...radioProps, variant, options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B', disabled: true }] }));
    assert.equal(one.match(/disabled=""/g).length, 1);
  }
});

test('Modal renders as before without initialFocus, and the same with either value', async () => {
  const Modal = load('modal');
  const children = h('input');
  // Changed in 2.21.0: the header's phone classes (modalHeader221)
  assert.equal(await htmlWhenReady(h(Modal, modalProps, children)), modalHeader221(beforeLabels.modal));
  assert.equal(await htmlWhenReady(h(Modal, { ...modalProps, initialFocus: 'first' }, children)), modalHeader221(beforeLabels.modal));
  assert.equal(await htmlWhenReady(h(Modal, { ...modalProps, initialFocus: 'body' }, children)), modalHeader221(beforeLabels.modal));
});

test('Modal pickInitialFocus: first in the panel, or first in the body with a fallback', () => {
  const { pickInitialFocus } = require(path.join(dist, 'internal', 'modal.js'));
  const cancel = { id: 'cancel' };
  const confirm = { id: 'confirm' };
  const field = { id: 'field' };
  const panel = [cancel, confirm, field];
  assert.equal(pickInitialFocus(panel, [field], 'first'), cancel);
  assert.equal(pickInitialFocus(panel, [field], undefined), cancel);
  assert.equal(pickInitialFocus(panel, [field], 'body'), field);
  assert.equal(pickInitialFocus(panel, [], 'body'), cancel);
  assert.equal(pickInitialFocus([], [], 'body'), undefined);
  assert.equal(pickInitialFocus([], [], 'first'), undefined);
});

test('Modal initialFocusCandidates: body elements first, then the panel as the fallback', () => {
  const { initialFocusCandidates } = require(path.join(dist, 'internal', 'modal.js'));
  assert.deepEqual(initialFocusCandidates(['cancel', 'a', 'b'], ['a', 'b'], 'body'), ['a', 'b', 'cancel', 'a', 'b']);
  assert.deepEqual(initialFocusCandidates(['cancel', 'a'], [], 'body'), ['cancel', 'a']);
  assert.deepEqual(initialFocusCandidates(['cancel', 'a'], ['a'], 'first'), ['cancel', 'a']);
  assert.deepEqual(initialFocusCandidates([], [], 'body'), []);
});

// Output captured before TextField helperText and LoadingScreen label existed.
const loadingBefore = {
  screen: "<div role=\"status\" aria-label=\"Loading\" class=\"flex justify-center items-center h-full w-full min-h-[200px]\"><div class=\"w-12 h-12 rounded-full border-4 border-current border-t-transparent text-fg-primary animate-spin\"></div></div>",
  small: "<div role=\"status\" aria-label=\"Loading\" class=\"flex justify-center items-center\"><div class=\"rounded-full border-current border-t-transparent animate-spin w-6 h-6 border-2\"></div></div>",
};

test('TextField helperText is a caption tied to the field by aria-describedby', () => {
  const f = { id: 'pw', label: 'Password', value: '', onChange() {}, helperText: 'Use at least 8 characters.' };
  const input = html(h(TextField, f));
  assert.match(input, /<p id="pw-helper" class="mt-1 text-fg-secondary text-body2">Use at least 8 characters\.<\/p>/);
  assert.match(input, /<input [^>]*aria-describedby="pw-helper"/);
  assert.doesNotMatch(input, /aria-invalid/);
  const area = html(h(TextField, { ...f, multiline: true }));
  assert.match(area, /<textarea [^>]*aria-describedby="pw-helper"/);
  assert.match(area, /id="pw-helper"/);
});

test('TextField with an error shows the error text instead of the helper', () => {
  const f = { id: 'pw', value: '', onChange() {}, helperText: 'Use at least 8 characters.', error: true, errorText: 'Too short' };
  for (const extra of [{}, { multiline: true }]) {
    const out = html(h(TextField, { ...f, ...extra }));
    assert.doesNotMatch(out, /Use at least 8|pw-helper/);
    assert.match(out, /aria-describedby="pw-error"/);
    assert.match(out, /<p id="pw-error" class="mt-1 text-error-text text-body2">Too short<\/p>/);
    // Same output as an error field without helperText
    assert.equal(out, html(h(TextField, { ...f, ...extra, helperText: undefined })));
  }
});

test('TextField without helperText renders as before (input and textarea)', () => {
  const f = { id: 'f', label: 'L', value: 'v', onChange() {} };
  assert.equal(html(h(TextField, f)), before.tf);
  assert.equal(html(h(TextField, { ...f, multiline: true })), before.tfm);
});

test('LoadingScreen label sits centered under the spinner inside the status element and is its name', () => {
  const out = html(h(LoadingScreen, { label: 'Checking invite\u2026' }));
  assert.match(out, /^<div role="status" aria-label="Checking invite\u2026" class="flex flex-col justify-center items-center gap-1 h-full w-full min-h-\[200px\]">/);
  assert.match(out, /<p class="text-body2 text-fg-secondary text-center">Checking invite\u2026<\/p><\/div>$/);
  assert.equal(out.match(/role="status"/g).length, 1);
});

test('LoadingScreen without label and LoadingSmall render as before', () => {
  assert.equal(html(h(LoadingScreen)), loadingBefore.screen);
  assert.equal(html(h(LoadingSmall)), loadingBefore.small);
});

test('Message header shows the name and then the meta, before the body', () => {
  const Message = load('message');
  const out = html(h(Message, { avatar: h(UserImage, { userHandle: 'Alice Brown' }), name: 'Alice Brown', meta: h('i', null, 'meta') }, 'Body'));
  assert.match(out, /--light-bg/);
  assert.match(out, />Alice Brown<\/span><i>meta<\/i>/);
  assert.ok(out.indexOf('Alice Brown') < out.indexOf('Body'));
});

test('Message compact keeps the body and the avatar slot, with no avatar and no header', () => {
  const Message = load('message');
  const full = html(h(Message, { avatar: h(UserImage, { userHandle: 'Alice Brown' }), name: 'Alice Brown', meta: h('i', null, 'meta') }, 'Body'));
  const out = html(h(Message, { compact: true, avatar: h(UserImage, { userHandle: 'Alice Brown' }), name: 'Alice Brown', meta: h('i', null, 'meta') }, 'Body'));
  assert.match(out, />Body</);
  assert.doesNotMatch(out, /Alice Brown|--light-bg|<i>/);
  // The empty slot keeps the body at the same left offset as a full row's
  const slot = (m) => m.match(/^<article [^>]*><div class="([^"]*)"/)[1];
  assert.equal(slot(out), slot(full));
  assert.ok(slot(out).split(' ').includes('w-6'));
});

test('Message actions stay in the output, revealed on hover, on focus inside the row and where there is no hover', () => {
  const Message = load('message');
  const out = html(h(Message, { name: 'A', actions: h('button', null, 'Copy') }, 'Body'));
  const wrap = out.match(/<div class="([^"]*)"><button>Copy<\/button><\/div>/)[1].split(/\s+/);
  for (const k of ['opacity-0', 'group-hover/message:opacity-100', 'group-focus-within/message:opacity-100', '[@media(hover:none)]:opacity-100']) assert.ok(wrap.includes(k), k);
  assert.ok(!wrap.includes('hidden'));
  assert.doesNotMatch(html(h(Message, { name: 'A' }, 'Body')), /opacity-0/);
});

test('Message footer follows the body', () => {
  const Message = load('message');
  const out = html(h(Message, { name: 'A', footer: h('i', null, 'Sources') }, 'Body'));
  assert.ok(out.indexOf('Body') < out.indexOf('Sources'));
});

test('Message is an article with the aria-label; highlight adds the accent100 background', () => {
  const Message = load('message');
  const out = html(h(Message, { 'aria-label': 'Alice Brown, 10:42' }, 'Body'));
  assert.match(out, /^<article aria-label="Alice Brown, 10:42" /);
  assert.ok(!classOf(out).includes('bg-background-accent100'));
  assert.ok(classOf(html(h(Message, { tone: 'highlight' }, 'Body'))).includes('bg-background-accent100'));
});

test('Message is not a client component: it uses no hooks', () => {
  const first = fs.readFileSync(path.join(dist, 'components', 'message.jsx'), 'utf8').split('\n')[0];
  assert.doesNotMatch(first, /use client/);
});

test('Message is a named group, so group-hover marks in its body ignore the row', () => {
  const Message = load('message');
  const out = html(h(Message, { name: 'A', actions: h('button', null, 'Copy') }, 'Body'));
  assert.ok(classOf(out).includes('group/message'));
  assert.ok(!classOf(out).includes('group'));
  assert.doesNotMatch(out, /group-(hover|focus-within):/);
});

test('Message lets a long unbroken name wrap inside the row', () => {
  const Message = load('message');
  const name = 'alice.brown.from.the.finance.team@acme-example-company.com.x';
  assert.equal(name.length, 60);
  const span = html(h(Message, { name }, 'Body')).match(new RegExp(`<span class="([^"]*)">${name.replace(/\./g, '\\.')}</span>`))[1].split(' ');
  for (const k of ['min-w-0', 'break-words']) assert.ok(span.includes(k), k);
});

test('Message takes an id on the row', () => {
  const Message = load('message');
  assert.match(html(h(Message, { id: 'message-42' }, 'Body')), /^<article id="message-42" /);
  assert.doesNotMatch(html(h(Message, {}, 'Body')), /id=/);
});

// Output captured before Message forwarded a ref (2.34.1). Without a ref the markup stays byte for byte the same.
const message2341 = {
  full: "<article id=\"m-1\" aria-label=\"Ana, 2:40 PM\" class=\"group/message flex items-start gap-medium px-2 py-1 rounded-control\"><div class=\"flex-shrink-0 w-6\"><b>A</b></div><div class=\"flex flex-col flex-1 min-w-0 gap-small\"><div class=\"flex flex-wrap items-center gap-medium\"><span class=\"min-w-0 break-words text-body1 font-medium text-fg-primary\">Ana</span><i>meta</i></div><div class=\"break-words\">Body</div><div><u>foot</u></div></div><div class=\"flex flex-shrink-0 items-center gap-small opacity-0 group-hover/message:opacity-100 group-focus-within/message:opacity-100 [@media(hover:none)]:opacity-100 transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\"><button>Copy</button></div></article>",
  compact: "<article id=\"m-2\" aria-label=\"x\" class=\"group/message flex items-start gap-medium px-2 py-1 rounded-control bg-background-accent100\"><div class=\"flex-shrink-0 w-6\"></div><div class=\"flex flex-col flex-1 min-w-0 gap-small\"><div class=\"break-words\">Body</div></div></article>",
  bare: "<article class=\"group/message flex items-start gap-medium px-2 py-1 rounded-control\"><div class=\"flex-shrink-0 w-6\"></div><div class=\"flex flex-col flex-1 min-w-0 gap-small\"><div class=\"break-words\">Body</div></div></article>",
  visible: "<article class=\"group/message flex items-start gap-medium px-2 py-1 rounded-control bg-background-accent100\"><div class=\"flex-shrink-0 w-6\"></div><div class=\"flex flex-col flex-1 min-w-0 gap-small\"><div class=\"flex flex-wrap items-center gap-medium\"><span class=\"min-w-0 break-words text-body1 font-medium text-fg-primary\">A</span></div><div class=\"break-words\">Body</div></div><div class=\"flex flex-shrink-0 items-center gap-small transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\"><button>Copy</button></div></article>",
};

test('Message renders byte for byte as before it took a ref', () => {
  const Message = load('message');
  const copy = h('button', null, 'Copy');
  assert.equal(html(h(Message, { avatar: h('b', null, 'A'), name: 'Ana', meta: h('i', null, 'meta'), footer: h('u', null, 'foot'), actions: copy, 'aria-label': 'Ana, 2:40 PM', id: 'm-1' }, 'Body')), message2341.full);
  assert.equal(html(h(Message, { compact: true, 'aria-label': 'x', id: 'm-2', tone: 'highlight' }, 'Body')), message2341.compact);
  assert.equal(html(h(Message, {}, 'Body')), message2341.bare);
  assert.equal(html(h(Message, { name: 'A', actions: copy, actionsVisible: true, tone: 'highlight' }, 'Body')), message2341.visible);
});

test('Textarea renders as before', () => {
  assert.equal(
    html(h(Textarea, { id: 't', value: 'v', onChange() {}, label: 'L', placeholder: 'P' })),
    '<div class="flex flex-col w-full"><label for="t" class="mb-1 text-body2 text-fg-secondary">L</label><div class="relative"><textarea id="t" rows="1" class="\n    bg-background-default text-fg-primary\n    block w-full border rounded-control outline-none resize-none [&amp;::-webkit-scrollbar]:hidden transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  " placeholder="P" autoComplete="off">v</textarea></div></div>',
  );
  assert.equal(
    html(h(Textarea, { id: 't', value: '', onChange() {}, disabled: true, size: 'small', error: true })),
    '<div class="flex flex-col w-full"><div class="relative"><textarea id="t" rows="1" class="\n    bg-transparent text-fg-disabled cursor-not-allowed\n    block w-full border rounded-control outline-none resize-none [&amp;::-webkit-scrollbar]:hidden transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body2 p-2 leading-[1.125rem]\n    border-error-main focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-error-main\n  " disabled="" autoComplete="off" aria-invalid="true" aria-describedby="t-error"></textarea></div><p id="t-error" class="mt-1 text-error-text text-body2">This field is required</p></div>',
  );
});

const composer = { id: 'c', value: '', onChange() {}, onSubmit() {}, 'aria-label': 'Message Acme Agent' };

test('Composer is a client component', () => {
  const first = fs.readFileSync(path.join(dist, 'components', 'composer.jsx'), 'utf8').split('\n')[0];
  assert.match(first, /^'use client';/);
});

test('Composer: one bordered box holds above, the text area, then tools and send', () => {
  const Composer = load('composer');
  const out = html(h(Composer, { ...composer, above: h('i', null, 'Notice'), tools: h('b', null, 'Attach') }));
  const root = classOf(out);
  for (const k of ['border', 'rounded-control']) assert.ok(root.includes(k), k);
  // Everything sits inside the root element, in this order
  assert.match(out, /^<div [^>]*>.*<\/div>$/s);
  const at = (s) => out.indexOf(s);
  assert.ok(at('<i>Notice</i>') < at('<textarea'));
  assert.ok(at('<textarea') < at('<b>Attach</b>'));
  assert.ok(at('<b>Attach</b>') < at('aria-label="Send"'));
  // The text area has no border of its own and is named by aria-label
  const area = out.match(/<textarea [^>]*class="([^"]*)"/)[1].split(/\s+/);
  assert.ok(!area.includes('border'));
  assert.match(out, /<textarea id="c" [^>]*aria-label="Message Acme Agent"/);
  assert.match(out, /<textarea [^>]*rows="1"/);
  // The tools row is Cluster justify="between"
  assert.match(out, /class="flex flex-wrap items-center gap-medium justify-between /);
});

test('Composer without above or tools keeps send at the right', () => {
  const Composer = load('composer');
  const out = html(h(Composer, composer));
  assert.match(out, /class="flex flex-wrap items-center gap-medium justify-end /);
  assert.doesNotMatch(out, /justify-between/);
});

test('Composer send control is disabled with an empty or whitespace value, primary with text', () => {
  const Composer = load('composer');
  const send = (props) => html(h(Composer, { ...composer, ...props })).match(/<button [^>]*aria-label="Send"[^>]*>/)[0];
  assert.match(send({ value: '' }), /disabled=""/);
  assert.match(send({ value: '  \n ' }), /disabled=""/);
  assert.doesNotMatch(send({ value: 'Hi' }), /disabled=""/);
  assert.match(send({ value: 'Hi' }), /bg-accent-main/);
  assert.match(html(h(Composer, { ...composer, value: 'Hi' })), /aria-label="Send"[^>]*><svg[^>]*lucide-arrow-up/);
});

test('Composer disabled: text area and send are disabled, above still shows', () => {
  const Composer = load('composer');
  const out = html(h(Composer, { ...composer, value: 'Hi', disabled: true, above: h('i', null, 'Limit reached') }));
  assert.match(out, /<textarea [^>]*disabled=""/);
  assert.match(out, /<button [^>]*disabled=""[^>]*aria-label="Send"/);
  assert.match(out, /<i>Limit reached<\/i>/);
});

test('Composer sending shows the loading send control', () => {
  const Composer = load('composer');
  const out = html(h(Composer, { ...composer, value: 'Hi', sending: true }));
  // Since 2.20.0 a loading IconButton is aria-disabled, not disabled, and keeps its name
  assert.match(out, /<button [^>]*aria-disabled="true"[^>]*aria-busy="true"[^>]*aria-label="Send"/);
  assert.doesNotMatch(out.match(/<button [^>]*>/)[0], / disabled=""/);
});

test('Composer with onStop shows an enabled stop control named by stopLabel', () => {
  const Composer = load('composer');
  const out = html(h(Composer, { ...composer, onStop() {} }));
  assert.match(out, /<button [^>]*aria-label="Stop"[^>]*><svg[^>]*lucide-square/);
  assert.doesNotMatch(out, /aria-label="Send"/);
  assert.doesNotMatch(out.match(/<button [^>]*>/)[0], /disabled/);
  assert.match(html(h(Composer, { ...composer, onStop() {}, stopLabel: 'Stop Acme Agent', sending: true })), /aria-label="Stop Acme Agent"/);
  assert.match(html(h(Composer, { ...composer, sendLabel: 'Reply' })), /aria-label="Reply"/);
});

test('StepList: each status has its mark and a screen-reader text before the label', () => {
  const StepList = load('stepList');
  const marks = { waiting: 'lucide-circle', running: 'animate-spin', done: 'lucide-check', failed: 'lucide-x', cancelled: 'lucide-minus' };
  const words = { waiting: 'Waiting', running: 'Running', done: 'Done', failed: 'Failed', cancelled: 'Cancelled' };
  for (const status of Object.keys(marks)) {
    const out = html(h(StepList, { steps: [{ label: 'Read file', status }] }));
    assert.ok(out.includes(marks[status]), `${status} mark`);
    assert.match(out, new RegExp(`<span class="sr-only">${words[status]}: </span>Read file`), status);
  }
});

test('StepList: the list has role="list" and the running mark is inside a div, not a span', () => {
  const StepList = load('stepList');
  assert.match(html(h(StepList, { steps: [{ label: 'A' }] })), /^<ol role="list"/);
  assert.match(html(h(StepList, { steps: [{ label: 'A', status: 'running' }] })), /<span aria-hidden="true"[^>]*><div aria-hidden="true"><div role="status"/);
});

test('StepList: status defaults to waiting; only the running row is aria-current', () => {
  const StepList = load('stepList');
  const out = html(h(StepList, { steps: [{ label: 'A' }, { label: 'B', status: 'running' }, { label: 'C', status: 'done' }] }));
  assert.match(out, /^<ol /);
  assert.equal((out.match(/aria-current="step"/g) || []).length, 1);
  assert.match(out, /<li aria-current="step"[^>]*>[\s\S]*Running: [\s\S]*B/);
  assert.ok(out.includes('Waiting: '));
});

test('StepList: done label is primary text, waiting and cancelled labels are secondary, marks are colored', () => {
  const StepList = load('stepList');
  const li = (status) => html(h(StepList, { steps: [{ label: 'X', status }] }));
  assert.match(li('done'), /text-success-text/);
  assert.match(li('failed'), /text-error-text/);
  assert.match(li('done'), /text-fg-primary[^"]*"><span class="sr-only">[^<]*<\/span>X</);
  assert.match(li('failed'), /text-fg-primary[^"]*"><span class="sr-only">[^<]*<\/span>X</);
  assert.match(li('waiting'), /text-fg-secondary[^"]*"><span class="sr-only">[^<]*<\/span>X</);
  assert.match(li('cancelled'), /text-fg-secondary[^"]*"><span class="sr-only">[^<]*<\/span>X</);
});

test('StepList numbered: every step keeps its number; a waiting step has no circle and no status word; the drawn number is hidden', () => {
  const StepList = load('stepList');
  const steps = [{ label: 'A' }, { label: 'B', status: 'running' }, { label: 'C', status: 'done' }];
  const out = html(h(StepList, { steps, numbered: true }));
  for (const n of [1, 2, 3]) assert.match(out, new RegExp(`<span aria-hidden="true"[^>]*>${n}</span>`));
  assert.equal((out.match(/lucide-circle/g) || []).length, 0);
  assert.ok(out.includes('lucide-check') && out.includes('animate-spin'));
  // A numbered waiting step draws no mark and says no status word.
  assert.ok(out.includes('<span class="sr-only">Step 1: </span>A'));
  assert.ok(!out.includes('Waiting'));
  assert.ok(out.includes('<span class="sr-only">Step 2, Running: </span>B'));
  assert.ok(out.includes('<span class="sr-only">Step 3, Done: </span>C'));
  const plain = html(h(StepList, { steps }));
  assert.ok(!plain.includes('>1</span>') && !plain.includes('Step 1'));
  assert.ok(plain.includes('lucide-circle'));
});

test('StepList numbered: a waiting label is primary text; without numbered it is secondary', () => {
  const StepList = load('stepList');
  const waiting = (numbered) => html(h(StepList, { numbered, steps: [{ label: 'W' }] }));
  assert.match(waiting(true), /text-fg-primary[^"]*"><span class="sr-only">[^<]*<\/span>W</);
  assert.match(waiting(false), /text-fg-secondary[^"]*"><span class="sr-only">[^<]*<\/span>W</);
});

test('StepList: detail sits under the label; aria-label goes on the list', () => {
  const StepList = load('stepList');
  const out = html(h(StepList, { 'aria-label': 'Progress', steps: [{ label: 'Read file', detail: 'src/app.ts' }, { label: 'No detail' }] }));
  assert.match(out, /^<ol role="list" aria-label="Progress"/);
  assert.match(out, /Read file<\/span><span class="[^"]*text-fg-secondary[^"]*">src\/app\.ts</);
  assert.equal((out.match(/src\/app\.ts/g) || []).length, 1);
});

test('StepList: zero steps render nothing', () => {
  const StepList = load('stepList');
  assert.equal(html(h(StepList, { steps: [] })), '');
});

test('StepList: a 200-character label is unshortened and the row aligns to the start', () => {
  const StepList = load('stepList');
  const label = 'x'.repeat(200);
  const out = html(h(StepList, { steps: [{ label, status: 'done' }] }));
  assert.ok(out.includes(label));
  const li = out.match(/<li[^>]*class="([^"]*)"/)[1].split(' ');
  assert.ok(li.includes('items-start'));
  assert.ok(!out.includes('truncate'));
  assert.match(out, /class="[^"]*break-words[^"]*"><span class="sr-only">Done: <\/span>x{200}</);
});

const timelineItems = [
  { id: 'v3', title: 'Changed the launch date', when: 'Nov 16, 2026, 2:40 PM', dateTime: '2026-11-16T14:40', actor: { name: 'Dana Lee' }, tag: { label: 'Late', color: 'warning' } },
  { id: 'v2', title: 'Drafted the plan', when: 'Nov 15, 2026, 9:05 AM', dateTime: '2026-11-15T09:05', actor: { name: 'Acme Agent', agent: true }, detail: 'Five steps' },
  { id: 'v1', title: 'Created the task', when: 'Nov 14, 2026, 4:12 PM', dateTime: '2026-11-14T16:12' },
];

test('Timeline is an ordered list with a time element per row', () => {
  const Timeline = load('timeline');
  const out = html(h(Timeline, { items: timelineItems, 'aria-label': 'History' }));
  assert.match(out, /^<ol role="list" aria-label="History"/);
  assert.equal((out.match(/<li/g) || []).length, 3);
  assert.equal((out.match(/<time /g) || []).length, 3);
  assert.match(out, /<time dateTime="2026-11-16T14:40">Nov 16, 2026, 2:40 PM<\/time>/);
  // The caller's order is kept
  assert.ok(out.indexOf('Changed the launch date') < out.indexOf('Drafted the plan'));
  assert.ok(out.indexOf('Drafted the plan') < out.indexOf('Created the task'));
  assert.match(out, /Dana Lee<\/span><span aria-hidden="true"> · <\/span><time/);
  assert.match(out, /class="break-words text-body1 text-fg-primary"/);
  assert.match(out, /class="break-words text-body2 text-fg-secondary">Five steps</);
  // The tag is a small dot tag with its color
  assert.match(out, /text-caption px-2 py-0\.5[^"]*"><span class="w-3 h-3 rounded-full flex-shrink-0 bg-warning-main"><\/span><div class="flex flex-col text-center"><span>Late</);
  assert.equal(html(h(Timeline, { items: [] })), '');
});

test('the last Timeline row draws no line', () => {
  const Timeline = load('timeline');
  const out = html(h(Timeline, { items: timelineItems }));
  assert.equal((out.match(/bg-misc-divider/g) || []).length, 2);
  const last = out.slice(out.lastIndexOf('<li'));
  assert.doesNotMatch(last, /bg-misc-divider/);
  assert.equal((html(h(Timeline, { items: [timelineItems[0]] })).match(/bg-misc-divider/g) || []).length, 0);
  // The dot is the same for every row: color carries nothing
  assert.equal((out.match(/rounded-full bg-fg-secondary/g) || []).length, 3);
});

test('a Timeline row with onSelect is one button, the selected one aria-current', () => {
  const Timeline = load('timeline');
  const out = html(h(Timeline, { items: timelineItems, selectedId: 'v2', onSelect: () => {}, id: 'plan-history' }));
  assert.match(out, /^<ol role="list" id="plan-history"/);
  const buttons = out.match(/<button[^>]*>/g) || [];
  assert.equal(buttons.length, 3);
  for (const b of buttons) {
    assert.match(b, /type="button"/);
    assert.match(b, /cursor-pointer/);
    assert.match(b, /w-full/);
    assert.match(b, /text-left/);
    assert.match(b, /focus-visible:outline-fg-primary/);
    assert.doesNotMatch(b, /tabindex/i);
  }
  const current = buttons.filter((b) => b.includes('aria-current="true"'));
  assert.equal(current.length, 1);
  assert.match(current[0], /bg-background-accent200/);
  assert.match(out, /<button[^>]*aria-current="true"[^>]*><span[^>]*>Drafted the plan/);
  // The title, meta and detail are all inside the one button
  assert.match(out, /<button[^>]*>(?:(?!<\/button>).)*Five steps(?:(?!<\/button>).)*<\/button>/);
  assert.doesNotMatch(html(h(Timeline, { items: timelineItems })), /<button/);
});

test('a Timeline row with href links its title', () => {
  const Timeline = load('timeline');
  const items = [{ ...timelineItems[0], href: '/tasks/launch' }, timelineItems[2]];
  const out = html(h(Timeline, { items }));
  assert.match(out, /<a [^>]*href="\/tasks\/launch"[^>]*>Changed the launch date<\/a>/);
  assert.equal((out.match(/<a /g) || []).length, 1);
});

test('the agent row shows the agent face and no picture', () => {
  const Timeline = load('timeline');
  const out = html(h(Timeline, { items: [{ ...timelineItems[1], actor: { name: 'Acme Agent', agent: true, imageUrl: 'https://example.com/a.png' } }] }));
  assert.match(out, /lucide-bot/);
  assert.doesNotMatch(out, /<img/);
  assert.match(out, /<div aria-hidden="true" style="width:20px;height:20px"/);
  assert.ok(out.includes('Acme Agent'));
  const person = html(h(Timeline, { items: [{ ...timelineItems[0], actor: { name: 'Dana Lee', imageUrl: 'https://example.com/d.png' } }] }));
  assert.match(person, /<img src="https:\/\/example.com\/d.png" alt=""/);
  assert.doesNotMatch(person, /lucide-bot/);
});

const week = [
  { label: 'Nov 10', value: 40 },
  { label: 'Nov 11', value: 52 },
  { label: 'Nov 12', value: null },
  { label: 'Nov 13', value: 58 },
  { label: 'Nov 14', value: 0 },
  { label: 'Nov 15', value: 64 },
  { label: 'Nov 16', value: 72 },
];
const barProps = { id: 'comments', title: 'Comments this week', summary: 'Comments rose from 40 on Nov 10 to 72 on Nov 16.', data: week, unit: 'comments' };
const emptySlot = '<div class="flex h-full min-w-0 flex-1 items-end justify-center"></div>';

test('BarChart draws no bar for a null and never writes 0', () => {
  const BarChart = load('barChart');
  const out = html(h(BarChart, barProps));
  assert.match(out, /^<figure id="comments" aria-labelledby="comments-title"/);
  // Five bars: a 0 and a null both leave the slot empty (the table still lists the 0)
  const bars = out.match(/<div class="w-full max-w-\[64px\] rounded-t border-2 border-transparent bg-primary-main" style="height:[^"]*"><\/div>/g) || [];
  assert.equal(bars.length, 5);
  assert.equal(out.split(emptySlot).length - 1, 2);
  // Heights are a percent of the top tick (80)
  assert.match(bars[0], /height:50%/);
  assert.match(bars[3], /height:80%/);
  assert.match(bars[4], /height:90%/);
  // The only 0 on the page is the axis tick; nothing prints a value on a bar
  assert.equal((out.match(/>0</g) || []).length, 1);
  assert.doesNotMatch(out, />(52|58|64|72)</);
  assert.equal((out.match(/border-t border-misc-divider/g) || []).length, 5);
  assert.match(out, /text-caption text-fg-secondary/);
  // The readout is empty until a point is chosen, and the table starts closed
  assert.match(out, /<p role="status" aria-live="polite" class="[^"]*text-body2 text-fg-primary[^"]*"><\/p>/);
  assert.match(out, /<button aria-expanded="false" aria-controls="comments-table" type="button"[^>]*>(?:(?!<\/button>)[\s\S])*Show Table/);
  assert.match(out, /<div id="comments-table"><\/div>/);
  assert.doesNotMatch(out, /No data/);
});

test('BarChart draws nothing for a negative value and counts ticks in whole steps', () => {
  const BarChart = load('barChart');
  const out = html(h(BarChart, { ...barProps, data: [{ label: 'Nov 10', value: -5 }, { label: 'Nov 11', value: 2 }] }));
  assert.equal((out.match(/bg-primary-main/g) || []).length, 1);
  assert.equal(out.split(emptySlot).length - 1, 1);
  const ticks = [...out.matchAll(/<span class="flex h-0 items-center justify-end whitespace-nowrap">([^<]*)<\/span>/g)].map((m) => m[1]);
  assert.deepEqual(ticks, ['2', '1', '0']);
  // Money may use fractions
  const money = html(h(BarChart, { ...barProps, format: 'money', unit: undefined, data: [{ label: 'Nov 10', value: 10 }] }));
  assert.ok(money.includes('>$7.50<'));
});

test('BarChart with one bar, all equal, or all zero', () => {
  const BarChart = load('barChart');
  const bar = /<div class="w-full max-w-\[64px\] rounded-t border-2 border-transparent bg-primary-main" style="height:([^"]*)"><\/div>/g;
  const one = html(h(BarChart, { ...barProps, data: [{ label: 'Nov 16', value: 72 }] }));
  assert.deepEqual([...one.matchAll(bar)].map((m) => m[1]), ['90%']);
  // The one label is centered across the whole plot
  assert.match(one, /<span title="Nov 16" class="absolute top-0 truncate text-center" style="left:50%;max-width:min\(100%, calc\(100% \+ 32px\)\);transform:translateX\(-50%\)">Nov 16<\/span>/);
  const equal = html(h(BarChart, { ...barProps, data: ['Nov 14', 'Nov 15', 'Nov 16'].map((label) => ({ label, value: 5 })) }));
  assert.deepEqual([...equal.matchAll(bar)].map((m) => m[1]), ['83.33%', '83.33%', '83.33%']);
  // All zero is data, not empty: no bars, the 0 to 1 axis and the table button
  const zero = html(h(BarChart, { ...barProps, data: ['Nov 14', 'Nov 15'].map((label) => ({ label, value: 0 })) }));
  assert.equal((zero.match(/bg-primary-main/g) || []).length, 0);
  assert.doesNotMatch(zero, /No data for this range yet/);
  assert.match(zero, /Show Table/);
  assert.equal((zero.match(/border-t border-misc-divider/g) || []).length, 2);
});

test('BarChart table header names the labels: Date by default, else the caller\'s', () => {
  const BarChart = load('barChart');
  // The table renders only when opened, so read the columns BarChart hands its frame
  const frame = require(path.join(dist, 'internal', 'chartFrame.jsx'));
  const real = frame.default;
  const seen = [];
  frame.default = (props) => { seen.push(props.table); return null; };
  try {
    html(h(BarChart, barProps));
    html(h(BarChart, { ...barProps, labelHeader: 'Team', unit: undefined, data: [{ label: 'Support', value: 3 }, { label: 'Sales', value: null }] }));
  } finally {
    frame.default = real;
  }
  assert.deepEqual(seen[0].columns, ['Date', 'Comments']);
  assert.deepEqual(seen[0].rows[2], ['Nov 12', 'No data']);
  assert.deepEqual(seen[0].rows[4], ['Nov 14', '0']);
  assert.deepEqual(seen[1], { columns: ['Team', 'Value'], rows: [['Support', '3'], ['Sales', 'No data']] });
});

const stackProps = {
  id: 'sources', title: 'Comments per day', summary: 'Figma had the most.', unit: 'comments',
  labels: ['Nov 10', 'Nov 11'],
  series: [{ name: 'Figma', values: [30, 20] }, { name: 'Jira', values: [10, null] }],
};

test('BarChart stacks two series and draws no bar for a day with one missing', () => {
  const out = html(h(load('barChart'), stackProps));
  assert.equal((out.match(/data-series="0"/g) || []).length, 1);
  assert.equal((out.match(/data-series="1"/g) || []).length, 1);
  assert.match(out, /aria-label="Sources"/);
  assert.match(out, /Total on the days with data/);
  assert.match(out, />40 comments</);
});

test('BarChart stacked table keeps every column, even with repeated names', () => {
  const BarChart = load('barChart');
  const frame = require(path.join(dist, 'internal', 'chartFrame.jsx'));
  const real = frame.default;
  const seen = [];
  frame.default = (props) => { seen.push(props.table); return null; };
  try {
    html(h(BarChart, { ...stackProps, series: stackProps.series.map((x) => ({ ...x, name: 'Total' })) }));
  } finally {
    frame.default = real;
  }
  assert.deepEqual(seen[0].columns, ['Date', 'Total', 'Total', 'Total']);
  assert.deepEqual(seen[0].rows[1], ['Nov 11', '20', 'No data', 'No data']);
});

test('BarChart with all null shows the empty text and no table button', () => {
  const BarChart = load('barChart');
  for (const data of [week.map((d) => ({ ...d, value: null })), []]) {
    const out = html(h(BarChart, { ...barProps, data }));
    assert.ok(out.includes('No data for this range yet'));
    assert.doesNotMatch(out, /Show Table/);
    assert.doesNotMatch(out, /role="group"/);
    assert.doesNotMatch(out, /bg-primary-main/);
    assert.match(out, /<h3 id="comments-title" class="text-subtitle1 text-fg-primary ">Comments this week<\/h3>/);
  }
  assert.ok(html(h(BarChart, { ...barProps, data: [], emptyText: 'No comments yet' })).includes('No comments yet'));
});

test('BarChart loading marks the figure busy and shows a Skeleton in the plot\'s place', () => {
  const BarChart = load('barChart');
  const out = html(h(BarChart, { ...barProps, loading: true }));
  assert.match(out, /^<figure id="comments" aria-labelledby="comments-title" aria-busy="true"/);
  assert.match(out, /animate-pulse/);
  assert.match(out, /<span role="status" class="sr-only">Loading Comments this week<\/span>/);
  assert.doesNotMatch(out, /role="group"/);
  assert.doesNotMatch(out, /Show Table/);
  assert.doesNotMatch(html(h(BarChart, barProps)), /aria-busy/);
});

test('BarChart plot is one tab stop named by its title', () => {
  const BarChart = load('barChart');
  const out = html(h(BarChart, barProps));
  assert.equal((out.match(/tabindex=/gi) || []).length, 1);
  assert.match(out, /<div role="group" tabindex="0" aria-labelledby="comments-title" aria-describedby="comments-summary" class="[^"]*focus-visible:outline-fg-primary/i);
  assert.match(out, /<p id="comments-summary" class="text-body2 text-fg-secondary">Comments rose from 40 on Nov 10 to 72 on Nov 16.<\/p>/);
  // Everything drawn inside the plot is hidden; the plot itself holds nothing focusable
  const plot = out.slice(out.indexOf('role="group"'), out.indexOf('<div class="flex"><button'));
  assert.match(plot, /^role="group"[^>]*><div aria-hidden="true"/);
  assert.doesNotMatch(plot, /<(button|a) /);
  const named = html(h(BarChart, { ...barProps, 'aria-label': 'Comments per day' }));
  assert.match(named, /<div role="group" tabindex="0" aria-label="Comments per day" aria-describedby="comments-summary"/i);
  // x labels from labelEvery (first, last and every second of seven), in the hidden drawing
  assert.deepEqual([...plot.matchAll(/title="([^"]+)"/g)].map((m) => m[1]), ['Nov 10', 'Nov 12', 'Nov 14', 'Nov 16']);
});

const lineLabels = ['Nov 10', 'Nov 11', 'Nov 12', 'Nov 13', 'Nov 14', 'Nov 15', 'Nov 16'];
const opened = { name: 'opened', values: [40, 52, null, 61, 58, null, 72] };
const done = { name: 'done', values: [22, 30, null, 44, 41, 39, 47] };
const lineProps = { id: 'flow', title: 'Tasks opened and done', summary: 'More tasks were opened than done every day.', labels: lineLabels, series: [opened] };
const paths = (out) => [...out.matchAll(/<path ([^>]*)><\/path>/g)].map((m) => m[1]);

test('LineChart breaks its line at a null and shows a lone point as a dot', () => {
  const LineChart = load('lineChart');
  const out = html(h(LineChart, lineProps));
  assert.match(out, /^<figure id="flow" aria-labelledby="flow-title"/);
  // One SVG stretched to the plot, hidden, the same on the server and in the browser
  assert.equal((out.match(/<svg /g) || []).length, 1);
  assert.match(out, /<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"/);
  const [line] = paths(out);
  assert.match(line, /fill="none"/);
  assert.match(line, /vector-effect="non-scaling-stroke"/);
  assert.match(line, /stroke-width="2"/);
  assert.match(line, /class="stroke-current text-primary-main \[@media\(forced-colors:active\)\]:\[stroke:CanvasText\]"/);
  assert.doesNotMatch(line, /stroke-dasharray/);
  // Top tick 80: three runs; the gaps at Nov 12 and Nov 15 break the line and never drop to 0
  assert.equal(line.match(/(?:^| )d="([^"]*)"/)[1], 'M0 50L16.67 35M50 23.75L66.67 27.5M100 10');
  // Nov 16 has no neighbour on either side: a dot, the only one until a point is chosen
  const dots = out.match(/<span class="absolute h-3 w-3 rounded-full border-2 border-background-default [^"]*" style="[^"]*"><\/span>/g) || [];
  assert.equal(dots.length, 1);
  assert.match(dots[0], /bg-primary-main/);
  assert.match(dots[0], /left:100%;bottom:90%/);
  assert.doesNotMatch(out, /border-l border-misc-divider/);
  // One label and one value: a dot in the middle; a lone M draws no line
  const one = html(h(LineChart, { ...lineProps, labels: ['Nov 16'], series: [{ name: 'opened', values: [72] }] }));
  assert.match(paths(one)[0], /^d="M50 10"/);
  assert.match(one, /left:50%;bottom:90%/);
  // All null or no labels: the empty text, no plot
  for (const props of [{ series: [{ name: 'opened', values: lineLabels.map(() => null) }] }, { labels: [], series: [{ name: 'opened', values: [] }] }]) {
    const empty = html(h(LineChart, { ...lineProps, ...props }));
    assert.ok(empty.includes('No data for this range yet'));
    assert.doesNotMatch(empty, /<svg viewBox/);
    assert.doesNotMatch(empty, /Show Table/);
  }
});

test('LineChart with two series shows a legend with a dashed swatch; with one, none', () => {
  const LineChart = load('lineChart');
  const one = html(h(LineChart, lineProps));
  assert.doesNotMatch(one, /<ul/);
  const two = html(h(LineChart, { ...lineProps, series: [opened, done] }));
  const items = two.match(/<ul [^>]*>([\s\S]*?)<\/ul>/)[1].match(/<li [\s\S]*?<\/li>/g);
  assert.equal(items.length, 2);
  assert.match(items[0], /<svg width="24" height="8" viewBox="0 0 24 8" aria-hidden="true"/);
  assert.match(items[0], /class="stroke-current text-primary-main \[@media\(forced-colors:active\)\]:\[stroke:CanvasText\]"/);
  assert.doesNotMatch(items[0], /stroke-dasharray/);
  assert.match(items[1], /class="stroke-current text-fg-secondary \[@media\(forced-colors:active\)\]:\[stroke:CanvasText\]" stroke-dasharray="6 4"/);
  assert.match(items[0], /<span class="text-body2 text-fg-primary">Opened<\/span>/);
  assert.match(items[1], /<span class="text-body2 text-fg-primary">Done<\/span>/);
  // The legend sits above the plot; the second line is dashed text.secondary
  assert.ok(two.indexOf('<ul') < two.indexOf('role="group"'));
  const lines = paths(two);
  assert.equal(lines.length, 2);
  assert.match(lines[1], /class="stroke-current text-fg-secondary \[@media\(forced-colors:active\)\]:\[stroke:CanvasText\]" stroke-dasharray="6 4"/);
  // One plot, one tab stop
  assert.equal((two.match(/tabindex=/gi) || []).length, 1);
  assert.match(two, /<div role="group" tabindex="0" aria-labelledby="flow-title" aria-describedby="flow-summary"/i);
});

test('LineChart labels four days past 24 points, with room for each', () => {
  const LineChart = load('lineChart');
  const days = Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`);
  const out = html(h(LineChart, { ...lineProps, labels: days, series: [{ name: 'opened', values: days.map((_, i) => i) }] }));
  assert.deepEqual([...out.matchAll(/title="(Day [0-9]+)"/g)].map((m) => m[1]), ['Day 1', 'Day 9', 'Day 17', 'Day 30']);
  // Each label may take two thirds of an 8-point step: 8 / 29 * 2 / 3 of the plot
  assert.match(out, /max-width:18\.39%/);
  // 24 points keep six labels
  const twentyFour = html(h(LineChart, { ...lineProps, labels: days.slice(0, 24), series: [{ name: 'opened', values: days.slice(0, 24).map((_, i) => i) }] }));
  assert.equal([...twentyFour.matchAll(/title="(Day [0-9]+)"/g)].length, 6);
});

test('LineChart readout names both series', () => {
  const { seriesReadout } = require(path.join(dist, 'internal', 'chart.js'));
  const frame = require(path.join(dist, 'internal', 'chartFrame.jsx'));
  const series = [opened, done];
  // A probe: the frame as LineChart renders it with index 3 chosen
  const probe = (index) => html(h(frame.default, {
    id: 'flow', title: 'Tasks opened and done', summary: '', emptyText: '', height: 200, plot: null,
    table: { columns: ['Date'], rows: [] },
    readout: seriesReadout(lineLabels[index], series.map((s) => ({ name: s.name, value: s.values[index] }))),
  }));
  const status = (out) => out.match(/<p role="status" aria-live="polite" [^>]*>([^<]*)<\/p>/)[1];
  assert.equal(status(probe(3)), 'Nov 13: 61 opened, 44 done');
  assert.equal(status(probe(2)), 'Nov 12: No data');
  assert.equal(status(probe(5)), 'Nov 15: No data for opened, 39 done');
  // With a unit and money, the same exact text as the table
  assert.equal(seriesReadout('Nov 14', [{ name: 'opened', value: 1234567 }], 'count', 'tasks'), 'Nov 14: 1,234,567 tasks opened');
  assert.equal(seriesReadout('Nov 14', [{ name: 'in', value: 18.4 }], 'money'), 'Nov 14: $18.40 in');
  // The table LineChart hands its frame has a column per series with the same exact text
  const real = frame.default;
  let seen;
  frame.default = (props) => { seen = props.table; return null; };
  try {
    html(h(load('lineChart'), { ...lineProps, series }));
  } finally {
    frame.default = real;
  }
  assert.deepEqual(seen.columns, ['Date', 'Opened', 'Done']);
  assert.deepEqual(seen.rows[3], ['Nov 13', '61', '44']);
  assert.deepEqual(seen.rows[2], ['Nov 12', 'No data', 'No data']);
  assert.deepEqual(seen.rows[5], ['Nov 15', 'No data', '39']);
});

test('LineChart keeps the unit in the table, the legend while loading, and a value below 0 on the axis', () => {
  const LineChart = load('lineChart');
  const frame = require(path.join(dist, 'internal', 'chartFrame.jsx'));
  const real = frame.default;
  let seen;
  frame.default = (props) => { seen = props; return null; };
  try {
    html(h(LineChart, { ...lineProps, series: [opened, done], unit: 'tasks' }));
  } finally {
    frame.default = real;
  }
  // The table says what the readout says: '61 tasks opened' reads 61 tasks under Opened
  assert.deepEqual(seen.table.rows[3], ['Nov 13', '61 tasks', '44 tasks']);
  assert.deepEqual(seen.table.rows[2], ['Nov 12', 'No data', 'No data']);
  // Two series loading: the legend holds its row, so the plot does not move when the data arrives
  const loading = html(h(LineChart, { ...lineProps, series: [{ name: 'opened', values: [] }, { name: 'done', values: [] }], loading: true }));
  assert.match(loading, /aria-busy="true"/);
  assert.match(loading, /<ul [^>]*>[\s\S]*Opened[\s\S]*Done[\s\S]*<\/ul>/);
  assert.ok(loading.indexOf('<ul') < loading.indexOf('animate-pulse'));
  // Empty with two series: no legend for lines that are not there
  assert.doesNotMatch(html(h(LineChart, { ...lineProps, series: [{ name: 'opened', values: [null] }, { name: 'done', values: [null] }] })), /<ul/);
  // Below 0 is drawn at 0, never under the plot
  const below = html(h(LineChart, { ...lineProps, labels: ['Nov 15', 'Nov 16'], series: [{ name: 'opened', values: [-4, 8] }] }));
  assert.equal(paths(below)[0].match(/(?:^| )d="([^"]*)"/)[1], 'M0 100L100 0');
});

test('StepList is not a client component: it uses no hooks', () => {
  const first = fs.readFileSync(path.join(dist, 'components', 'stepList.jsx'), 'utf8').split('\n')[0];
  assert.doesNotMatch(first, /use client/);
});

test('SourceCard: a path is a link, with no new-tab attributes by default', () => {
  const SourceCard = load('sourceCard');
  const out = html(h(SourceCard, { title: 'Pricing notes', meta: 'Docs', href: '/docs/pricing' }));
  assert.match(out, /^<a [^>]*href="\/docs\/pricing"/);
  assert.doesNotMatch(out, /target=/);
  assert.match(out, /truncate[^"]*">Pricing notes</);
  assert.match(out, /text-caption text-fg-secondary[^"]*">Docs</);
  assert.ok(classOf(out).includes('border-fg-disabled'));
  assert.ok(classOf(out).includes('hover:bg-background-accent200'));
});

test('SourceCard: another site and openInNewTab open in a new tab with rel noopener noreferrer', () => {
  const SourceCard = load('sourceCard');
  const site = html(h(SourceCard, { title: 'Repo', href: 'https://example.com/repo' }));
  assert.match(site, /^<a [^>]*href="https:\/\/example\.com\/repo"/);
  assert.match(site, /target="_blank"/);
  assert.match(site, /rel="noopener noreferrer"/);
  const path = html(h(SourceCard, { title: 'Repo', href: '/docs', openInNewTab: true }));
  assert.match(path, /target="_blank"/);
  assert.match(path, /rel="noopener noreferrer"/);
});

test('SourceCard: onClick makes a button; the aria-label overrides the name; the icon is hidden', () => {
  const SourceCard = load('sourceCard');
  const out = html(h(SourceCard, { title: 'Task', meta: 'Open', icon: Plus, onClick: () => {}, 'aria-label': 'Open task Task' }));
  assert.match(out, /^<button type="button"/);
  assert.match(out, /aria-label="Open task Task"/);
  assert.match(out, /<span aria-hidden="true"[^>]*><svg[^>]*lucide-plus/);
  assert.ok(classOf(out).includes('hover:bg-background-accent200'));
  assert.ok(classOf(out).some((c) => c.startsWith('focus-visible:outline')));
  assert.match(html(h(SourceCard, { title: 'Task', onClick: () => {} })), /^<button [^>]*aria-label="Task"/);
});

test('SourceCard: a link or button is named title, meta, action; a static card has no name and no hidden commas', () => {
  const SourceCard = load('sourceCard');
  const name = (props) => html(h(SourceCard, { title: 'Pricing notes', ...props })).match(/^<[a-z]+ [^>]*?aria-label="([^"]*)"/)?.[1];
  assert.equal(name({ meta: 'Docs', action: 'Open', href: '/docs' }), 'Pricing notes, Docs, Open');
  assert.equal(name({ meta: 'Docs', onClick() {} }), 'Pricing notes, Docs');
  assert.equal(name({ action: 'Open', onClick() {} }), 'Pricing notes, Open');
  assert.equal(name({ meta: 'Docs', href: 'https://example.com', 'aria-label': 'Open pricing' }), 'Open pricing');
  const still = html(h(SourceCard, { title: 'Report', meta: 'Made today', action: 'Open' }));
  assert.doesNotMatch(still, /aria-label|sr-only|Open/);
  // Title and meta are separate block-level lines inside a column
  assert.match(still, /flex-col"><span class="truncate text-body1 text-fg-primary">Report<\/span><span class="truncate text-caption text-fg-secondary">Made today<\/span>/);
});

test('FileChip: a link or button name is failed state, name, meta; a static chip has no name and no hidden commas', () => {
  const FileChip = load('fileChip');
  const name = (props) => html(h(FileChip, { name: 'plan.pdf', ...props })).match(/<(?:a|button) [^>]*?aria-label="([^"]*)"/)?.[1];
  assert.equal(name({ meta: '2 MB', href: '/f' }), 'plan.pdf, 2 MB');
  assert.equal(name({ onClick() {} }), 'plan.pdf');
  assert.equal(name({ meta: 'Upload failed', state: 'failed', onClick() {} }), 'Failed, plan.pdf, Upload failed');
  const still = html(h(FileChip, { name: 'plan.pdf', meta: '2 MB' }));
  assert.doesNotMatch(still, /aria-label|sr-only/);
  assert.match(still, /<span class="truncate text-body2 text-fg-primary">plan\.pdf<\/span><span class="shrink-0 text-caption text-fg-secondary">2 MB<\/span>/);
});

test('SourceCard: no href and no onClick is static text with no role, no hover and no pointer', () => {
  const SourceCard = load('sourceCard');
  const out = html(h(SourceCard, { title: 'Report', meta: 'Made today' }));
  assert.match(out, /^<div /);
  assert.doesNotMatch(out, /role=|tabindex|<a |<button|href=/);
  const cls = classOf(out).join(' ');
  assert.doesNotMatch(cls, /hover:|cursor-pointer|focus-visible/);
  assert.ok(out.includes('Report') && out.includes('Made today'));
});

test('FileChip: the kind sits in a tinted box; the name is cut at the end; the size is secondary', () => {
  const FileChip = load('fileChip');
  const out = html(h(FileChip, { name: 'plan.pdf', kind: 'PDF', meta: '2 MB' }));
  assert.match(out, /bg-background-accent300[^"]*">PDF</);
  assert.match(out, /truncate[^"]*">plan\.pdf</);
  assert.match(out, /text-fg-secondary[^"]*">2 MB</);
  assert.doesNotMatch(out, /aria-busy|animate-spin|<button/);
});

test('FileChip: no href and no onClick is static; href is a link; onClick is a button', () => {
  const FileChip = load('fileChip');
  const staticOut = html(h(FileChip, { name: 'a.txt' }));
  assert.doesNotMatch(staticOut, /<a |<button|role=|hover:|cursor-pointer/);
  const link = html(h(FileChip, { name: 'a.txt', href: '/files/a' }));
  assert.match(link, /<a [^>]*href="\/files\/a"/);
  assert.doesNotMatch(link, /target=/);
  const site = html(h(FileChip, { name: 'a.txt', href: 'https://example.com/a' }));
  assert.match(site, /target="_blank" rel="noopener noreferrer"|rel="noopener noreferrer"[^>]*target="_blank"/);
  assert.match(html(h(FileChip, { name: 'a.txt', onClick: () => {} })), /<button type="button"/);
});

test('FileChip uploading: aria-busy on the chip, the spinner hidden from assistive tech, no kind box', () => {
  const FileChip = load('fileChip');
  const out = html(h(FileChip, { name: 'a.pdf', kind: 'PDF', meta: 'Uploading', state: 'uploading' }));
  assert.match(out, /^<div aria-busy="true"/);
  assert.match(out, /<span aria-hidden="true"[^>]*><div role="status" aria-label="Loading"/);
  assert.ok(out.includes('animate-spin'));
  assert.ok(!out.includes('>PDF<'));
});

test('FileChip failed: an alert icon with a name, the error look, and a readable name', () => {
  const FileChip = load('fileChip');
  const out = html(h(FileChip, { name: 'a.pdf', kind: 'PDF', meta: 'Upload failed', state: 'failed' }));
  assert.match(out, /lucide-circle-alert|lucide-alert-circle/);
  assert.match(out, /role="img" aria-label="Failed"/);
  assert.match(out, /border-error-main/);
  assert.match(out, /text-error-text[^"]*">Upload failed</);
  assert.match(out, /text-fg-primary[^"]*">a\.pdf</);
  assert.ok(!out.includes('aria-busy'));
});

test('FileChip: the remove button has a label and is a sibling of the link or button, not inside it', () => {
  const FileChip = load('fileChip');
  const noop = () => {};
  assert.match(html(h(FileChip, { name: 'a.txt', onRemove: noop })), /<button[^>]*aria-label="Remove a\.txt"/);
  assert.match(html(h(FileChip, { name: 'a.txt', onRemove: noop, removeLabel: 'Detach a.txt' })), /aria-label="Detach a\.txt"/);
  assert.ok(!html(h(FileChip, { name: 'a.txt' })).includes('<button'));
  const asLink = html(h(FileChip, { name: 'a.txt', href: '/f', onRemove: noop }));
  assert.match(asLink, /<\/a><button/);
  assert.equal((asLink.match(/<a /g) || []).length, 1);
  const asButton = html(h(FileChip, { name: 'a.txt', onClick: noop, onRemove: noop }));
  assert.match(asButton, /<\/button><button/);
});

test('Composer forwards a ref (a forwardRef component)', () => {
  assert.equal(load('composer').$$typeof, Symbol.for('react.forward_ref'));
});

test('Composer passes role and aria-* to the text area', () => {
  const Composer = load('composer');
  const out = html(h(Composer, {
    ...composer,
    role: 'combobox',
    'aria-expanded': true,
    'aria-controls': 'mentions',
    'aria-activedescendant': 'mention-1',
    'aria-describedby': 'limit',
  }));
  const area = out.match(/<textarea [^>]*>/)[0];
  for (const a of ['role="combobox"', 'aria-expanded="true"', 'aria-controls="mentions"', 'aria-activedescendant="mention-1"', 'aria-describedby="limit"', 'aria-label="Message Acme Agent"']) {
    assert.ok(area.includes(a), a);
  }
  assert.equal(out.match(/role="combobox"/g).length, 1);
});

test('Composer actions replace the send and stop controls', () => {
  const Composer = load('composer');
  const out = html(h(Composer, { ...composer, value: 'Hi', actions: h('b', null, 'Cancel Save') }));
  assert.match(out, /<b>Cancel Save<\/b>/);
  assert.doesNotMatch(out, /aria-label="Send"/);
  assert.doesNotMatch(html(h(Composer, { ...composer, onStop() {}, actions: h('b', null, 'Save') })), /aria-label="Stop"/);
});

test('Composer canSubmit replaces the text check, still under disabled and sending', () => {
  const Composer = load('composer');
  const send = (props) => html(h(Composer, { ...composer, ...props })).match(/<button [^>]*>/)[0];
  assert.doesNotMatch(send({ value: '', canSubmit: true }), /disabled=""/);
  assert.match(send({ value: 'Hi', canSubmit: false }), /disabled=""/);
  assert.match(send({ value: '', canSubmit: true, disabled: true }), /disabled=""/);
  // Stop ignores it
  assert.doesNotMatch(send({ value: '', canSubmit: false, onStop() {} }), /disabled=""/);
});

test('Composer sending keeps the send label as the name and shows loading', () => {
  const Composer = load('composer');
  const out = html(h(Composer, { ...composer, value: 'Hi', sending: true }));
  const button = out.match(/<button [^>]*>/)[0];
  assert.match(button, /aria-labelledby="c-send-label"/);
  assert.match(out, /<span id="c-send-label" hidden="">Send<\/span>/);
  assert.match(out, /<button [^>]*>(?:(?!<\/button>).)*animate-spin/s);
  // Not sending: named by aria-label, no extra span
  assert.doesNotMatch(html(h(Composer, { ...composer, value: 'Hi' })), /send-label/);
});

test('Composer box shows the text cursor and no outline until the text area has focus', () => {
  const Composer = load('composer');
  const root = classOf(html(h(Composer, composer)));
  assert.ok(root.includes('cursor-text'));
  assert.ok(!root.some((c) => c.startsWith('outline') || c.startsWith('focus-within:')), root.join(' '));
});

test('SourceCard: the action shows only on a link or button and is part of the name; href wins over onClick', () => {
  const SourceCard = load('sourceCard');
  const link = html(h(SourceCard, { title: 'T', meta: 'M', action: 'Open', href: '/x' }));
  assert.match(link, /text-info-text[^"]*">Open</);
  assert.match(link, /aria-label="T, M, Open"/);
  assert.match(html(h(SourceCard, { title: 'T', action: 'Open', onClick: () => {} })), /text-info-text[^"]*">Open</);
  assert.ok(!html(h(SourceCard, { title: 'T', action: 'Open' })).includes('Open'));
  // renderToStaticMarkup drops handlers, so check the props the element would get
  const SourceCardMod = load('sourceCard');
  const el = SourceCardMod.render({ title: 'T', href: '/x', onClick: () => {} }, null);
  assert.equal(el.props.onClick, undefined);
});

test('SourceCard: the card fills its cell and the truncating parts can shrink', () => {
  const SourceCard = load('sourceCard');
  const out = html(h(SourceCard, { title: 'T', meta: 'M', icon: Plus, href: '/x' }));
  const cls = classOf(out);
  assert.ok(cls.includes('w-full') && cls.includes('min-w-0'));
  assert.match(out, /<span class="flex min-w-0 flex-1 flex-col">/);
  assert.match(out, /class="truncate text-body1[^"]*">T</);
  assert.match(out, /class="truncate text-caption[^"]*">M</);
});

test('FileChip: hover and focus classes on the interactive name part; none when static', () => {
  const FileChip = load('fileChip');
  for (const props of [{ href: '/f' }, { onClick: () => {} }]) {
    const cls = classOf(html(h(FileChip, { name: 'a', ...props })).replace(/^<div[^>]*>/, ''));
    assert.ok(cls.includes('hover:bg-background-accent200'));
    assert.ok(cls.includes('cursor-pointer'));
    assert.ok(cls.some((c) => c.startsWith('focus-visible:outline')));
    assert.ok(cls.includes('min-w-0'));
  }
  const st = html(h(FileChip, { name: 'a' }));
  assert.doesNotMatch(st, /hover:|focus-visible|cursor-pointer/);
});

test('FileChip: max width on the chip, truncating name, hidden kind box (absent when failed), meta its own item', () => {
  const FileChip = load('fileChip');
  const out = html(h(FileChip, { name: 'a', kind: 'PDF', meta: '2 MB' }));
  assert.ok(classOf(out).includes('max-w-md'));
  assert.match(out, /<span aria-hidden="true" class="[^"]*">PDF<\/span>/);
  assert.match(out, /class="truncate text-body2[^"]*">a</);
  assert.match(out, /">a<\/span><span class="[^"]*">2 MB</);
  assert.ok(!html(h(FileChip, { name: 'a', kind: 'PDF', state: 'failed' })).includes('PDF'));
});

test('FileChip: the remove button is at least 24px (small IconButton)', () => {
  const FileChip = load('fileChip');
  const out = html(h(FileChip, { name: 'a', onRemove: () => {} }));
  assert.match(out, /<button type="button" class="p-1 [^>]*>[\s\S]*lucide-x size-5/);
});

// Output captured before Menu navigable, MenuItem color, Message actionsVisible and Tag aria-label existed.
// Without the new props the markup must stay byte for byte the same.
const before6b = {
  menu: "<div class=\"\n          bg-background-overlay\n          rounded-container\n          shadow-overlay\n          dark:ring-1 dark:ring-misc-divider\n          overflow-hidden\n          x\n        \" style=\"width:200px\"><div class=\"p-1 flex flex-col gap-0.5\"><i>Item</i></div></div>",
  menuItem: "<div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-5 h-5 flex-shrink-0 flex items-center justify-center\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body2 text-fg-primary\">Copy</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div>",
  menuItemSelected: "<div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        bg-primary-dark text-primary-contrast\n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-primary-contrast\">Copy</span><span class=\"truncate text-body2 opacity-70 text-primary-contrast\">Two</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div>",
  message: "<article class=\"group/message flex items-start gap-medium px-2 py-1 rounded-control\"><div class=\"flex-shrink-0 w-6\"></div><div class=\"flex flex-col flex-1 min-w-0 gap-small\"><div class=\"flex flex-wrap items-center gap-medium\"><span class=\"min-w-0 break-words text-body1 font-medium text-fg-primary\">A</span></div><div class=\"break-words\">Body</div></div><div class=\"flex flex-shrink-0 items-center gap-small opacity-0 group-hover/message:opacity-100 group-focus-within/message:opacity-100 [@media(hover:none)]:opacity-100 transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\"><button>Copy</button></div></article>",
  tag: "<div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5 bg-background-accent300 text-fg-primary border border-misc-divider   \"><div class=\"flex flex-col text-center\"><span>👍 1</span></div></div>",
  tagClickable: "<div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5 bg-accent-main text-accent-contrast border border-misc-divider   focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" role=\"button\" tabindex=\"0\" aria-pressed=\"true\" data-os-press=\"\"><div class=\"flex flex-col text-center\"><span>👍 1</span></div></div>",
};

test('Menu nextIndex: arrows wrap, Home and End, a letter finds the next label, anything else stays', () => {
  const { nextIndex } = require(path.join(dist, 'internal', 'menu.js'));
  const labels = ['React', 'Copy', 'Edit', 'Create Task', 'Delete'];
  const at = (key, current) => nextIndex({ key, current, count: labels.length, labels });
  assert.equal(at('ArrowDown', 0), 1);
  assert.equal(at('ArrowDown', 4), 0);
  assert.equal(at('ArrowUp', 1), 0);
  assert.equal(at('ArrowUp', 0), 4);
  // Focus not on an item yet: down goes to the first, up to the last
  assert.equal(at('ArrowDown', -1), 0);
  assert.equal(at('ArrowUp', -1), 4);
  assert.equal(at('Home', 3), 0);
  assert.equal(at('End', 1), 4);
  // The next label after the current one that starts with the letter, any case, wrapping
  assert.equal(at('c', 0), 1);
  assert.equal(at('C', 1), 3);
  assert.equal(at('c', 3), 1);
  assert.equal(at('d', 0), 4);
  assert.equal(at('e', 2), 2);
  assert.equal(at('x', 2), 2);
  for (const key of ['Tab', 'Enter', ' ', 'Shift', 'ArrowLeft']) assert.equal(at(key, 2), 2, key);
  for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End', 'a']) assert.equal(nextIndex({ key, current: -1, count: 0, labels: [] }), -1, key);
});

test('Menu renders as before; navigable gives the list role="menu" and the aria-label', () => {
  const Menu = load('menu');
  assert.equal(html(h(Menu, { width: 200, className: 'x' }, h('i', null, 'Item'))), before6b.menu);
  assert.equal(html(h(Menu, { width: 200, className: 'x', 'aria-label': 'Message actions' }, h('i', null, 'Item'))), before6b.menu);
  const out = html(h(Menu, { width: 200, className: 'x', navigable: true, 'aria-label': 'Message actions' }, h('i', null, 'Item')));
  assert.equal(out, before6b.menu.replace('<div class="p-1', '<div role="menu" aria-label="Message actions" class="p-1'));
  const first = fs.readFileSync(path.join(dist, 'components', 'menu.jsx'), 'utf8').split('\n')[0];
  assert.match(first, /^'use client';/);
});

test('Popover renders nothing while closed, with or without returnFocus', () => {
  const Popover = load('popover');
  assert.equal(html(h(Popover, { open: false, onClose() {} }, 'x')), '');
  assert.equal(html(h(Popover, { open: false, onClose() {}, returnFocus: true }, 'x')), '');
});

// A Popover mounts its portal after the page loads, so the server never renders one: naming it changes no server markup
test('Popover renders nothing on the server for every prop shape, named or not', async () => {
  const Popover = load('popover');
  const Menu = load('menu');
  const anchor = { nodeType: 1 };
  const shapes = [
    { open: true, onClose() {}, anchorEl: anchor },
    { open: true, onClose() {}, anchorEl: anchor, returnFocus: true, id: 'p' },
    { open: true, onClose() {}, anchorEl: anchor, 'aria-label': 'Details' },
    { open: true, onClose() {}, anchorEl: anchor, 'aria-labelledby': 'title' },
  ];
  for (const shape of shapes) {
    assert.equal(await htmlWhenReady(h(Popover, shape, h('p', null, 'x'))), '');
    assert.equal(await htmlWhenReady(h(Popover, shape, h(Menu, { navigable: true, 'aria-label': 'Actions' }))), '');
  }
});

test('MenuItem renders as before; color="danger" puts the error text color on the label and the icon', () => {
  const MenuItem = load('menuItem');
  assert.equal(html(h(MenuItem, { label: 'Copy', icon: h(Plus), size: 'small' })), before6b.menuItem);
  assert.equal(html(h(MenuItem, { label: 'Copy', icon: h(Plus), size: 'small', color: 'default' })), before6b.menuItem);
  assert.equal(html(h(MenuItem, { label: 'Copy', icon: h(Plus), isSelected: true, secondLabel: 'Two' })), before6b.menuItemSelected);
  const danger = html(h(MenuItem, { label: 'Delete', icon: h(Plus), size: 'small', color: 'danger' }));
  assert.match(danger, /<span class="w-5 h-5 flex-shrink-0 flex items-center justify-center text-error-text"><svg/);
  assert.match(danger, /<span class="truncate text-body2 text-error-text">Delete<\/span>/);
  assert.doesNotMatch(danger, /text-fg-primary/);
  // A named icon goes through IconSlot with the same color in place of fg-secondary
  const named = html(h(MenuItem, { label: 'Delete', iconName: 'Trash2', color: 'danger' }));
  assert.doesNotMatch(named, /text-fg-secondary/);
  // An icon component is drawn like a named icon: on the svg itself, with the row's size and color
  assert.match(html(h(MenuItem, { label: 'Copy', icon: Plus, size: 'small' })), /<svg[^>]*class="lucide lucide-plus w-5 h-5 flex-shrink-0 text-fg-secondary"/);
  assert.match(html(h(MenuItem, { label: 'Delete', icon: Plus, color: 'danger' })), /<svg[^>]*class="lucide lucide-plus w-6 h-6 flex-shrink-0 text-error-text"/);
  assert.match(html(h(MenuItem, { label: 'More', iconRight: Plus })), /lucide-plus w-6 h-6 text-fg-secondary flex-shrink-0/);
  // Selected wins, as it does for every other color
  assert.equal(
    html(h(MenuItem, { label: 'Copy', icon: h(Plus), isSelected: true, secondLabel: 'Two', color: 'danger' })),
    before6b.menuItemSelected,
  );
});

// MenuItem as a link and as an option, captured from 2.16.0
const menuItem216 = {
  href: "<a class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/docs\"><div class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-5 h-5 flex-shrink-0 flex items-center justify-center\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body2 text-fg-primary\">Docs</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></a>",
  option: "<div id=\"o1\" role=\"option\" tabindex=\"-1\" aria-selected=\"false\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 bg-background-accent200\n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-5 h-5 flex-shrink-0 flex items-center justify-center\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body2 text-fg-primary\">Ada</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div>",
};

test('MenuItem: a link keeps its 2.16 markup (no role); aria-selected wins only on an option', () => {
  const MenuItem = load('menuItem');
  assert.equal(html(h(MenuItem, { label: 'Docs', icon: h(Plus), size: 'small', href: '/docs' })), menuItem216.href);
  const option = { label: 'Ada', icon: h(Plus), size: 'small', role: 'option', id: 'o1', tabIndex: -1, isActive: true };
  assert.equal(html(h(MenuItem, option)), menuItem216.option);
  assert.equal(html(h(MenuItem, { ...option, 'aria-selected': true })), menuItem216.option.replace('aria-selected="false"', 'aria-selected="true"'));
  assert.equal(html(h(MenuItem, { ...option, isSelected: true, 'aria-selected': false })).match(/aria-selected="[a-z]+"/)[0], 'aria-selected="false"');
  // Ignored on a menu item
  assert.doesNotMatch(html(h(MenuItem, { label: 'Copy', 'aria-selected': true })), /aria-selected/);
});

test('Message renders as before; actionsVisible shows the actions without the reveal classes', () => {
  const Message = load('message');
  assert.equal(html(h(Message, { name: 'A', actions: h('button', null, 'Copy') }, 'Body')), before6b.message);
  assert.equal(html(h(Message, { name: 'A', actions: h('button', null, 'Copy'), actionsVisible: false }, 'Body')), before6b.message);
  const out = html(h(Message, { name: 'A', actions: h('button', null, 'Copy'), actionsVisible: true }, 'Body'));
  const wrap = out.match(/<div class="([^"]*)"><button>Copy<\/button><\/div>/)[1];
  assert.equal(wrap, 'flex flex-shrink-0 items-center gap-small transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none');
});

test('Tag renders as before; aria-label goes on the button when clickable and on the root when static', () => {
  assert.equal(html(h(Tag, { variant: 'contained', size: 'small', label: '👍 1' })), before6b.tag);
  assert.equal(html(h(Tag, { variant: 'contained', size: 'small', state: 'selected', label: '👍 1', onClick() {} })), before6b.tagClickable);
  const pressed = html(h(Tag, { variant: 'contained', size: 'small', state: 'selected', label: '👍 1', onClick() {}, 'aria-label': 'Thumbs up, 1 reaction' }));
  assert.match(pressed, /^<div [^>]*role="button" [^>]*aria-pressed="true"/);
  assert.match(pressed, /^<div [^>]*aria-label="Thumbs up, 1 reaction"/);
  assert.equal(pressed.split('aria-label').length, 2);
  const still = html(h(Tag, { variant: 'contained', size: 'small', label: '👍 1', 'aria-label': 'Thumbs up, 1 reaction' }));
  // A static tag with a name is an image, so the name is valid
  assert.match(still, /^<div [^>]*aria-label="Thumbs up, 1 reaction" role="img"/);
  assert.equal(still.split('role=').length, 2);
});

test('UserImage: a picture is named by its alt, an initial keeps its 2.16 markup, an icon is named', () => {
  assert.match(html(h(UserImage, { userHandle: 'Alice Brown', userImgUrl: 'https://example.com/a.png' })), /<img src="https:\/\/example.com\/a.png" alt="Alice Brown"/);
  assert.doesNotMatch(html(h(UserImage, { userHandle: 'Alice Brown', userImgUrl: 'https://example.com/a.png' })), /role="img"/);
  assert.doesNotMatch(html(h(UserImage, { userHandle: 'Alice Brown' })), /role=|aria-label/);
  assert.match(html(h(UserImage, { userHandle: 'Acme Agent', icon: Plus })), /^<div role="img" aria-label="Acme Agent" /);
});

test('Menu role and id land on the list element with the label; an explicit role wins over navigable', () => {
  const Menu = load('menu');
  const list = (props) => html(h(Menu, { width: 200, className: 'x', ...props }, h('i', null, 'Item')));
  const at = (attrs) => before6b.menu.replace('<div class="p-1', `<div ${attrs} class="p-1`);
  assert.equal(list({}), before6b.menu);
  assert.equal(list({ role: 'listbox', id: 'mentions', 'aria-label': 'People' }), at('id="mentions" role="listbox" aria-label="People"'));
  assert.equal(list({ id: 'mentions' }), at('id="mentions"'));
  assert.equal(list({ id: 'mentions', 'aria-label': 'People' }), at('id="mentions"'));
  assert.equal(list({ role: 'listbox', navigable: true, 'aria-label': 'People' }), at('role="listbox" aria-label="People"'));
  // A listbox without navigable is markup only: the same as with any other role, no tabindex, nothing focusable added
  assert.equal(list({ role: 'listbox', 'aria-label': 'People' }), list({ role: 'group', 'aria-label': 'People' }).replace('role="group"', 'role="listbox"'));
  assert.doesNotMatch(list({ role: 'listbox' }), /tabindex|aria-activedescendant/);
});

// Output captured before Tag toggle, UserImage decorative, Composer focus events, Paragraph id and the IconButton ref.
// Without the new props the markup must stay byte for byte the same.
const before7b = {
  tag: "<div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-body2 px-2 py-1 bg-background-accent300 text-fg-primary border border-misc-divider   \"><div class=\"flex flex-col text-center\"><span>New</span></div></div>",
  tagClickable: "<div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-body2 px-2 py-1 bg-background-accent300 text-fg-primary border border-misc-divider hover:bg-background-accent200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" role=\"button\" tabindex=\"0\" aria-pressed=\"false\" data-os-press=\"\"><div class=\"flex flex-col text-center\"><span>Filter</span></div></div>",
  tagSelected: "<div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5  text-fg-primary border border-accent-main   focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" aria-label=\"Filter on\" role=\"button\" tabindex=\"0\" aria-pressed=\"true\" data-os-press=\"\"><div class=\"flex flex-col text-center\"><span>Filter</span></div></div>",
  userImageInitial: "<div style=\"--light-bg:hsl(225, 80%, 80%);--dark-bg:hsl(225, 80%, 30%)\" class=\"flex items-center justify-center w-6 h-6 rounded-full overflow-hidden bg-[var(--light-bg)] dark:bg-[var(--dark-bg)] text-fg-primary\"><span class=\"text-body1 text-fg-primary\">A</span></div>",
  userImagePicture: "<div style=\"--light-bg:hsl(225, 80%, 80%);--dark-bg:hsl(225, 80%, 30%)\" class=\"flex items-center justify-center w-6 h-6 rounded-full overflow-hidden bg-[var(--light-bg)] dark:bg-[var(--dark-bg)] text-fg-primary\"><img src=\"https://example.com/a.png\" alt=\"Alice Brown\" class=\"w-full h-full object-cover rounded-full\"/></div>",
  userImageIcon: "<div role=\"img\" aria-label=\"Acme Agent\" class=\"flex items-center justify-center flex-shrink-0 w-6 h-6 rounded-full overflow-hidden bg-secondary-main text-secondary-contrast\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></div>",
  paragraph: "<p class=\"text-body1 text-fg-primary max-w-measure-body  \">Text</p>",
  paragraphFull: "<p class=\"text-caption text-fg-secondary  font-mono x\">Text</p>",
  iconButton: "<button type=\"button\" class=\"p-1 rounded-control leading-none relative bg-background-accent100 text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Add\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus size-5\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></button>",
  // changed in 2.20.0: a loading IconButton stays focusable (aria-disabled, aria-busy), keeps its name and hides the spinner's status
  iconButtonLoading: "<button id=\"b\" data-x=\"1\" type=\"button\" class=\"p-1 rounded-control leading-none relative bg-background-accent100 text-fg-primary  cursor-wait transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-disabled=\"true\" aria-busy=\"true\" aria-label=\"Add\"><div aria-hidden=\"true\"><div role=\"status\" aria-label=\"Loading\" class=\"flex justify-center items-center\"><div class=\"rounded-full border-current border-t-transparent animate-spin w-5 h-5 border-2\"></div></div></div></button>",
  iconButtonLink: "<a class=\"p-1 rounded-control leading-none relative bg-background-accent100 text-fg-primary hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none [:where(&amp;)]:w-fit focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Add\" data-os-press=\"lean\" href=\"/new\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus size-5\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></a>",
  iconButtonExternal: "<a href=\"https://example.com\" class=\"p-1 rounded-control leading-none relative bg-background-accent100 text-fg-primary hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none [:where(&amp;)]:w-fit focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Add\" target=\"_blank\" rel=\"noopener noreferrer\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus size-5\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></a>",
  iconButtonLinkDisabled: "<a role=\"link\" aria-disabled=\"true\" class=\"p-1 rounded-control leading-none relative bg-actionBackground-disabled text-fg-disabled  cursor-not-allowed transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none [:where(&amp;)]:w-fit focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Add\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus size-5\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></a>",
  composer: "<div class=\"flex flex-col gap-small w-full p-2 border rounded-control transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none bg-background-default border-fg-disabled hover:border-fg-secondary cursor-text\"><textarea id=\"c\" rows=\"1\" class=\"block w-full px-1 bg-transparent outline-none resize-none [&amp;::-webkit-scrollbar]:hidden text-body1 leading-[1.375rem] placeholder:text-fg-disabled text-fg-primary\" aria-label=\"Message\" autoComplete=\"off\">Hi</textarea><div class=\"flex flex-wrap items-center gap-medium justify-between \"><div class=\"flex flex-wrap items-center gap-small \"><b>T</b></div><button type=\"button\" class=\"p-1 rounded-control leading-none relative bg-accent-main text-accent-contrast enabled:hover:bg-accent-dark/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Send\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-up size-5\" aria-hidden=\"true\"><path d=\"m5 12 7-7 7 7\"></path><path d=\"M12 19V5\"></path></svg></button></div></div>",
};

const ib7b = { color: 'tertiary', state: 'enabled', size: 'small', icon: Plus, ariaLabel: 'Add' };

test('Tag, UserImage, Paragraph, IconButton and Composer render as before without the new props', () => {
  const Paragraph = load('paragraph');
  const Composer = load('composer');
  assert.equal(html(h(Tag, { variant: 'contained', size: 'medium', label: 'New' })), before7b.tag);
  assert.equal(html(h(Tag, { variant: 'contained', size: 'medium', label: 'Filter', onClick() {} })), before7b.tagClickable);
  assert.equal(html(h(Tag, { variant: 'textOnly', size: 'small', state: 'selected', label: 'Filter', onClick() {}, 'aria-label': 'Filter on' })), before7b.tagSelected);
  assert.equal(html(h(UserImage, { userHandle: 'Alice Brown' })), before7b.userImageInitial);
  assert.equal(html(h(UserImage, { userHandle: 'Alice Brown', userImgUrl: 'https://example.com/a.png' })), before7b.userImagePicture);
  assert.equal(html(h(UserImage, { userHandle: 'Acme Agent', icon: Plus })), before7b.userImageIcon);
  assert.equal(html(h(Paragraph, null, 'Text')), before7b.paragraph);
  assert.equal(html(h(Paragraph, { tone: 'secondary', size: 'caption', measure: 'none', mono: true, className: 'x' }, 'Text')), before7b.paragraphFull);
  assert.equal(html(h(IconButton, ib7b)), before7b.iconButton);
  assert.equal(html(h(IconButton, { ...ib7b, loading: true, id: 'b', 'data-x': 1 })), before7b.iconButtonLoading);
  assert.equal(html(h(IconButton, { ...ib7b, href: '/new' })), before7b.iconButtonLink);
  assert.equal(html(h(IconButton, { ...ib7b, href: 'https://example.com', openInNewTab: true })), before7b.iconButtonExternal);
  assert.equal(html(h(IconButton, { ...ib7b, href: '/new', state: 'disabled' })), before7b.iconButtonLinkDisabled);
  const composerProps = { id: 'c', value: 'Hi', onChange() {}, onSubmit() {}, 'aria-label': 'Message', tools: h('b', null, 'T') };
  assert.equal(html(h(Composer, composerProps)), before7b.composer);
  // Handlers add nothing to the markup
  assert.equal(html(h(Composer, { ...composerProps, onFocus() {}, onBlur() {}, onSelect() {} })), before7b.composer);
});

test('Tag toggle={false}: a clickable Tag is a plain button, without aria-pressed', () => {
  const props = { variant: 'contained', size: 'medium', label: 'Filter', onClick() {} };
  assert.equal(html(h(Tag, { ...props, toggle: true })), before7b.tagClickable);
  assert.equal(html(h(Tag, { ...props, toggle: false })), before7b.tagClickable.replace(' aria-pressed="false"', ''));
  // The selected look stays; only the toggle semantics go
  const selected = { variant: 'textOnly', size: 'small', state: 'selected', label: 'Filter', onClick() {}, 'aria-label': 'Filter on' };
  assert.equal(html(h(Tag, { ...selected, toggle: false })), before7b.tagSelected.replace(' aria-pressed="true"', ''));
  // No effect without onClick
  assert.equal(html(h(Tag, { variant: 'contained', size: 'medium', label: 'New', toggle: false })), before7b.tag);
});

test('UserImage decorative is hidden from assistive tech in all three forms', () => {
  assert.equal(html(h(UserImage, { userHandle: 'Alice Brown', decorative: true })), before7b.userImageInitial.replace('<div ', '<div aria-hidden="true" '));
  assert.equal(
    html(h(UserImage, { userHandle: 'Alice Brown', userImgUrl: 'https://example.com/a.png', decorative: true })),
    before7b.userImagePicture.replace('<div ', '<div aria-hidden="true" ').replace('alt="Alice Brown"', 'alt=""'),
  );
  assert.equal(
    html(h(UserImage, { userHandle: 'Acme Agent', icon: Plus, decorative: true })),
    before7b.userImageIcon.replace('<div role="img" aria-label="Acme Agent" ', '<div aria-hidden="true" '),
  );
  assert.equal(html(h(UserImage, { userHandle: 'Alice Brown', decorative: false })), before7b.userImageInitial);
});

test('Paragraph id lands on the <p>', () => {
  const Paragraph = load('paragraph');
  assert.equal(html(h(Paragraph, { id: 'reason' }, 'Text')), before7b.paragraph.replace('<p ', '<p id="reason" '));
});

test('IconButton forwards a ref (a forwardRef component) and still renders as before', () => {
  assert.equal(IconButton.$$typeof, Symbol.for('react.forward_ref'));
  const ref = React.createRef();
  assert.equal(html(h(IconButton, { ...ib7b, ref })), before7b.iconButton);
  assert.equal(html(h(IconButton, { ...ib7b, href: '/new', ref })), before7b.iconButtonLink);
});

// Output captured before Button and SourceCard forwarded a ref. Without a ref the markup must stay byte for byte the same.
const before9 = {
  button: "<button id=\"b\" data-x=\"1\" aria-label=\"Save draft\" type=\"button\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none \n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body1 py-1 px-2 gap-1\n    \n    bg-accent-main text-accent-contrast cursor-pointer hover:bg-accent-dark\n    \n    \n    \n  \" data-os-press=\"lean\"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Save</span></div></div></button>",
  // changed in 2.20.0: a loading Button stays focusable (aria-disabled, no press dip), keeps its name and hides the spinner's status
  buttonLoading: "<button type=\"button\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none \n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body1 py-1 px-2 gap-1\n    \n    bg-accent-main text-accent-contrast cursor-wait\n    \n    \n    \n  \" aria-disabled=\"true\" aria-busy=\"true\"><div class=\"flex items-center gap-1\"><div aria-hidden=\"true\"><div role=\"status\" aria-label=\"Loading\" class=\"flex justify-center items-center\"><div class=\"rounded-full border-current border-t-transparent animate-spin w-5 h-5 border-2\"></div></div></div><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Save</span></div></div></button>",
  buttonLink: "<a class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none [:where(&amp;)]:w-fit\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body1 py-1 px-2 gap-1\n    \n    bg-accent-main text-accent-contrast cursor-pointer hover:bg-accent-dark\n    \n    \n    \n  \" data-os-press=\"lean\" href=\"/new\"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Save</span></div></div></a>",
  buttonExternal: "<a href=\"https://example.com\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none [:where(&amp;)]:w-fit\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body1 py-1 px-2 gap-1\n    \n    bg-accent-main text-accent-contrast cursor-pointer hover:bg-accent-dark\n    \n    \n    \n  \" target=\"_blank\" rel=\"noopener noreferrer\" data-os-press=\"lean\"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Save</span></div></div></a>",
  buttonLinkDisabled: "<a role=\"link\" aria-disabled=\"true\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none [:where(&amp;)]:w-fit\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body1 py-1 px-2 gap-1\n    \n    \n    \n    cursor-not-allowed text-fg-disabled bg-actionBackground-disabled\n    \n  \"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Save</span></div></div></a>",
  sourceLink: "<a class=\"flex w-full min-w-0 items-center gap-medium rounded-container border border-fg-disabled p-3 text-left cursor-pointer hover:bg-background-accent200 transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" aria-label=\"T, M, Open\" href=\"/x\"><span class=\"flex min-w-0 flex-1 flex-col\"><span class=\"truncate text-body1 text-fg-primary\">T</span><span class=\"truncate text-caption text-fg-secondary\">M</span></span><span class=\"shrink-0 text-body2 text-info-text\">Open</span></a>",
  sourceExternal: "<a href=\"https://example.com\" class=\"flex w-full min-w-0 items-center gap-medium rounded-container border border-fg-disabled p-3 text-left cursor-pointer hover:bg-background-accent200 transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" aria-label=\"T\" target=\"_blank\" rel=\"noopener noreferrer\"><span class=\"flex min-w-0 flex-1 flex-col\"><span class=\"truncate text-body1 text-fg-primary\">T</span></span></a>",
  sourceButton: "<button type=\"button\" class=\"flex w-full min-w-0 items-center gap-medium rounded-container border border-fg-disabled p-3 text-left cursor-pointer hover:bg-background-accent200 transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" aria-label=\"T\"><span class=\"flex min-w-0 flex-1 flex-col\"><span class=\"truncate text-body1 text-fg-primary\">T</span></span></button>",
  sourceStatic: "<div class=\"flex w-full min-w-0 items-center gap-medium rounded-container border border-fg-disabled p-3 text-left\"><span class=\"flex min-w-0 flex-1 flex-col\"><span class=\"truncate text-body1 text-fg-primary\">T</span><span class=\"truncate text-caption text-fg-secondary\">M</span></span></div>",
};

test('Button and SourceCard forward a ref (forwardRef components) and render as before', () => {
  const SourceCard = load('sourceCard');
  assert.equal(Button.$$typeof, Symbol.for('react.forward_ref'));
  assert.equal(SourceCard.$$typeof, Symbol.for('react.forward_ref'));
  const b = { size: 'medium', type: 'primary', state: 'enabled', label: 'Save' };
  for (const ref of [undefined, React.createRef()]) {
    assert.equal(html(h(Button, { ...b, id: 'b', 'data-x': 1, 'aria-label': 'Save draft', ref })), before9.button);
    assert.equal(html(h(Button, { ...b, loading: true, ref })), before9.buttonLoading);
    assert.equal(html(h(Button, { ...b, href: '/new', ref })), before9.buttonLink);
    assert.equal(html(h(Button, { ...b, href: 'https://example.com', openInNewTab: true, ref })), before9.buttonExternal);
    assert.equal(html(h(Button, { ...b, href: '/new', state: 'disabled', ref })), before9.buttonLinkDisabled);
    assert.equal(html(h(SourceCard, { title: 'T', meta: 'M', action: 'Open', href: '/x', ref })), before9.sourceLink);
    assert.equal(html(h(SourceCard, { title: 'T', href: 'https://example.com', ref })), before9.sourceExternal);
    assert.equal(html(h(SourceCard, { title: 'T', onClick() {}, ref })), before9.sourceButton);
    assert.equal(html(h(SourceCard, { title: 'T', meta: 'M', ref })), before9.sourceStatic);
  }
});

test('Button fullWidth adds w-full to the button, the link, the external link and the disabled and loading link', () => {
  const b = { size: 'medium', type: 'primary', state: 'enabled', label: 'Save' };
  const rootClasses = (props) => {
    const m = html(h(Button, { ...b, ...props })).match(/^<(?:button|a)[^>]*?class="([^"]*)"/);
    return m[1].split(/\s+/).filter(Boolean);
  };
  const cases = [
    [{}, before9.button.replace(' id="b" data-x="1" aria-label="Save draft"', '')],
    [{ href: '/new' }, before9.buttonLink],
    [{ href: 'https://example.com', openInNewTab: true }, before9.buttonExternal],
    [{ href: '/new', state: 'disabled' }, before9.buttonLinkDisabled],
    [{ href: '/new', loading: true }, null],
    [{ loading: true }, before9.buttonLoading],
  ];
  for (const [props, captured] of cases) {
    const on = rootClasses({ ...props, fullWidth: true, className: 'mt-2' });
    assert.ok(on.includes('w-full'), `w-full on ${JSON.stringify(props)}`);
    assert.ok(on.includes('mt-2'), `mt-2 kept on ${JSON.stringify(props)}`);
    const off = html(h(Button, { ...b, ...props, fullWidth: false }));
    assert.ok(!rootClasses({ ...props, fullWidth: false }).includes('w-full'));
    assert.equal(off, html(h(Button, { ...b, ...props })), 'fullWidth false is the default output');
    if (captured) {
      assert.equal(html(h(Button, { ...b, ...props })), captured);
    }
  }
});

test('A loading Button and IconButton stay focusable, keep their name and hide the spinner status', () => {
  const b = html(h(Button, { size: 'medium', type: 'primary', state: 'enabled', label: 'Save', loading: true }));
  const button = b.match(/<button [^>]*>/)[0];
  assert.doesNotMatch(button, / disabled=/);
  assert.match(button, /aria-disabled="true"/);
  assert.match(button, /aria-busy="true"/);
  assert.match(b, /<div aria-hidden="true"><div role="status" aria-label="Loading"/);
  // The visible label is the only text outside the hidden spinner
  assert.equal(b.replace(/<div aria-hidden="true">.*?<\/div><\/div><\/div>/, '').replace(/<[^>]+>/g, ''), 'Save');
  const ib = html(h(IconButton, { color: 'primary', state: 'enabled', size: 'small', icon: Plus, ariaLabel: 'Retry', loading: true }));
  const ibButton = ib.match(/<button [^>]*>/)[0];
  assert.doesNotMatch(ibButton, / disabled=/);
  assert.match(ibButton, /aria-disabled="true" aria-busy="true" aria-label="Retry"/);
  assert.match(ib, /<div aria-hidden="true"><div role="status"/);
  // A disabled one is still really disabled, and a consumer's own aria-disabled survives when not loading
  assert.match(html(h(Button, { size: 'medium', type: 'primary', state: 'disabled', label: 'Save' })), /<button [^>]* disabled=""/);
  assert.match(html(h(Button, { size: 'medium', type: 'primary', state: 'enabled', label: 'Save', 'aria-disabled': true })), /<button aria-disabled="true"/);
  assert.match(html(h(IconButton, { color: 'primary', state: 'enabled', size: 'small', icon: Plus, ariaLabel: 'Bell', 'aria-busy': false })), /<button aria-busy="false"/);
  assert.match(html(h(Button, { size: 'medium', type: 'primary', state: 'enabled', label: 'Save', 'aria-busy': false })), /<button aria-busy="false"/);
  assert.match(html(h(Button, { size: 'medium', type: 'primary', state: 'enabled', label: 'Save', href: '/x', 'aria-busy': false })), /<a aria-busy="false"/);
});

// Output captured before Switch and FormField: id and aria-describedby on Select, RadioGroup, Checkbox,
// aria-describedby and aria-invalid on TextField and Textarea. Without the new props the markup stays byte for byte the same.
const before10 = {
  checkbox: "<label class=\"group relative flex items-start cursor-pointer\"><input type=\"checkbox\" class=\"peer sr-only\" checked=\"\"/><span class=\"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\n          group-hover:bg-action-selected\"><span class=\"relative w-4 h-4 border-2 rounded transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none bg-fg-primary border-transparent flex items-center justify-center\"><svg class=\"w-3 h-3 text-fg-contrast transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none scale-100\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 12 12\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><path stroke-width=\"2\" d=\"M1 6l4 3 6-7\"></path></svg></span></span><span class=\"flex flex-col ml-2\"><span class=\"text-body1 text-fg-primary\">A</span><span class=\"text-body2 opacity-70 text-fg-primary\">B</span></span></label>",
  checkboxPlain: "<label class=\"group relative flex items-start cursor-pointer\"><input type=\"checkbox\" class=\"peer sr-only\"/><span class=\"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\n          group-hover:bg-action-selected\"><span class=\"relative w-4 h-4 border-2 rounded transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none border-fg-secondary flex items-center justify-center\"><svg class=\"w-3 h-3 text-fg-contrast transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none scale-0\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 12 12\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><path stroke-width=\"2\" d=\"M1 6l4 3 6-7\"></path></svg></span></span><span class=\"flex flex-col ml-2\"><span class=\"text-body1 text-fg-primary\">A</span></span></label>",
  textField: "<div class=\"flex flex-col w-full\"><label for=\"t\" class=\"mb-1 text-body2 text-fg-secondary\">L</label><div class=\"relative\"><input id=\"t\" type=\"text\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\" aria-describedby=\"t-helper\" value=\"v\"/></div><p id=\"t-helper\" class=\"mt-1 text-fg-secondary text-body2\">H</p></div>",
  textFieldErr: "<div class=\"flex flex-col w-full\"><div class=\"relative\"><input id=\"t\" type=\"text\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-error-main focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-error-main\n  \" autoComplete=\"off\" aria-invalid=\"true\" aria-describedby=\"t-error\" value=\"v\"/></div><p id=\"t-error\" class=\"mt-1 text-error-text text-body2\">E</p></div>",
  textarea: "<div class=\"flex flex-col w-full\"><label for=\"t\" class=\"mb-1 text-body2 text-fg-secondary\">L</label><div class=\"relative\"><textarea id=\"t\" rows=\"1\" class=\"\n    bg-background-default text-fg-primary\n    block w-full border rounded-control outline-none resize-none [&amp;::-webkit-scrollbar]:hidden transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\">v</textarea></div></div>",
  textareaErr: "<div class=\"flex flex-col w-full\"><div class=\"relative\"><textarea id=\"t\" rows=\"1\" class=\"\n    bg-background-default text-fg-primary\n    block w-full border rounded-control outline-none resize-none [&amp;::-webkit-scrollbar]:hidden transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-error-main focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-error-main\n  \" autoComplete=\"off\" aria-invalid=\"true\" aria-describedby=\"t-error\">v</textarea></div><p id=\"t-error\" class=\"mt-1 text-error-text text-body2\">E</p></div>",
};

test('Select, RadioGroup, Checkbox, TextField and Textarea render as before without the new props', () => {
  const Checkbox = load('checkBox');
  const Select = load('select');
  const RadioGroup = load('radioGroup');
  assert.equal(selectBefore225(html(h(Select, selectOptions))), beforeLabels.select);
  assert.equal(html(h(RadioGroup, radioProps)), beforeLabels.radioGroup);
  assert.equal(html(h(Checkbox, { label: 'A', secondLabel: 'B', checked: true, onChange() {} })), before10.checkbox);
  assert.equal(html(h(Checkbox, { label: 'A' })), before10.checkboxPlain);
  assert.equal(html(h(TextField, { id: 't', label: 'L', value: 'v', onChange() {}, helperText: 'H' })), before10.textField);
  assert.equal(html(h(TextField, { id: 't', value: 'v', onChange() {}, error: true, errorText: 'E' })), before10.textFieldErr);
  assert.equal(html(h(Textarea, { id: 't', label: 'L', value: 'v', onChange() {} })), before10.textarea);
  assert.equal(html(h(Textarea, { id: 't', value: 'v', onChange() {}, error: true, errorText: 'E' })), before10.textareaErr);
});

test('Select, RadioGroup and Checkbox put id and aria-describedby on the element that carries the role', () => {
  const Checkbox = load('checkBox');
  const Select = load('select');
  const RadioGroup = load('radioGroup');
  assert.match(html(h(Select, { ...selectOptions, id: 's', 'aria-describedby': 'd' })), /<div role="combobox" id="s" aria-labelledby=":R[^"]*:-value" aria-describedby="d"/);
  assert.match(html(h(RadioGroup, { ...radioProps, id: 'r', 'aria-describedby': 'd' })), /^<div role="radiogroup" id="r" aria-describedby="d"/);
  assert.match(html(h(Checkbox, { label: 'A', id: 'c', 'aria-describedby': 'd' })), /<input type="checkbox" id="c" aria-describedby="d"/);
});

test('TextField and Textarea take aria-describedby and aria-invalid from a FormField', () => {
  const t = html(h(TextField, { id: 't', value: '', onChange() {}, 'aria-describedby': 'x', 'aria-invalid': true }));
  assert.match(t, /aria-invalid="true"/);
  assert.match(t, /aria-describedby="x"/);
  assert.match(t, /border-error-main/);
  const a = html(h(Textarea, { id: 't', value: '', onChange() {}, 'aria-describedby': 'x', 'aria-invalid': true }));
  assert.match(a, /aria-invalid="true"/);
  assert.match(a, /aria-describedby="x"/);
  assert.match(a, /border-error-main/);
  // Its own helper text and the passed id are both read
  const both = html(h(TextField, { id: 't', value: '', onChange() {}, helperText: 'H', 'aria-describedby': 'x' }));
  assert.match(both, /aria-describedby="t-helper x"/);
});

test('Switch is a role=switch button with aria-checked, a label, and a description and error tied to it', () => {
  const Switch = load('switch');
  const on = html(h(Switch, { id: 'sw', checked: true, onChange() {}, label: 'Email alerts' }));
  assert.match(on, /<button type="button" role="switch" id="sw" aria-checked="true"/);
  assert.match(on, /<label for="sw"[^>]*>Email alerts<\/label>/);
  assert.match(html(h(Switch, { id: 'sw', checked: false, onChange() {}, label: 'x' })), /aria-checked="false"/);
  const described = html(h(Switch, { id: 'sw', checked: false, onChange() {}, label: 'Email alerts', description: 'Sent daily', error: 'Could not save' }));
  const ids = described.match(/aria-describedby="([^"]+)"/)[1].split(' ');
  assert.equal(ids.length, 2);
  for (const id of ids) assert.match(described, new RegExp('<p id="' + id + '"'));
  assert.match(described, /Sent daily/);
  assert.match(described, /Could not save/);
  assert.match(described, /aria-invalid="true"/);
  assert.doesNotMatch(on, /aria-describedby|aria-invalid|aria-busy/);
});

test('Switch takes aria-label when it has no label, and disabled and busy states are marked', () => {
  const Switch = load('switch');
  const bare = html(h(Switch, { id: 'sw', checked: false, onChange() {}, 'aria-label': 'Dark mode' }));
  assert.match(bare, /aria-label="Dark mode"/);
  assert.doesNotMatch(bare, /<label/);
  assert.match(html(h(Switch, { id: 'sw', checked: false, onChange() {}, label: 'x', disabled: true })), /<button [^>]*disabled=""/);
  const busy = html(h(Switch, { id: 'sw', checked: true, onChange() {}, label: 'x', busy: true }));
  assert.match(busy, /aria-busy="true"/);
  assert.match(busy, /aria-checked="true"/);
  assert.match(busy, /animate-spin/);
  assert.doesNotMatch(html(h(Switch, { id: 'sw', checked: true, onChange() {}, label: 'x' })), /animate-spin/);
});

test('A Switch press asks for the opposite value, and busy or disabled ask for nothing', () => {
  const { nextSwitchValue } = require(path.join(dist, 'internal', 'switch.js'));
  assert.equal(nextSwitchValue({ checked: false }), true);
  assert.equal(nextSwitchValue({ checked: true }), false);
  assert.equal(nextSwitchValue({ checked: true, busy: true }), undefined);
  assert.equal(nextSwitchValue({ checked: false, disabled: true }), undefined);
});

test('FormField ties the label, help and error to the control it hands its id and aria-describedby to', () => {
  const FormField = load('formField');
  const Select = load('select');
  const RadioGroup = load('radioGroup');
  const field = (control, props = {}) =>
    html(h(FormField, { id: 'f', label: 'Name', help: 'Shown on invoices', ...props }, (f) => control(f)));
  const text = field((f) => h(TextField, { id: f.id, value: '', onChange() {}, 'aria-describedby': f['aria-describedby'] }));
  assert.match(text, /<label for="f"[^>]*>Name<\/label>/);
  assert.match(text, /<input id="f"[^>]*aria-describedby="f-help"/);
  assert.match(text, /<p id="f-help"[^>]*>Shown on invoices<\/p>/);
  assert.doesNotMatch(text, /aria-invalid/);
  const bad = field((f) => h(TextField, { id: f.id, value: '', onChange() {}, 'aria-describedby': f['aria-describedby'], 'aria-invalid': f['aria-invalid'] }), { error: 'Enter a name' });
  assert.match(bad, /aria-describedby="f-error"/);
  assert.match(bad, /aria-invalid="true"/);
  assert.match(bad, /<p id="f-error"[^>]*>Enter a name<\/p>/);
  assert.doesNotMatch(bad, /Shown on invoices/);
  const area = field((f) => h(Textarea, { id: f.id, value: '', onChange() {}, 'aria-describedby': f['aria-describedby'] }));
  assert.match(area, /<textarea id="f"[^>]*aria-describedby="f-help"/);
  const select = field((f) => h(Select, { ...selectOptions, id: f.id, 'aria-describedby': f['aria-describedby'], 'aria-label': 'Name' }));
  assert.match(select, /<div role="combobox" id="f" aria-label="Name" aria-describedby="f-help"/);
  const radio = field((f) => h(RadioGroup, { ...radioProps, id: f.id, 'aria-describedby': f['aria-describedby'], 'aria-label': 'Name' }), { error: 'Pick one' });
  assert.match(radio, /<div role="radiogroup" id="f" aria-label="Name" aria-describedby="f-error"/);
});

test('FormField marks a required field for screen readers and says nothing extra otherwise', () => {
  const FormField = load('formField');
  const req = html(h(FormField, { id: 'f', label: 'Name', required: true }, (f) => h('input', { id: f.id })));
  assert.match(req, /<span aria-hidden="true"[^>]*>\*<\/span>/);
  assert.match(req, /<span class="sr-only"> required<\/span>/);
  const plain = html(h(FormField, { id: 'f', label: 'Name' }, (f) => h('input', { id: f.id, 'aria-describedby': f['aria-describedby'] })));
  assert.doesNotMatch(plain, /required|aria-describedby|aria-invalid/);
});

// Output captured before SegmentedControl: TabsContainer and Tab now share their classes and sliding pill with it.
const before11 = {
 fill: "<div role=\"tablist\" class=\"\n          relative flex gap-0.5 p-1 rounded-container overflow-x-auto w-full\n          bg-background-accent100\n        \" style=\"scrollbar-width:none;-ms-overflow-style:none\"><div data-tab-selected=\"true\" role=\"tab\" aria-selected=\"true\" tabindex=\"0\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer flex-1 justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-primary-contrast\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">Log In</span></div></div><div data-tab-selected=\"false\" role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer flex-1 justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-fg-primary hover:bg-background-accent200\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">Sign Up</span></div></div></div>",
 small: "<div role=\"tablist\" class=\"\n          relative flex gap-0.5 p-1 rounded-container overflow-x-auto\n          bg-background-accent100\n        \" style=\"scrollbar-width:none;-ms-overflow-style:none\"><div data-tab-selected=\"true\" role=\"tab\" aria-selected=\"true\" tabindex=\"0\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-primary-contrast\n      \"><div class=\"flex flex-col text-center px-1 text-body2\"><span class=\"whitespace-nowrap\">A</span><span class=\"whitespace-nowrap opacity-70 text-caption\">x</span></div></div><div data-tab-selected=\"false\" role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-0.5 px-1\n        text-fg-primary hover:bg-background-accent200\n      \"><div class=\"flex flex-col text-center px-1 text-caption\"><span class=\"whitespace-nowrap\">B</span></div></div></div>",
 alone: "<div data-tab-selected=\"true\" role=\"tab\" aria-selected=\"true\" tabindex=\"0\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        bg-primary-dark text-primary-contrast\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">A</span></div></div>",
 alone2: "<div data-tab-selected=\"false\" role=\"tab\" aria-selected=\"false\" tabindex=\"0\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-fg-primary hover:bg-background-accent200\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">A</span></div></div>",
 empty: "<div role=\"tablist\" class=\"\n          relative flex gap-0.5 p-1 rounded-container overflow-x-auto\n          bg-transparent\n        \" style=\"scrollbar-width:none;-ms-overflow-style:none\"></div>"
};

test('TabsContainer (fill, sizes, empty) and Tab render byte for byte as before the shared pill and classes', () => {
  const TabsContainer = load('tabsContainer');
  const Tab = load('tab');
  const tab = (label, isSelected, p = {}) => h(Tab, { label, isSelected, onClickTab() {}, ...p });
  assert.equal(html(h(TabsContainer, { fill: true }, tab('Log In', true), tab('Sign Up', false))), before11.fill);
  assert.equal(
    html(h(TabsContainer, null, tab('A', true, { size: 'small', secondLabel: 'x' }), tab('B', false, { size: 'tiny' }))),
    before11.small,
  );
  assert.equal(html(tab('A', true)), before11.alone);
  assert.equal(html(tab('A', false)), before11.alone2);
  assert.equal(html(h(TabsContainer, null)), before11.empty);
});

const segmentOptions = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

test('SegmentedControl is a radiogroup of radio buttons; only the selected one is in the tab order', () => {
  const SegmentedControl = load('segmentedControl');
  const markup = html(h(SegmentedControl, { options: segmentOptions, value: 'month', onChange() {}, 'aria-label': 'Range' }));
  assert.match(markup, /^<div role="radiogroup" aria-label="Range"/);
  assert.doesNotMatch(markup, /role="tab/);
  const radios = markup.split('<button').slice(1);
  assert.equal(radios.length, 3);
  assert.match(radios[0], /type="button" role="radio" aria-checked="false" tabindex="-1"/);
  assert.match(radios[1], /role="radio" aria-checked="true" tabindex="0"/);
  assert.match(radios[2], /aria-checked="false" tabindex="-1"/);
  assert.match(radios[1], />Month<\/span>/);
});

test('SegmentedControl looks like TabsContainer fill: the same track and item classes', () => {
  const SegmentedControl = load('segmentedControl');
  const TabsContainer = load('tabsContainer');
  const Tab = load('tab');
  const seg = html(h(SegmentedControl, { options: segmentOptions.slice(0, 2), value: 'week', onChange() {}, 'aria-label': 'Range' }));
  const tabs = html(
    h(TabsContainer, { fill: true },
      h(Tab, { label: 'Week', isSelected: true, onClickTab() {} }),
      h(Tab, { label: 'Month', isSelected: false, onClickTab() {} })),
  );
  const classes = (m, re) => [...m.matchAll(re)].map((x) => x[1].split(/\s+/).filter(Boolean).sort().join(' '));
  assert.deepEqual(classes(seg, /<div role="radiogroup"[^>]*class="([^"]*)"/g), classes(tabs, /<div role="tablist" class="([^"]*)"/g));
  assert.deepEqual(classes(seg, /<button [^>]*class="([^"]*)"/g), classes(tabs, /<div data-tab-selected[^>]*class="([^"]*)"/g));
  assert.match(seg, /data-tab-selected="true"/);
});

test('SegmentedControl puts the first radio in the tab order when no value matches, and takes a size', () => {
  const SegmentedControl = load('segmentedControl');
  const markup = html(h(SegmentedControl, { options: segmentOptions, value: 'none', onChange() {}, 'aria-label': 'Range', size: 'small' }));
  assert.equal([...markup.matchAll(/tabindex="0"/g)].length, 1);
  assert.match(markup.split('<button')[1], /tabindex="0"/);
  assert.match(markup, /text-body2/);
});

test('SegmentedControl renders on the server without a console.error', async () => {
  const SegmentedControl = load('segmentedControl');
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    await htmlWhenReady(h(SegmentedControl, { options: segmentOptions, value: 'week', onChange() {}, 'aria-label': 'Range' }));
  } finally {
    console.error = original;
  }
  assert.deepEqual(errors, []);
});

test('CopyField is a read-only field with a Copy button that names the field, and touches no clipboard on render', () => {
  const CopyField = load('copyField');
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  let touched = false;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, get() { touched = true; return {}; } });
  let markup;
  try {
    markup = html(h(CopyField, { id: 'k', label: 'API key', value: 'sk_test_123' }));
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original); else delete globalThis.navigator;
  }
  assert.equal(touched, false);
  assert.match(markup, /<label for="k"[^>]*>API key<\/label>/);
  assert.match(markup, /<input id="k"[^>]*readonly=""[^>]*value="sk_test_123"/i);
  assert.match(markup, /<button aria-label="Copy API key" type="button"[^>]*>[\s\S]*>Copy<\/span>/);
  assert.doesNotMatch(markup, /Copied|Copying is blocked|You will not see it again|font-mono/);
});

test('CopyField takes its own button words, mono, and a reveal-once line tied to the field', () => {
  const CopyField = load('copyField');
  const markup = html(h(CopyField, { id: 'k', label: 'Invite link', value: 'https://x.test/i/1', copyLabel: 'Copy Link', copiedLabel: 'Link Copied', mono: true, reveal: 'once' }));
  assert.match(markup, />Copy Link<\/span>/);
  assert.match(markup, /font-mono/);
  assert.match(markup, /<p id="k-reveal"[^>]*>Copy it now\. You will not see it again\.<\/p>/);
  assert.match(markup, /<input [^>]*aria-describedby="[^"]*k-reveal/);
});

test('copyText says whether the clipboard write went through', async () => {
  const { copyText } = require(path.join(dist, 'internal', 'copyField.js'));
  const written = [];
  assert.equal(await copyText({ writeText: async (t) => { written.push(t); } }, 'abc'), true);
  assert.deepEqual(written, ['abc']);
  assert.equal(await copyText(undefined, 'abc'), false);
  assert.equal(await copyText({}, 'abc'), false);
  assert.equal(await copyText({ writeText: () => Promise.reject(new Error('denied')) }, 'abc'), false);
  assert.equal(await copyText({ writeText: () => { throw new Error('denied'); } }, 'abc'), false);
});

test('CopyField output is byte-identical to 2.20.0 after CodeBlock shares copyText', () => {
  const crypto = require('node:crypto');
  const CopyField = load('copyField');
  // The field's line height was 22px until text moved to rem
  const sha = (markup) => crypto.createHash('sha256').update(markup.replace('leading-[1.375rem]', 'leading-[22px]')).digest('hex');
  assert.equal(sha(html(h(CopyField, { id: 'k', label: 'API key', value: 'sk_test_123' }))), 'b00137696d28c2b1a37ecc03f08d9c494b6f0ee825d38294d0ec8ef1f7eef3b9');
  assert.equal(
    sha(html(h(CopyField, { id: 'k', label: 'Invite link', value: 'https://x.test/i/1', copyLabel: 'Copy Link', copiedLabel: 'Link Copied', mono: true, reveal: 'once' }))),
    '7ae424968b63cc3ce832c6a8aef1f785c8376804ed914e7e9c8aefa1f9a8c098',
  );
});

const faqItems = [
  { id: 'plans', title: 'Plans', content: 'About plans' },
  { id: 'refunds', title: 'Refunds', content: 'About refunds' },
  { id: 'members', title: 'Members', content: 'About members' },
];

test('Accordion renders each item as a heading holding a full-width button, with its panel hidden in the server HTML', () => {
  const Accordion = load('accordion');
  const markup = html(h(Accordion, { id: 'faq', items: faqItems }));
  assert.match(markup, /<h3 id="faq-plans" class="[^"]*"><button id="faq-plans-button" type="button" aria-expanded="false" aria-controls="faq-plans-panel"/);
  assert.match(markup, /<div id="faq-plans-panel" hidden="" role="region" aria-labelledby="faq-plans-button"[^>]*>About plans<\/div>/);
  assert.equal((markup.match(/ hidden=""/g) || []).length, 3);
  assert.match(markup, /aria-hidden="true"/); // the chevron
});

test('Accordion opens defaultOpen items, the heading level follows headingLevel, and one item is still a heading with a Button', () => {
  const Accordion = load('accordion');
  const markup = html(h(Accordion, { id: 'faq', items: faqItems, defaultOpen: ['refunds'], headingLevel: 2 }));
  assert.match(markup, /<h2 id="faq-refunds"[^>]*><button[^>]*aria-expanded="true"/);
  assert.match(markup, /<div id="faq-refunds-panel"( role="region" aria-labelledby="faq-refunds-button")?/);
  assert.doesNotMatch(markup, /<div id="faq-refunds-panel" hidden/);
  const one = html(h(Accordion, { id: 'faq', items: faqItems.slice(0, 1), headingLevel: 4 }));
  assert.match(one, /<h4 id="faq-plans"[^>]*><button[^>]*aria-expanded="false" aria-controls="faq-plans-panel"/);
});

test('Accordion in one-open mode keeps the first of several defaultOpen, and unknown ids open nothing', () => {
  const Accordion = load('accordion');
  const markup = html(h(Accordion, { id: 'faq', items: faqItems, multiple: false, defaultOpen: ['members', 'plans', 'nope'] }));
  assert.equal((markup.match(/aria-expanded="true"/g) || []).length, 1);
  assert.match(markup, /id="faq-plans-button"[^>]*aria-expanded="true"/);
  assert.equal((html(h(Accordion, { id: 'faq', items: faqItems, defaultOpen: ['nope'] })).match(/aria-expanded="true"/g) || []).length, 0);
});

test('Accordion panels are regions only for 6 items or fewer, and a controlled open wins', () => {
  const Accordion = load('accordion');
  const many = Array.from({ length: 7 }, (_, i) => ({ id: `q${i}`, title: `Q${i}`, content: 'a' }));
  const markup = html(h(Accordion, { id: 'f', items: many }));
  assert.doesNotMatch(markup, /role="region"|aria-labelledby/);
  assert.equal((html(h(Accordion, { id: 'f', items: many.slice(0, 6) })).match(/role="region"/g) || []).length, 6);
  const controlled = html(h(Accordion, { id: 'f', items: faqItems, open: ['members'], defaultOpen: ['plans'] }));
  assert.match(controlled, /id="f-members-button"[^>]*aria-expanded="true"/);
  assert.match(controlled, /id="f-plans-button"[^>]*aria-expanded="false"/);
});

test('Accordion touches no window or location while rendering', () => {
  const Accordion = load('accordion');
  const original = Object.getOwnPropertyDescriptor(globalThis, 'location');
  let touched = false;
  Object.defineProperty(globalThis, 'location', { configurable: true, get() { touched = true; return { hash: '' }; } });
  try {
    html(h(Accordion, { id: 'faq', items: faqItems, linkable: true }));
  } finally {
    if (original) Object.defineProperty(globalThis, 'location', original); else delete globalThis.location;
  }
  assert.equal(touched, false);
});

test('Accordion helpers: toggle, normalize, hash and heading keys', () => {
  const { normalizeOpen, toggleOpen, hashItem, nextHeading } = require(path.join(dist, 'internal', 'accordion.js'));
  const ids = ['a', 'b', 'c'];
  assert.deepEqual(toggleOpen(['a'], 'b', true), ['a', 'b']);
  assert.deepEqual(toggleOpen(['a'], 'b', false), ['b']);
  assert.deepEqual(toggleOpen(['a', 'b'], 'a', true), ['b']);
  assert.deepEqual(toggleOpen(['a'], 'a', false), []);
  assert.deepEqual(normalizeOpen(['c', 'a', 'x'], ids, true), ['a', 'c']);
  assert.deepEqual(normalizeOpen(['c', 'a'], ids, false), ['a']);
  assert.equal(hashItem('#faq-b', 'faq', ids), 'b');
  assert.equal(hashItem('#faq-x', 'faq', ids), null);
  assert.equal(hashItem('#', 'faq', ids), null);
  assert.equal(hashItem('#%E0%A4%A', 'faq', ids), null);
  assert.equal(nextHeading('ArrowDown', 2, 3), 0);
  assert.equal(nextHeading('ArrowUp', 0, 3), 2);
  assert.equal(nextHeading('Home', 2, 3), 0);
  assert.equal(nextHeading('End', 0, 3), 2);
  assert.equal(nextHeading('Enter', 0, 3), -1);
});

test('CodeBlock is a figure with a visible label, a focusable named region and a Copy button that names the block', () => {
  const CodeBlock = load('codeBlock');
  const markup = html(h(CodeBlock, { id: 'cb', label: 'Install command', code: 'npm install oneslash-design-system' }));
  assert.match(markup, /^<figure[^>]*><figcaption/);
  assert.match(markup, /<figcaption[^>]*>Install command<\/figcaption>/);
  assert.match(markup, /<pre id="cb-code" tabindex="0" role="region" aria-label="Install command" class="[^"]*overflow-x-auto[^"]*"><code>npm install oneslash-design-system<\/code><\/pre>/);
  assert.match(markup, /<button aria-label="Copy Install command" type="button"[^>]*>[\s\S]*>Copy<\/span>/);
  assert.doesNotMatch(markup, /whitespace-pre-wrap|Copied|Copying is blocked/);
});

test('CodeBlock wraps with wrap, shows the language as a label, and takes its own button words', () => {
  const CodeBlock = load('codeBlock');
  const markup = html(h(CodeBlock, { id: 'cb', label: 'button.tsx', language: 'tsx', wrap: true, copyLabel: 'Copy Code', code: 'a' }));
  assert.match(markup, /<pre [^>]*whitespace-pre-wrap break-words/);
  assert.match(markup, />tsx<\/span>/);
  assert.match(markup, /aria-label="Copy Code button\.tsx"/);
});

test('CodeBlock touches no clipboard on render', () => {
  const CodeBlock = load('codeBlock');
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  let touched = false;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, get() { touched = true; return {}; } });
  try {
    html(h(CodeBlock, { id: 'cb', label: 'x', code: 'y' }));
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original); else delete globalThis.navigator;
  }
  assert.equal(touched, false);
});

// Output captured from 2.17.0 before Navigation took aria-label and MenuItem took aria-current.
const before12 = {
 "navigation": "<nav class=\"\n        bg-background-default\n        border-r border-misc-divider\n        p-2 flex flex-col gap-0.5\n        \n      \"><i>x</i></nav>",
 "navigationClass": "<nav class=\"\n        bg-background-default\n        border-r border-misc-divider\n        p-2 flex flex-col gap-0.5\n        w-64\n      \"><i>x</i></nav>",
 "menuItemHref": "<a class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/d\"><div class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><b>i</b></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Docs</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></a>"
};

test('Navigation and MenuItem render byte for byte as before the new props', () => {
  const Navigation = load('navigation');
  const MenuItem = load('menuItem');
  assert.equal(html(h(Navigation, null, h('i', null, 'x'))), before12.navigation);
  assert.equal(html(h(Navigation, { className: 'w-64' }, h('i', null, 'x'))), before12.navigationClass);
  assert.equal(html(h(MenuItem, { label: 'Docs', icon: h('b', null, 'i'), href: '/d' })), before12.menuItemHref);
  assert.equal(html(h(MenuItem, { label: 'Docs', icon: h('b', null, 'i'), href: '/d', 'aria-current': undefined })), before12.menuItemHref);
});

test('Navigation takes an aria-label; NavigationGroup ties its label to the group', () => {
  const Navigation = load('navigation');
  const { NavigationGroup } = require(path.join(dist, 'components', 'navigation.jsx'));
  const MenuItem = load('menuItem');
  const markup = html(h(Navigation, { 'aria-label': 'Settings' }, h(NavigationGroup, { label: 'Account' }, h(MenuItem, { label: 'Profile' })), h(NavigationGroup, { label: 'Workspace' }, h(MenuItem, { label: 'Billing' }))));
  assert.match(markup, /^<nav aria-label="Settings"/);
  const groups = [...markup.matchAll(/<div role="group" aria-labelledby="([^"]+)"[^>]*><div id="([^"]+)"[^>]*>([^<]+)<\/div>/g)];
  assert.deepEqual(groups.map((g) => g[3]), ['Account', 'Workspace']);
  for (const g of groups) assert.equal(g[1], g[2]);
  assert.notEqual(groups[0][1], groups[1][1]);
});

test('MenuItem aria-current goes on the row, or on the link when it is a link', () => {
  const MenuItem = load('menuItem');
  const row = html(h(MenuItem, { label: 'Profile', 'aria-current': 'page' }));
  assert.match(row, /^<div role="menuitem" tabindex="0" aria-current="page"/);
  const link = html(h(MenuItem, { label: 'Profile', href: '/p', 'aria-current': 'page' }));
  assert.match(link, /^<a aria-current="page"/);
  assert.equal((link.match(/aria-current/g) || []).length, 1);
  assert.doesNotMatch(html(h(MenuItem, { label: 'Profile' })), /aria-current/);
});

test('Heading danger takes the error text color; the default is unchanged', () => {
  const Heading = load('heading');
  assert.match(html(h(Heading, null, 'A')), /^<h3 class="text-h6 text-fg-primary ">A<\/h3>$/);
  assert.match(html(h(Heading, { color: 'danger', level: 2 }, 'A')), /^<h2 class="text-h6 text-error-text ">A<\/h2>$/);
});

test('SettingsSection is a labelled section: hairline, heading, description, then the controls', () => {
  const SettingsSection = load('settingsSection');
  const markup = html(h(SettingsSection, { id: 'profile', title: 'Profile', description: 'How others see you.' }, h('i', null, 'c')));
  assert.match(markup, /^<section id="profile" aria-labelledby="profile-title" class="[^"]*border-t[^"]*border-misc-divider/);
  assert.match(markup, /<h2 id="profile-title"[^>]*>Profile<\/h2><p class="[^"]*text-fg-secondary">How others see you\.<\/p>/);
  assert.match(markup, /<\/div><div class="flex flex-col gap-medium"><i>c<\/i><\/div><\/section>$/);
  assert.doesNotMatch(markup, /error/);
  assert.doesNotMatch(html(h(SettingsSection, { title: 'T' }, 'c')), /<p /);
  assert.match(html(h(SettingsSection, { title: 'T', level: 3 }, 'c')), /<h3 /);
});

test('SettingsSection tone="danger" uses the error text and the error border; ids tie without an id prop', () => {
  const SettingsSection = load('settingsSection');
  const markup = html(h(SettingsSection, { title: 'Danger zone', tone: 'danger' }, 'c'));
  assert.match(markup, /border-t[^"]*border-error-main/);
  assert.doesNotMatch(markup, /border-misc-divider/);
  assert.match(markup, /<h2 id="([^"]+)"[^>]*text-error-text/);
  const id = markup.match(/<h2 id="([^"]+)"/)[1];
  assert.match(markup, new RegExp('aria-labelledby="' + id.replace(/[:]/g, '\\$&') + '"'));
});

test('SettingsColumns is a grid: one column, two from md', () => {
  const { SettingsColumns } = require(path.join(dist, 'components', 'settingsSection.jsx'));
  const markup = html(h(SettingsColumns, null, h('i', null, 'a')));
  assert.match(markup, /grid-cols-1[^"]*md:grid-cols-2/);
});

test('SettingsLayout shows the nav and the content side by side from md, and one at a time below it', () => {
  const { SettingsLayout } = require(path.join(dist, 'components', 'settingsSection.jsx'));
  const nav = h('nav', null, 'n');
  const closed = html(h(SettingsLayout, { nav, showContent: false, back: h('b', null, 'Back') }, h('i', null, 'c')));
  assert.match(closed, /md:grid-cols-\[16rem_minmax\(0,1fr\)\]/);
  assert.match(closed, /<div class="block"><nav>n<\/nav><\/div>/);
  assert.match(closed, /class="[^"]*hidden md:flex"/);
  const open = html(h(SettingsLayout, { nav, showContent: true, back: h('b', null, 'Back') }, h('i', null, 'c')));
  assert.match(open, /<div class="hidden md:block"><nav>n<\/nav><\/div>/);
  assert.match(open, /<div class="[^"]*flex"><div class="md:hidden"><b>Back<\/b><\/div><i>c<\/i>/);
  assert.doesNotMatch(html(h(SettingsLayout, { nav, showContent: true }, 'c')), /md:hidden/);
});

test('MenuItem role="menuitemradio" gets aria-checked from isSelected; the default role has none', () => {
  const MenuItem = load('menuItem');
  assert.match(html(h(MenuItem, { label: 'A', role: 'menuitemradio', isSelected: true })), /role="menuitemradio"[^>]*aria-checked="true"/);
  assert.match(html(h(MenuItem, { label: 'A', role: 'menuitemradio' })), /role="menuitemradio"[^>]*aria-checked="false"/);
  assert.doesNotMatch(html(h(MenuItem, { label: 'A', isSelected: true })), /aria-checked/);
});

test('SegmentedControl width="fit" drops the full-width classes; the default still fills', () => {
  const SegmentedControl = load('segmentedControl');
  const props = { options: segmentOptions, value: 'month', onChange() {}, 'aria-label': 'Range' };
  const fill = html(h(SegmentedControl, props));
  assert.equal(html(h(SegmentedControl, { ...props, width: 'fill' })), fill);
  const fit = html(h(SegmentedControl, { ...props, width: 'fit' }));
  assert.doesNotMatch(fit, /\bw-full\b/);
  assert.doesNotMatch(fit, /flex-1/);
  assert.match(fill, /\bw-full\b/);
});

test('TextField passes role and the combobox aria-* props to the input and the textarea, and adds nothing without them', () => {
  const f = { id: 'q', value: '', onChange() {} };
  const plain = html(h(TextField, f));
  assert.doesNotMatch(plain, /role=|aria-label|aria-expanded|aria-controls|aria-activedescendant|aria-autocomplete/);
  const combo = {
    role: 'combobox',
    'aria-label': 'Go to',
    'aria-expanded': true,
    'aria-controls': 'q-list',
    'aria-activedescendant': 'q-option-1',
    'aria-autocomplete': 'list',
  };
  for (const extra of [{}, { multiline: true }]) {
    const out = html(h(TextField, { ...f, ...extra, ...combo }));
    assert.match(out, /role="combobox"/);
    assert.match(out, /aria-label="Go to"/);
    assert.match(out, /aria-expanded="true"/);
    assert.match(out, /aria-controls="q-list"/);
    assert.match(out, /aria-activedescendant="q-option-1"/);
    assert.match(out, /aria-autocomplete="list"/);
    assert.equal(html(h(TextField, { ...f, ...extra })).includes('role='), false);
  }
});

test('isHotkey matches Cmd or Ctrl with the key and nothing else; isTypingTarget finds a field', () => {
  const { isHotkey, isTypingTarget } = require(path.join(dist, 'internal', 'hotkey.js'));
  const key = (over) => ({ key: 'k', metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, isComposing: false, repeat: false, ...over });
  assert.equal(isHotkey(key({ metaKey: true }), 'k'), true);
  assert.equal(isHotkey(key({ ctrlKey: true, key: 'K' }), 'k'), true);
  assert.equal(isHotkey(key({}), 'k'), false);
  assert.equal(isHotkey(key({ metaKey: true, shiftKey: true }), 'k'), false);
  assert.equal(isHotkey(key({ metaKey: true, altKey: true }), 'k'), false);
  assert.equal(isHotkey(key({ metaKey: true, key: 'j' }), 'k'), false);
  assert.equal(isHotkey(key({ metaKey: true, repeat: true }), 'k'), false);
  assert.equal(isHotkey(key({ metaKey: true, isComposing: true }), 'k'), false);
  // A non-Latin layout: e.key is the layout's letter, e.code is the physical key
  assert.equal(isHotkey(key({ metaKey: true, key: 'л', code: 'KeyK' }), 'k'), true);
  assert.equal(isHotkey(key({ ctrlKey: true, key: 'ㅏ', code: 'KeyK' }), 'k'), true);
  assert.equal(isHotkey(key({ metaKey: true, key: 'л', code: 'KeyJ' }), 'k'), false);
  assert.equal(isHotkey(key({ key: 'л', code: 'KeyK' }), 'k'), false);
  assert.equal(isHotkey(key({ metaKey: true, shiftKey: true, key: 'л', code: 'KeyK' }), 'k'), false);
  // Other Latin layouts: e.key wins. Dvorak's Cmd+T is the physical KeyK; AZERTY's Cmd+A is the physical KeyQ.
  assert.equal(isHotkey(key({ metaKey: true, key: 't', code: 'KeyK' }), 'k'), false);
  assert.equal(isHotkey(key({ metaKey: true, key: 'a', code: 'KeyQ' }), 'q'), false);
  assert.equal(isHotkey(key({ metaKey: true, key: 'k', code: 'KeyV' }), 'k'), true);
  const el = (tagName, extra = {}) => ({ tagName, isContentEditable: false, ...extra });
  assert.equal(isTypingTarget(el('INPUT')), true);
  assert.equal(isTypingTarget(el('TEXTAREA')), true);
  assert.equal(isTypingTarget(el('SELECT')), true);
  assert.equal(isTypingTarget(el('DIV', { isContentEditable: true })), true);
  assert.equal(isTypingTarget(el('BUTTON')), false);
  assert.equal(isTypingTarget(null), false);
});

// Modal output captured on 2.18.0, before Modal moved onto the shared overlay stack.
// The stack must leave the markup byte for byte the same.
const modal218 = {
  bare: "<div class=\"fixed bg-misc-scrim/40 flex items-center justify-center z-[var(--os-z-overlay)]\n        transition-opacity duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none opacity-0\" style=\"top:0;left:0;right:0;bottom:0\"><div role=\"dialog\" aria-modal=\"true\" tabindex=\"-1\" class=\"bg-background-elevated dark:ring-1 dark:ring-misc-divider rounded-control w-[37.5rem] flex flex-col outline-none\n          transition-[opacity,transform] duration-[var(--os-duration-fast)] ease-emphasized motion-reduce:transition-none opacity-0 scale-[0.96]\" style=\"max-width:37.5rem;width:calc(100vw - 64px);max-height:90vh;overflow:hidden\"><div class=\"text-body1 space-y-4 text-fg-primary p-6\" style=\"overflow-y:auto;flex-grow:1;min-height:0;scrollbar-width:thin\">Body</div></div></div>",
  full: "<div class=\"fixed bg-misc-scrim/40 flex items-center justify-center z-[var(--os-z-overlay)]\n        transition-opacity duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none opacity-0\" style=\"top:0;left:0;right:0;bottom:0\"><div role=\"dialog\" aria-modal=\"true\" aria-labelledby=\":R0:\" tabindex=\"-1\" class=\"bg-background-elevated dark:ring-1 dark:ring-misc-divider rounded-control w-[30rem] flex flex-col outline-none\n          transition-[opacity,transform] duration-[var(--os-duration-fast)] ease-emphasized motion-reduce:transition-none opacity-0 scale-[0.96]\" style=\"max-width:30rem;width:calc(100vw - 64px);max-height:90vh;overflow:hidden\"><div class=\"px-6 py-3 border-b border-misc-divider flex justify-between items-start\" style=\"flex-shrink:0\"><div class=\"flex flex-col\"><h2 id=\":R0:\" class=\"text-h5 text-fg-primary\">Log Out</h2><span class=\"text-body2 opacity-70 text-fg-primary\">Acme</span></div><div class=\"flex space-x-2\"><button>Cancel</button></div></div><div class=\"text-body1 space-y-4 text-fg-primary p-6\" style=\"overflow-y:auto;flex-grow:1;min-height:0;scrollbar-width:thin\"><p>x</p></div></div></div>",
  large: "<div class=\"fixed bg-misc-scrim/40 flex items-center justify-center z-[var(--os-z-overlay)]\n        transition-opacity duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none opacity-0\" style=\"top:0;left:0;right:0;bottom:0\"><div role=\"dialog\" aria-modal=\"true\" aria-labelledby=\":R0:\" tabindex=\"-1\" class=\"bg-background-elevated dark:ring-1 dark:ring-misc-divider rounded-control w-[64rem] flex flex-col outline-none\n          transition-[opacity,transform] duration-[var(--os-duration-fast)] ease-emphasized motion-reduce:transition-none opacity-0 scale-[0.96]\" style=\"max-width:64rem;width:calc(100vw - 64px);max-height:90vh;overflow:hidden\"><div class=\"px-6 py-3 border-b border-misc-divider flex justify-between items-start\" style=\"flex-shrink:0\"><div class=\"flex flex-col\"><h2 id=\":R0:\" class=\"text-h5 text-fg-primary\">L</h2></div></div><div class=\"text-body1 space-y-4 text-fg-primary p-6\" style=\"overflow-y:auto;flex-grow:1;min-height:0;scrollbar-width:thin\">y</div></div></div>",
};

test('Modal renders byte for byte as on 2.18.0: bare, with every header part, large, and closed', async () => {
  const Modal = load('modal');
  assert.equal(await htmlWhenReady(h(Modal, { isOpen: true, onClose() {} }, 'Body')), modal218.bare);
  // Changed in 2.21.0: the header's phone classes (modalHeader221)
  assert.equal(
    await htmlWhenReady(h(Modal, { isOpen: true, title: 'Log Out', secondTitle: 'Acme', size: 'small', onClose() {}, actions: h('button', null, 'Cancel') }, h('p', null, 'x'))),
    modalHeader221(modal218.full),
  );
  // Changed in 2.21.0: the header's phone classes (modalHeader221)
  assert.equal(await htmlWhenReady(h(Modal, { isOpen: true, title: 'L', size: 'large', onClose() {} }, 'y')), modalHeader221(modal218.large));
  assert.equal(await htmlWhenReady(h(Modal, { isOpen: false, title: 'L', onClose() {} }, 'y')), '');
});

const stack = () => require(path.join(dist, 'internal', 'overlayStack.js'));

test('overlay stack: the newest overlay is on top, and closing one below leaves the top alone', () => {
  const { pushOverlay, popOverlay, isTopOverlay } = stack();
  assert.equal(isTopOverlay('drawer'), false);
  pushOverlay('drawer');
  assert.equal(isTopOverlay('drawer'), true);
  pushOverlay('modal');
  assert.equal(isTopOverlay('modal'), true);
  assert.equal(isTopOverlay('drawer'), false);
  popOverlay('modal');
  assert.equal(isTopOverlay('drawer'), true);
  // Out of order: the lower one closes first
  pushOverlay('modal');
  popOverlay('drawer');
  assert.equal(isTopOverlay('modal'), true);
  popOverlay('modal');
  assert.equal(isTopOverlay('modal'), false);
  // Pushing twice (StrictMode runs effects twice) keeps one entry
  pushOverlay('a');
  pushOverlay('a');
  popOverlay('a');
  assert.equal(isTopOverlay('a'), false);
  popOverlay('never-pushed');
});

test('overlay stack: one Escape is claimed once, so only one overlay acts on it', () => {
  const { claimEvent } = stack();
  const escape = { key: 'Escape' };
  assert.equal(claimEvent(escape), true);
  assert.equal(claimEvent(escape), false);
  assert.equal(claimEvent({ key: 'Escape' }), true);
});

test('overlay stack: isInTopOverlay is true with no overlay or inside the top panel, false under a newer one', () => {
  const { pushOverlay, popOverlay, isInTopOverlay } = stack();
  const node = (parent) => ({ parent });
  const panel = (name) => ({ contains: (n) => n.parent === name });
  const inDrawer = node('drawer');
  assert.equal(isInTopOverlay(inDrawer), true);
  pushOverlay('d', panel('drawer'));
  assert.equal(isInTopOverlay(inDrawer), true);
  pushOverlay('m', panel('modal'));
  assert.equal(isInTopOverlay(inDrawer), false);
  assert.equal(isInTopOverlay(node('modal')), true);
  popOverlay('m');
  assert.equal(isInTopOverlay(inDrawer), true);
  // An overlay pushed without its panel never hides anything
  pushOverlay('x');
  assert.equal(isInTopOverlay(inDrawer), true);
  popOverlay('x');
  popOverlay('d');
});

test('overlay stack: isInOpenOverlay is true only inside the top panel, never with no overlay', () => {
  const { pushOverlay, popOverlay, isInOpenOverlay } = stack();
  const node = (parent) => ({ parent });
  const panel = (name) => ({ contains: (n) => n.parent === name });
  assert.equal(isInOpenOverlay(node('modal')), false);
  pushOverlay('m', panel('modal'));
  assert.equal(isInOpenOverlay(node('modal')), true);
  assert.equal(isInOpenOverlay(node('page')), false);
  popOverlay('m');
  assert.equal(isInOpenOverlay(node('modal')), false);
});

test('scroll lock is counted: the first lock saves body overflow, the last unlock restores it once', () => {
  const { lockScroll, unlockScroll } = stack();
  const writes = [];
  let overflow = 'auto';
  const style = {
    get overflow() { return overflow; },
    set overflow(v) { writes.push(v); overflow = v; },
  };
  globalThis.document = { body: { style } };
  try {
    lockScroll();
    lockScroll();
    assert.equal(overflow, 'hidden');
    unlockScroll();
    assert.equal(overflow, 'hidden');
    unlockScroll();
    assert.equal(overflow, 'auto');
    assert.deepEqual(writes, ['hidden', 'auto']);
    // An extra unlock does nothing
    unlockScroll();
    assert.deepEqual(writes, ['hidden', 'auto']);
    // The page changed its own overflow in between: the next lock saves the new value
    overflow = 'clip';
    lockScroll();
    unlockScroll();
    assert.equal(overflow, 'clip');
  } finally {
    delete globalThis.document;
  }
});

test('PICKABLE takes a video or an audio with controls, and not one without', () => {
  const { PICKABLE } = stack();
  const parts = PICKABLE.split(', ');
  assert.ok(parts.includes('video[controls]'));
  assert.ok(parts.includes('audio[controls]'));
  assert.ok(!parts.includes('video'));
  assert.ok(!parts.includes('audio'));
});

test('emojiPicker re-exports the emoji types and data for apps that pass their own groups', () => {
  const dts = fs.readFileSync(path.join(dist, 'components', 'emojiPicker.d.ts'), 'utf8');
  assert.match(dts, /export type \{ EmojiEntry, EmojiGroup \}/);
  assert.match(dts, /export \{ emojiGroups, quickEmoji \}/);
  const mod = require(path.join(dist, 'components', 'emojiPicker.jsx'));
  assert.equal(mod.emojiGroups.length, 6);
  assert.ok(Array.isArray(mod.quickEmoji));
});

test('trapTab wraps Tab and Shift+Tab inside the panel and holds focus when nothing in it can take it', () => {
  const { trapTab } = stack();
  const focused = [];
  const el = (name) => ({ name, focus() { focused.push(name); globalThis.document.activeElement = this; } });
  const [first, middle, last] = [el('first'), el('middle'), el('last')];
  const panel = (items) => ({ querySelectorAll: () => items });
  const key = (shiftKey) => {
    const e = { key: 'Tab', shiftKey, prevented: false, preventDefault() { this.prevented = true; } };
    return e;
  };
  globalThis.document = { activeElement: last };
  try {
    let e = key(false);
    trapTab(panel([first, middle, last]), e);
    assert.equal(e.prevented, true);
    assert.deepEqual(focused, ['first']);
    e = key(true);
    trapTab(panel([first, middle, last]), e);
    assert.equal(e.prevented, true);
    assert.deepEqual(focused, ['first', 'last']);
    // In the middle the browser moves focus
    globalThis.document.activeElement = middle;
    e = key(false);
    trapTab(panel([first, middle, last]), e);
    assert.equal(e.prevented, false);
    e = key(false);
    trapTab(panel([]), e);
    assert.equal(e.prevented, true);
  } finally {
    delete globalThis.document;
  }
});

const drawerProps = { isOpen: true, title: 'Menu', onClose() {} };

test('Drawer is a modal dialog named by its title, with a Close button named by closeLabel', async () => {
  const Drawer = load('drawer');
  const out = await htmlWhenReady(h(Drawer, drawerProps, h('p', null, 'Body')));
  const dialog = out.match(/<div [^>]*role="dialog"[^>]*>/)[0];
  assert.match(dialog, /aria-modal="true"/);
  const id = dialog.match(/aria-labelledby="([^"]+)"/)[1];
  assert.match(out, new RegExp(`<h2 id="${id}"[^>]*>Menu</h2>`));
  assert.doesNotMatch(dialog, /aria-label=/);
  assert.match(out, /<button [^>]*aria-label="Close"/);
  assert.match(await htmlWhenReady(h(Drawer, { ...drawerProps, closeLabel: 'Close menu' }, 'x')), /<button [^>]*aria-label="Close menu"/);
  assert.match(out, /<p>Body<\/p>/);
});

test('Drawer without a title is named by aria-label and has no heading', async () => {
  const Drawer = load('drawer');
  const out = await htmlWhenReady(h(Drawer, { isOpen: true, 'aria-label': 'Filters', onClose() {} }, 'x'));
  const dialog = out.match(/<div [^>]*role="dialog"[^>]*>/)[0];
  assert.match(dialog, /aria-label="Filters"/);
  assert.doesNotMatch(dialog, /aria-labelledby/);
  assert.doesNotMatch(out, /<h2/);
  // A title wins over aria-label
  const titled = (await htmlWhenReady(h(Drawer, { ...drawerProps, 'aria-label': 'Other' }, 'x'))).match(/<div [^>]*role="dialog"[^>]*>/)[0];
  assert.match(titled, /aria-labelledby=/);
  assert.doesNotMatch(titled, /aria-label=/);
});

test('Drawer header: the title, then the actions, then Close', async () => {
  const Drawer = load('drawer');
  const out = await htmlWhenReady(h(Drawer, { ...drawerProps, actions: h('button', null, 'Reset') }, 'x'));
  const title = out.indexOf('>Menu</h2>');
  const reset = out.indexOf('>Reset</button>');
  const close = out.indexOf('aria-label="Close"');
  assert.ok(title > 0 && title < reset && reset < close);
});

test('Drawer renders nothing while closed', async () => {
  const Drawer = load('drawer');
  assert.equal(await htmlWhenReady(h(Drawer, { ...drawerProps, isOpen: false }, 'x')), '');
});

test('Drawer sizes: 20, 24 (default) and 32rem, never wider than 85vw', async () => {
  const Drawer = load('drawer');
  const panel = async (extra) => (await htmlWhenReady(h(Drawer, { ...drawerProps, ...extra }, 'x'))).match(/<div [^>]*role="dialog"[^>]*>/)[0];
  const classes = async (extra) => panel(extra).then((p) => p.match(/class="([^"]*)"/)[1].split(/\s+/));
  assert.ok((await classes({})).includes('w-[24rem]'));
  assert.ok((await classes({ size: 'small' })).includes('w-[20rem]'));
  assert.ok((await classes({ size: 'large' })).includes('w-[32rem]'));
  assert.ok((await classes({})).includes('max-w-[85vw]'));
  // side="end": a bottom sheet below md, a panel on the end side from md
  const end = await classes({ side: 'end', size: 'large' });
  for (const c of ['bottom-0', 'right-0', 'max-h-[90dvh]', 'rounded-t-container', 'md:w-[32rem]', 'md:max-w-[85vw]', 'md:left-auto', 'md:top-0', 'md:rounded-none']) assert.ok(end.includes(c), c);
  const start = await classes({});
  for (const c of ['left-0', 'top-0', 'bottom-0']) assert.ok(start.includes(c), c);
  assert.ok(!start.includes('rounded-t-container'));
  // The script moves it, so no CSS transition is in the way (tests/motion-hold.spec.ts tests the motion)
  assert.ok(!start.some((c) => c.startsWith('transition')));
});

test('Drawer is a client component and renders on the server without a console.error', async () => {
  const first = fs.readFileSync(path.join(dist, 'components', 'drawer.jsx'), 'utf8').split('\n')[0];
  assert.match(first, /^['"]use client['"];?$/);
  const Drawer = load('drawer');
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    await htmlWhenReady(h(Drawer, { ...drawerProps, side: 'end', actions: h('button', null, 'Reset') }, 'x'));
  } finally {
    console.error = original;
  }
  assert.deepEqual(errors, []);
});

// Output captured on 6599ac1 (Task 1) before SettingsLayout took navWidth, MenuItem took aria-label
// and the end Drawer took the safe-area padding. New props left out must keep it byte for byte.
const before5 = {
 "layoutClosed": "<div class=\"grid grid-cols-1 items-start gap-xlarge md:grid-cols-[16rem_minmax(0,1fr)]\"><div class=\"block\"><nav>n</nav></div><div class=\"flex-col gap-large hidden md:flex\"><div class=\"md:hidden\"><b>Back</b></div><i>c</i></div></div>",
 "layoutOpen": "<div class=\"grid grid-cols-1 items-start gap-xlarge md:grid-cols-[16rem_minmax(0,1fr)]\"><div class=\"hidden md:block\"><nav>n</nav></div><div class=\"flex-col gap-large flex\"><i>c</i></div></div>",
 "itemTag": "<div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><b>i</b></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Inbox</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"><div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5  text-fg-secondary border border-transparent   \"><div class=\"flex flex-col text-center\"><span>3</span></div></div></div></div>",
 "itemLinkTag": "<a class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/inbox\"><div class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><b>i</b></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Inbox</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"><div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5  text-fg-secondary border border-transparent   \"><div class=\"flex flex-col text-center\"><span>3</span></div></div></div></div></a>",
 "drawerStart": "<div class=\"fixed inset-0 z-[var(--os-z-overlay)]\"><div aria-hidden=\"true\" class=\"absolute inset-0 bg-misc-scrim/40 opacity-0\"></div><div role=\"dialog\" aria-modal=\"true\" aria-labelledby=\":R0:\" tabindex=\"-1\" class=\"absolute flex flex-col bg-background-elevated shadow-overlay dark:ring-1 dark:ring-misc-divider outline-none\n          top-0 bottom-0 left-0 max-w-[85vw] w-[24rem]\n          before:absolute before:bg-background-elevated before:inset-y-0 before:right-full before:w-16\n          [transform:translateX(-100%)]\"><div class=\"relative flex shrink-0 select-none items-center gap-2 border-b border-misc-divider py-2 pl-4 pr-2 touch-pinch-zoom touch-pan-y\"><h2 id=\":R0:\" class=\"min-w-0 flex-1 text-h5 text-fg-primary\">Menu</h2><button type=\"button\" class=\"p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Close\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-x size-6\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></div><div class=\"min-h-0 flex-1 overflow-y-auto px-4 py-4 text-body1 text-fg-primary\" style=\"scrollbar-width:thin\">x</div></div></div>",
 "drawerEnd": "<div class=\"fixed inset-0 z-[var(--os-z-overlay)]\"><div aria-hidden=\"true\" class=\"absolute inset-0 bg-misc-scrim/40 opacity-0\"></div><div role=\"dialog\" aria-modal=\"true\" aria-labelledby=\":R0:\" tabindex=\"-1\" class=\"absolute flex flex-col bg-background-elevated shadow-overlay dark:ring-1 dark:ring-misc-divider outline-none\n          bottom-0 left-0 right-0 max-h-[90dvh] rounded-t-container md:top-0 md:left-auto md:max-h-none md:max-w-[85vw] md:rounded-none md:w-[24rem]\n          before:absolute before:bg-background-elevated before:inset-x-0 before:top-full before:h-16 md:before:inset-y-0 md:before:left-full md:before:right-auto md:before:h-auto md:before:w-16\n          [transform:translateY(100%)] md:[transform:translateX(100%)]\"><div class=\"relative flex shrink-0 select-none items-center gap-2 border-b border-misc-divider py-2 pl-4 pr-2 touch-pinch-zoom md:touch-pan-y\"><span aria-hidden=\"true\" class=\"absolute left-1/2 top-1 h-1 w-9 -translate-x-1/2 rounded-full bg-fg-disabled md:hidden\"></span><h2 id=\":R0:\" class=\"min-w-0 flex-1 text-h5 text-fg-primary\">Filters</h2><button type=\"button\" class=\"p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Close\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-x size-6\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></div><div class=\"min-h-0 flex-1 overflow-y-auto px-4 py-4 text-body1 text-fg-primary\" style=\"scrollbar-width:thin\">x</div></div></div>"
};

test('SettingsLayout, MenuItem with a count and the start Drawer render byte for byte as before', async () => {
  const { SettingsLayout } = require(path.join(dist, 'components', 'settingsSection.jsx'));
  const MenuItem = load('menuItem');
  const Drawer = load('drawer');
  const nav = h('nav', null, 'n');
  assert.equal(html(h(SettingsLayout, { nav, showContent: false, back: h('b', null, 'Back') }, h('i', null, 'c'))), before5.layoutClosed);
  assert.equal(html(h(SettingsLayout, { nav, showContent: true }, h('i', null, 'c'))), before5.layoutOpen);
  assert.equal(html(h(SettingsLayout, { nav, showContent: true, navWidth: 'narrow' }, h('i', null, 'c'))), before5.layoutOpen);
  assert.equal(html(h(MenuItem, { label: 'Inbox', icon: h('b', null, 'i'), tag: { label: '3', variant: 'textOnly' } })), before5.itemTag);
  assert.equal(html(h(MenuItem, { label: 'Inbox', icon: h('b', null, 'i'), href: '/inbox', tag: { label: '3', variant: 'textOnly' } })), before5.itemLinkTag);
  assert.equal(await htmlWhenReady(h(Drawer, { isOpen: true, title: 'Menu', onClose() {} }, 'x')), before5.drawerStart);
});

test('SettingsLayout navWidth="wide" gives the list a 22rem column', () => {
  const { SettingsLayout } = require(path.join(dist, 'components', 'settingsSection.jsx'));
  const out = html(h(SettingsLayout, { nav: h('nav', null, 'n'), showContent: false, navWidth: 'wide' }, 'c'));
  assert.match(out, /md:grid-cols-\[22rem_minmax\(0,1fr\)\]/);
  assert.doesNotMatch(out, /16rem/);
});

test('SettingsLayout navWidth="wide": below md the list drops its divider and shows no row selected; narrow does not', () => {
  const { SettingsLayout } = require(path.join(dist, 'components', 'settingsSection.jsx'));
  const wide = html(h(SettingsLayout, { nav: h('nav', null, 'n'), showContent: false, navWidth: 'wide' }, 'c'));
  assert.match(wide, /max-md:\[&amp;&gt;nav\]:border-r-0/);
  assert.match(wide, /max-md:\[&amp;_\[aria-current\]:not\(\[aria-current=false\]\)\]:bg-transparent/);
  assert.match(wide, /max-md:\[&amp;_\[aria-current\]:not\(\[aria-current=false\]\)_\*\]:bg-transparent/);
  assert.match(wide, /max-md:\[&amp;_\[aria-current\]:not\(\[aria-current=false\]\)_\*\]:text-fg-primary/);
  assert.doesNotMatch(html(h(SettingsLayout, { nav: h('nav', null, 'n'), showContent: false }, 'c')), /max-md/);
});

test('MenuItem aria-label names the row, or the link when it is a link, so a count can be read', () => {
  const MenuItem = load('menuItem');
  const tag = { label: '3', variant: 'textOnly' };
  const row = html(h(MenuItem, { label: 'Inbox', tag, 'aria-label': 'Inbox, 3 unread' }));
  assert.match(row, /^<div role="menuitem" tabindex="0" aria-label="Inbox, 3 unread"/);
  const link = html(h(MenuItem, { label: 'Inbox', tag, href: '/inbox', 'aria-label': 'Inbox, 3 unread' }));
  assert.match(link, /^<a aria-label="Inbox, 3 unread"/);
  assert.equal((link.match(/aria-label/g) || []).length, 1);
});

test('the end Drawer pads the bottom sheet for the safe area, and only below md', async () => {
  const Drawer = load('drawer');
  const out = await htmlWhenReady(h(Drawer, { isOpen: true, title: 'Filters', side: 'end', onClose() {} }, 'x'));
  // Exactly the two new classes, after rounded-t-container; nothing else moved
  assert.match(out, /rounded-t-container pb-\[env\(safe-area-inset-bottom\)\] md:pb-0 /);
  assert.equal(out.replace('pb-[env(safe-area-inset-bottom)] md:pb-0 ', ''), before5.drawerEnd);
});

test('resize: the width stays inside its limits, arrows step 16px, Home and End go to the limits', () => {
  const { clampWidth, paneLimits, keyWidth, dragWidth } = require(path.join(dist, 'internal', 'resize.js'));
  assert.equal(clampWidth(100, 320, 600), 320);
  assert.equal(clampWidth(700, 320, 600), 600);
  assert.equal(clampWidth(400, 320, 600), 400);
  // 60% of the window by default, never under the minimum
  assert.deepEqual(paneLimits(320, undefined, 1280), { min: 320, max: 768 });
  assert.deepEqual(paneLimits(320, undefined, 400), { min: 320, max: 320 });
  assert.deepEqual(paneLimits(300, 500, 1280), { min: 300, max: 500 });
  // The handle is the pane's start edge: left widens it, right narrows it
  assert.equal(keyWidth('ArrowLeft', 400, 320, 600), 416);
  assert.equal(keyWidth('ArrowRight', 400, 320, 600), 384);
  assert.equal(keyWidth('ArrowLeft', 592, 320, 600), 600);
  assert.equal(keyWidth('ArrowRight', 330, 320, 600), 320);
  assert.equal(keyWidth('Home', 400, 320, 600), 320);
  assert.equal(keyWidth('End', 400, 320, 600), 600);
  assert.equal(keyWidth('Enter', 400, 320, 600), null);
  // Dragging left by 50px adds 50px
  assert.equal(dragWidth(400, 900, 850, 320, 600), 450);
  assert.equal(dragWidth(400, 900, 100, 320, 600), 600);
  assert.equal(dragWidth(400, 900, 1200, 320, 600), 320);
});

test('TitleBar: back, then a level 1 heading set as h5 that wraps, then actions that never shrink', () => {
  const TitleBar = load('titleBar');
  const out = html(h(TitleBar, { title: 'Inbox', id: 'inbox-title', back: h('b', null, 'Back'), actions: h('button', null, 'New') }));
  assert.match(out, /<h1 id="inbox-title" tabindex="-1" class="text-h5 text-fg-primary [^"]*min-w-0[^"]*">Inbox<\/h1>/);
  assert.match(out, /<h1 [^>]*class="[^"]*break-words/);
  const back = out.indexOf('<b>Back</b>');
  const title = out.indexOf('>Inbox</h1>');
  const action = out.indexOf('>New</button>');
  assert.ok(back > 0 && back < title && title < action);
  assert.match(out, /<div class="[^"]*shrink-0[^"]*"><button>New<\/button><\/div>/);
  assert.match(html(h(TitleBar, { title: 'Members', level: 2 })), /<h2 /);
  // With Back: one row from md, Back on its own line above the title below md
  assert.match(out, /^<div class="flex min-w-0 items-center gap-2 flex-wrap md:flex-nowrap"><div class="[^"]*basis-full[^"]*md:basis-auto/);
  assert.match(html(h(TitleBar, { title: 'Inbox' })), /^<div class="flex min-w-0 items-center gap-2">/);
  assert.doesNotMatch(html(h(TitleBar, { title: 'Inbox' })), /shrink-0/);
});

test('TitleBar phoneActions replace the actions below md', () => {
  const TitleBar = load('titleBar');
  const out = html(h(TitleBar, { title: 'Inbox', actions: h('button', null, 'All'), phoneActions: h('button', null, 'Some') }));
  assert.match(out, /<div class="[^"]*hidden md:flex[^"]*"><button>All<\/button><\/div>/);
  assert.match(out, /<div class="[^"]*md:hidden[^"]*"><button>Some<\/button><\/div>/);
  // Without phoneActions the actions show at every width
  assert.doesNotMatch(html(h(TitleBar, { title: 'Inbox', actions: h('button', null, 'All') })), /hidden/);
});

const paneProps = { title: 'Members', onClose() {} };

test('SidePane is an aside named by its title, with a Close button named for it', async () => {
  const SidePane = load('sidePane');
  const out = await htmlWhenReady(h(SidePane, paneProps, h('p', null, 'Body')));
  const aside = out.match(/<aside [^>]*>/)[0];
  const id = aside.match(/aria-labelledby="([^"]+)"/)[1];
  assert.match(out, new RegExp(`<h2 id="${id}" tabindex="-1"[^>]*>Members</h2>`));
  assert.match(out, /<button [^>]*aria-label="Close Members"/);
  assert.match(await htmlWhenReady(h(SidePane, { ...paneProps, closeLabel: 'Hide' }, 'x')), /<button [^>]*aria-label="Hide"/);
  assert.match(out, /<p>Body<\/p>/);
  // 24rem from lg by default; the whole content area below lg
  assert.match(aside, /lg:w-\[24rem\]/);
  assert.match(aside, /w-full/);
  // Not resizable without onWidthChange
  assert.doesNotMatch(out, /separator/);
});

test('SidePane actions sit before Close', async () => {
  const SidePane = load('sidePane');
  const out = await htmlWhenReady(h(SidePane, { ...paneProps, actions: h('button', null, 'Invite') }, 'x'));
  assert.ok(out.indexOf('>Invite</button>') < out.indexOf('aria-label="Close Members"'));
});

test('SidePane with onWidthChange: a labelled vertical separator at its start edge, shown from lg', async () => {
  const SidePane = load('sidePane');
  const out = await htmlWhenReady(h(SidePane, { ...paneProps, width: 400, onWidthChange() {}, minWidth: 320, maxWidth: 640 }, 'x'));
  const sep = out.match(/<div [^>]*role="separator"[^>]*>/)[0];
  assert.match(sep, /aria-orientation="vertical"/);
  assert.match(sep, /aria-valuenow="400"/);
  assert.match(sep, /aria-valuemin="320"/);
  assert.match(sep, /aria-valuemax="640"/);
  assert.match(sep, /aria-label="Resize Members"/);
  assert.match(sep, /tabindex="0"/);
  assert.match(sep, /class="[^"]*hidden lg:block/);
  // The width comes from the prop, clamped
  assert.match(out, /--side-pane-width:400px/);
  assert.match(await htmlWhenReady(h(SidePane, { ...paneProps, width: 900, onWidthChange() {}, maxWidth: 640 }, 'x')), /aria-valuenow="640"/);
});

test('SidePane is a client component and renders on the server without a console.error', async () => {
  const first = fs.readFileSync(path.join(dist, 'components', 'sidePane.jsx'), 'utf8').split('\n')[0];
  assert.match(first, /^['"]use client['"];?$/);
  const SidePane = load('sidePane');
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    await htmlWhenReady(h(SidePane, { ...paneProps, onWidthChange() {}, actions: h('button', null, 'Invite') }, 'x'));
  } finally {
    console.error = original;
  }
  assert.deepEqual(errors, []);
});

const shellProps = { title: 'Inbox', navOpen: false, onNavOpenChange() {}, sidebar: h('nav', { 'aria-label': 'Main' }, 'n') };

test('AppShell: a skip link first, then the sidebar in a 16rem column from md, then main', async () => {
  const AppShell = load('appShell');
  const out = await htmlWhenReady(h(AppShell, shellProps, h('p', null, 'Page')));
  const skip = out.match(/<a href="#([^"]+)"[^>]*>Skip to content<\/a>/);
  assert.ok(skip, 'skip link');
  assert.ok(out.indexOf(skip[0]) < out.indexOf('<nav'), 'skip link comes first');
  assert.match(out, new RegExp(`<main id="${skip[1]}" tabindex="-1"[^>]*><p>Page</p></main>`));
  assert.match(out, /<div class="[^"]*hidden md:flex[^"]*w-\[16rem\][^"]*"><nav aria-label="Main">n<\/nav><\/div>/);
  assert.match(await htmlWhenReady(h(AppShell, { ...shellProps, skipLabel: 'Skip' }, 'x')), />Skip<\/a>/);
});

test('AppShell below md: a top bar with the Menu IconButton and the title; the column hides on request', async () => {
  const AppShell = load('appShell');
  const out = await htmlWhenReady(h(AppShell, shellProps, 'x'));
  const menu = out.match(/<button [^>]*aria-label="Menu"[^>]*>/)[0];
  assert.match(menu, /aria-expanded="false"/);
  assert.match(menu, /aria-controls="[^"]+"/);
  assert.match(out, /<div class="[^"]*md:hidden[^"]*">.*aria-label="Menu".*Inbox<\/h2>/);
  assert.match(await htmlWhenReady(h(AppShell, { ...shellProps, menuLabel: 'Places' }, 'x')), /aria-label="Places"/);
  // sidebarHidden drops the column; the phone menu still has the sidebar
  const hidden = await htmlWhenReady(h(AppShell, { ...shellProps, sidebarHidden: true }, 'x'));
  assert.doesNotMatch(hidden, /w-\[16rem\]/);
  assert.doesNotMatch(hidden, /<nav/);
});

test('AppShell pads its main like a page', async () => {
  const AppShell = load('appShell');
  assert.match(await htmlWhenReady(h(AppShell, shellProps, 'x')), /<main [^>]*class="[^"]*p-xlarge[^"]*md:p-xxlarge[^"]*"/);
});

test('AppShell onSidebarHiddenChange: a hide IconButton at the top of the md column, a show IconButton when hidden; none without it', async () => {
  const AppShell = load('appShell');
  const plain = await htmlWhenReady(h(AppShell, shellProps, 'x'));
  assert.doesNotMatch(plain, /Hide sidebar|Show sidebar/);
  const props = { ...shellProps, onSidebarHiddenChange() {} };
  const shown = await htmlWhenReady(h(AppShell, props, 'x'));
  const column = shown.match(/<div class="[^"]*w-\[16rem\][^"]*">(.*?)<nav/)[1];
  assert.match(column, /aria-label="Hide sidebar"/);
  assert.doesNotMatch(shown, /Show sidebar/);
  const hidden = await htmlWhenReady(h(AppShell, { ...props, sidebarHidden: true }, 'x'));
  assert.match(hidden, /aria-label="Show sidebar"/);
  assert.doesNotMatch(hidden, /Hide sidebar/);
  const named = await htmlWhenReady(h(AppShell, { ...props, hideLabel: 'Hide menu' }, 'x'));
  assert.match(named, /aria-label="Hide menu"/);
  // Open on a phone: the Drawer holds the sidebar and no hide control
  const open = await htmlWhenReady(h(AppShell, { ...props, navOpen: true }, 'x'));
  assert.doesNotMatch(open, /Hide sidebar/);
});

test('MenuItem 2.18.0 output is kept with the new aria-expanded and level props absent; they add only what they say', () => {
  const MenuItem = load('menuItem');
  assert.equal(
    html(h(MenuItem, { label: 'Inbox', href: '/inbox', size: 'small', isSelected: true, 'aria-current': 'page' })),
    "<a aria-current=\"page\" class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/inbox\"><div class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        bg-primary-dark text-primary-contrast\n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body2 text-primary-contrast\">Inbox</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></a>",
  );
  const row = html(h(MenuItem, { label: 'Acme', role: 'button', 'aria-expanded': true }));
  assert.match(row, /role="button"[^>]*aria-expanded="true"/);
  assert.doesNotMatch(html(h(MenuItem, { label: 'Acme' })), /aria-expanded|pl-6/);
  assert.match(html(h(MenuItem, { label: 'Task', level: 2 })), /^<div class="pl-6"><div /);
  assert.match(html(h(MenuItem, { label: 'Task', href: '/t', level: 2 })), /^<div class="pl-6"><a /);
});

test('AppShell with navOpen opens the sidebar in a start Drawer the Menu IconButton controls', async () => {
  const AppShell = load('appShell');
  const out = await htmlWhenReady(h(AppShell, { ...shellProps, navOpen: true }, 'x'));
  const menu = out.match(/<button [^>]*aria-label="Menu"[^>]*>/)[0];
  assert.match(menu, /aria-expanded="true"/);
  const controls = menu.match(/aria-controls="([^"]+)"/)[1];
  const dialog = out.match(/<div [^>]*role="dialog"[^>]*>/)[0];
  assert.match(dialog, new RegExp(`id="${controls}"`));
  assert.match(dialog, /aria-label="Menu"/);
  // The sidebar is mounted once: in the Drawer, not also in the hidden column
  assert.equal((out.match(/<nav aria-label="Main">/g) || []).length, 1);
  assert.doesNotMatch(out, /w-\[16rem\]/);
});

test('AppShell pane: beside main from lg, in place of main below lg', async () => {
  const AppShell = load('appShell');
  const out = await htmlWhenReady(h(AppShell, { ...shellProps, pane: h('aside', null, 'p') }, 'x'));
  assert.match(out, /<main [^>]*class="[^"]*hidden lg:block[^"]*"/);
  assert.match(out, /<aside>p<\/aside>/);
  assert.doesNotMatch(await htmlWhenReady(h(AppShell, shellProps, 'x')), /hidden lg:block/);
});

test('AppShell is a client component and renders on the server without a console.error', async () => {
  const first = fs.readFileSync(path.join(dist, 'components', 'appShell.jsx'), 'utf8').split('\n')[0];
  assert.match(first, /^['"]use client['"];?$/);
  const AppShell = load('appShell');
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    await htmlWhenReady(h(AppShell, { ...shellProps, navOpen: true, pane: h('aside', null, 'p') }, 'x'));
  } finally {
    console.error = original;
  }
  assert.deepEqual(errors, []);
});

// ---- SiteHeader, SiteFooter, OnThisPage, Link announceNewTab, PageShell aside ----

// The output of Link and PageShell as 2.18.0 rendered it: the new props change nothing by default
const Link = load('link');
const PageShell = load('pageShell');
const SiteHeader = load('siteHeader');
const SiteFooter = load('siteFooter');
const OnThisPage = load('onThisPage');
const byteIdentical = [
  ["link internal", () => h(Link,{href:'/a'},'A'), "<a class=\"text-body1 text-info-text hover:underline-offset-[4px] hover:text-info-textHover visited:text-info-textHover underline underline-offset-[2px] decoration-2 cursor-pointer rounded-inline transition-[color,text-underline-offset] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/a\">A</a>"],
  ["link external", () => h(Link,{href:'https://x.com'},'A'), "<a href=\"https://x.com\" class=\"text-body1 text-info-text hover:underline-offset-[4px] hover:text-info-textHover visited:text-info-textHover underline underline-offset-[2px] decoration-2 cursor-pointer rounded-inline transition-[color,text-underline-offset] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" target=\"_blank\" rel=\"noopener noreferrer\">A</a>"],
  ["link new tab", () => h(Link,{href:'/a',openInNewTab:true,size:'body2',color:'error',className:'x'},'A'), "<a href=\"/a\" class=\"text-body2 text-error-text hover:underline-offset-[4px] hover:text-error-textHover visited:text-error-textHover underline underline-offset-[2px] decoration-2 cursor-pointer rounded-inline transition-[color,text-underline-offset] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary x\" target=\"_blank\" rel=\"noopener noreferrer\">A</a>"],
  ["page shell", () => h(PageShell,null,'c'), "<main class=\"min-h-screen \"><div class=\"mx-auto flex w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge max-w-page \">c</div></main>"],
  ["page shell wide", () => h(PageShell,{wide:true,id:'m',className:'k'},'c'), "<main class=\"min-h-screen k\" id=\"m\"><div class=\"mx-auto flex w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge max-w-page 2xl:max-w-page-wide\">c</div></main>"],
  ["page shell fluid", () => h(PageShell,{fluid:true},'c'), "<main class=\"min-h-screen \"><div class=\"mx-auto flex w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge \">c</div></main>"],
];
for (const [name, element, expected] of byteIdentical) {
  test(`${name} renders byte-identical to 2.18.0 by default`, () => {
    assert.equal(html(element()), expected);
  });
}

test('Link announceNewTab adds an icon and hidden words only when it opens a new tab', () => {
  const on = html(h(Link, { href: 'https://x.com', announceNewTab: true }, 'Terms'));
  assert.match(on, />Terms<svg[^>]*lucide-external-link[^>]*aria-hidden="true"[^>]*>.*?<\/svg><span class="sr-only"> \(opens in a new tab\)<\/span><\/a>$/);
  assert.match(on, /target="_blank"/);
  assert.match(html(h(Link, { href: '/a', openInNewTab: true, announceNewTab: true }, 'A')), /\(opens in a new tab\)/);
  // Same tab: nothing added
  assert.equal(html(h(Link, { href: '/a', announceNewTab: true }, 'A')), html(h(Link, { href: '/a' }, 'A')));
});

test('PageShell aside: a 220px sticky column from xl, hidden below; the page column is unchanged', () => {
  const out = html(h(PageShell, { aside: h('nav', null, 'toc'), id: 'main' }, 'c'));
  assert.match(out, /^<main class="min-h-screen \[&amp;_:is\(h2,h3\)\[id\]\]:scroll-mt-\[var\(--os-header-offset,0px\)\] " id="main">/);
  assert.match(out, /<div class="sticky [^"]*hidden [^"]*w-\[220px\][^"]*xl:block"><nav>toc<\/nav><\/div>/);
  assert.match(out, /px-xlarge pb-page pt-giant md:px-xxlarge max-w-page [^"]*">c<\/div>/);
});

const brand = { href: '/', name: 'Acme', src: '/acme.svg', width: 96, height: 28 };
const headerLinks = [
  { label: 'Features', href: '/features', current: true },
  { label: 'Pricing', href: '/pricing' },
];

test('SiteHeader: a sticky header with a skip link first, the brand home, a Main nav and the actions', async () => {
  const out = await htmlWhenReady(
    h(SiteHeader, { brand, links: headerLinks, actions: h('button', null, 'Log In'), phoneAction: h('button', null, 'Sign Up') }),
  );
  assert.match(out, /^<header class="sticky top-0 [^"]*"><a href="#main"[^>]*>Skip to content<\/a>/);
  assert.match(out, /<a href="\/"[^>]*><img src="\/acme.svg" alt="Acme" width="96" height="28"\/><\/a>/);
  const nav = out.match(/<nav aria-label="Main"[^>]*>.*?<\/nav>/)[0];
  assert.match(nav, /<a href="\/features" aria-current="page"[^>]*>Features<\/a>/);
  assert.doesNotMatch(nav, /<a href="\/pricing"[^>]*aria-current/);
  const menu = out.match(/<button [^>]*aria-label="Menu"[^>]*>/)[0];
  assert.match(menu, /aria-expanded="false"/);
  assert.match(menu, /aria-controls="[^"]+"/);
  assert.match(out, /class="[^"]*hidden[^"]*md:flex"><button>Log In<\/button>/);
  // The main action is last in the bar at every width: after the actions, not hidden from md
  assert.match(out, /<div class="ml-auto flex[^"]*"><div class="hidden [^"]*md:flex"><button>Log In<\/button><\/div><button>Sign Up<\/button><\/div><\/div><\/header>$/);
  assert.equal((out.match(/<nav /g) || []).length, 1);
  assert.doesNotMatch(out, /role="dialog"/);
});

const headerFull = () => h(SiteHeader, { brand, links: headerLinks, actions: h('button', null, 'Log In'), phoneAction: h('button', null, 'Sign Up') });
test('SiteHeader renders byte-identical to before `nav` by default', async () => {
  assert.equal(await htmlWhenReady(headerFull()), "<header class=\"sticky top-0 z-10 border-b border-misc-divider bg-background-default\"><a href=\"#main\" class=\"sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[var(--os-z-tooltip)] focus:rounded-control focus:bg-background-elevated focus:px-3 focus:py-2 focus:text-body2 focus:text-fg-primary focus:shadow-overlay focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Skip to content</a><div class=\"mx-auto flex w-full max-w-page-wide items-center gap-2 py-2 pl-2 pr-4 md:gap-4 md:px-xxlarge\"><div class=\"shrink-0 md:hidden\"><button aria-expanded=\"false\" aria-controls=\":R0:\" type=\"button\" class=\"p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Menu\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-menu size-6\" aria-hidden=\"true\"><path d=\"M4 5h16\"></path><path d=\"M4 12h16\"></path><path d=\"M4 19h16\"></path></svg></button></div><a href=\"/\" class=\"flex shrink-0 items-center rounded-control text-subtitle1 text-fg-primary no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><img src=\"/acme.svg\" alt=\"Acme\" width=\"96\" height=\"28\"/></a><nav aria-label=\"Main\" class=\"hidden min-w-0 flex-1 md:block\"><ul class=\"m-0 flex list-none p-0 flex-wrap items-center gap-x-1 gap-y-0.5\"><li><a href=\"/features\" aria-current=\"page\" class=\"block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 px-2 py-1.5 text-body2 bg-background-accent100 text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Features</a></li><li><a href=\"/pricing\" class=\"block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 px-2 py-1.5 text-body2 text-fg-secondary hover:text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Pricing</a></li></ul></nav><div class=\"ml-auto flex shrink-0 items-center gap-2\"><div class=\"hidden items-center gap-2 md:flex\"><button>Log In</button></div><button>Sign Up</button></div></div></header>");
});

test('SiteHeader nav: a second row inside the bar; with no links and no actions there is no Menu, Main nav or Drawer', async () => {
  const withNav = await htmlWhenReady(h(SiteHeader, { brand, links: headerLinks, nav: h('div', { id: 'tabs' }, 't') }));
  assert.match(withNav, /<div id="tabs">t<\/div><\/div><\/header>$/);
  const bare = await htmlWhenReady(h(SiteHeader, { brand, links: [], phoneAction: h('button', null, 'Search'), nav: h('div', { id: 'tabs' }, 't') }));
  assert.doesNotMatch(bare, /aria-label="Menu"/);
  assert.doesNotMatch(bare, /<nav aria-label="Main"/);
  assert.match(bare, /<button>Search<\/button>/);
  assert.match(bare, /<div id="tabs">/);
  // Below md the bar starts 8px in for the Menu IconButton, which has its own padding. With no Menu the brand starts 16px in.
  assert.match(withNav, /py-2 pl-2 pr-4 md:gap-4 md:px-xxlarge/);
  assert.match(bare, /py-2 pl-4 pr-4 md:gap-4 md:px-xxlarge/);
  // Actions alone still get a Menu
  assert.match(await htmlWhenReady(h(SiteHeader, { brand, links: [], actions: h('button', null, 'Log In') })), /aria-label="Menu"/);
});

// SiteHeader as 2.21.0 rendered it: the Links story's props, and a docs bar with `nav` tabs and a `phoneAction` only
const storyLogo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='28' viewBox='0 0 96 28'%3E%3Crect width='28' height='28' rx='7' fill='%23336' /%3E%3Ctext x='36' y='21' font-family='sans-serif' font-size='18' font-weight='700' fill='%23336'%3EAcme%3C/text%3E%3C/svg%3E";
const storyBrand = { href: '/', name: 'Acme', src: storyLogo, width: 96, height: 28 };
const storyLinks = [
  { label: 'Features', href: '#features', current: true },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Documentation', href: '#documentation' },
  { label: 'Changelog', href: '#changelog' },
  { label: 'Company', href: '#company' },
];
const storyActions = () => h(Button, { size: 'medium', type: 'tertiary', state: 'enabled', label: 'Log In', href: '#log-in' });
const storyPhoneAction = () => h(Button, { size: 'medium', type: 'primary', state: 'enabled', label: 'Sign Up', href: '#sign-up' });
const storyTabs = () => {
  const TabsContainer = load('tabsContainer');
  const Tab = load('tab');
  return h(TabsContainer, { fill: true }, h(Tab, { label: 'Guides', href: '/guides', isSelected: true, onClickTab() {} }), h(Tab, { label: 'API', href: '/api', isSelected: false, onClickTab() {} }));
};
// The markup of 2.21.0, but for one class: since 2.47.2 a bar with no Menu starts with `pl-4`, not `pl-2`.
const siteHeader221 = {
  links: "<header class=\"sticky top-0 z-10 border-b border-misc-divider bg-background-default\"><a href=\"#main\" class=\"sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[var(--os-z-tooltip)] focus:rounded-control focus:bg-background-elevated focus:px-3 focus:py-2 focus:text-body2 focus:text-fg-primary focus:shadow-overlay focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Skip to content</a><div class=\"mx-auto flex w-full max-w-page-wide items-center gap-2 py-2 pl-2 pr-4 md:gap-4 md:px-xxlarge\"><div class=\"shrink-0 md:hidden\"><button aria-expanded=\"false\" aria-controls=\":R0:\" type=\"button\" class=\"p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Menu\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-menu size-6\" aria-hidden=\"true\"><path d=\"M4 5h16\"></path><path d=\"M4 12h16\"></path><path d=\"M4 19h16\"></path></svg></button></div><a href=\"/\" class=\"flex shrink-0 items-center rounded-control text-subtitle1 text-fg-primary no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><img src=\"data:image/svg+xml,%3Csvg xmlns=&#x27;http://www.w3.org/2000/svg&#x27; width=&#x27;96&#x27; height=&#x27;28&#x27; viewBox=&#x27;0 0 96 28&#x27;%3E%3Crect width=&#x27;28&#x27; height=&#x27;28&#x27; rx=&#x27;7&#x27; fill=&#x27;%23336&#x27; /%3E%3Ctext x=&#x27;36&#x27; y=&#x27;21&#x27; font-family=&#x27;sans-serif&#x27; font-size=&#x27;18&#x27; font-weight=&#x27;700&#x27; fill=&#x27;%23336&#x27;%3EAcme%3C/text%3E%3C/svg%3E\" alt=\"Acme\" width=\"96\" height=\"28\"/></a><nav aria-label=\"Main\" class=\"hidden min-w-0 flex-1 md:block\"><ul class=\"m-0 flex list-none p-0 flex-wrap items-center gap-x-1 gap-y-0.5\"><li><a href=\"#features\" aria-current=\"page\" class=\"block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 px-2 py-1.5 text-body2 bg-background-accent100 text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Features</a></li><li><a href=\"#pricing\" class=\"block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 px-2 py-1.5 text-body2 text-fg-secondary hover:text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Pricing</a></li><li><a href=\"#documentation\" class=\"block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 px-2 py-1.5 text-body2 text-fg-secondary hover:text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Documentation</a></li><li><a href=\"#changelog\" class=\"block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 px-2 py-1.5 text-body2 text-fg-secondary hover:text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Changelog</a></li><li><a href=\"#company\" class=\"block whitespace-nowrap rounded-control no-underline hover:bg-background-accent200 px-2 py-1.5 text-body2 text-fg-secondary hover:text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Company</a></li></ul></nav><div class=\"ml-auto flex shrink-0 items-center gap-2\"><div class=\"hidden items-center gap-2 md:flex\"><a class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none [:where(&amp;)]:w-fit\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body1 py-1 px-2 gap-1\n    \n    bg-background-accent100 text-fg-primary cursor-pointer hover:bg-background-accent200\n    \n    \n    \n  \" data-os-press=\"lean\" href=\"#log-in\"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Log In</span></div></div></a></div><a class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none [:where(&amp;)]:w-fit\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body1 py-1 px-2 gap-1\n    \n    bg-accent-main text-accent-contrast cursor-pointer hover:bg-accent-dark\n    \n    \n    \n  \" data-os-press=\"lean\" href=\"#sign-up\"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Sign Up</span></div></div></a></div></div></header>",
  sections: "<header class=\"sticky top-0 z-10 border-b border-misc-divider bg-background-default\"><a href=\"#main\" class=\"sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[var(--os-z-tooltip)] focus:rounded-control focus:bg-background-elevated focus:px-3 focus:py-2 focus:text-body2 focus:text-fg-primary focus:shadow-overlay focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\">Skip to content</a><div class=\"mx-auto flex w-full max-w-page-wide items-center gap-2 py-2 pl-4 pr-4 md:gap-4 md:px-xxlarge\"><a href=\"/\" class=\"flex shrink-0 items-center rounded-control text-subtitle1 text-fg-primary no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><img src=\"data:image/svg+xml,%3Csvg xmlns=&#x27;http://www.w3.org/2000/svg&#x27; width=&#x27;96&#x27; height=&#x27;28&#x27; viewBox=&#x27;0 0 96 28&#x27;%3E%3Crect width=&#x27;28&#x27; height=&#x27;28&#x27; rx=&#x27;7&#x27; fill=&#x27;%23336&#x27; /%3E%3Ctext x=&#x27;36&#x27; y=&#x27;21&#x27; font-family=&#x27;sans-serif&#x27; font-size=&#x27;18&#x27; font-weight=&#x27;700&#x27; fill=&#x27;%23336&#x27;%3EAcme%3C/text%3E%3C/svg%3E\" alt=\"Acme\" width=\"96\" height=\"28\"/></a><div class=\"ml-auto flex shrink-0 items-center gap-2\"><a class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none [:where(&amp;)]:w-fit\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body1 py-1 px-2 gap-1\n    \n    bg-accent-main text-accent-contrast cursor-pointer hover:bg-accent-dark\n    \n    \n    \n  \" data-os-press=\"lean\" href=\"#sign-up\"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Sign Up</span></div></div></a></div></div><div class=\"mx-auto w-full max-w-page-wide px-4 pb-2 md:px-xxlarge\"><div role=\"tablist\" class=\"\n          relative flex gap-0.5 p-1 rounded-container overflow-x-auto w-full\n          bg-background-accent100\n        \" style=\"scrollbar-width:none;-ms-overflow-style:none\"><div data-tab-selected=\"true\" role=\"tab\" aria-selected=\"true\" tabindex=\"0\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer flex-1 justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-primary-contrast\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">Guides</span></div></div><div data-tab-selected=\"false\" role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer flex-1 justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-fg-primary hover:bg-background-accent200\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">API</span></div></div></div></div></header>",
};
test('SiteHeader renders as on 2.21.0 without sectionLinks', async () => {
  assert.equal(await htmlWhenReady(h(SiteHeader, { brand: storyBrand, links: storyLinks, actions: storyActions(), phoneAction: storyPhoneAction() })), siteHeader221.links);
  assert.equal(await htmlWhenReady(h(SiteHeader, { brand: storyBrand, links: [], nav: storyTabs(), phoneAction: storyPhoneAction() })), siteHeader221.sections);
});

const componentsSection = {
  title: 'Components',
  links: [
    { label: 'Button', href: '/components/button' },
    { label: 'Tag', href: '/components/tag', current: true },
    { label: 'Tooltip', href: '/components/tooltip' },
  ],
};
test('SiteHeader with links and sectionLinks renders the bar byte-identical to 2.21.0', async () => {
  assert.equal(
    await htmlWhenReady(h(SiteHeader, { brand: storyBrand, links: storyLinks, actions: storyActions(), phoneAction: storyPhoneAction(), sectionLinks: componentsSection })),
    siteHeader221.links,
  );
});

test('SiteHeader with an empty sectionLinks renders as without it', async () => {
  const props = { brand: storyBrand, links: [], actions: storyActions(), phoneAction: storyPhoneAction() };
  const empty = { title: 'Components', links: [] };
  assert.equal(await htmlWhenReady(h(SiteHeader, { ...props, sectionLinks: empty })), await htmlWhenReady(h(SiteHeader, props)));
  // With nothing else for the menu to hold, an empty section gives no Menu
  assert.equal(
    await htmlWhenReady(h(SiteHeader, { brand: storyBrand, links: [], nav: storyTabs(), phoneAction: storyPhoneAction(), sectionLinks: empty })),
    siteHeader221.sections,
  );
});

test('SiteHeader with no links and only sectionLinks: the bar is the 2.21.0 bar plus the md:hidden Menu', async () => {
  const out = await htmlWhenReady(h(SiteHeader, { brand: storyBrand, links: [], nav: storyTabs(), phoneAction: storyPhoneAction(), sectionLinks: componentsSection }));
  assert.match(out, /<div class="shrink-0 md:hidden"><button [^>]*aria-label="Menu"/);
  // With the Menu the bar starts 8px in (`pl-2`); the bar it is compared with has no Menu and starts 16px in (`pl-4`)
  assert.equal(out.replace(/<div class="shrink-0 md:hidden">.*?<\/button><\/div>/, '').replace('py-2 pl-2 pr-4', 'py-2 pl-4 pr-4'), siteHeader221.sections);
});

test('SiteHeader with only sectionLinks has a Menu IconButton below md', async () => {
  const sectionLinks = {
    title: 'Components',
    links: [
      { label: 'Button', href: '/components/button' },
      { label: 'Tag', href: '/components/tag', current: true },
      { label: 'Tooltip', href: '/components/tooltip' },
    ],
  };
  const out = await htmlWhenReady(h(SiteHeader, { brand, links: [], sectionLinks }));
  assert.match(out, /<div class="shrink-0 md:hidden"><button [^>]*aria-label="Menu"/);
  // The bar never holds the section's pages: they are only in the Drawer
  assert.doesNotMatch(out, /\/components\/(button|tag|tooltip)/);
  assert.doesNotMatch(out, />Components</);
  assert.doesNotMatch(out, /<nav /);
});

test('SiteHeader: names and skip target can change; the brand without a logo is its name', async () => {
  const out = await htmlWhenReady(
    h(SiteHeader, { brand: { href: '/', name: 'Acme' }, links: headerLinks, menuLabel: 'Pages', skipLabel: 'Jump', mainId: 'page' }),
  );
  assert.match(out, /<a href="#page"[^>]*>Jump<\/a>/);
  assert.match(out, /aria-label="Pages"/);
  assert.match(out, />Acme<\/a>/);
  assert.doesNotMatch(out, /<img/);
});

test('SiteBrandLink is internal: neither siteHeader nor siteFooter exports it', () => {
  assert.equal(require(path.join(dist, 'components', 'siteHeader.jsx')).SiteBrandLink, undefined);
  assert.equal(require(path.join(dist, 'components', 'siteFooter.jsx')).SiteBrandLink, undefined);
});

test('SiteFooter: a Footer nav, columns two across and up to four from md, and a legal line', async () => {
  const column = (title) => ({ title, links: [{ label: `${title} one`, href: '/one' }, { label: 'Status', href: 'https://s.example.com', external: true }] });
  const out = await htmlWhenReady(
    h(SiteFooter, { brand, columns: [column('Product'), column('Company'), column('Legal')], legal: '© 2026 Acme' }),
  );
  assert.match(out, /^<footer /);
  assert.match(out, /<nav aria-label="Footer"/);
  assert.match(out, /class="grid grid-cols-2 [^"]*md:grid-cols-3"/);
  assert.match(out, /<p [^>]*>Product<\/p><ul aria-labelledby="([^"]+)"/);
  assert.match(out, /Status<svg[^>]*lucide-external-link[^>]*>.*?<\/svg><span class="sr-only"> \(opens in a new tab\)<\/span>/);
  assert.match(out, /<p class="[^"]*text-caption[^"]*">© 2026 Acme<\/p><\/div><\/footer>$/);
  assert.match(await htmlWhenReady(h(SiteFooter, { columns: [column('A'), column('B'), column('C'), column('D'), column('E')] })), /md:grid-cols-4/);
});

test('SiteFooter: links alone are one row that wraps; an external link is not announced when it is not external', async () => {
  const out = await htmlWhenReady(
    h(SiteFooter, { links: [{ label: 'Privacy', href: '/privacy' }, { label: 'Terms', href: '/terms', external: true }] }),
  );
  assert.match(out, /<ul class="[^"]*flex-wrap[^"]*">/);
  assert.doesNotMatch(out, /grid-cols/);
  assert.equal((out.match(/opens in a new tab/g) || []).length, 1);
  assert.doesNotMatch(out, /<img|<nav aria-label="Footer"[^>]*><\/nav>/);
});

const spyItems = [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two', level: 3 }, { id: 'three', label: 'Three' }];

test('OnThisPage: a nav of #id links, the first current before any scroll, level 3 indented', async () => {
  const out = await htmlWhenReady(h(OnThisPage, { items: spyItems }));
  assert.match(out, /^<nav aria-label="On this page"/);
  assert.match(out, /<a href="#one" aria-current="location" data-tab-selected="true"/);
  assert.equal((out.match(/aria-current="location"/g) || []).length, 1);
  assert.match(out, /<a href="#two"[^>]*class="[^"]*pl-6/);
  assert.match(out, /<a href="#three"[^>]*class="[^"]*pl-3/);
  assert.match(await htmlWhenReady(h(OnThisPage, { items: spyItems, 'aria-label': 'Contents' })), /aria-label="Contents"/);
});

test('OnThisPage: fewer than two items render nothing', async () => {
  assert.equal(await htmlWhenReady(h(OnThisPage, { items: [] })), '');
  assert.equal(await htmlWhenReady(h(OnThisPage, { items: [spyItems[0]] })), '');
});

test('SiteHeader, SiteFooter and OnThisPage are client components and render on the server without a console.error', async () => {
  for (const name of ['siteHeader', 'siteFooter', 'onThisPage']) {
    const first = fs.readFileSync(path.join(dist, 'components', `${name}.jsx`), 'utf8').split('\n')[0];
    assert.match(first, /^['"]use client['"];?$/, name);
  }
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    await htmlWhenReady(h(SiteHeader, { brand, links: headerLinks, actions: h('button', null, 'x'), phoneAction: h('button', null, 'y') }));
    await htmlWhenReady(h(SiteFooter, { brand, columns: [{ title: 'A', links: [{ label: 'B', href: '/b', external: true }] }], links: [{ label: 'C', href: '/c' }], legal: 'x' }));
    await htmlWhenReady(h(OnThisPage, { items: spyItems }));
    await htmlWhenReady(h(PageShell, { aside: h(OnThisPage, { items: spyItems }) }, 'x'));
  } finally {
    console.error = original;
  }
  assert.deepEqual(errors, []);
});

test('Drawer closeFrom is off by default and renders the same; the prop only adds an effect', async () => {
  const Drawer = load('drawer');
  const a = await htmlWhenReady(h(Drawer, { isOpen: true, onClose() {}, 'aria-label': 'Menu' }, 'c'));
  const b = await htmlWhenReady(h(Drawer, { isOpen: true, onClose() {}, 'aria-label': 'Menu', closeFrom: 'md' }, 'c'));
  assert.equal(a, b);
});

// Batch 6: Progress, Skeleton and number formatting
const fmt = require(path.join(dist, 'components', 'formatNumber.js'));
const Progress = load('progress');
const Skeleton = load('skeleton');

test('formatCount is exact, and compact from 10,000 with one decimal and K M B T', () => {
  assert.equal(fmt.formatCount(1240), '1,240');
  assert.equal(fmt.formatCount(1234567), '1,234,567');
  assert.equal(fmt.formatCount(1240, { compact: true }), '1,240');
  assert.equal(fmt.formatCount(9999, { compact: true }), '9,999');
  assert.equal(fmt.formatCount(10000, { compact: true }), '10K');
  assert.equal(fmt.formatCount(12400, { compact: true }), '12.4K');
  assert.equal(fmt.formatCount(1234567, { compact: true }), '1.2M');
  assert.equal(fmt.formatCount(10e9, { compact: true }), '10B');
  assert.equal(fmt.formatCount(3.5e12, { compact: true }), '3.5T');
  assert.equal(fmt.formatCount(0), '0');
});

test('formatMoney has two decimals, < $0.01 for a part of a cent, and a compact form', () => {
  assert.equal(fmt.formatMoney(1240), '$1,240.00');
  assert.equal(fmt.formatMoney(0), '$0.00');
  assert.equal(fmt.formatMoney(0.004), '< $0.01');
  assert.equal(fmt.formatMoney(0.01), '$0.01');
  assert.equal(fmt.formatMoney(9999999), '$9,999,999.00');
  assert.equal(fmt.formatMoney(9999999, { compact: true }), '$10M');
  assert.equal(fmt.formatMoney(12400, { compact: true }), '$12.4K');
  assert.equal(fmt.formatMoney(1240, { compact: true }), '$1,240.00');
  assert.equal(fmt.formatMoney(12.5, { currency: 'EUR' }), '€12.50');
});

test('formatPercent is whole numbers, and < 1% for a small non-zero share', () => {
  assert.equal(fmt.formatPercent(0.124), '12%');
  assert.equal(fmt.formatPercent(1), '100%');
  assert.equal(fmt.formatPercent(0), '0%');
  assert.equal(fmt.formatPercent(0.003), '< 1%');
  assert.equal(fmt.formatPercent(0.005), '1%');
});

test('formatBytes uses 1024', () => {
  assert.equal(fmt.formatBytes(0), '0 B');
  assert.equal(fmt.formatBytes(512), '512 B');
  assert.equal(fmt.formatBytes(1536), '1.5 KB');
  assert.equal(fmt.formatBytes(1024 * 340), '340 KB');
  assert.equal(fmt.formatBytes(1024 * 1024 * 25), '25 MB');
  assert.equal(fmt.formatBytes(1.2 * 1024 ** 3), '1.2 GB');
  assert.equal(fmt.formatBytes(1000), '1,000 B');
  assert.equal(fmt.formatBytes(1024 * 1023.99), '1 MB');
});

test('formatDuration reads in ms, s and min', () => {
  assert.equal(fmt.formatDuration(340), '340 ms');
  assert.equal(fmt.formatDuration(1200), '1.2 s');
  assert.equal(fmt.formatDuration(2000), '2 s');
  assert.equal(fmt.formatDuration(250000), '4 min 10 s');
  assert.equal(fmt.formatDuration(240000), '4 min');
  assert.equal(fmt.formatDuration(3900000), '1 h 5 min');
  assert.equal(fmt.formatDuration(999.7), '1 s');
});

test('formatChange gives a direction and the words', () => {
  assert.deepEqual(fmt.formatChange(112, 100, 'week'), { direction: 'up', text: 'Up 12% from last week' });
  assert.deepEqual(fmt.formatChange(95, 100, 'month'), { direction: 'down', text: 'Down 5% from last month' });
  assert.deepEqual(fmt.formatChange(100, 100, 'week'), { direction: 'same', text: 'No change from last week' });
  assert.deepEqual(fmt.formatChange(40, 0, 'week'), { direction: 'new', text: 'New this week' });
  assert.deepEqual(fmt.formatChange(0, 0, 'week'), { direction: 'same', text: 'No change from last week' });
  assert.deepEqual(fmt.formatChange(40, undefined, 'week'), { direction: null, text: '' });
  assert.deepEqual(fmt.formatChange(40, null, 'week'), { direction: null, text: '' });
  assert.equal(fmt.formatChange(1001, 1000, 'week').text, 'Up < 1% from last week');
});

test('Progress is a meter with its value, limit, words and a name from the visible label', () => {
  const half = html(h(Progress, { id: 'p', label: 'Responses', value: 500, max: 1000, unit: 'responses' }));
  assert.match(half, /role="meter"/);
  assert.match(half, /aria-labelledby="p-label"/);
  assert.match(half, /id="p-label"[^>]*>Responses</);
  assert.match(half, /aria-valuemin="0"/);
  assert.match(half, /aria-valuenow="500"/);
  assert.match(half, /aria-valuemax="1000"/);
  assert.match(half, /aria-valuetext="500 of 1,000 responses"/);
  assert.match(half, /width:50%/);
  assert.match(half, /bg-accent-main/);
  assert.doesNotMatch(half, /Almost at the limit|Limit reached/);
});

test('Progress at 85% warns in words, at 124% fills, clamps and says the limit is reached', () => {
  const warn = html(h(Progress, { id: 'p', label: 'Seats', value: 85, max: 100, unit: 'seats' }));
  assert.match(warn, /bg-warning-fill/);
  assert.match(warn, />Almost at the limit</);
  assert.match(warn, /aria-valuetext="85 of 100 seats, almost at the limit"/);
  const over = html(h(Progress, { id: 'p', label: 'Responses', value: 1240, max: 1000, unit: 'responses' }));
  assert.match(over, /aria-valuenow="1000"/);
  assert.match(over, /aria-valuemax="1000"/);
  assert.match(over, /aria-valuetext="1,240 of 1,000 responses, over the limit"/);
  assert.match(over, /width:100%/);
  assert.match(over, /bg-error-main/);
  assert.match(over, />Limit reached</);
  assert.match(over, />1,240 of 1,000 responses</);
  assert.match(html(h(Progress, { id: 'p', label: 'R', value: 1000, max: 1000 })), /, at the limit"/);
});

const progress224 = {
  half: '<div id="p" role="meter" aria-labelledby="p-label" aria-valuemin="0" aria-valuenow="50" aria-valuemax="100" aria-valuetext="50 of 100 seats" class="w-full"><div class="flex items-baseline justify-between gap-2 text-body2"><span id="p-label" class="text-fg-primary">Seats</span><span class="text-fg-secondary">50 of 100 seats</span></div><div class="mt-1 w-full overflow-hidden rounded-full bg-fg-primary/10 h-[6px]"><div class="h-full rounded-full bg-accent-main transition-[width] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none" style="width:50%"></div></div></div>',
  warn: '<div id="p" role="meter" aria-labelledby="p-label" aria-valuemin="0" aria-valuenow="85" aria-valuemax="100" aria-valuetext="85 of 100 seats, almost at the limit" class="w-full"><div class="flex items-baseline justify-between gap-2 text-body2"><span id="p-label" class="text-fg-primary">Seats</span><span class="text-fg-secondary">85 of 100 seats<span class="ml-1 text-warning-text">Almost at the limit</span></span></div><div class="mt-1 w-full overflow-hidden rounded-full bg-fg-primary/10 h-[6px]"><div class="h-full rounded-full bg-warning-main transition-[width] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none" style="width:85%"></div></div></div>',
  full: '<div id="p" role="meter" aria-labelledby="p-label" aria-valuemin="0" aria-valuenow="100" aria-valuemax="100" aria-valuetext="100 of 100 seats, at the limit" class="w-full"><div class="flex items-baseline justify-between gap-2 text-body2"><span id="p-label" class="text-fg-primary">Seats</span><span class="text-fg-secondary">100 of 100 seats<span class="ml-1 text-error-text">Limit reached</span></span></div><div class="mt-1 w-full overflow-hidden rounded-full bg-fg-primary/10 h-[6px]"><div class="h-full rounded-full bg-error-main transition-[width] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none" style="width:100%"></div></div></div>',
  share: '<div id="p" role="meter" aria-labelledby="p-label" aria-valuemin="0" aria-valuenow="85" aria-valuemax="100" aria-valuetext="85%, 85" class="w-full"><div class="flex items-baseline justify-between gap-2 text-body2"><span id="p-label" class="text-fg-primary">Seats</span><span class="text-fg-secondary">85%, 85</span></div><div class="mt-1 w-full overflow-hidden rounded-full bg-fg-primary/10 h-[6px]"><div class="h-full rounded-full bg-accent-main transition-[width] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none" style="width:85%"></div></div></div>',
};

test('Progress renders as on 2.24.0 except the warning bar', () => {
  assert.equal(html(h(Progress, { id: 'p', label: 'Seats', value: 50, max: 100, unit: 'seats' })), progress224.half);
  assert.equal(html(h(Progress, { id: 'p', label: 'Seats', value: 85, max: 100, unit: 'seats' })).replace('bg-warning-fill', 'bg-warning-main'), progress224.warn);
  assert.equal(html(h(Progress, { id: 'p', label: 'Seats', value: 100, max: 100, unit: 'seats' })), progress224.full);
  assert.equal(html(h(Progress, { id: 'p', label: 'Seats', value: 85, max: 100, kind: 'share' })), progress224.share);
});

test('the Progress warning bar is warning.fill', () => {
  const warn = html(h(Progress, { id: 'p', label: 'Seats', value: 85, max: 100 }));
  assert.match(warn, /bg-warning-fill/);
  assert.doesNotMatch(warn, /bg-warning-main/);
});

test('Progress with no limit is text only, with no meter role', () => {
  const none = html(h(Progress, { id: 'p', label: 'Responses', value: 340, max: null, unit: 'responses' }));
  assert.doesNotMatch(none, /role=|aria-value/);
  assert.match(none, />Responses</);
  assert.match(none, />340 responses, no limit</);
});

test('Progress takes its own words, a size, hideLabel and aria-describedby', () => {
  const m = html(h(Progress, { id: 'p', label: 'Storage', value: 3, max: 10, valueText: '3 GB of 10 GB', size: 'small', hideLabel: true, 'aria-describedby': 'note' }));
  assert.match(m, /aria-valuetext="3 GB of 10 GB"/);
  assert.match(m, /aria-describedby="note"/);
  assert.match(m, /\bh-1\b/);
  assert.match(m, /sr-only/);
  assert.match(m, /aria-labelledby="p-label"/);
  assert.match(html(h(Progress, { id: 'p', label: 'S', value: 3, max: 10 })), /h-\[6px\]/);
  const bar = m.match(/<div class="h-full[^"]*"/)[0];
  assert.match(bar, /motion-reduce:transition-none/);
});

test('Skeleton is hidden from the tree, and a label adds one status', () => {
  const plain = html(h(Skeleton, {}));
  assert.match(plain, /aria-hidden="true"/);
  assert.doesNotMatch(plain, /role=/);
  assert.match(plain, /motion-reduce:animate-none/);
  assert.match(plain, /w-full/);
  const named = html(h(Skeleton, { label: 'Loading invoices' }));
  assert.match(named, /<span role="status" class="sr-only">Loading invoices<\/span>/);
  assert.equal((named.match(/aria-hidden="true"/g) || []).length, 1);
});

test('Skeleton shapes: lines with a shorter last, blocks by height, a 28px circle, and widths', () => {
  const lines = html(h(Skeleton, { lines: 3 }));
  assert.equal((lines.match(/h-4/g) || []).length, 3);
  assert.equal((lines.match(/w-3\/4/g) || []).length, 1);
  assert.ok(lines.lastIndexOf('w-3/4') > lines.lastIndexOf('w-full'));
  assert.match(html(h(Skeleton, { variant: 'block', height: 'small' })), /h-6/);
  assert.match(html(h(Skeleton, { variant: 'block' })), /h-12/);
  assert.match(html(h(Skeleton, { variant: 'block', height: 'large' })), /h-\[120px\]/);
  assert.match(html(h(Skeleton, { variant: 'circle' })), /h-7 w-7[^"]*rounded-full/);
  for (const [width, cls] of [['large', 'w-3/4'], ['medium', 'w-1/2'], ['small', 'w-1/4']]) {
    assert.match(html(h(Skeleton, { width })), new RegExp(cls.replace('/', '\\/')));
  }
});

test('formatNumber is exported by an exact path, and the progress and skeleton parts by the index', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(dist, '..', 'package.json'), 'utf8'));
  assert.equal(pkg.exports['./components/formatNumber'].default, './dist/components/formatNumber.js');
  assert.ok(fs.existsSync(path.join(dist, 'components', 'formatNumber.js')));
  const index = fs.readFileSync(path.join(dist, 'index.js'), 'utf8');
  for (const part of ['progress', 'skeleton', 'formatNumber']) assert.match(index, new RegExp(`components/${part}`));
  assert.equal(fs.readFileSync(path.join(dist, 'components', 'progress.jsx'), 'utf8').split('\n')[0], "'use client';");
});

test('Progress: the visible value text is not hidden, and the meter holds the row and the bar', () => {
  const m = html(h(Progress, { id: 'p', label: 'Seats', value: 85, max: 100, unit: 'seats' }));
  assert.match(m, /^<div id="p" role="meter"/);
  assert.doesNotMatch(m, /aria-hidden/);
  assert.match(m, /<span class="text-fg-secondary">85 of 100 seats</);
  assert.ok(m.indexOf('>Seats<') > m.indexOf('role="meter"'));
  // exactly at warnAt warns
  assert.match(html(h(Progress, { id: 'p', label: 'S', value: 80, max: 100 })), /bg-warning-fill/);
  assert.match(html(h(Progress, { id: 'p', label: 'S', value: 79, max: 100 })), /bg-accent-main/);
  assert.match(html(h(Progress, { id: 'p', label: 'S', value: 5, max: 10, warnAt: 0.5 })), /bg-warning-fill/);
  // no limit: no meter, so aria-describedby is not set on a plain div
  assert.doesNotMatch(html(h(Progress, { id: 'p', label: 'S', value: 5, max: null, 'aria-describedby': 'x' })), /aria-describedby/);
});

test('Skeleton text lines sit in 24px slots', () => {
  const one = html(h(Skeleton, {}));
  assert.match(one, /h-6[^"]*items-center/);
  const three = html(h(Skeleton, { lines: 3 }));
  assert.equal((three.match(/h-6/g) || []).length, 3);
  assert.doesNotMatch(three, /gap-1/);
});

test('formatChange words a day as yesterday and today', () => {
  assert.equal(fmt.formatChange(125, 100, 'day').text, 'Up 25% from yesterday');
  assert.equal(fmt.formatChange(75, 100, 'day').text, 'Down 25% from yesterday');
  assert.equal(fmt.formatChange(5, 5, 'day').text, 'No change from yesterday');
  assert.equal(fmt.formatChange(5, 0, 'day').text, 'New today');
});

test('small negatives keep their sign, and a share that is not full never reads 100%', () => {
  assert.equal(fmt.formatMoney(-0.004), '> -$0.01');
  assert.equal(fmt.formatMoney(-5), '-$5.00');
  assert.equal(fmt.formatPercent(-0.003), '> -1%');
  assert.equal(fmt.formatPercent(0.995), '99%');
  assert.equal(fmt.formatPercent(0.9999), '99%');
  assert.equal(fmt.formatPercent(1), '100%');
  assert.equal(fmt.formatPercent(1.2), '120%');
  assert.equal(fmt.formatPercent(-0.995), '-99%');
  assert.equal(fmt.formatPercent(0.994), '99%');
  assert.equal(fmt.formatPercent(0.01), '1%');
});

test('every formatter gives an en dash for NaN and Infinity', () => {
  for (const bad of [NaN, Infinity, -Infinity]) {
    assert.equal(fmt.formatCount(bad), '–');
    assert.equal(fmt.formatCount(bad, { compact: true }), '–');
    assert.equal(fmt.formatMoney(bad), '–');
    assert.equal(fmt.formatPercent(bad), '–');
    assert.equal(fmt.formatBytes(bad), '–');
    assert.equal(fmt.formatDuration(bad), '–');
    assert.deepEqual(fmt.formatChange(bad, 1, 'week'), { direction: null, text: '' });
    assert.deepEqual(fmt.formatChange(1, bad, 'week'), { direction: null, text: '' });
  }
});

test('formatBytes at its edges', () => {
  assert.equal(fmt.formatBytes(1023), '1,023 B');
  assert.equal(fmt.formatBytes(1024), '1 KB');
  assert.equal(fmt.formatBytes(9.94 * 1024), '9.9 KB');
  assert.equal(fmt.formatBytes(9.96 * 1024), '10 KB');
  assert.equal(fmt.formatBytes(10 * 1024), '10 KB');
  assert.equal(fmt.formatBytes(-1536), '-1.5 KB');
  assert.equal(fmt.formatBytes(-512), '-512 B');
});

test('formatters never print a negative zero', () => {
  assert.equal(fmt.formatCount(-0), '0');
  assert.equal(fmt.formatCount(-0, { compact: true }), '0');
  assert.equal(fmt.formatMoney(-0), '$0.00');
  assert.equal(fmt.formatMoney(-0, { compact: true }), '$0.00');
  assert.equal(fmt.formatPercent(-0), '0%');
  assert.equal(fmt.formatBytes(-0), '0 B');
  assert.equal(fmt.formatDuration(-0), '0 ms');
});

// Batch 6: StatTile, Pagination, named and sortable tables
const StatTile = load('statTile');
const Pagination = load('pagination');
const TableContainer = load('tableContainer');
const TableHeaderCell = load('tableHeaderCell');

test('TableContainer and TableHeaderCell render byte-identical output by default', () => {
  // From 2.33.0 the table paints no background, so on a panel it takes the panel's colour
  assert.equal(
    html(h(TableContainer, null, 'x')),
    '<div role="table" class="relative w-full overflow-x-auto">x</div>',
  );
  assert.equal(
    html(h(TableHeaderCell, null, 'x')),
    '<div role="columnheader" class="flex-1 p-2 text-body2 text-fg-secondary text-left">x</div>',
  );
  assert.equal(
    html(h(TableHeaderCell, { width: '200px', align: 'right' }, 'x')),
    '<div role="columnheader" class=" p-2 text-body2 text-fg-secondary text-right" style="width:200px;min-width:200px">x</div>',
  );
  // minWidth alone, without a name, changes nothing
  assert.equal(html(h(TableContainer, { minWidth: '640px' }, 'x')), html(h(TableContainer, null, 'x')));
});

test('a named TableContainer is a focusable region around the same named table, with the min width', () => {
  const out = html(h(TableContainer, { 'aria-label': 'Team members', minWidth: '640px' }, 'x'));
  assert.match(out, /^<div role="region" aria-label="Team members" tabindex="0" class="[^"]*overflow-x-auto[^"]*focus-visible:outline/);
  assert.match(out, /<div role="table" aria-label="Team members" class="w-full" style="min-width:640px">x<\/div><\/div>$/);
  assert.doesNotMatch(html(h(TableContainer, { 'aria-label': 'T' }, 'x')), /style=/);
});

test('TableHeaderCell sort renders aria-sort on the columnheader, and nothing without it', () => {
  for (const sort of ['ascending', 'descending', 'none']) {
    assert.match(html(h(TableHeaderCell, { sort }, 'x')), new RegExp(`^<div role="columnheader" aria-sort="${sort}"`));
  }
  assert.doesNotMatch(html(h(TableHeaderCell, null, 'x')), /aria-sort/);
});

// TableCell output captured on 2.24.0, before rowHeader. Without rowHeader it stays byte for byte the same.
const tableCell224 = {
  plain: { props: {}, markup: '<div role="cell" class="flex-1 p-2 text-body2 text-fg-primary border-t border-misc-divider text-left">x</div>' },
  sized: { props: { width: '200px', align: 'right' }, markup: '<div role="cell" class=" p-2 text-body2 text-fg-primary border-t border-misc-divider text-right" style="width:200px;min-width:200px">x</div>' },
  min: { props: { width: '64px', minWidth: '40px', align: 'center' }, markup: '<div role="cell" class=" p-2 text-body2 text-fg-primary border-t border-misc-divider text-center" style="width:64px;min-width:40px">x</div>' },
};

test('TableCell renders as on 2.24.0 without rowHeader', () => {
  const TableCell = load('tableCell');
  for (const [name, { props, markup }] of Object.entries(tableCell224)) {
    assert.equal(html(h(TableCell, props, 'x')), markup, name);
    assert.equal(html(h(TableCell, { ...props, rowHeader: false }, 'x')), markup, name);
  }
});

// PageShell output captured on 2.24.0, before it passed a ref to its main.
const pageShell224 = {
  plain: { props: null, markup: '<main class="min-h-screen "><div class="mx-auto flex w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge max-w-page ">x</div></main>' },
  named: { props: { id: 'm', tabIndex: -1, wide: true }, markup: '<main class="min-h-screen " id="m" tabindex="-1"><div class="mx-auto flex w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge max-w-page 2xl:max-w-page-wide">x</div></main>' },
  aside: { props: { aside: 'a', fluid: true, className: 'c' }, markup: '<main class="min-h-screen [&amp;_:is(h2,h3)[id]]:scroll-mt-[var(--os-header-offset,0px)] c"><div class="mx-auto flex w-full items-start justify-center"><div class="flex min-w-0 w-full flex-col gap-section px-xlarge pb-page pt-giant md:px-xxlarge ">x</div><div class="sticky top-[calc(var(--os-header-offset,0px)+1.5rem)] mr-xxlarge mt-giant hidden max-h-[calc(100dvh-var(--os-header-offset,0px)-3rem)] w-[220px] shrink-0 overflow-y-auto xl:block">a</div></div></main>' },
};

test('PageShell renders as on 2.24.0 and takes a ref for its main', () => {
  const Shell = load('pageShell');
  for (const [name, { props, markup }] of Object.entries(pageShell224)) assert.equal(html(h(Shell, props, 'x')), markup, name);
  // A ref reaches the <main>, so a page can move focus there (the case 'Cookie choice')
  assert.equal(Shell.$$typeof, Symbol.for('react.forward_ref'));
});

test('TableCell rowHeader is a row header', () => {
  const TableCell = load('tableCell');
  for (const { props, markup } of Object.values(tableCell224)) {
    assert.equal(html(h(TableCell, { ...props, rowHeader: true }, 'x')), markup.replace('role="cell"', 'role="rowheader"'));
  }
});

test('StatTile loading shows a skeleton and busy, never 0', () => {
  const out = html(h(StatTile, { label: 'Responses', value: null, loading: true, previous: 5 }));
  assert.match(out, /aria-busy="true"/);
  assert.match(out, /animate-pulse/);
  assert.match(out, /Loading Responses/);
  // Only the words: no 0, no percent, no change line
  assert.equal(out.replace(/<[^>]+>/g, '|').split('|').filter(Boolean).join(' / '), 'Responses / Loading Responses');
});

test('StatTile with value null says No data yet in secondary text, and has no change line', () => {
  const out = html(h(StatTile, { label: 'Revenue', value: null, format: 'money', previous: 10 }));
  assert.match(out, /<span class="text-body1 text-fg-secondary">No data yet<\/span>/);
  assert.equal((out.match(/<dd/g) || []).length, 1);
});

test('StatTile: previous 0 is New this week, never a percent; no previous has no change line', () => {
  const fresh = html(h(StatTile, { label: 'Signups', value: 40, previous: 0 }));
  assert.match(fresh, /New this week/);
  assert.doesNotMatch(fresh, /%|svg/);
  const none = html(h(StatTile, { label: 'Signups', value: 40 }));
  assert.equal((none.match(/<dd/g) || []).length, 1);
  assert.doesNotMatch(none, /week/);
  assert.match(html(h(StatTile, { label: 'Signups', value: 40, previous: 0, period: 'day' })), /New today/);
});

test('StatTile change line has a hidden arrow, words, and no color', () => {
  const up = html(h(StatTile, { label: 'Responses', value: 112, previous: 100 }));
  assert.match(up, /<svg[^>]*lucide-arrow-up[^>]*aria-hidden="true"/);
  assert.match(up, /Up 12% from last week/);
  const down = html(h(StatTile, { label: 'Responses', value: 90, previous: 100 }));
  assert.match(down, /lucide-arrow-down/);
  assert.match(down, /Down 10% from last week/);
  for (const out of [up, down]) assert.doesNotMatch(out, /text-(success|error|warning)/);
});

test('StatTile shows the short form from 10,000 up with the exact number in hidden text', () => {
  const big = html(h(StatTile, { label: 'Responses', value: 1234567 }));
  assert.match(big, /<span aria-hidden="true">1\.2M<\/span><span class="sr-only">1,234,567<\/span>/);
  assert.match(html(h(StatTile, { label: 'Responses', value: 12400 })), /aria-hidden="true">12\.4K</);
  assert.match(html(h(StatTile, { label: 'Events', value: 1e10 })), /aria-hidden="true">10B</);
  // Below 10,000 it is exact and has no hidden copy
  const small = html(h(StatTile, { label: 'Seats', value: 9999 }));
  assert.match(small, />9,999</);
  assert.doesNotMatch(small, /sr-only/);
  const money = html(h(StatTile, { label: 'Revenue', value: 9999999, format: 'money' }));
  assert.match(money, /aria-hidden="true">\$10M<\/span><span class="sr-only">\$9,999,999\.00</);
  assert.match(html(h(StatTile, { label: 'Cost', value: 0.004, format: 'money' })), /&lt; \$0\.01/);
  assert.match(html(h(StatTile, { label: 'Storage', value: 1.5 * 1024, format: 'bytes' })), /1\.5 KB/);
  assert.match(html(h(StatTile, { label: 'Rate', value: 0.124, format: 'percent' })), />12%</);
  assert.match(html(h(StatTile, { label: 'Time', value: 1200, format: 'duration' })), /1\.2 s/);
});

test('StatTile is a dl: label, number, change, caption; large is one step bigger', () => {
  const out = html(h(StatTile, { id: 't', label: 'Seats', value: 7, previous: 7, caption: '7 of 8 seats used', unit: 'seats' }));
  assert.match(out, /^<dl id="t" class="[^"]*"><dt class="text-caption text-fg-secondary">Seats<\/dt><dd/);
  assert.equal((out.match(/<dd/g) || []).length, 3);
  assert.match(out, /No change from last week/);
  assert.match(out, /7 of 8 seats used<\/dd><\/dl>$/);
  assert.match(out, /font-mono tabular-nums/);
  assert.match(html(h(StatTile, { label: 'a', value: 1, size: 'large' })), /text-h4 md:text-h3/);
  const plain = html(h(StatTile, { label: 'a', value: 1 }));
  assert.match(plain, /text-h5/);
  assert.doesNotMatch(plain, /md:text-h4|md:min-h/);
});

test('Pagination renders nothing at one page or none', async () => {
  assert.equal(await htmlWhenReady(h(Pagination, { page: 1, pageCount: 1 })), '');
  assert.equal(await htmlWhenReady(h(Pagination, { page: 1, pageCount: 0 })), '');
});

test('Pagination default: a nav named Pages, Previous, polite page text, Next', async () => {
  const out = await htmlWhenReady(h(Pagination, { page: 3, pageCount: 12, onPageChange() {} }));
  assert.match(out, /^<nav aria-label="Pages"/);
  assert.match(out, /aria-label="Previous page"/);
  assert.match(out, /aria-label="Next page"/);
  assert.match(out, /<span aria-live="polite" aria-atomic="true"[^>]*>Page 3 of 12<\/span>/);
  assert.doesNotMatch(out, /disabled/);
  assert.match(await htmlWhenReady(h(Pagination, { page: 1, pageCount: 500 })), />Page 1 of 500</);
  assert.match(await htmlWhenReady(h(Pagination, { page: 1, pageCount: 3, 'aria-label': 'Invoice pages' })), /aria-label="Invoice pages"/);
});

test('Pagination disables Previous on the first page and Next on the last', async () => {
  const buttons = (out) => out.match(/<button[^>]*>/g);
  const first = buttons(await htmlWhenReady(h(Pagination, { page: 1, pageCount: 3 })));
  assert.match(first[0], /disabled=""/);
  assert.doesNotMatch(first[1], /disabled/);
  const last = buttons(await htmlWhenReady(h(Pagination, { page: 3, pageCount: 3 })));
  assert.doesNotMatch(last[0], /disabled/);
  assert.match(last[1], /disabled=""/);
});

test('Pagination compact is two small icon buttons and "2 of 5"', async () => {
  const out = await htmlWhenReady(h(Pagination, { page: 2, pageCount: 5, variant: 'compact' }));
  assert.match(out, />2 of 5</);
  assert.match(out, /aria-label="Previous page"/);
  assert.doesNotMatch(out, /Page 2 of 5|>Previous<|>Next</);
});

test('Pagination with getHref makes links with rel prev and next', async () => {
  const links = (out) => out.match(/<a [^>]*>/g);
  const out = links(await htmlWhenReady(h(Pagination, { page: 3, pageCount: 12, getHref: (p) => `/log?page=${p}` })));
  assert.match(out[0], /href="\/log\?page=2"/);
  assert.match(out[0], /rel="prev"/);
  assert.match(out[1], /href="\/log\?page=4"/);
  assert.match(out[1], /rel="next"/);
  const compact = links(await htmlWhenReady(h(Pagination, { page: 3, pageCount: 12, variant: 'compact', getHref: (p) => `/log?page=${p}` })));
  assert.match(compact[0], /rel="prev"/);
  assert.match(compact[1], /rel="next"/);
});

test('Pagination formats big page numbers with separators', async () => {
  assert.match(await htmlWhenReady(h(Pagination, { page: 1, pageCount: 1200 })), />Page 1 of 1,200</);
  assert.match(await htmlWhenReady(h(Pagination, { page: 1200, pageCount: 1200, variant: 'compact' })), />1,200 of 1,200</);
});

// Fix round 1: the default output of TitleBar and Progress is byte-identical to 2.19.0 (captured before `actionsBelow` and `kind` were added)
test('TitleBar and Progress default output is unchanged', () => {
  const TitleBar = load('titleBar');
  const expected = [
    "<div class=\"flex min-w-0 items-center gap-2 flex-wrap md:flex-nowrap\"><div class=\"flex shrink-0 basis-full items-center md:basis-auto\"><b>Back</b></div><h1 id=\"i\" tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Inbox</h1><div class=\"flex shrink-0 items-center gap-2\"><i>N</i></div></div>",
    "<div class=\"flex min-w-0 items-center gap-2\"><h1 tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Inbox</h1><div class=\"hidden md:flex shrink-0 items-center gap-2\"><i>N</i></div><div class=\"flex shrink-0 items-center gap-2 md:hidden\"><u>M</u></div></div>",
    "<div class=\"flex min-w-0 items-center gap-2\"><h1 tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Inbox</h1><div class=\"flex shrink-0 items-center gap-2\"><i>N</i></div></div>",
    "<div id=\"p\" role=\"meter\" aria-labelledby=\"p-label\" aria-valuemin=\"0\" aria-valuenow=\"1000\" aria-valuemax=\"1000\" aria-valuetext=\"1,240 of 1,000 responses, over the limit\" class=\"w-full\"><div class=\"flex items-baseline justify-between gap-2 text-body2\"><span id=\"p-label\" class=\"text-fg-primary\">R</span><span class=\"text-fg-secondary\">1,240 of 1,000 responses<span class=\"ml-1 text-error-text\">Limit reached</span></span></div><div class=\"mt-1 w-full overflow-hidden rounded-full bg-fg-primary/10 h-[6px]\"><div class=\"h-full rounded-full bg-error-main transition-[width] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" style=\"width:100%\"></div></div></div>",
    "<div id=\"p\" role=\"meter\" aria-labelledby=\"p-label\" aria-valuemin=\"0\" aria-valuenow=\"500\" aria-valuemax=\"1000\" aria-valuetext=\"500 of 1,000\" class=\"w-full\"><div class=\"flex items-baseline justify-between gap-2 text-body2\"><span id=\"p-label\" class=\"text-fg-primary\">R</span><span class=\"text-fg-secondary\">500 of 1,000</span></div><div class=\"mt-1 w-full overflow-hidden rounded-full bg-fg-primary/10 h-[6px]\"><div class=\"h-full rounded-full bg-accent-main transition-[width] duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" style=\"width:50%\"></div></div></div>"
];
  assert.equal(html(h(TitleBar, { title: 'Inbox', id: 'i', back: h('b', null, 'Back'), actions: h('i', null, 'N') })), expected[0]);
  assert.equal(html(h(TitleBar, { title: 'Inbox', actions: h('i', null, 'N'), phoneActions: h('u', null, 'M') })), expected[1]);
  assert.equal(html(h(TitleBar, { title: 'Inbox', actions: h('i', null, 'N') })), expected[2]);
  assert.equal(html(h(Progress, { label: 'R', value: 1240, max: 1000, unit: 'responses', id: 'p' })), expected[3]);
  assert.equal(html(h(Progress, { label: 'R', value: 500, max: 1000, id: 'p' })), expected[4]);
});

test('Progress kind share: main color, no status words, text is the share and the count', () => {
  const part = (value, max) => html(h(Progress, { label: 'Atlas', value, max, unit: 'responses', kind: 'share', id: 'p' }));
  const some = part(512, 1240);
  assert.match(some, /aria-valuetext="41%, 512 responses"/);
  assert.match(some, /bg-accent-main/);
  assert.doesNotMatch(some, /Limit reached|Almost at the limit/);
  // The whole is a share of 100%, never a limit
  const all = part(1240, 1240);
  assert.match(all, /aria-valuetext="100%, 1,240 responses"/);
  assert.match(all, /bg-accent-main/);
  assert.doesNotMatch(all, /Limit reached|bg-error-main/);
  assert.match(part(4, 1240), /aria-valuetext="&lt; 1%, 4 responses"/);
  const none = part(0, 0);
  assert.match(none, /aria-valuetext="0%, 0 responses"/);
  assert.match(none, /aria-valuemax="0"/);
});

test('TitleBar actionsBelow: actions take their own line below md and sit beside the title from md up', () => {
  const TitleBar = load('titleBar');
  const out = html(h(TitleBar, { title: 'Dashboard', actionsBelow: true, actions: h('i', null, 'N') }));
  assert.match(out, /^<div class="flex min-w-0 items-center gap-2 flex-wrap md:flex-nowrap">/);
  assert.match(out, /<div class="flex shrink-0 items-center gap-2 basis-full md:basis-auto"><i>N<\/i>/);
  // phoneActions win
  const both = html(h(TitleBar, { title: 'Dashboard', actionsBelow: true, actions: h('i', null, 'N'), phoneActions: h('u', null, 'M') }));
  assert.doesNotMatch(both, /basis-full/);
});

// LinkCard output captured on 2.20.0, before description, image and external existed.
// The arrow is now imported by the part, so it is no longer wrapped in the marks of a part that loads later (<!--$-->).
const linkCard220 = {
  bare: "<a class=\"group flex items-center justify-between gap-xxlarge rounded-container bg-background-panel p-large transition-colors hover:bg-background-accent200 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary \" data-os-press=\"flat\" href=\"/docs\"><span class=\"flex flex-col gap-small\"><span class=\"text-subtitle1 text-fg-primary\">Read the docs</span></span><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-up-right text-fg-secondary shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"M7 7h10v10\"></path><path d=\"M7 17 17 7\"></path></svg></a>",
  caption: "<a class=\"group flex items-center justify-between gap-xxlarge rounded-container bg-background-panel p-large transition-colors hover:bg-background-accent200 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary mt-4\" data-os-press=\"flat\" href=\"/docs\"><span class=\"flex flex-col gap-small\"><span class=\"text-subtitle1 text-fg-primary\">Read the docs</span><span class=\"font-mono text-caption text-fg-secondary\">docs.acme.example</span></span><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-up-right text-fg-secondary shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"M7 7h10v10\"></path><path d=\"M7 17 17 7\"></path></svg></a>",
};

test('LinkCard renders byte for byte as on 2.20.0 without description, image or external', async () => {
  const LinkCard = load('linkCard');
  assert.equal(await htmlWhenReady(h(LinkCard, { href: '/docs', title: 'Read the docs' })), linkCard220.bare);
  assert.equal(await htmlWhenReady(h(LinkCard, { href: '/docs', title: 'Read the docs', caption: 'docs.acme.example', className: 'mt-4' })), linkCard220.caption);
  assert.equal(await htmlWhenReady(h(LinkCard, { href: '/docs', title: 'Read the docs', external: false })), linkCard220.bare);
});

test('LinkCard description is a body2 line under the title, and external opens a new tab and says so', async () => {
  const LinkCard = load('linkCard');
  const markup = await htmlWhenReady(h(LinkCard, { href: 'https://acme.example/guide', title: 'Read the guide', description: 'How Acme plans a launch.', caption: 'acme.example', external: true }));
  assert.match(markup, /^<a [^>]*href="https:\/\/acme\.example\/guide" target="_blank" rel="noopener noreferrer"/);
  assert.match(markup, /<span class="text-subtitle1 text-fg-primary">Read the guide<span class="sr-only">, opens in a new tab<\/span><\/span><span class="text-body2 text-fg-secondary">How Acme plans a launch\.<\/span><span class="font-mono/);
  const inside = await htmlWhenReady(h(LinkCard, { href: '/guide', title: 'Read the guide', description: 'How Acme plans a launch.' }));
  assert.doesNotMatch(inside, /target=|opens in a new tab/);
});

test('LinkCard image sits on top, cropped by a Figure, with its alt text', async () => {
  const LinkCard = load('linkCard');
  const markup = await htmlWhenReady(h(LinkCard, { href: '/guide', title: 'Read the guide', image: { src: '/hill.svg', alt: 'A green hillside' } }));
  assert.match(markup, /^<a class="group flex flex-col /);
  assert.match(markup, /<figure [^>]*><div class="relative overflow-hidden [^"]*" style="aspect-ratio:[^"]*"><img src="\/hill\.svg" alt="A green hillside"\/><\/div><\/figure>/);
  assert.ok(markup.indexOf('<figure') < markup.indexOf('Read the guide'));
});

test('Modal size fill is the viewport less 16px on a phone and 32px from md, without the fixed widths', async () => {
  const Modal = load('modal');
  const markup = await htmlWhenReady(h(Modal, { isOpen: true, title: 'Hillside', size: 'fill', onClose() {} }, 'x'));
  const dialog = markup.match(/<div role="dialog"[^>]*>/)[0];
  assert.match(dialog, /w-\[calc\(100vw-16px\)\] h-\[calc\(100dvh-16px\)\] md:w-\[calc\(100vw-32px\)\] md:h-\[calc\(100dvh-32px\)\]/);
  assert.match(dialog, /style="overflow:hidden"/);
  assert.doesNotMatch(dialog, /max-width|w-\[37\.5rem\]|90vh/);
});

test('Modal aria-label names the dialog in place of the title, and placement top sits the panel at the top below sm', async () => {
  const Modal = load('modal');
  const named = await htmlWhenReady(h(Modal, { isOpen: true, title: 'Hillside', 'aria-label': 'Image viewer', onClose() {} }, 'x'));
  assert.match(named, /role="dialog" aria-modal="true" aria-label="Image viewer" tabindex="-1"/);
  assert.doesNotMatch(named, /aria-labelledby/);
  const top = await htmlWhenReady(h(Modal, { isOpen: true, 'aria-label': 'Search', placement: 'top', onClose() {} }, 'x'));
  assert.match(top, /^<div class="fixed bg-misc-scrim\/40 flex items-start pt-2 sm:items-center sm:pt-0 justify-center /);
  // Without them, the bare Modal is the 2.18.0 capture
  assert.equal(await htmlWhenReady(h(Modal, { isOpen: true, placement: 'center', onClose() {} }, 'Body')), modal218.bare);
});

test('Modal header from sm up: stripping the phone classes gives the 2.20.0 header back', async () => {
  const Modal = load('modal');
  const markup = await htmlWhenReady(h(Modal, { isOpen: true, title: 'Log Out', secondTitle: 'Acme', size: 'small', onClose() {}, actions: h('button', null, 'Cancel') }, h('p', null, 'x')));
  assert.equal(markup.replace(MODAL_HEADER_PHONE, '').replace(MODAL_ACTIONS_PHONE, ''), modal218.full);
});

test('highlightParts marks the query words, case-insensitive and literal', () => {
  const { highlightParts } = require(path.join(dist, 'internal', 'highlight.js'));
  assert.deepEqual(highlightParts('Notes on C++ (beta) builds', 'c++ (beta)'), [
    { text: 'Notes on ', match: false },
    { text: 'C++', match: true },
    { text: ' ', match: false },
    { text: '(beta)', match: true },
    { text: ' builds', match: false },
  ]);
  // Two words, anywhere and more than once
  assert.deepEqual(highlightParts('Launch plan and plan review', 'plan launch'), [
    { text: 'Launch', match: true },
    { text: ' ', match: false },
    { text: 'plan', match: true },
    { text: ' and ', match: false },
    { text: 'plan', match: true },
    { text: ' review', match: false },
  ]);
  // No match, an empty query, and regex characters that would match anything
  assert.deepEqual(highlightParts('Pricing notes', 'zzz'), [{ text: 'Pricing notes', match: false }]);
  assert.deepEqual(highlightParts('Pricing notes', '   '), [{ text: 'Pricing notes', match: false }]);
  assert.deepEqual(highlightParts('Pricing notes', '.*'), [{ text: 'Pricing notes', match: false }]);
  assert.deepEqual(highlightParts('', 'plan'), []);
});

test('combobox helpers: aria for the field, clamped arrows, Enter picks, and an input method keeps its keys', () => {
  const { comboboxKey, comboboxProps } = require(path.join(dist, 'internal', 'combobox.js'));
  assert.deepEqual(comboboxProps({ listId: 'l', open: true, activeId: 'o1' }), {
    role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': true, 'aria-controls': 'l', 'aria-activedescendant': 'o1',
  });
  assert.deepEqual(comboboxProps({ listId: 'l', open: false, activeId: 'o1' }), {
    role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': false, 'aria-controls': undefined, 'aria-activedescendant': undefined,
  });
  assert.deepEqual(comboboxKey({ key: 'ArrowDown' }, 0, 3), { move: 1 });
  assert.deepEqual(comboboxKey({ key: 'ArrowDown' }, 2, 3), { move: 2 });
  assert.deepEqual(comboboxKey({ key: 'ArrowUp' }, 0, 3), { move: 0 });
  assert.deepEqual(comboboxKey({ key: 'Enter' }, 1, 3), { pick: 1 });
  assert.equal(comboboxKey({ key: 'Enter' }, 0, 0), null);
  assert.equal(comboboxKey({ key: 'ArrowDown', isComposing: true }, 0, 3), null);
  assert.equal(comboboxKey({ key: 'Enter', keyCode: 229 }, 0, 3), null);
  assert.equal(comboboxKey({ key: 'a' }, 0, 3), null);
});

const viewerImages = [
  { src: '/hill.svg', alt: 'A green hillside under a pale sky', caption: 'Hero option A' },
  { src: '/desk.svg', alt: 'A laptop on a wooden desk' },
];

test('Lightbox is a fill Modal named Image viewer, titled by the caption or the alt text, with 2 of 2 and the arrows', async () => {
  const Lightbox = load('lightbox');
  const markup = await htmlWhenReady(h(Lightbox, { images: viewerImages, index: 1, onIndexChange() {}, isOpen: true, onClose() {} }));
  assert.match(markup, /role="dialog" aria-modal="true" aria-label="Image viewer"/);
  assert.match(markup, /w-\[calc\(100vw-16px\)\]/);
  assert.match(markup, /<h2 [^>]*>A laptop on a wooden desk<\/h2><span [^>]*>2 of 2<\/span>/);
  assert.match(markup, /<img src="\/desk\.svg" alt="A laptop on a wooden desk" class="object-contain"\/>/);
  assert.match(markup, /<button [^>]*disabled=""[^>]*aria-label="Next image"|<button [^>]*aria-label="Next image"[^>]*disabled=""/);
  assert.match(markup, /aria-label="Previous image"/);
  assert.match(markup, /aria-label="Close"/);
  const first = await htmlWhenReady(h(Lightbox, { images: viewerImages, index: 0, onIndexChange() {}, isOpen: true, onClose() {} }));
  assert.match(first, /<h2 [^>]*>Hero option A<\/h2>/);
  // The caption is the title already, so the figcaption is hidden; the live line says the caption and the alt text
  assert.match(first, /<figcaption aria-hidden="true"[^>]*>Hero option A<\/figcaption>/);
  assert.match(first, /<span class="sr-only" aria-live="polite" aria-atomic="true">Hero option A\. A green hillside under a pale sky, 1 of 2<\/span>/);
  assert.match(markup, /<span class="sr-only" aria-live="polite" aria-atomic="true">A laptop on a wooden desk, 2 of 2<\/span>/);
});

test('Lightbox with one image has no arrows and no 1 of 1, and a closed one renders nothing', async () => {
  const Lightbox = load('lightbox');
  const one = await htmlWhenReady(h(Lightbox, { images: viewerImages.slice(0, 1), index: 0, onIndexChange() {}, isOpen: true, onClose() {} }));
  assert.doesNotMatch(one, /Previous image|Next image|1 of 1/);
  assert.equal(await htmlWhenReady(h(Lightbox, { images: viewerImages, index: 0, onIndexChange() {}, isOpen: false, onClose() {} })), '');
});

test('LightboxThumbnail is a button named Open image: <alt> around a cropped Figure', async () => {
  const { LightboxThumbnail } = require(path.join(dist, 'components', 'lightbox.jsx'));
  const markup = await htmlWhenReady(h(LightboxThumbnail, { image: viewerImages[0], onOpen() {} }));
  assert.match(markup, /^<button type="button" aria-label="Open image: A green hillside under a pale sky" class="[^"]*"><figure [^>]*><div class="relative overflow-hidden [^"]*" style="aspect-ratio:[^"]*"><img src="\/hill\.svg" alt=""\/><\/div><\/figure><\/button>$/);
});

// Captured on 2.21.0, before the failure tile: a thumbnail renders the same on the server
const thumb221 =
  '<button type="button" aria-label="Open image: A green hillside under a pale sky" class="block w-full cursor-zoom-in rounded-container transition-opacity hover:opacity-90 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary"><figure class="flex flex-col gap-medium "><div class="relative overflow-hidden rounded-container [&amp;_img]:absolute [&amp;_img]:inset-0 [&amp;_img]:h-full [&amp;_img]:w-full [&amp;_img]:object-cover" style="aspect-ratio:1.3333333333333333"><img src="/hill.svg" alt=""/></div></figure></button>';

test('LightboxThumbnail renders as on 2.21.0', async () => {
  const { LightboxThumbnail } = require(path.join(dist, 'components', 'lightbox.jsx'));
  assert.equal(await htmlWhenReady(h(LightboxThumbnail, { image: viewerImages[0], onOpen() {} })), thumb221);
});

// Captured on 2.22.0, before video: an open viewer of images renders the same on the server, but for the box its pages slide in
const lightbox222 =
  '<div class="fixed bg-misc-scrim/40 flex items-center justify-center z-[var(--os-z-overlay)]\n        transition-opacity duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none opacity-0" style="top:0;left:0;right:0;bottom:0"><div role="dialog" aria-modal="true" aria-label="Image viewer" tabindex="-1" class="bg-background-elevated dark:ring-1 dark:ring-misc-divider rounded-control w-[calc(100vw-16px)] h-[calc(100dvh-16px)] md:w-[calc(100vw-32px)] md:h-[calc(100dvh-32px)] flex flex-col outline-none\n          transition-[opacity,transform] duration-[var(--os-duration-fast)] ease-emphasized motion-reduce:transition-none opacity-0 scale-[0.96]" style="overflow:hidden"><div class="px-6 py-3 border-b border-misc-divider flex justify-between items-start flex-wrap gap-y-2 sm:flex-nowrap sm:gap-y-0" style="flex-shrink:0"><div class="flex flex-col"><h2 id=":R0:" class="text-h5 text-fg-primary">A laptop on a wooden desk</h2><span class="text-body2 opacity-70 text-fg-primary">2 of 2</span></div><div class="flex space-x-2 basis-full justify-end sm:basis-auto sm:justify-start"><button type="button" class="p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center" aria-label="Close" data-os-press="lean"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x size-6" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div></div><div class="text-body1 space-y-4 text-fg-primary p-6" style="overflow-y:auto;flex-grow:1;min-height:0;scrollbar-width:thin"><div class="flex h-full min-h-0 flex-col gap-medium"><figure class="flex min-h-0 flex-1 flex-col gap-medium"><div class="relative min-h-0 flex-1 touch-pan-y touch-pinch-zoom"><div tabindex="-1" class="absolute inset-0 outline-none [&amp;_img]:absolute [&amp;_img]:inset-0 [&amp;_img]:h-full [&amp;_img]:w-full"><img src="/desk.svg" alt="A laptop on a wooden desk" class="object-contain"/></div></div></figure><div class="flex shrink-0 items-center justify-between gap-medium"><button type="button" class="p-2 rounded-control leading-none relative bg-background-accent100 text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center" aria-label="Previous image" data-os-press="lean"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left size-6" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></button><span class="sr-only" aria-live="polite" aria-atomic="true">A laptop on a wooden desk, 2 of 2</span><button type="button" class="p-2 rounded-control leading-none relative bg-actionBackground-disabled text-fg-disabled enabled:hover:bg-background-accent200/75 cursor-not-allowed transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center" disabled="" aria-label="Next image"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right size-6" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button></div></div></div></div></div>';

test('Lightbox renders images as on 2.22.0', async () => {
  const Lightbox = load('lightbox');
  assert.equal(await htmlWhenReady(h(Lightbox, { images: viewerImages, index: 1, onIndexChange() {}, isOpen: true, onClose() {} })), lightbox222);
});

const viewerVideo = {
  kind: 'video',
  src: '/walk.webm',
  poster: '/walk.svg',
  alt: 'A walk along the river at noon',
  captions: { src: '/walk.vtt', srclang: 'en', label: 'English' },
};

test('a video slide has controls, a default captions track, no autoplay or loop', async () => {
  const Lightbox = load('lightbox');
  const markup = await htmlWhenReady(h(Lightbox, { images: [viewerImages[0], viewerVideo], index: 1, onIndexChange() {}, isOpen: true, onClose() {} }));
  const video = markup.match(/<video [^>]*>.*?<\/video>/)?.[0];
  assert.ok(video, 'a video element');
  assert.match(video, /^<video [^>]*controls=""/);
  assert.match(video, /^<video [^>]*playsinline=""/i);
  assert.match(video, /^<video [^>]*preload="metadata"/);
  assert.match(video, /^<video [^>]*poster="\/walk\.svg"/);
  assert.match(video, /^<video [^>]*aria-label="A walk along the river at noon"/);
  assert.match(video, /^<video [^>]*src="\/walk\.webm"/);
  assert.match(video, /^<video [^>]*class="[^"]*max-h-full max-w-full object-contain/);
  assert.doesNotMatch(video, /autoplay|loop|muted/i);
  // React writes srcLang; HTML attribute names ignore case
  assert.match(video, /<track kind="captions" src="\/walk\.vtt" srclang="en" label="English" default=""\/>/i);
  assert.match(markup, /<h2 [^>]*>A walk along the river at noon<\/h2><span [^>]*>2 of 2<\/span>/);
  // The step button is named after the item it steps to
  const first = await htmlWhenReady(h(Lightbox, { images: [viewerImages[0], viewerVideo], index: 0, onIndexChange() {}, isOpen: true, onClose() {} }));
  assert.match(first, /aria-label="Next video"/);
  assert.match(markup, /aria-label="Previous image"/);
  assert.doesNotMatch(markup, /<img [^>]*src="\/walk/);
});

test('a video thumbnail is named Play video and shows the poster', async () => {
  const { LightboxThumbnail } = require(path.join(dist, 'components', 'lightbox.jsx'));
  const markup = await htmlWhenReady(h(LightboxThumbnail, { image: viewerVideo, onOpen() {} }));
  assert.match(markup, /^<button type="button" aria-label="Play video: A walk along the river at noon" class="[^"]*">/);
  assert.match(markup, /<div class="relative overflow-hidden [^"]*" style="aspect-ratio:1.3333333333333333"><img src="\/walk\.svg" alt=""\/>/);
  // A ring and a fill of the gated pair text.primary on background.default, so the badge shows on any poster
  assert.match(markup, /<span class="rounded-full border-2 border-fg-primary bg-background-default p-small"><svg [^>]*class="lucide lucide-play [^"]*text-fg-primary"/);
  // A video promises play, not zoom
  assert.match(markup, /class="block w-full cursor-pointer rounded-container /);
  assert.doesNotMatch(markup, /<video/);
});

const searchGroups = [
  { label: 'Docs', items: [
    { id: 'launch', title: 'Launch plan', excerpt: 'The plan for the Acme launch', href: '/docs/launch', iconName: 'FileText' },
    { id: 'pricing', title: 'Pricing notes', secondLabel: 'Acme Marketing', href: '/docs/pricing' },
  ] },
  { label: 'Tasks', items: [{ id: 'kit', title: 'Update the press kit', href: '/tasks/kit' }] },
];

test('SearchDialog: a combobox field first, a listbox of named groups, highlighted words and a polite count', async () => {
  const SearchDialog = load('searchDialog');
  const markup = await htmlWhenReady(h(SearchDialog, { isOpen: true, onClose() {}, query: 'plan', onQueryChange() {}, groups: searchGroups, status: 'done' }));
  assert.match(markup, /role="dialog" aria-modal="true" aria-label="Search"/);
  assert.match(markup, /flex items-start pt-2 sm:items-center/);
  assert.match(markup, /w-\[37\.5rem\]/);
  const field = markup.match(/<input [^>]*>/)[0];
  assert.match(field, /role="combobox"/);
  assert.match(field, /aria-expanded="true"/);
  // Options are named by their place in the whole list, so two groups may share an item id
  assert.match(field, /aria-activedescendant="([^"]+-option-0)"/);
  assert.match(markup, new RegExp(`<a [^>]*id="${field.match(/aria-activedescendant="([^"]+)"/)[1]}"[^>]*href="/docs/launch"`));
  assert.match(field, /aria-label="Search"/);
  assert.ok(markup.indexOf('<input') < markup.indexOf('role="listbox"'));
  assert.match(markup, /role="listbox"[^>]*aria-label="Results"/);
  assert.match(markup, /<div role="group" aria-labelledby="([^"]+)"><div id="\1"[^>]*>Docs<\/div>/);
  assert.match(markup, /<a [^>]*role="option"[^>]*aria-selected="true"[^>]*href="\/docs\/launch"|<a [^>]*href="\/docs\/launch"[^>]*role="option"/);
  assert.match(markup, /Launch <mark class="[^"]*bg-accent-main text-accent-contrast[^"]*">plan<\/mark>/);
  assert.match(markup, /The <mark [^>]*>plan<\/mark> for the Acme launch/);
  assert.match(markup, /role="status"[^>]*>3 results</);
});

test('SearchDialog shows the recent items before typing, at most 6, and the empty and error words', async () => {
  const SearchDialog = load('searchDialog');
  const recent = Array.from({ length: 8 }, (_, i) => ({ id: `r${i}`, title: `Recent ${i}`, href: `/r/${i}` }));
  const before = await htmlWhenReady(h(SearchDialog, { isOpen: true, onClose() {}, query: '', onQueryChange() {}, groups: [], status: 'idle', recent }));
  assert.equal((before.match(/role="option"/g) || []).length, 6);
  assert.match(before, />Recent<\/div>/);
  const none = await htmlWhenReady(h(SearchDialog, { isOpen: true, onClose() {}, query: 'zzz', onQueryChange() {}, groups: [], status: 'done' }));
  assert.match(none, /No results for &quot;zzz&quot;/);
  assert.match(none, />Clear Search</);
  assert.match(none, /aria-expanded="false"/);
  const failed = await htmlWhenReady(h(SearchDialog, { isOpen: true, onClose() {}, query: 'plan', onQueryChange() {}, groups: [], status: 'error', onRetry() {} }));
  assert.match(failed, /Search is not working right now\./);
  assert.match(failed, />Try Again</);
});

test('PageHeader renders its default markup exactly', () => {
  // changed in 2.21.0: the title breaks a long word (break-words)
  assert.equal(
    html(h(PageHeader, { title: 'T' })),
    '<div class="flex flex-col gap-huge"><div class="flex flex-col gap-large"><h1 class="text-h3 md:text-h2 break-words text-fg-primary">T</h1></div></div>',
  );
});

// Captured from 2.20.0 before `id`, `controls`, and the tablist's aria-label(ledby) were added
test('Tab and TabsContainer render their default markup exactly', () => {
  const Tab = load('tab');
  const TabsContainer = load('tabsContainer');
  const one = h(Tab, { label: 'A', isSelected: true, onClickTab() {} });
  assert.equal(html(one), "<div data-tab-selected=\"true\" role=\"tab\" aria-selected=\"true\" tabindex=\"0\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        bg-primary-dark text-primary-contrast\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">A</span></div></div>");
  const two = h(TabsContainer, null, h(Tab, { label: 'A', isSelected: true, onClickTab() {} }), h(Tab, { label: 'B', isSelected: false, onClickTab() {} }));
  assert.equal(html(two), "<div role=\"tablist\" class=\"\n          relative flex gap-0.5 p-1 rounded-container overflow-x-auto\n          bg-background-accent100\n        \" style=\"scrollbar-width:none;-ms-overflow-style:none\"><div data-tab-selected=\"true\" role=\"tab\" aria-selected=\"true\" tabindex=\"0\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-primary-contrast\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">A</span></div></div><div data-tab-selected=\"false\" role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-fg-primary hover:bg-background-accent200\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">B</span></div></div></div>");
});

test('Tab forwards id and controls, and the tablist its name, only when set', () => {
  const Tab = load('tab');
  const TabsContainer = load('tabsContainer');
  const tab = html(h(Tab, { label: 'A', isSelected: true, onClickTab() {}, id: 'x-tab', controls: 'x-panel' }));
  assert.match(tab, /role="tab" id="x-tab" aria-controls="x-panel"/);
  assert.doesNotMatch(html(h(Tab, { label: 'A', isSelected: true, onClickTab() {} })), /aria-controls| id=/);
  const list = html(h(TabsContainer, { 'aria-labelledby': 'h' }, h(Tab, { label: 'A', isSelected: true, onClickTab() {} })));
  assert.match(list, /^<div role="tablist" aria-labelledby="h"/);
  assert.match(html(h(TabsContainer, { 'aria-label': 'Views' })), /aria-label="Views"/);
});

test('TabPanel is a tabpanel named by its tab, hidden unless selected, and in the markup either way', () => {
  const TabPanel = load('tabPanel');
  const on = html(h(TabPanel, { id: 'p', labelledBy: 't', selected: true }, 'Body'));
  assert.match(on, /^<div role="tabpanel" id="p" aria-labelledby="t" tabindex="0"/);
  assert.doesNotMatch(on, /hidden/);
  const off = html(h(TabPanel, { id: 'p', labelledBy: 't', selected: false }, 'Body'));
  assert.match(off, / hidden=""/);
  assert.match(off, />Body</);
});

const tagRow221 = {
  "dot": "<div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5  text-fg-primary border border-transparent   \"><span class=\"w-3 h-3 rounded-full flex-shrink-0 bg-info-main\"></span><div class=\"flex flex-col text-center\"><span>New</span></div></div>",
  "textOnly": "<div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5  text-fg-primary border border-transparent   \"><div class=\"flex flex-col text-center\"><span>New</span></div></div>",
  "textOnlySuccess": "<div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5  text-success-text border border-success-fill   \"><div class=\"flex flex-col text-center\"><span>New</span></div></div>",
  "contained": "<div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5 bg-background-accent300 text-fg-primary border border-misc-divider   \"><div class=\"flex flex-col text-center\"><span>New</span></div></div>",
  "menuUnselected": "<div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Inbox</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"><div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5  text-fg-secondary border border-transparent   \"><div class=\"flex flex-col text-center\"><span>3</span></div></div></div></div>",
  "menuSelectedContained": "<div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        bg-primary-dark text-primary-contrast\n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-primary-contrast\">Inbox</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"><div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5 bg-info-fill text-info-onFill border border-info-fill   \"><div class=\"flex flex-col text-center\"><span>Pro</span></div></div></div></div>"
};

const tagClasses = (out) => out.match(/<div class="(inline-flex [^"]*)"/)[1].split(/\s+/);
const dotClasses = (out) => out.match(/<span class="(w-3 h-3 [^"]*)"/)?.[1].split(/\s+/);

test('Tag and a MenuItem tag render as on 2.21.0 off a selected row', () => {
  const Tag = load('tag');
  const MenuItem = load('menuItem');
  const t = { size: 'small', label: 'New' };
  assert.equal(html(h(Tag, { ...t, variant: 'dot', color: 'info' })), tagRow221.dot);
  assert.equal(html(h(Tag, { ...t, variant: 'textOnly' })), tagRow221.textOnly);
  assert.equal(html(h(Tag, { ...t, variant: 'textOnly', color: 'success' })), tagRow221.textOnlySuccess);
  assert.equal(html(h(Tag, { ...t, variant: 'contained' })), tagRow221.contained);
  assert.equal(html(h(MenuItem, { label: 'Inbox', tag: { label: '3', variant: 'textOnly' } })), tagRow221.menuUnselected);
  assert.equal(html(h(MenuItem, { label: 'Inbox', isSelected: true, tag: { label: 'Pro', color: 'info' } })), tagRow221.menuSelectedContained);
});

test('a dot or textOnly tag on a selected MenuItem row uses primary-contrast', () => {
  const MenuItem = load('menuItem');
  const row = (tag) => html(h(MenuItem, { label: 'Inbox', isSelected: true, tag }));
  const plain = tagClasses(row({ label: '3', variant: 'textOnly' }));
  assert.ok(plain.includes('text-primary-contrast'));
  assert.ok(!plain.includes('text-fg-secondary'));
  const dotOut = row({ label: '3', variant: 'dot', color: 'info' });
  assert.ok(tagClasses(dotOut).includes('text-primary-contrast'));
  assert.ok(dotClasses(dotOut).includes('bg-primary-contrast'));
  assert.ok(!dotClasses(dotOut).includes('bg-info-main'));
  const status = tagClasses(row({ label: '3', variant: 'textOnly', color: 'success' }));
  assert.ok(status.includes('border-primary-contrast'));
  assert.ok(status.includes('text-primary-contrast'));
  assert.ok(!status.includes('text-success-text'));
  assert.ok(!status.includes('border-success-fill'));
  assert.equal(html(h(MenuItem, { label: 'Inbox', isSelected: true, tag: { label: 'Pro', color: 'info' } })), tagRow221.menuSelectedContained);
  assert.ok(html(h(Tag, { size: 'small', label: 'New', variant: 'textOnly', state: 'selected', onSelectedRow: true })).includes('border-primary-contrast'));
});

// Breadcrumb and AvatarStack
const { peopleLabel } = require(path.join(dist, 'internal', 'people.js'));
const names6 = ['Dana Lee', 'Ben Carter', 'Omar Reyes', 'Mia Park', 'Leo Grant', 'Ana Silva'];
const crowd = (n) => names6.slice(0, n).map((name) => ({ name }));

test('peopleLabel names up to three people, then two and a count', () => {
  assert.equal(peopleLabel(['Dana Lee']), 'Dana Lee');
  assert.equal(peopleLabel(['Dana Lee', 'Ben Carter']), 'Dana Lee and Ben Carter');
  assert.equal(peopleLabel(['Dana Lee', 'Ben Carter', 'Omar Reyes']), 'Dana Lee, Ben Carter and Omar Reyes');
  assert.equal(peopleLabel(names6.slice(0, 6)), 'Dana Lee, Ben Carter and 4 others');
  assert.equal(peopleLabel(names6.slice(0, 5)), 'Dana Lee, Ben Carter and 3 others');
  assert.equal(peopleLabel([]), '');
});

test('Breadcrumb marks the last item as the current page and links the others', () => {
  const Breadcrumb = load('breadcrumb');
  const out = html(h(Breadcrumb, { items: [{ label: 'Docs', href: '/docs' }, { label: 'Components', href: '/docs/components' }, { label: 'Code Block', href: '/docs/components/code-block' }] }));
  assert.match(out, /^<nav aria-label="Breadcrumb"><ol /);
  assert.equal((out.match(/<a /g) || []).length, 2);
  assert.match(out, /<a [^>]*href="\/docs"[^>]*>Docs<\/a>/);
  assert.match(out, /<a [^>]*href="\/docs\/components"[^>]*>Components<\/a>/);
  assert.match(out, /<span aria-current="page" class="[^"]*text-fg-primary[^"]*">Code Block<\/span>/);
  assert.doesNotMatch(out, /code-block"/);
  assert.equal((out.match(/<svg [^>]*aria-hidden="true"/g) || []).length, 2);
  assert.match(html(h(Breadcrumb, { 'aria-label': 'You are here', items: [{ label: 'A', href: '/a' }, { label: 'B' }] })), /aria-label="You are here"/);
});

test('Breadcrumb with one item renders nothing', () => {
  const Breadcrumb = load('breadcrumb');
  assert.equal(html(h(Breadcrumb, { items: [{ label: 'Docs', href: '/docs' }] })), '');
  assert.equal(html(h(Breadcrumb, { items: [] })), '');
});

test('AvatarStack shows max - 1 faces and +N past max', () => {
  const AvatarStack = load('avatarStack');
  const out = html(h(AvatarStack, { people: crowd(6) }));
  assert.match(out, /^<span role="img" aria-label="Dana Lee, Ben Carter and 4 others"/);
  assert.equal((out.match(/rounded-full border-2 border-background-default/g) || []).length, 4);
  assert.equal((out.match(/--light-bg/g) || []).length, 3 * 2);
  assert.match(out, /<span aria-hidden="true"[^>]*>\+3<\/span>/);
  assert.equal((out.match(/ -ml-2/g) || []).length, 3);
});

test('AvatarStack with onClick is one button with the same name', () => {
  const AvatarStack = load('avatarStack');
  const out = html(h(AvatarStack, { people: crowd(6), onClick: () => {} }));
  assert.match(out, /^<button type="button" aria-label="Dana Lee, Ben Carter and 4 others"/);
  assert.equal((out.match(/<button /g) || []).length, 1);
  assert.doesNotMatch(out, /role="img"/);
  assert.match(html(h(AvatarStack, { people: crowd(2), 'aria-label': 'Reviewers' })), /aria-label="Reviewers"/);
});

test('AvatarStack with a popover says so on its button', () => {
  const AvatarStack = load('avatarStack');
  const closed = html(h(AvatarStack, { people: crowd(6), onClick: () => {}, 'aria-haspopup': 'dialog', 'aria-expanded': false }));
  assert.match(closed, /^<button type="button" aria-label="[^"]*" aria-haspopup="dialog" aria-expanded="false"/);
  assert.match(html(h(AvatarStack, { people: crowd(6), onClick: () => {}, 'aria-haspopup': 'dialog', 'aria-expanded': true })), /aria-expanded="true"/);
  // Left out, the button has neither
  assert.doesNotMatch(html(h(AvatarStack, { people: crowd(6), onClick: () => {} })), /aria-haspopup|aria-expanded/);
});

test('AvatarStack shows everyone at or under max', () => {
  const AvatarStack = load('avatarStack');
  const out = html(h(AvatarStack, { people: crowd(4) }));
  assert.equal((out.match(/--light-bg/g) || []).length, 4 * 2);
  assert.doesNotMatch(out, /\+/);
  assert.equal(html(h(AvatarStack, { people: [] })), '');
});

// ItemList
const inboxItems = [
  { id: 'launch', label: 'Ben Carter', secondLabel: 'Launch plan is ready' },
  { id: 'screens', label: 'Omar Reyes', secondLabel: 'New screens for Friday' },
  { id: 'invoice', label: 'Mia Park', secondLabel: 'Invoice for October' },
];

test('ItemList puts only the selected row in the tab order', () => {
  const ItemList = load('itemList');
  const tabStops = (out) => (out.match(/tabindex="(-1|0)"/g) || []).map((m) => m.match(/-?\d+/)[0]);
  const buttons = html(h(ItemList, { id: 'inbox', items: inboxItems, selectedId: 'screens', onSelect: () => {}, 'aria-label': 'Messages' }));
  assert.match(buttons, /^<nav aria-label="Messages"/);
  assert.deepEqual(tabStops(buttons), ['-1', '0', '-1']);
  assert.match(buttons, /id="inbox-screens" role="button" tabindex="0"/);
  assert.match(buttons, /id="inbox-launch" role="button" tabindex="-1"/);
  // With no selectedId the first row is the tab stop
  assert.deepEqual(tabStops(html(h(ItemList, { id: 'inbox', items: inboxItems, onSelect: () => {}, 'aria-label': 'Messages' }))), ['0', '-1', '-1']);
  // Link rows: the tab stop is on the link
  const links = html(h(ItemList, { id: 'inbox', items: inboxItems.map((i) => ({ ...i, href: `/inbox/${i.id}` })), selectedId: 'invoice', onSelect: () => {}, 'aria-label': 'Messages' }));
  assert.equal((links.match(/<a [^>]*tabindex="-1"/g) || []).length, 2);
  assert.match(links, /<a [^>]*href="\/inbox\/invoice"[^>]*tabindex="0"|<a [^>]*tabindex="0"[^>]*href="\/inbox\/invoice"/);
  assert.equal((links.match(/tabindex=/g) || []).length, 3);
});

test('ItemList marks a selected link row aria-current page and a selected button row aria-current true', () => {
  const ItemList = load('itemList');
  const links = html(h(ItemList, { id: 'inbox', items: inboxItems.map((i) => ({ ...i, href: `/inbox/${i.id}` })), selectedId: 'launch', onSelect: () => {}, 'aria-label': 'Messages' }));
  assert.equal((links.match(/aria-current=/g) || []).length, 1);
  assert.match(links, /<a [^>]*aria-current="page"[^>]*>/);
  assert.match(links.match(/<a [^>]*aria-current="page"[^>]*>/)[0], /href="\/inbox\/launch"/);
  assert.match(links, /bg-primary-dark/);
  const buttons = html(h(ItemList, { id: 'inbox', items: inboxItems, selectedId: 'invoice', onSelect: () => {}, 'aria-label': 'Messages' }));
  assert.equal((buttons.match(/aria-current=/g) || []).length, 1);
  assert.match(buttons, /id="inbox-invoice" role="button" tabindex="0" aria-current="true"/);
});

test('ItemList renders on the server without a console.error', async () => {
  const ItemList = load('itemList');
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    await htmlWhenReady(h(ItemList, { id: 'inbox', items: inboxItems, selectedId: 'screens', onSelect: () => {}, 'aria-label': 'Messages' }));
  } finally {
    console.error = original;
  }
  assert.deepEqual(errors, []);
});

// Captured on 2.34.1, before onReorder. Without it the list renders byte for byte the same.
const itemList2341 = {
  buttons: "<nav aria-label=\"Messages\" class=\"\n        bg-background-default\n        border-r border-misc-divider\n        p-2 flex flex-col gap-0.5\n        \n      \"><div><div id=\"inbox-launch\" role=\"button\" tabindex=\"-1\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Ben Carter</span><span class=\"truncate text-body2 opacity-70 text-fg-primary\">Launch plan is ready</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></div><div><div id=\"inbox-screens\" role=\"button\" tabindex=\"0\" aria-current=\"true\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        bg-primary-dark text-primary-contrast\n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-primary-contrast\">Omar Reyes</span><span class=\"truncate text-body2 opacity-70 text-primary-contrast\">New screens for Friday</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></div><div><div id=\"inbox-invoice\" role=\"button\" tabindex=\"-1\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Mia Park</span><span class=\"truncate text-body2 opacity-70 text-fg-primary\">Invoice for October</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></div></nav>",
  links: "<nav aria-label=\"Messages\" class=\"\n        bg-background-default\n        border-r border-misc-divider\n        p-2 flex flex-col gap-0.5\n        \n      \"><div><a tabindex=\"0\" class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/inbox/launch\"><div id=\"inbox-launch\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Ben Carter</span><span class=\"truncate text-body2 opacity-70 text-fg-primary\">Launch plan is ready</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></a></div><div><a tabindex=\"-1\" class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/inbox/screens\"><div id=\"inbox-screens\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Omar Reyes</span><span class=\"truncate text-body2 opacity-70 text-fg-primary\">New screens for Friday</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></a></div><div><a tabindex=\"-1\" class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/inbox/invoice\"><div id=\"inbox-invoice\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Mia Park</span><span class=\"truncate text-body2 opacity-70 text-fg-primary\">Invoice for October</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></a></div></nav>",
};

test('ItemList renders byte for byte as on 2.34.1 without onReorder', () => {
  const ItemList = load('itemList');
  assert.equal(html(h(ItemList, { id: 'inbox', items: inboxItems, selectedId: 'screens', onSelect: () => {}, 'aria-label': 'Messages' })), itemList2341.buttons);
  assert.equal(html(h(ItemList, { id: 'inbox', items: inboxItems.map((i) => ({ ...i, href: `/inbox/${i.id}` })), onSelect: () => {}, 'aria-label': 'Messages' })), itemList2341.links);
});

const budgetItems = [
  { id: 'budget', label: 'Budget review' },
  { id: 'hiring', label: 'Hiring plan' },
];

test('ItemList shows a handle on each row only with onReorder and two or more items', () => {
  const ItemList = load('itemList');
  const base = { id: 'tasks', onSelect: () => {}, 'aria-label': 'Tasks' };
  const on = html(h(ItemList, { ...base, items: budgetItems, onReorder: () => {} }));
  assert.equal((on.match(/<button /g) || []).length, 2);
  assert.match(on, /aria-label="Reorder Budget review"/);
  assert.match(on, /aria-label="Reorder Hiring plan"/);
  assert.equal((on.match(/aria-pressed="false"/g) || []).length, 2);
  assert.equal((on.match(/draggable="true"/g) || []).length, 2);
  assert.equal((on.match(/aria-live="polite"/g) || []).length, 1);
  assert.doesNotMatch(html(h(ItemList, { ...base, items: budgetItems })), /<button |draggable|aria-live/);
  const one = html(h(ItemList, { ...base, items: budgetItems.slice(0, 1), onReorder: () => {} }));
  assert.doesNotMatch(one, /<button |draggable|aria-live/);
});

test('ItemList handle names come from reorderLabels', () => {
  const ItemList = load('itemList');
  const out = html(h(ItemList, { id: 'tasks', items: budgetItems, onSelect: () => {}, 'aria-label': 'Tasks', onReorder: () => {}, reorderLabels: { handle: (label) => `Move ${label}` } }));
  assert.match(out, /aria-label="Move Budget review"/);
});

test('ItemList keeps the default for a reorder label given as undefined', () => {
  const ItemList = load('itemList');
  const out = html(h(ItemList, { id: 'tasks', items: budgetItems, onSelect: () => {}, 'aria-label': 'Tasks', onReorder: () => {}, reorderLabels: { handle: undefined, lifted: (label) => `${label} up` } }));
  assert.match(out, /aria-label="Reorder Budget review"/);
});

test('MenuItem puts an explicit tabIndex on its link and adds nothing when none is given', () => {
  const MenuItem = load('menuItem');
  assert.equal(html(h(MenuItem, { label: 'Docs', icon: h(Plus), size: 'small', href: '/docs' })), menuItem216.href);
  assert.equal(html(h(MenuItem, { label: 'Docs', icon: h(Plus), size: 'small', href: '/docs', tabIndex: -1 })), menuItem216.href.replace('<a class=', '<a tabindex="-1" class='));
  assert.match(html(h(MenuItem, { label: 'Copy' })), /role="menuitem" tabindex="0"/);
});

// Calendar and DateField
const { todayIso: dateToday, addDays: dateAddDays } = require(path.join(dist, 'internal', 'date.js'));

test('Calendar marks the chosen day, today and the days outside the range, with one tab stop', () => {
  const Calendar = load('calendar');
  const out = html(h(Calendar, { id: 'cal', value: '2026-11-16', min: '2026-11-10', max: '2026-11-20', onChange: () => {}, 'aria-label': 'Expiry date' }));
  assert.match(out, /^<div id="cal" role="group" aria-label="Expiry date"/);
  assert.match(out, /<div id="cal-heading" aria-live="polite"[^>]*>November 2026<\/div>/);
  assert.match(out, /<table role="grid" aria-labelledby="cal-heading"/);
  assert.match(out, /<th scope="col" abbr="Sunday"[^>]*>Su<\/th>/);
  assert.match(out, /aria-label="Previous month"/);
  assert.match(out, /aria-label="Next month"/);
  // 30 days, the 16th selected and the only tab stop
  assert.equal((out.match(/<button type="button" id="cal-2026-11-/g) || []).length, 30);
  assert.equal((out.match(/tabindex="0"/g) || []).length, 1);
  assert.match(out, /<td role="gridcell" aria-selected="true" class="p-0"><button type="button" id="cal-2026-11-16" tabindex="0" aria-label="Nov 16, 2026"[^>]*class="[^"]*bg-primary-dark text-primary-contrast/);
  assert.equal((out.match(/aria-selected="true"/g) || []).length, 1);
  // The 9th is before min and the 21st after max: disabled but still a button focus can land on
  assert.match(out, /id="cal-2026-11-09" tabindex="-1" aria-label="Nov 9, 2026" aria-disabled="true"/);
  assert.match(out, /id="cal-2026-11-21" tabindex="-1" aria-label="Nov 21, 2026" aria-disabled="true"/);
  assert.doesNotMatch(out, /id="cal-2026-11-10"[^>]*aria-disabled/);
  assert.doesNotMatch(out, /disabled=""/);
  // Every day button is 40px square, so seven fit at 375px
  assert.equal((out.match(/class="w-10 h-10 /g) || []).length, 30);
});

test('Calendar puts the tab stop on today with no value, and marks it aria-current date', () => {
  const Calendar = load('calendar');
  const today = dateToday();
  const out = html(h(Calendar, { id: 'cal', value: '', onChange: () => {}, 'aria-label': 'Date' }));
  assert.match(out, new RegExp(`id="cal-${today}" tabindex="0" aria-label="[^"]+" aria-current="date"[^>]*class="[^"]*border border-fg-primary`));
  assert.equal((out.match(/aria-current="date"/g) || []).length, 1);
  assert.doesNotMatch(out, /aria-selected="true"/);
  // Today before min: the tab stop starts on min
  const later = dateAddDays(today, 40);
  const withMin = html(h(Calendar, { id: 'cal', value: '', min: later, onChange: () => {}, 'aria-label': 'Date' }));
  assert.match(withMin, new RegExp(`id="cal-${later}" tabindex="0"`));
});

test('DateField shows MM/DD/YYYY under the field and names its button after the chosen day', () => {
  const DateField = load('dateField');
  const empty = html(h(DateField, { id: 'expiry', label: 'Expiry date', value: '', onChange: () => {} }));
  assert.match(empty, /<label for="expiry" class="mb-1 text-body2 text-fg-secondary">Expiry date<\/label>/);
  assert.match(empty, /<input id="expiry" type="text"[^>]*value=""[^>]*autoComplete="off"|<input id="expiry" type="text"[^>]*autocomplete="off"/i);
  assert.match(empty, /aria-describedby="expiry-helper"/);
  assert.match(empty, /<p id="expiry-helper" class="mt-1 text-fg-secondary text-body2">MM\/DD\/YYYY<\/p>/);
  assert.match(empty, /<button[^>]*id="expiry-choose"[^>]*aria-label="Choose date"/);
  assert.match(empty, /aria-haspopup="dialog" aria-expanded="false"/);
  const chosen = html(h(DateField, { id: 'expiry', label: 'Expiry date', value: '2026-11-16', onChange: () => {} }));
  assert.match(chosen, /value="11\/16\/2026"/);
  assert.match(chosen, /aria-label="Choose date, Nov 16, 2026"/);
  // Without the calendar it is one TextField with its own label, and no button
  const typed = html(h(DateField, { id: 'birth', label: 'Date of birth', value: '1990-04-12', calendar: false, helperText: 'For example, 04/12/1990', onChange: () => {} }));
  assert.match(typed, /^<div class="flex flex-col w-full"><label for="birth"/);
  assert.match(typed, /value="04\/12\/1990"/);
  assert.match(typed, />For example, 04\/12\/1990<\/p>/);
  assert.doesNotMatch(typed, /<button/);
  // An errorText from the form replaces the helper
  const required = html(h(DateField, { id: 'expiry', label: 'Expiry date', value: '', required: true, errorText: 'Enter an expiry date.', onChange: () => {} }));
  assert.match(required, /aria-invalid="true"/);
  assert.match(required, /<p id="expiry-error" class="mt-1 text-error-text text-body2">Enter an expiry date.<\/p>/);
  assert.doesNotMatch(required, /MM\/DD\/YYYY<\/p>/);
});

// DateField at 2.24.0. Only its Popover's props changed, and the server never renders the Popover.
const dateField224 = {
  empty: "<div class=\"flex flex-col w-full\"><label for=\"expiry\" class=\"mb-1 text-body2 text-fg-secondary\">Expiry date</label><div class=\"flex flex-wrap items-start gap-small \"><div class=\"flex-1 min-w-0\"><div class=\"flex flex-col w-full\"><div class=\"relative\"><input id=\"expiry\" type=\"text\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\" aria-describedby=\"expiry-helper\" value=\"\"/></div></div></div><button id=\"expiry-choose\" aria-haspopup=\"dialog\" aria-expanded=\"false\" type=\"button\" class=\"p-2 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Choose date\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-calendar-days size-6\" aria-hidden=\"true\"><path d=\"M8 2v4\"></path><path d=\"M16 2v4\"></path><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"></rect><path d=\"M3 10h18\"></path><path d=\"M8 14h.01\"></path><path d=\"M12 14h.01\"></path><path d=\"M16 14h.01\"></path><path d=\"M8 18h.01\"></path><path d=\"M12 18h.01\"></path><path d=\"M16 18h.01\"></path></svg></button></div><p id=\"expiry-helper\" class=\"mt-1 text-fg-secondary text-body2\">MM/DD/YYYY</p></div>",
  chosen: "<div class=\"flex flex-col w-full\"><label for=\"expiry\" class=\"mb-1 text-body2 text-fg-secondary\">Expiry date</label><div class=\"flex flex-wrap items-start gap-small \"><div class=\"flex-1 min-w-0\"><div class=\"flex flex-col w-full\"><div class=\"relative\"><input id=\"expiry\" type=\"text\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\" aria-describedby=\"expiry-helper\" value=\"11/16/2026\"/></div></div></div><button id=\"expiry-choose\" aria-haspopup=\"dialog\" aria-expanded=\"false\" type=\"button\" class=\"p-2 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Choose date, Nov 16, 2026\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-calendar-days size-6\" aria-hidden=\"true\"><path d=\"M8 2v4\"></path><path d=\"M16 2v4\"></path><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"></rect><path d=\"M3 10h18\"></path><path d=\"M8 14h.01\"></path><path d=\"M12 14h.01\"></path><path d=\"M16 14h.01\"></path><path d=\"M8 18h.01\"></path><path d=\"M12 18h.01\"></path><path d=\"M16 18h.01\"></path></svg></button></div><p id=\"expiry-helper\" class=\"mt-1 text-fg-secondary text-body2\">MM/DD/YYYY</p></div>",
  typed: "<div class=\"flex flex-col w-full\"><label for=\"birth\" class=\"mb-1 text-body2 text-fg-secondary\">Date of birth</label><div class=\"relative\"><input id=\"birth\" type=\"text\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\" aria-describedby=\"birth-helper\" value=\"04/12/1990\"/></div><p id=\"birth-helper\" class=\"mt-1 text-fg-secondary text-body2\">MM/DD/YYYY</p></div>",
  required: "<div class=\"flex flex-col w-full\"><label for=\"expiry\" class=\"mb-1 text-body2 text-fg-secondary\">Expiry date<span class=\"text-error-text ml-0.5\">*</span></label><div class=\"flex flex-wrap items-start gap-small \"><div class=\"flex-1 min-w-0\"><div class=\"flex flex-col w-full\"><div class=\"relative\"><input id=\"expiry\" type=\"text\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-error-main focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-error-main\n  \" required=\"\" autoComplete=\"off\" aria-invalid=\"true\" aria-describedby=\"expiry-error\" value=\"\"/></div></div></div><button id=\"expiry-choose\" aria-haspopup=\"dialog\" aria-expanded=\"false\" type=\"button\" class=\"p-2 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Choose date\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-calendar-days size-6\" aria-hidden=\"true\"><path d=\"M8 2v4\"></path><path d=\"M16 2v4\"></path><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"></rect><path d=\"M3 10h18\"></path><path d=\"M8 14h.01\"></path><path d=\"M12 14h.01\"></path><path d=\"M16 14h.01\"></path><path d=\"M8 18h.01\"></path><path d=\"M12 18h.01\"></path><path d=\"M16 18h.01\"></path></svg></button></div><p id=\"expiry-error\" class=\"mt-1 text-error-text text-body2\">Enter an expiry date.</p></div>",
};

test('DateField renders as on 2.24.0', () => {
  const DateField = load('dateField');
  assert.equal(html(h(DateField, { id: 'expiry', label: 'Expiry date', value: '', onChange: () => {} })), dateField224.empty);
  assert.equal(html(h(DateField, { id: 'expiry', label: 'Expiry date', value: '2026-11-16', onChange: () => {} })), dateField224.chosen);
  assert.equal(html(h(DateField, { id: 'birth', label: 'Date of birth', value: '1990-04-12', calendar: false, onChange: () => {} })), dateField224.typed);
  assert.equal(html(h(DateField, { id: 'expiry', label: 'Expiry date', value: '', required: true, errorText: 'Enter an expiry date.', onChange: () => {} })), dateField224.required);
});

// EmojiPicker and its built-in set
const emojiLib = () => require(path.join(dist, 'internal', 'emoji.js'));

test('the built-in set has 96 emoji in six groups of 16, each with a name, all unique', () => {
  const { emojiGroups } = emojiLib();
  assert.deepEqual(emojiGroups.map((g) => g.label), ['Faces', 'Hands', 'Hearts and symbols', 'Work', 'Celebration', 'Nature and food']);
  assert.deepEqual(emojiGroups.map((g) => g.emojis.length), [16, 16, 16, 16, 16, 16]);
  const all = emojiGroups.flatMap((g) => g.emojis);
  assert.equal(all.length, 96);
  assert.equal(new Set(all.map((e) => e.char)).size, 96);
  assert.equal(new Set(all.map((e) => e.name.toLowerCase())).size, 96);
  assert.equal(new Set(emojiGroups.map((g) => g.id)).size, 6);
  for (const e of all) {
    // A name in sentence case: a capital first letter, no trailing period
    assert.match(e.name, /^[A-Z][A-Za-z' -]*[a-z]$/, e.char);
    assert.ok(Array.isArray(e.keywords), e.name);
  }
});

test('every built-in emoji is a single code point or one followed by U+FE0F', () => {
  const { emojiGroups, quickEmoji } = emojiLib();
  for (const e of [...emojiGroups.flatMap((g) => g.emojis), ...quickEmoji]) {
    const points = [...e.char];
    assert.ok(points.length === 1 || (points.length === 2 && points[1] === '️'), `${e.name} has ${points.length} code points`);
    assert.doesNotMatch(e.char, /‍/, `${e.name} has a joiner`);
    assert.doesNotMatch(e.char, /[\u{1F3FB}-\u{1F3FF}]/u, `${e.name} has a skin tone`);
    // Drawn as an emoji by default, or made one by U+FE0F
    if (points.length === 1) assert.match(e.char, /^\p{Emoji_Presentation}$/u, `${e.name} needs U+FE0F`);
    else assert.doesNotMatch(points[0], /\p{Emoji_Presentation}/u, `${e.name} does not need U+FE0F`);
  }
});

test('quickEmoji matches the six of the reactions case', () => {
  const { quickEmoji, emojiGroups } = emojiLib();
  assert.deepEqual(quickEmoji.map((e) => [e.char, e.name]), [
    ['👍', 'Thumbs up'], ['❤️', 'Heart'], ['😂', 'Tears of joy'], ['🎉', 'Party popper'], ['👀', 'Eyes'], ['🚀', 'Rocket'],
  ]);
  // The case's own list, so the two never drift apart
  const caseSource = fs.readFileSync(path.join(__dirname, '..', 'cases', 'message-reactions', 'quick-pick.tsx'), 'utf8');
  for (const e of quickEmoji) assert.ok(caseSource.includes(`{ emoji: '${e.char}', name: '${e.name}' }`), e.name);
  // Each is in a group too, with the same name, so a search finds it
  const all = emojiGroups.flatMap((g) => g.emojis);
  for (const e of quickEmoji) assert.equal(all.find((a) => a.char === e.char)?.name, e.name);
});

test('searchEmoji finds by name and keyword, case-insensitive', () => {
  const { emojiGroups, searchEmoji } = emojiLib();
  const chars = (q) => searchEmoji(emojiGroups, q).map((e) => e.char);
  assert.ok(chars('PARTY').includes('🎉'));
  assert.ok(chars('thumb').includes('👍'));
  assert.ok(chars('thumb').includes('👎'));
  assert.deepEqual(chars('zzz'), []);
  // A keyword: 'Party popper' is also 'congrats'
  assert.deepEqual(chars('congrat'), ['🎉']);
  // The start of a word only, not the middle
  assert.ok(!chars('opper').includes('🎉'));
  assert.ok(chars('popper').includes('🎉'));
  assert.ok(chars('  Party ').includes('🎉'));
  // Each emoji once, even when two groups hold it
  const twice = [{ id: 'a', label: 'A', emojis: [emojiGroups[0].emojis[0]] }, { id: 'b', label: 'B', emojis: [emojiGroups[0].emojis[0]] }];
  assert.equal(searchEmoji(twice, emojiGroups[0].emojis[0].name).length, 1);
});

test('EmojiPicker names each emoji and marks the selected ones pressed', () => {
  const EmojiPicker = load('emojiPicker');
  const out = html(h(EmojiPicker, { id: 'react', onPick: () => {}, selected: ['🎉', '👍'] }));
  assert.match(out, /^<div id="react" role="group" aria-label="Emoji"/);
  assert.match(out, /<input id="react-search" type="search"[^>]*aria-label="Search emoji"/);
  assert.match(out, /<p id="react-status" role="status" aria-live="polite"[^>]*>96 emoji<\/p>/);
  // 'Frequently used' and the six groups, each a group named by its h3
  const headings = [...out.matchAll(/<h3 id="([^"]+)"[^>]*>([^<]+)<\/h3>/g)].map((m) => m[2]);
  assert.deepEqual(headings, ['Frequently used', 'Faces', 'Hands', 'Hearts and symbols', 'Work', 'Celebration', 'Nature and food']);
  assert.equal((out.match(/role="group" aria-labelledby="react-group-/g) || []).length, 7);
  // 6 + 96 buttons, 40px square, each named by its emoji's name; the glyph is hidden
  const buttons = out.match(/<button [^>]*>/g) || [];
  assert.equal(buttons.length, 102);
  for (const b of buttons) assert.match(b, /class="w-10 h-10 /);
  assert.match(out, /<button type="button" tabindex="-1" aria-label="Rocket"[^>]*><span aria-hidden="true"[^>]*>🚀<\/span><\/button>/);
  // One tab stop in the grid: the first emoji
  assert.equal((out.match(/<button [^>]*tabindex="0"/g) || []).length, 1);
  assert.match(buttons[0], /tabindex="0" aria-label="Thumbs up"/);
  // The selected ones, in 'Frequently used' and in their group
  assert.equal((out.match(/aria-pressed="true"/g) || []).length, 4);
  assert.equal((out.match(/aria-label="Party popper" aria-pressed="true"[^>]*class="[^"]*bg-background-accent200/g) || []).length, 2);
  // Given selected, every emoji is a toggle; without it, none is
  assert.equal((out.match(/aria-pressed="false"/g) || []).length, 98);
  assert.match(out, /aria-label="Rocket" aria-pressed="false"/);
  assert.match(out, /<input id="react-search" type="search"[^>]*aria-describedby="react-status"/);
  assert.doesNotMatch(html(h(EmojiPicker, { id: 'plain', onPick: () => {} })), /aria-pressed/);
  // An app's own set and name
  const own = html(h(EmojiPicker, { id: 'own', onPick: () => {}, frequent: [], groups: [{ id: 'team', label: 'Team', emojis: [{ char: '🦄', name: 'Unicorn', keywords: [] }] }], 'aria-label': 'Team emoji' }));
  assert.match(own, /aria-label="Team emoji"/);
  assert.match(own, />1 emoji<\/p>/);
  assert.doesNotMatch(own, /Frequently used/);
});

// DropZone and its file check
const dropLib = () => require(path.join(dist, 'internal', 'dropZone.js'));
const file = (name, type, size = 100) => ({ name, type, size });

test('checkFiles accepts by MIME type, wildcard and extension', () => {
  const { checkFiles } = dropLib();
  const files = [file('a.png', 'image/png'), file('b.jpg', 'image/jpeg'), file('c.pdf', 'application/pdf'), file('D.PDF', ''), file('e.txt', 'text/plain'), file('f.png', '')];
  const run = (accept) => checkFiles(files, { accept, multiple: true });
  assert.deepEqual(run(['image/png']).accepted, [0]);
  assert.deepEqual(run(['image/*']).accepted, [0, 1]);
  assert.deepEqual(run(['.pdf']).accepted, [2, 3]);
  // A file with no type is matched by extension only
  assert.deepEqual(run(['image/png']).accepted, [0]);
  assert.deepEqual(run(['image/*', '.png']).accepted, [0, 1, 5]);
  assert.deepEqual(run(undefined).accepted, [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(run([]).accepted, [0, 1, 2, 3, 4, 5]);
});

test('checkFiles rejects a wrong type and a large file with their reasons', () => {
  const { checkFiles } = dropLib();
  const out = checkFiles([file('notes.txt', 'text/plain'), file('big.png', 'image/png', 6000), file('ok.png', 'image/png', 5000)], { accept: ['image/*'], maxBytes: 5000, multiple: true });
  assert.deepEqual(out.accepted, [2]);
  assert.deepEqual(out.rejected, [{ name: 'notes.txt', reason: 'type' }, { name: 'big.png', reason: 'size' }]);
});

test('checkFiles rejects extra files with count when multiple is off or maxFiles is passed', () => {
  const { checkFiles } = dropLib();
  const three = [file('1.png', 'image/png'), file('2.png', 'image/png'), file('3.png', 'image/png')];
  const single = checkFiles(three, { multiple: false });
  assert.deepEqual(single.accepted, [0]);
  assert.deepEqual(single.rejected, [{ name: '2.png', reason: 'count' }, { name: '3.png', reason: 'count' }]);
  const capped = checkFiles(three, { multiple: true, maxFiles: 2 });
  assert.deepEqual(capped.accepted, [0, 1]);
  assert.deepEqual(capped.rejected, [{ name: '3.png', reason: 'count' }]);
  // maxFiles is ignored without multiple, and a bad file does not use up a place
  assert.deepEqual(checkFiles(three, { multiple: false, maxFiles: 3 }).accepted, [0]);
  assert.deepEqual(checkFiles([file('x.txt', 'text/plain'), ...three], { accept: ['image/*'], multiple: false }).accepted, [1]);
  assert.deepEqual(checkFiles(three, { multiple: true }).accepted, [0, 1, 2]);
});

test('DropZone large names its group by the label and has one Choose File button', () => {
  const DropZone = load('dropZone');
  const out = html(h(DropZone, { id: 'photo', label: 'Drop a picture here', hint: 'JPG, PNG or WebP, up to 5 MB', accept: ['image/*'], onFiles: () => {} }));
  assert.match(out, /<div id="photo" role="group" aria-labelledby="photo-label"/);
  assert.match(out, /<span id="photo-label"[^>]*>Drop a picture here<\/span>/);
  assert.equal((out.match(/<button/g) || []).length, 1);
  assert.match(out, /<button[^>]*aria-describedby="photo-hint"[^>]*>.*Choose File/);
  assert.deepEqual(['border-2', 'border-dashed', 'border-misc-divider', 'rounded-control'].filter((c) => !classOf(out).includes(c)), []);
  assert.match(out, /<input id="photo-input" type="file"[^>]*accept="image\/\*"/);
  assert.doesNotMatch(out, /<input[^>]*\bmultiple\b/);
  assert.match(out, /<span id="photo-hint"[^>]*>JPG, PNG or WebP, up to 5 MB<\/span>/);
  assert.match(html(h(DropZone, { id: 'd', label: 'Drop', disabled: true, onFiles: () => {} })), /<button[^>]*disabled/);
});

test('DropZone loading keeps its Button focusable and busy, with its label', () => {
  const DropZone = load('dropZone');
  const props = { id: 'avatar', label: 'Profile picture', size: 'compact', buttonLabel: 'Change Picture', onFiles: () => {} };
  const out = html(h(DropZone, { ...props, loading: true }));
  assert.match(out, /<button[^>]*aria-disabled="true"[^>]*aria-busy="true"/);
  assert.doesNotMatch(out, /<button[^>]*\sdisabled=""/);
  assert.match(out, /Change Picture/);
  // Not loading: the same markup as before the prop existed
  assert.equal(html(h(DropZone, { ...props, loading: false })), html(h(DropZone, props)));
  assert.doesNotMatch(html(h(DropZone, props)), /aria-busy/);
});

test('DropZone compact renders its children before the button', () => {
  const DropZone = load('dropZone');
  const out = html(h(DropZone, { id: 'avatar', label: 'Profile picture', size: 'compact', hint: 'Up to 5 MB', multiple: true, onFiles: () => {} }, h('span', { id: 'face' }, 'Face')));
  assert.ok(out.indexOf('id="face"') > 0 && out.indexOf('id="face"') < out.indexOf('<button'));
  assert.match(out, /role="group" aria-labelledby="avatar-label"/);
  assert.match(out, /<span id="avatar-label" class="sr-only">Profile picture<\/span>/);
  assert.match(out, /<input[^>]*\bmultiple=""/);
  assert.doesNotMatch(out, /border-dashed border-misc-divider/);
});

test('DropZone drag border uses the primary text color, which the gate already checks', () => {
  const { pairsFor } = require(path.join(__dirname, 'tokens', 'contrast-pairs.js'));
  const pair = pairsFor(require(path.join(__dirname, '..', 'designTokens.js')).colors.light).find((p) => p.pair === 'text.primary on background.default');
  assert.ok(pair && pair.gated && pair.min === 4.5);
  const DropZone = load('dropZone');
  assert.doesNotMatch(html(h(DropZone, { id: 'd', label: 'Drop', onFiles: () => {} })), /border-accent-main|border-fg-primary/);
  assert.match(fs.readFileSync(path.join(dist, 'components', 'dropZone.jsx'), 'utf8'), /border-fg-primary/);
  assert.doesNotMatch(fs.readFileSync(path.join(dist, 'components', 'dropZone.jsx'), 'utf8'), /border-accent-main/);
});

// TitleBar and Heading output captured on 2.23.0, before TitleBar took meta and Heading took a ref.
const titleBar223 = "<div class=\"flex min-w-0 items-center gap-2 flex-wrap md:flex-nowrap\"><div class=\"flex shrink-0 basis-full items-center md:basis-auto\"><b>Back</b></div><h1 tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Inbox</h1><div class=\"hidden md:flex shrink-0 items-center gap-2\"><button>New</button></div><div class=\"flex shrink-0 items-center gap-2 md:hidden\"><button>Some</button></div></div>";
const heading223 = "<h2 tabindex=\"-1\" class=\"text-h6 text-fg-primary \">Step one</h2>";

test('TitleBar renders as on 2.23.0', async () => {
  const TitleBar = load('titleBar');
  assert.equal(await htmlWhenReady(h(TitleBar, { title: 'Inbox', back: h('b', null, 'Back'), actions: h('button', null, 'New'), phoneActions: h('button', null, 'Some') })), titleBar223);
});

test('Heading renders as on 2.23.0', async () => {
  const Heading = load('heading');
  assert.equal(await htmlWhenReady(h(Heading, { level: 2, tabIndex: -1 }, 'Step one')), heading223);
});

test('TitleBar meta sits under the heading, outside it', () => {
  const TitleBar = load('titleBar');
  const out = html(h(TitleBar, { title: 'Launch checklist', meta: h('span', null, 'Due Nov 20') }));
  const heading = out.match(/<h1[^>]*>.*?<\/h1>/)[0];
  assert.doesNotMatch(heading, /Due Nov 20/);
  assert.ok(out.indexOf('</h1>') < out.indexOf('Due Nov 20'));
  assert.match(out, /<div class="flex flex-wrap items-center gap-small text-body2 text-fg-secondary"><span>Due Nov 20<\/span><\/div>/);
});

test('Heading forwards its ref to the heading element', () => {
  const Heading = load('heading');
  assert.equal(Heading.$$typeof, Symbol.for('react.forward_ref'));
  // No DOM in this runner: call the render function and check the ref lands on the h2 element it returns.
  const ref = React.createRef();
  const element = Heading.render({ level: 2, children: 'Step' }, ref);
  assert.equal(element.type, 'h2');
  assert.equal(element.ref ?? element.props.ref, ref);
  assert.equal(html(h(Heading, { level: 2, ref }, 'Step')), '<h2 class="text-h6 text-fg-primary ">Step</h2>');
});

// Batch 10: money in a currency's own decimals, a percent change in points
test('formatMoney in USD prints as on 2.24.0', () => {
  const cases = [
    [[1240], '$1,240.00'],
    [[0], '$0.00'],
    [[0.004], '< $0.01'],
    [[0.01], '$0.01'],
    [[9999999], '$9,999,999.00'],
    [[9999999, { compact: true }], '$10M'],
    [[12400, { compact: true }], '$12.4K'],
    [[1240, { compact: true }], '$1,240.00'],
    [[12.5, { currency: 'EUR' }], '€12.50'],
    [[-0.004], '> -$0.01'],
    [[-5], '-$5.00'],
    [[-0], '$0.00'],
    [[-0, { compact: true }], '$0.00'],
    [[-1240.5], '-$1,240.50'],
    [[12345, { compact: true }], '$12.3K'],
    [[1234567, { compact: true }], '$1.2M'],
    [[-0.004, { compact: true }], '> -$0.01'],
  ];
  for (const [args, expected] of cases) assert.equal(fmt.formatMoney(...args), expected, JSON.stringify(args));
});

const statTile224 = {
  count: '<dl class="flex min-w-0 flex-col gap-1"><dt class="text-caption text-fg-secondary">Seats</dt><dd class="flex items-center min-h-[1.8125rem]"><span class="min-w-0 break-words font-mono tabular-nums text-fg-primary text-h5">1,240</span></dd><dd class="m-0 flex items-center gap-1 text-body2 text-fg-secondary"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-up size-4 shrink-0" aria-hidden="true"><path d="m5 12 7-7 7 7"></path><path d="M12 19V5"></path></svg>Up 24% from last week</dd></dl>',
  money: '<dl class="flex min-w-0 flex-col gap-1"><dt class="text-caption text-fg-secondary">Revenue</dt><dd class="flex items-center min-h-[1.8125rem]"><span class="min-w-0 break-words font-mono tabular-nums text-fg-primary text-h5"><span aria-hidden="true">$12.4K</span><span class="sr-only">$12,400.00</span></span></dd><dd class="m-0 flex items-center gap-1 text-body2 text-fg-secondary"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-up size-4 shrink-0" aria-hidden="true"><path d="m5 12 7-7 7 7"></path><path d="M12 19V5"></path></svg>Up 24% from last week</dd></dl>',
  duration: '<dl class="flex min-w-0 flex-col gap-1"><dt class="text-caption text-fg-secondary">Time</dt><dd class="flex items-center min-h-[1.8125rem]"><span class="min-w-0 break-words font-mono tabular-nums text-fg-primary text-h5">1.2 s</span></dd><dd class="m-0 flex items-center gap-1 text-body2 text-fg-secondary"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-down size-4 shrink-0" aria-hidden="true"><path d="M12 5v14"></path><path d="m19 12-7 7-7-7"></path></svg>Down 20% from last week</dd></dl>',
  percentNoPrevious: "<dl class=\"flex min-w-0 flex-col gap-1\"><dt class=\"text-caption text-fg-secondary\">Uptime</dt><dd class=\"flex items-center min-h-[1.8125rem]\"><span class=\"min-w-0 break-words font-mono tabular-nums text-fg-primary text-h5\">99%</span></dd></dl>",
  percentEqual: "<dl class=\"flex min-w-0 flex-col gap-1\"><dt class=\"text-caption text-fg-secondary\">Uptime</dt><dd class=\"flex items-center min-h-[1.8125rem]\"><span class=\"min-w-0 break-words font-mono tabular-nums text-fg-primary text-h5\">99%</span></dd><dd class=\"m-0 flex items-center gap-1 text-body2 text-fg-secondary\">No change from last week</dd></dl>",
};

test('StatTile renders as on 2.24.0', () => {
  assert.equal(html(h(StatTile, { label: 'Seats', value: 1240, previous: 1000 })), statTile224.count);
  assert.equal(html(h(StatTile, { label: 'Revenue', value: 12400, format: 'money', previous: 10000 })), statTile224.money);
  assert.equal(html(h(StatTile, { label: 'Time', value: 1200, format: 'duration', previous: 1500 })), statTile224.duration);
  // A percent tile with no change line, or with no change, is unchanged
  assert.equal(html(h(StatTile, { label: 'Uptime', value: 0.995, format: 'percent' })), statTile224.percentNoPrevious);
  assert.equal(html(h(StatTile, { label: 'Uptime', value: 0.995, format: 'percent', previous: 0.995 })), statTile224.percentEqual);
});

test("formatMoney uses the currency's own decimals", () => {
  // Intl puts a no-break space between a code and the number, so 'KWD' never ends a line alone
  assert.equal(fmt.formatMoney(1240, { currency: 'JPY' }), '¥1,240');
  assert.equal(fmt.formatMoney(1240, { currency: 'KRW' }), '₩1,240');
  assert.equal(fmt.formatMoney(1240, { currency: 'KWD' }), 'KWD\u00a01,240.000');
  assert.equal(fmt.formatMoney(1240, { currency: 'BHD' }), 'BHD\u00a01,240.000');
  assert.equal(fmt.formatMoney(0.4, { currency: 'JPY' }), '< ¥1');
  assert.equal(fmt.formatMoney(0.0004, { currency: 'KWD' }), '< KWD\u00a00.001');
  assert.equal(fmt.formatMoney(-0.4, { currency: 'JPY' }), '> -¥1');
  assert.equal(fmt.formatMoney(1234567, { currency: 'JPY', compact: true }), '¥1.2M');
  assert.equal(fmt.formatMoney(0, { currency: 'JPY' }), '¥0');
  assert.equal(fmt.formatMoney(1, { currency: 'JPY' }), '¥1');
});

test('formatMoney prints a dash for a currency Intl rejects', () => {
  assert.doesNotThrow(() => fmt.formatMoney(5, { currency: 'US' }));
  assert.equal(fmt.formatMoney(5, { currency: 'US' }), '–');
  assert.equal(fmt.formatMoney(0.001, { currency: 'US' }), '–');
  assert.equal(fmt.formatMoney(50000, { currency: 'US', compact: true }), '–');
});

test('formatChange in points', () => {
  const pts = (a, b, period) => fmt.formatChange(a, b, period, { as: 'points' });
  assert.deepEqual(pts(0.12, 0.09), { direction: 'up', text: 'Up 3 pts from last week' });
  assert.deepEqual(pts(0.12, 0.11), { direction: 'up', text: 'Up 1 pt from last week' });
  assert.deepEqual(pts(0.09, 0.1), { direction: 'down', text: 'Down 1 pt from last week' });
  assert.deepEqual(pts(0.05, 0.12), { direction: 'down', text: 'Down 7 pts from last week' });
  assert.equal(pts(0.1204, 0.12).text, 'Up < 1 pt from last week');
  assert.equal(pts(0.12, 0.1204).text, 'Down < 1 pt from last week');
  assert.deepEqual(pts(0.12, 0), { direction: 'up', text: 'Up 12 pts from last week' });
  assert.deepEqual(pts(0.12, 0.12), { direction: 'same', text: 'No change from last week' });
  assert.equal(pts(0.12, 0.09, 'day').text, 'Up 3 pts from yesterday');
  assert.deepEqual(pts(0.12, null), { direction: null, text: '' });
  assert.deepEqual(pts(NaN, 0.1), { direction: null, text: '' });
  // The default stays relative
  assert.equal(fmt.formatChange(0.12, 0.09).text, 'Up 33% from last week');
  assert.equal(fmt.formatChange(0.12, 0.09, 'week', {}).text, 'Up 33% from last week');
});

test('a percent StatTile says its change in points', () => {
  const out = html(h(StatTile, { label: 'Open rate', value: 0.12, previous: 0.09, format: 'percent' }));
  assert.match(out, />12%</);
  assert.match(out, /Up 3 pts from last week/);
  assert.doesNotMatch(out, /Up \d+%/);
  assert.match(html(h(StatTile, { label: 'Open rate', value: 0.12, previous: 0, format: 'percent' })), /Up 12 pts from last week/);
});

test('a percent StatTile is heard in percentage points', () => {
  const tile = (value, previous) => html(h(StatTile, { label: 'Open rate', value, previous, format: 'percent' }));
  // The tile shows 'pts'; a screen reader hears the words
  assert.match(tile(0.12, 0.09), /<span aria-hidden="true">Up 3 pts from last week<\/span><span class="sr-only">Up 3 percentage points from last week<\/span>/);
  assert.match(tile(0.09, 0.1), /<span aria-hidden="true">Down 1 pt from last week<\/span><span class="sr-only">Down 1 percentage point from last week<\/span>/);
  assert.match(tile(0.1204, 0.12), /<span class="sr-only">Up &lt; 1 percentage point from last week<\/span>/);
  // A line with no points has nothing to spell out
  assert.match(tile(0.12, 0.12), />No change from last week<\/dd>/);
  assert.doesNotMatch(tile(0.12, 0.12), /sr-only/);
});

test('BarChart labels a month with four x labels, by point count', () => {
  const BarChart = load('barChart');
  const days = (n) => Array.from({ length: n }, (_, i) => ({ label: `D${i + 1}`, value: i + 1 }));
  const titles = (n) => [...html(h(BarChart, { ...barProps, data: days(n) })).matchAll(/title="([^"]+)"/g)].map((m) => m[1]);
  // Past 24 points six labels leave too little room on a phone, so a month gets four
  assert.deepEqual(titles(30), ['D1', 'D9', 'D17', 'D30']);
  assert.deepEqual(titles(25), ['D1', 'D8', 'D15', 'D25']);
  // Up to 24 points the six-label rule stays
  assert.deepEqual(titles(24), ['D1', 'D5', 'D9', 'D13', 'D17', 'D24']);
  assert.deepEqual(titles(7), ['D1', 'D3', 'D5', 'D7']);
});

const grid224 = {
  compact4: '<div class="grid grid-cols-2 md:grid-cols-4  gap-large "><i>a</i><i>b</i></div>',
  three: '<div class="grid grid-cols-1 md:grid-cols-3  gap-large "><i>a</i></div>',
  start: '<div class="grid grid-cols-1 md:grid-cols-2 items-start gap-small x"><i>a</i></div>',
};

test('Grid renders as on 2.24.0', () => {
  assert.equal(html(h(Grid, { compact: true, columns: 4 }, h('i', null, 'a'), h('i', null, 'b'))), grid224.compact4);
  assert.equal(html(h(Grid, { columns: 3 }, h('i', null, 'a'))), grid224.three);
  assert.equal(html(h(Grid, { columns: 2, align: 'start', gap: 'small', className: 'x' }, h('i', null, 'a'))), grid224.start);
  // `from="md"` is the default
  assert.equal(html(h(Grid, { compact: true, columns: 4, from: 'md' }, h('i', null, 'a'), h('i', null, 'b'))), grid224.compact4);
});

test('Grid from lg sets its columns from lg', () => {
  assert.equal(
    html(h(Grid, { compact: true, columns: 4, from: 'lg' }, h('i', null, 'a'))),
    '<div class="grid grid-cols-2 lg:grid-cols-4  gap-large "><i>a</i></div>',
  );
  assert.equal(html(h(Grid, { columns: 3, from: 'lg' }, h('i', null, 'a'))), '<div class="grid grid-cols-1 lg:grid-cols-3  gap-large "><i>a</i></div>');
  assert.equal(
    html(h(Grid, { columns: 2, from: 'lg', align: 'start', className: 'x' }, h('i', null, 'a'))),
    '<div class="grid grid-cols-1 lg:grid-cols-2 items-start gap-large x"><i>a</i></div>',
  );
});

// Alert renders nothing until its enter delay passes, so a plain server render is empty. This renders it as it is
// once shown: every useState(false) in the render (isVisible, shouldRender, isPaused) starts as true.
const shownAlert = (props) => {
  const real = React.useState;
  React.useState = (init) => (init === false ? [true, () => {}] : real(init));
  try {
    return html(h(Alert, props));
  } finally {
    React.useState = real;
  }
};
// The close icon is looked up by name; once loaded, a plain render shows it
const closeIconReady = () => htmlWhenReady(h(IconButton, { color: 'iconOnly', state: 'enabled', size: 'small', iconName: 'X' }));
const alertTwoLines = { message: 'Saved', secondMessage: 'All changes are in.', showCloseButton: true, variant: 'inline' };

const alert224 = {
  success: '<div role="status" class="flex items-start justify-between w-full p-2 rounded-control transition-[opacity,transform] duration-[var(--os-duration-pop)] ease-spring motion-reduce:transition-none bg-success-alertBg opacity-100 translate-y-0 "><div class="flex items-start gap-2 text-fg-primary"><div class="flex flex-col text-left pt-[3px]"><span class="text-body2">Saved</span><span class="text-body2 opacity-70">All changes are in.</span></div></div><div class="ml-4"><button type="button" class="p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center" aria-label="Dismiss" data-os-press="lean"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x size-5" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div></div>',
  warning: '<div role="status" class="flex items-start justify-between w-full p-2 rounded-control transition-[opacity,transform] duration-[var(--os-duration-pop)] ease-spring motion-reduce:transition-none bg-warning-alertBg opacity-100 translate-y-0 "><div class="flex items-start gap-2 text-fg-primary"><div class="flex flex-col text-left pt-[3px]"><span class="text-body2">Saved</span><span class="text-body2 opacity-70">All changes are in.</span></div></div><div class="ml-4"><button type="button" class="p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center" aria-label="Dismiss" data-os-press="lean"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x size-5" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div></div>',
  error: '<div role="alert" class="flex items-start justify-between w-full p-2 rounded-control transition-[opacity,transform] duration-[var(--os-duration-pop)] ease-spring motion-reduce:transition-none bg-error-alertBg opacity-100 translate-y-0 "><div class="flex items-start gap-2 text-fg-primary"><div class="flex flex-col text-left pt-[3px]"><span class="text-body2">Saved</span><span class="text-body2 opacity-70">All changes are in.</span></div></div><div class="ml-4"><button type="button" class="p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center" aria-label="Dismiss" data-os-press="lean"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x size-5" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div></div>',
  info: '<div role="status" class="flex items-start justify-between w-full p-2 rounded-control transition-[opacity,transform] duration-[var(--os-duration-pop)] ease-spring motion-reduce:transition-none bg-info-alertBg opacity-100 translate-y-0 "><div class="flex items-start gap-2 text-fg-primary"><div class="flex flex-col text-left pt-[3px]"><span class="text-body2">Saved</span><span class="text-body2 opacity-70">All changes are in.</span></div></div><div class="ml-4"><button type="button" class="p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center" aria-label="Dismiss" data-os-press="lean"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x size-5" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div></div>',
  default: '<div role="status" class="flex items-start justify-between w-full p-2 rounded-control transition-[opacity,transform] duration-[var(--os-duration-pop)] ease-spring motion-reduce:transition-none bg-secondary-main opacity-100 translate-y-0 "><div class="flex items-start gap-2 text-secondary-contrast"><div class="flex flex-col text-left pt-[3px]"><span class="text-body2">Saved</span><span class="text-body2 opacity-70">All changes are in.</span></div></div><div class="ml-4"><button type="button" class="p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center" aria-label="Dismiss" data-os-press="lean"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x size-5" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div></div>',
  toast: '<div class="fixed top-4 inset-x-0 z-[var(--os-z-overlay)] flex justify-center pointer-events-none"><div role="status" class="flex items-center justify-between w-full p-2 rounded-control transition-[opacity,transform] duration-[var(--os-duration-pop)] ease-spring motion-reduce:transition-none bg-info-alertBg opacity-100 translate-y-0 max-w-md pointer-events-auto"><div class="flex items-start gap-2 text-fg-primary"><div class="flex flex-col text-left "><span class="text-body2">Saved</span></div></div></div></div>',
};

test('Alert renders as on 2.24.0', async () => {
  await closeIconReady();
  for (const type of ['success', 'warning', 'error', 'info', 'default']) {
    assert.equal(shownAlert({ type, ...alertTwoLines }), alert224[type], type);
    assert.equal(shownAlert({ type, ...alertTwoLines, announce: true }), alert224[type], type);
  }
  assert.equal(shownAlert({ type: 'info', message: 'Saved' }), alert224.toast);
});

test('Alert announce false has no role', async () => {
  await closeIconReady();
  for (const type of ['success', 'warning', 'error', 'info', 'default']) {
    const quiet = shownAlert({ type, ...alertTwoLines, announce: false });
    assert.doesNotMatch(quiet, /role=/, type);
    // Only the role goes
    assert.equal(quiet, alert224[type].replace(/ role="(status|alert)"/, ''), type);
  }
});

// An unlabelled Select is now named by its value: it gains an aria-labelledby and an id on the value text.
// Strip both to get the 2.24.0 markup. A labelled Select gets neither and is byte for byte the 2.24.0 markup.
function selectBefore225(markup) {
  return markup
    .replace(/ aria-labelledby="[^"]*"/, '')
    .replace(/ id="[^"]*-value"/, '');
}

// Select output captured on 2.24.0, before it named itself with its label and its value.
// A labelled Select is byte for byte the same. An unlabelled one only gains aria-labelledby and the value id.
const select224 = {
  singleValue: { props: {"options":[{"value":"a","label":"Alpha"},{"value":"b","label":"Beta","iconName":"Plus"},{"value":"c","label":"Gamma"}],"value":"b"}, markup: "<div class=\"relative \" style=\"width:100%\"><div role=\"combobox\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-controls=\":R0:\" class=\"\n          rounded-control\n          border border-actionOutlinedBorder-enabled bg-background-default\n      hover:border-fg-secondary hover:bg-action-hover\n          cursor-pointer\n          transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        \" tabindex=\"0\"><div class=\"flex items-center justify-between px-2 py-[7px] text-fg-primary\"><div class=\"flex items-center gap-2 flex-1 overflow-hidden\"><span class=\"text-body1 truncate\">Beta</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down \n              w-6 h-6 flex-shrink-0 ml-1\n              text-fg-secondary\n              transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></div></div></div>" },
  singleNone: { props: {"options":[{"value":"a","label":"Alpha"},{"value":"b","label":"Beta","iconName":"Plus"},{"value":"c","label":"Gamma"}]}, markup: "<div class=\"relative \" style=\"width:100%\"><div role=\"combobox\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-controls=\":R0:\" class=\"\n          rounded-control\n          border border-actionOutlinedBorder-enabled bg-background-default\n      hover:border-fg-secondary hover:bg-action-hover\n          cursor-pointer\n          transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        \" tabindex=\"0\"><div class=\"flex items-center justify-between px-2 py-[7px] text-fg-primary\"><div class=\"flex items-center gap-2 flex-1 overflow-hidden\"><span class=\"text-body1 truncate\">Label</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down \n              w-6 h-6 flex-shrink-0 ml-1\n              text-fg-secondary\n              transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></div></div></div>" },
  singleLabelled: { props: {"options":[{"value":"a","label":"Alpha"},{"value":"b","label":"Beta","iconName":"Plus"},{"value":"c","label":"Gamma"}],"value":"b","aria-label":"Letter"}, markup: "<div class=\"relative \" style=\"width:100%\"><div role=\"combobox\" aria-label=\"Letter\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-controls=\":R0:\" class=\"\n          rounded-control\n          border border-actionOutlinedBorder-enabled bg-background-default\n      hover:border-fg-secondary hover:bg-action-hover\n          cursor-pointer\n          transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        \" tabindex=\"0\"><div class=\"flex items-center justify-between px-2 py-[7px] text-fg-primary\"><div class=\"flex items-center gap-2 flex-1 overflow-hidden\"><span class=\"text-body1 truncate\">Beta</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down \n              w-6 h-6 flex-shrink-0 ml-1\n              text-fg-secondary\n              transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></div></div></div>" },
  singleId: { props: {"options":[{"value":"a","label":"Alpha"},{"value":"b","label":"Beta","iconName":"Plus"},{"value":"c","label":"Gamma"}],"value":"a","id":"letter","aria-label":"Letter","aria-describedby":"h"}, markup: "<div class=\"relative \" style=\"width:100%\"><div role=\"combobox\" id=\"letter\" aria-label=\"Letter\" aria-describedby=\"h\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-controls=\":R0:\" class=\"\n          rounded-control\n          border border-actionOutlinedBorder-enabled bg-background-default\n      hover:border-fg-secondary hover:bg-action-hover\n          cursor-pointer\n          transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        \" tabindex=\"0\"><div class=\"flex items-center justify-between px-2 py-[7px] text-fg-primary\"><div class=\"flex items-center gap-2 flex-1 overflow-hidden\"><span class=\"text-body1 truncate\">Alpha</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down \n              w-6 h-6 flex-shrink-0 ml-1\n              text-fg-secondary\n              transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></div></div></div>" },
  multiValue: { props: {"options":[{"value":"a","label":"Alpha"},{"value":"b","label":"Beta","iconName":"Plus"},{"value":"c","label":"Gamma"}],"value":["a","c"],"multiple":true,"aria-label":"Tags"}, markup: "<div class=\"relative \" style=\"width:100%\"><div role=\"combobox\" aria-label=\"Tags\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-controls=\":R0:\" class=\"\n          rounded-control\n          border border-actionOutlinedBorder-enabled bg-background-default\n      hover:border-fg-secondary hover:bg-action-hover\n          cursor-pointer\n          transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        \" tabindex=\"0\"><div class=\"flex items-center justify-between px-2 py-[7px] text-fg-primary\"><div class=\"flex items-center gap-2 flex-1 overflow-hidden\"><span class=\"text-body1 truncate\">Alpha, Gamma</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down \n              w-6 h-6 flex-shrink-0 ml-1\n              text-fg-secondary\n              transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></div></div></div>" },
  multiNone: { props: {"options":[{"value":"a","label":"Alpha"},{"value":"b","label":"Beta","iconName":"Plus"},{"value":"c","label":"Gamma"}],"value":[],"multiple":true,"placeholder":"Pick"}, markup: "<div class=\"relative \" style=\"width:100%\"><div role=\"combobox\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-controls=\":R0:\" class=\"\n          rounded-control\n          border border-actionOutlinedBorder-enabled bg-background-default\n      hover:border-fg-secondary hover:bg-action-hover\n          cursor-pointer\n          transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        \" tabindex=\"0\"><div class=\"flex items-center justify-between px-2 py-[7px] text-fg-primary\"><div class=\"flex items-center gap-2 flex-1 overflow-hidden\"><span class=\"text-body1 truncate\">Pick</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down \n              w-6 h-6 flex-shrink-0 ml-1\n              text-fg-secondary\n              transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></div></div></div>" },
  disabled: { props: {"options":[{"value":"a","label":"Alpha"},{"value":"b","label":"Beta","iconName":"Plus"},{"value":"c","label":"Gamma"}],"value":"a","disabled":true,"width":200}, markup: "<div class=\"relative \" style=\"width:200px\"><div role=\"combobox\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-controls=\":R0:\" aria-disabled=\"true\" class=\"\n          rounded-control\n          border border-actionOutlinedBorder-disabled bg-background-default\n          cursor-not-allowed\n          transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        \" tabindex=\"-1\"><div class=\"flex items-center justify-between px-2 py-[7px] text-fg-disabled\"><div class=\"flex items-center gap-2 flex-1 overflow-hidden\"><span class=\"text-body1 truncate\">Alpha</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down \n              w-6 h-6 flex-shrink-0 ml-1\n              text-fg-disabled\n              transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></div></div></div>" },
};

test('Select renders as on 2.24.0: a labelled one byte for byte, an unlabelled one except its labelledby and value id', () => {
  const Select = load('select');
  for (const [name, { props, markup }] of Object.entries(select224)) {
    const now = html(h(Select, props));
    if (props['aria-label']) assert.equal(now, markup, name);
    else {
      assert.match(now, / aria-labelledby=":R[^"]*:-value"/, name);
      assert.equal(selectBefore225(now), markup, name);
    }
  }
});

test('Select without an aria-label is named by its value text; with one it keeps its 2.24.0 name', () => {
  const Select = load('select');
  const bare = html(h(Select, selectOptions));
  const [, valueId] = bare.match(/aria-labelledby="([^"]+)"/);
  assert.match(bare, new RegExp(`<span id="${valueId}" class="text-body1 truncate">A</span>`));
  assert.doesNotMatch(bare, /aria-label=/);
  // Nothing chosen: the placeholder is the value text
  assert.match(html(h(Select, { options: selectOptions.options })), /id=":R[^"]*:-value" class="text-body1 truncate">Label</);
  const labelled = html(h(Select, { ...selectOptions, id: 'lang', 'aria-label': 'Language' }));
  assert.doesNotMatch(labelled, /aria-labelledby/);
  assert.doesNotMatch(labelled, /-value/);
});

const markdownReply = [
  '# Set up exports',
  '',
  'Turn on **exports** and read [the guide](https://acme.example/guide) or [write to us](mailto:help@acme.example).',
  '',
  '## Steps',
  '### Last step',
  '',
  '1. Open Settings',
  '   - Pick CSV',
  '2. Save',
  '',
  '- one `inline`',
  '',
  '```ts',
  'const a = 1;',
  '```',
  '',
  '---',
  '[bad](javascript:alert(1)) <script>alert(1)</script>',
].join('\n');

test('Markdown maps blocks to ODS parts', async () => {
  const Markdown = load('markdown');
  const first = fs.readFileSync(path.join(dist, 'components', 'markdown.jsx'), 'utf8').split('\n')[0];
  assert.doesNotMatch(first, /use client/);
  const out = await htmlWhenReady(h(Markdown, { id: 'reply', text: markdownReply }));
  assert.match(out, /^<div class="flex flex-col  gap-medium ">/);
  // Headings start at headingLevel and stop at h4
  assert.match(out, /<h3 class="text-h6 text-fg-primary ">Set up exports<\/h3>/);
  assert.match(out, /<h4 class="text-subtitle1 text-fg-primary ">Steps<\/h4>/);
  assert.match(out, /<h4 class="text-subtitle1 text-fg-primary ">Last step<\/h4>/);
  assert.match(await htmlWhenReady(h(Markdown, { id: 'r2', text: '# A', headingLevel: 2 })), /<h2 class="text-h6/);
  assert.doesNotMatch(out, /<h[1256]/);
  assert.match(out, /<p class="text-body1 text-fg-primary *">Turn on <strong>exports<\/strong>/);
  assert.match(out, /<ol class="flex flex-col gap-medium list-decimal pl-xlarge text-body1/);
  assert.match(out, /<li>Open Settings<ul class="flex flex-col gap-medium list-disc pl-xlarge text-body1 text-fg-primary mt-medium"><li>Pick CSV<\/li><\/ul><\/li>/);
  assert.match(out, /<code class="font-mono text-\[0.9em\] rounded bg-background-accent200 px-1">inline<\/code>/);
  assert.match(out, /<figcaption[^>]*>ts code<\/figcaption>/);
  // A link in a heading takes the heading's size
  const headed = await htmlWhenReady(h(Markdown, { id: 'r6', text: '# See [docs](https://acme.example)\n\n## [More](https://acme.example/more)' }));
  assert.match(headed, /<h3 [^>]*>See <a [^>]*class="text-h6 /);
  assert.match(headed, /<h4 [^>]*><a [^>]*class="text-subtitle1 /);
  assert.match(out, /<pre id="reply-code-0-code"[^>]*aria-label="ts code"/);
  assert.match(out, /<div class="bg-misc-divider h-px w-full "><\/div>/);
  // http(s) opens a new tab and says so; mailto stays
  assert.match(out, /<a href="https:\/\/acme.example\/guide" class="[^"]*" target="_blank" rel="noopener noreferrer">the guide<svg[^>]*aria-hidden="true"[^>]*>.*?<\/svg><span class="sr-only"> \(opens in a new tab\)<\/span><\/a>/);
  assert.match(out, /<a class="[^"]*" href="mailto:help@acme.example">write to us<\/a>|<a href="mailto:help@acme.example" class="[^"]*">write to us<\/a>/);
  assert.doesNotMatch(out, /href="mailto[^>]*target/);
  // Unsafe links and HTML are text
  assert.doesNotMatch(out, /javascript/i);
  assert.match(out, /bad &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(out, /<script/);
  assert.equal((out.match(/<a /g) || []).length, 2);
  // body2 sets paragraphs and lists smaller
  const small = await htmlWhenReady(h(Markdown, { id: 'r3', text: 'a\n\n- b', size: 'body2' }));
  assert.match(small, /<p class="text-body2/);
  assert.match(small, /<ul class="[^"]*text-body2/);
  // A table is a code block named Table; an empty message is an empty stack
  assert.match(await htmlWhenReady(h(Markdown, { id: 'r4', text: '| a | b |\n| - | - |' })), /<figcaption[^>]*>Table<\/figcaption>/);
  assert.equal(await htmlWhenReady(h(Markdown, { id: 'r5', text: '' })), '<div class="flex flex-col  gap-medium "></div>');
});

test('Markdown renders on the server without a console.error', async () => {
  const Markdown = load('markdown');
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    await htmlWhenReady(h(Markdown, { id: 'reply', text: markdownReply }));
    await htmlWhenReady(h(Markdown, { id: 'stream', text: 'Run:\n\n```bash\nnpm i' }));
  } finally {
    console.error = original;
  }
  assert.deepEqual(errors, []);
});

test('Diff is a figure with a visible label and a focusable named region holding a table', () => {
  const Diff = load('diff');
  const markup = html(h(Diff, { id: 'd', label: 'settings.ts', lines: [
    { kind: 'same', text: 'a' }, { kind: 'removed', text: 'b' }, { kind: 'added', text: 'x' },
  ] }));
  assert.match(markup, /^<figure[^>]*><figcaption[^>]*>settings\.ts<\/figcaption>/);
  assert.match(markup, /<div id="d-diff" tabindex="0" role="region" aria-label="settings\.ts" class="[^"]*overflow-x-auto[^"]*"><table/);
  assert.equal((markup.match(/<tr/g) || []).length, 3);
});

test('Diff says added or removed in hidden text and with a mark, never by color alone', () => {
  const Diff = load('diff');
  const markup = html(h(Diff, { id: 'd', label: 'x', lines: [
    { kind: 'same', text: 'keep' }, { kind: 'removed', text: 'old' }, { kind: 'added', text: 'new' },
  ] }));
  assert.match(markup, /<td aria-hidden="true"[^>]*>-<\/td>[\s\S]*?<span class="sr-only">Removed: <\/span>old/);
  assert.match(markup, /<td aria-hidden="true"[^>]*>\+<\/td>[\s\S]*?<span class="sr-only">Added: <\/span>new/);
  assert.match(markup, /<td aria-hidden="true"[^>]*><\/td>[^]*?keep/);
  assert.equal((markup.match(/sr-only/g) || []).length, 2);
  assert.match(markup, /bg-error-alertBg/);
  assert.match(markup, /bg-success-alertBg/);
});

test('Diff with no lines, or only same lines, shows emptyText and no table', () => {
  const Diff = load('diff');
  for (const lines of [[], [{ kind: 'same', text: 'a' }]]) {
    const markup = html(h(Diff, { id: 'd', label: 'x', lines }));
    assert.match(markup, />No changes</);
    assert.doesNotMatch(markup, /<table/);
  }
  assert.match(html(h(Diff, { id: 'd', label: 'x', lines: [], emptyText: 'Nothing changed' })), />Nothing changed</);
});

test('Diff scrolls sideways by default, wraps with wrap, and caps its height with maxRows', () => {
  const Diff = load('diff');
  const lines = [{ kind: 'added', text: 'x'.repeat(500) }];
  const plain = html(h(Diff, { id: 'd', label: 'x', lines }));
  assert.match(plain, /whitespace-pre/);
  assert.doesNotMatch(plain, /whitespace-pre-wrap|max-height/);
  const wrapped = html(h(Diff, { id: 'd', label: 'x', lines, wrap: true }));
  assert.match(wrapped, /whitespace-pre-wrap break-words/);
  const capped = html(h(Diff, { id: 'd', label: 'x', lines, maxRows: 6 }));
  assert.match(capped, /max-height:calc\(6lh\)/);
  assert.match(capped, /overflow-auto/);
});

test('Diff handles 2,000 lines and a very long line without trouble', () => {
  const Diff = load('diff');
  const long = 'y'.repeat(100000);
  const lines = Array.from({ length: 2000 }, (_, i) => ({ kind: i % 2 ? 'added' : 'same', text: i === 1 ? long : `line ${i}` }));
  const markup = html(h(Diff, { id: 'd', label: 'x', lines, maxRows: 10 }));
  assert.equal((markup.match(/<tr/g) || []).length, 2000);
  // The long line is drawn whole, in its row
  assert.ok(markup.includes(`<span class="sr-only">Added: </span>${long}`));
});

test('DiffText marks added and removed words with hidden text, a line and a fill, never color alone', () => {
  const DiffText = load('diffText');
  const markup = html(h(DiffText, { label: 'Suggested text', words: [
    { kind: 'same', text: 'the ' }, { kind: 'removed', text: 'quick' }, { kind: 'added', text: 'slow' }, { kind: 'same', text: ' fox' },
  ] }));
  assert.match(markup, /aria-label="Suggested text"/);
  // The hidden '. ' at the end of each keeps 'Removed: quick' and 'Added: slow' from reading as one word
  assert.match(markup, /<del class="[^"]*bg-error-alertBg[^"]*line-through[^"]*"><span class="sr-only">Removed: <\/span>quick<span class="sr-only">\. <\/span><\/del>/);
  assert.match(markup, /<ins class="[^"]*bg-success-alertBg[^"]*underline[^"]*"><span class="sr-only">Added: <\/span>slow<span class="sr-only">\. <\/span><\/ins>/);
  assert.equal((markup.match(/sr-only/g) || []).length, 4);
  assert.equal(markup.replace(/<[^>]+>/g, ''), 'the Removed: quick. Added: slow.  fox');
  // The corner is the token radius, which is the same in Tailwind v3 and v4
  assert.match(markup, /<del class="rounded-inline /);
  assert.match(markup, /<ins class="rounded-inline /);
  assert.doesNotMatch(markup, /rounded-sm/);
});

test('DiffText with no added or removed word renders the text plain, and with no words renders nothing in it', () => {
  const DiffText = load('diffText');
  const plain = html(h(DiffText, { label: 'x', words: [{ kind: 'same', text: 'all ' }, { kind: 'same', text: 'same' }] }));
  assert.doesNotMatch(plain, /<ins|<del|sr-only/);
  assert.match(plain, />all same</);
  const none = html(h(DiffText, { label: 'x', words: [] }));
  assert.doesNotMatch(none, /<ins|<del/);
});

test('DiffText wraps an unbroken word inside itself', () => {
  const DiffText = load('diffText');
  const markup = html(h(DiffText, { label: 'x', words: [{ kind: 'added', text: 'y'.repeat(80) }] }));
  assert.match(markup, /min-w-0[^"]*break-words|break-words[^"]*min-w-0/);
});

test('LoadMore is one small tertiary Button; while loading it keeps its label and stays focusable', () => {
  const LoadMore = load('loadMore');
  const idle = html(h(LoadMore, { id: 'thread-older', label: 'Show Earlier Messages', onLoad() {} }));
  assert.equal((idle.match(/<button/g) || []).length, 1);
  assert.match(idle, /<button [^>]*id="thread-older"/);
  assert.match(idle, />Show Earlier Messages</);
  assert.doesNotMatch(idle, /aria-disabled|aria-busy|disabled=/);
  assert.ok(classOf(idle.match(/<button[^>]*>/)[0]).includes('bg-background-accent100'), 'tertiary');
  assert.ok(classOf(idle.match(/<button[^>]*>/)[0]).includes('text-body2'), 'small');
  const busy = html(h(LoadMore, { id: 'thread-older', label: 'Show Earlier Messages', onLoad() {}, loading: true }));
  assert.match(busy, /<button [^>]*aria-disabled="true"/);
  assert.match(busy, /<button [^>]*aria-busy="true"/);
  assert.doesNotMatch(busy, /<button [^>]*\sdisabled=/);
  assert.match(busy, />Show Earlier Messages</);
  // Not disabled by a failure: the press is what tries again
  assert.doesNotMatch(html(h(LoadMore, { id: 'a', label: 'Try Again', onLoad() {}, failed: true })), /aria-disabled|disabled=/);
});

test('LoadMore shows failedText under the Button only while failed, and renders as before without it', () => {
  const LoadMore = load('loadMore');
  const props = { id: 'a', label: 'Try Again', onLoad() {} };
  const plain = html(h(LoadMore, { ...props, failed: true }));
  assert.doesNotMatch(plain, /<p/);
  // Not failed: the text is not shown and the markup is the same as without the prop
  assert.equal(html(h(LoadMore, { ...props, failedText: 'Could not load.' })), html(h(LoadMore, props)));
  assert.equal(html(h(LoadMore, { ...props, failed: true, failedText: '' })), plain);
  const failed = html(h(LoadMore, { ...props, failed: true, failedText: 'Could not load.' }));
  // One line, after the Button, inside the part's own root
  assert.match(failed, /^<div class="[^"]*"><button [^>]*>.*<\/button><p class="[^"]*">Could not load\.<\/p><\/div>$/);
  const root = failed.match(/^<div class="([^"]*)"/)[1].split(/\s+/);
  for (const k of ['flex', 'flex-col', 'items-center']) assert.ok(root.includes(k), k);
  // It stays while the next try loads, and the Button keeps its label
  const retrying = html(h(LoadMore, { ...props, failed: true, failedText: 'Could not load.', loading: true }));
  assert.match(retrying, /aria-busy="true"/);
  assert.match(retrying, />Try Again</);
  assert.match(retrying, />Could not load\.<\/p>/);
});

test('LoadMore with auto, at either edge, renders on the server as the same Button and logs no error', () => {
  const LoadMore = load('loadMore');
  const plain = html(h(LoadMore, { id: 'a', label: 'More', onLoad() {} }));
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    assert.equal(html(h(LoadMore, { id: 'a', label: 'More', onLoad() {}, auto: true })), plain);
    assert.equal(html(h(LoadMore, { id: 'a', label: 'More', onLoad() {}, auto: true, edge: 'top', loading: true })).includes('aria-busy'), true);
    assert.equal(html(h(LoadMore, { id: 'a', label: 'More', onLoad() {}, edge: 'bottom' })), plain);
  } finally {
    console.error = original;
  }
  assert.deepEqual(errors, []);
});

test('LoadMore is a client component, and is centered in its row', () => {
  const first = fs.readFileSync(path.join(dist, 'components', 'loadMore.jsx'), 'utf8').split('\n')[0];
  assert.match(first, /use client/);
  const LoadMore = load('loadMore');
  const root = html(h(LoadMore, { id: 'a', label: 'More', onLoad() {} })).match(/^<div class="([^"]*)"/)[1].split(/\s+/);
  for (const k of ['flex', 'justify-center']) assert.ok(root.includes(k), k);
});

test('Message forwards its ref, keeps its name, and stays a part that needs no client code', () => {
  const Message = load('message');
  assert.equal(Message.$$typeof, Symbol.for('react.forward_ref'));
  assert.equal(Message.render.name, 'Message');
});

// Output captured before Checkbox took indeterminate and aria-label (2.29.0). Without them the markup stays byte for byte the same.
const checkbox228 = {
  unchecked: "<label class=\"group relative flex items-start cursor-pointer\"><input type=\"checkbox\" class=\"peer sr-only\"/><span class=\"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\n          group-hover:bg-action-selected\"><span class=\"relative w-4 h-4 border-2 rounded transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none border-fg-secondary flex items-center justify-center\"><svg class=\"w-3 h-3 text-fg-contrast transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none scale-0\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 12 12\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><path stroke-width=\"2\" d=\"M1 6l4 3 6-7\"></path></svg></span></span><span class=\"flex flex-col ml-2\"><span class=\"text-body1 text-fg-primary\">A</span></span></label>",
  checked: "<label class=\"group relative flex items-start cursor-pointer\"><input type=\"checkbox\" class=\"peer sr-only\" checked=\"\"/><span class=\"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\n          group-hover:bg-action-selected\"><span class=\"relative w-4 h-4 border-2 rounded transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none bg-fg-primary border-transparent flex items-center justify-center\"><svg class=\"w-3 h-3 text-fg-contrast transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none scale-100\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 12 12\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><path stroke-width=\"2\" d=\"M1 6l4 3 6-7\"></path></svg></span></span><span class=\"flex flex-col ml-2\"><span class=\"text-body1 text-fg-primary\">A</span></span></label>",
  disabled: "<label class=\"group relative flex items-start cursor-not-allowed\"><input type=\"checkbox\" class=\"peer sr-only\" disabled=\"\"/><span class=\"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\n          \"><span class=\"relative w-4 h-4 border-2 rounded transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none border-fg-disabled flex items-center justify-center\"><svg class=\"w-3 h-3 text-fg-contrast transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none scale-0\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 12 12\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><path stroke-width=\"2\" d=\"M1 6l4 3 6-7\"></path></svg></span></span><span class=\"flex flex-col ml-2\"><span class=\"text-body1 text-fg-disabled\">A</span></span></label>",
  disabledChecked: "<label class=\"group relative flex items-start cursor-not-allowed\"><input type=\"checkbox\" class=\"peer sr-only\" disabled=\"\" checked=\"\"/><span class=\"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\n          \"><span class=\"relative w-4 h-4 border-2 rounded transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none bg-fg-disabled border-transparent flex items-center justify-center\"><svg class=\"w-3 h-3 text-fg-contrast transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none scale-100\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 12 12\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><path stroke-width=\"2\" d=\"M1 6l4 3 6-7\"></path></svg></span></span><span class=\"flex flex-col ml-2\"><span class=\"text-body1 text-fg-disabled\">A</span></span></label>",
  secondLabel: "<label class=\"group relative flex items-start cursor-pointer\"><input type=\"checkbox\" class=\"peer sr-only\"/><span class=\"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary\n          group-hover:bg-action-selected\"><span class=\"relative w-4 h-4 border-2 rounded transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none border-fg-secondary flex items-center justify-center\"><svg class=\"w-3 h-3 text-fg-contrast transition-transform duration-[var(--os-duration-fast)] ease-spring motion-reduce:transition-none scale-0\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 12 12\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><path stroke-width=\"2\" d=\"M1 6l4 3 6-7\"></path></svg></span></span><span class=\"flex flex-col ml-2\"><span class=\"text-body1 text-fg-primary\">A</span><span class=\"text-body2 opacity-70 text-fg-primary\">B</span></span></label>",
};

test('Checkbox renders as before without indeterminate and aria-label', () => {
  const Checkbox = load('checkBox');
  assert.equal(html(h(Checkbox, { label: 'A' })), checkbox228.unchecked);
  assert.equal(html(h(Checkbox, { label: 'A', checked: true, onChange() {} })), checkbox228.checked);
  assert.equal(html(h(Checkbox, { label: 'A', disabled: true })), checkbox228.disabled);
  assert.equal(html(h(Checkbox, { label: 'A', checked: true, disabled: true })), checkbox228.disabledChecked);
  assert.equal(html(h(Checkbox, { label: 'A', secondLabel: 'B' })), checkbox228.secondLabel);
  assert.equal(html(h(Checkbox, { label: 'A', indeterminate: false })), checkbox228.unchecked);
});

test('an indeterminate Checkbox is mixed and a press checks it', () => {
  const Checkbox = load('checkBox');
  const mixed = html(h(Checkbox, { label: 'A', indeterminate: true }));
  assert.match(mixed, /<input type="checkbox"[^>]* data-indeterminate="true"/);
  assert.ok(!mixed.includes('aria-checked'), 'a native checkbox takes no aria-checked');
  assert.ok(mixed.includes('d="M2 6h8"'), 'the dash is drawn');
  assert.ok(!mixed.includes('d="M1 6l4 3 6-7"'), 'the tick is not drawn while mixed');
  assert.ok(mixed.includes('bg-fg-primary border-transparent'), 'the box takes the checked fill');
  assert.ok(!mixed.includes('scale-0'), 'the mark is visible');
  // checked wins: the prop does nothing
  const checked = html(h(Checkbox, { label: 'A', checked: true, indeterminate: true, onChange() {} }));
  assert.equal(checked, checkbox228.checked);
  assert.ok(!checked.includes('data-indeterminate'));
  // the press: the native input checks itself and the onChange gets true (see the Indeterminate story test)
  assert.match(html(h(Checkbox, { 'aria-label': 'Select Ben Carter' })), /<input type="checkbox" aria-label="Select Ben Carter" class="peer sr-only"\/>/);
});

// Captured on 2.34.1, before onDropItem. Without it a MenuItem renders byte for byte the same.
const menuItem2341Props = () => ({
  row: { label: 'Inbox', icon: h(Plus), role: 'button' },
  selected: { label: 'Inbox', icon: h(Plus), isSelected: true, secondLabel: 'Two', tag: { label: '3' }, role: 'button' },
  link: { label: 'Docs', href: '/docs', icon: h(Plus) },
  danger: { label: 'Delete', icon: h(Plus), color: 'danger' },
  disabled: { label: 'Inbox', icon: h(Plus), disabled: true },
  nested: { label: 'Website', icon: h(Plus), level: 2, className: 'x' },
});
const menuItem2341 = {
  row: "<div role=\"button\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Inbox</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div>",
  selected: "<div role=\"button\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        bg-primary-dark text-primary-contrast\n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-primary-contrast\">Inbox</span><span class=\"truncate text-body2 opacity-70 text-primary-contrast\">Two</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"><div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5 bg-secondary-main text-secondary-contrast border border-misc-divider   \"><div class=\"flex flex-col text-center\"><span>3</span></div></div></div></div>",
  link: "<a class=\"block rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" href=\"/docs\"><div class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Docs</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></a>",
  danger: "<div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center text-error-text\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-error-text\">Delete</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div>",
  disabled: "<div role=\"menuitem\" tabindex=\"-1\" aria-disabled=\"true\" class=\"\n        flex items-center p-2 rounded-control cursor-not-allowed opacity-50 justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        \n        \n      \" style=\"width:100%\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Inbox</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div>",
  nested: "<div class=\"pl-6\"><div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        x\n      \" style=\"width:100%\" data-os-press=\"\"><div class=\"flex items-center gap-2 min-w-0\"><span class=\"w-6 h-6 flex-shrink-0 flex items-center justify-center\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg></span><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Website</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"></div></div></div>",
};

test('MenuItem renders byte for byte as on 2.34.1 without onDropItem', () => {
  const MenuItem = load('menuItem');
  for (const [name, props] of Object.entries(menuItem2341Props())) {
    assert.equal(html(h(MenuItem, props)), menuItem2341[name], name);
  }
});
