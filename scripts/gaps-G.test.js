// Group G: the part gaps batch 12 found. Alert action, useHotkey with Shift, KeyCap, Quote, TimeStamp written,
// CodeBlock framed, Modal top, MenuItem aria-keyshortcuts, a TableContainer with no background, TextField inputMode,
// Button focusableWhenDisabled, Cluster align end and VisuallyHidden.
// Alert and Modal render only in a browser, and focus needs one too: tests/interactions.spec.ts covers them.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const CodeBlock = load('codeBlock');
const Button = load('button');
const MenuItem = load('menuItem');
const TextField = load('textField');
const TimeStamp = load('timeStamp');
const KeyCap = load('keyCap');
const Quote = load('quote');
const VisuallyHidden = load('visuallyHidden');
const TableContainer = load('tableContainer');
const TableHeader = load('tableHeader');
const { Cluster } = require(path.join(dist, 'components', 'layout.jsx'));
const { isHotkey } = require(path.join(dist, 'internal', 'hotkey.js'));

const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);
// The machine-readable time depends on the time zone of the run; the words do not
const noDateTime = (markup) => markup.replace(/ dateTime="[^"]*"/i, '');
const written = (props) => noDateTime(html(h(TimeStamp, { createdAt: '2026-11-16T14:40:00', dateFormat: 'written', ...props })));
const press = (over) => ({ key: 'z', code: 'KeyZ', metaKey: true, ctrlKey: false, altKey: false, shiftKey: false, isComposing: false, repeat: false, ...over });

// Output captured from 2.32.0
const base232 = {
  "codeBlock": "<figure class=\"m-0 grid w-full min-w-0 max-w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1\"><figcaption class=\"min-w-0 break-words text-caption text-fg-secondary\">Key</figcaption><div class=\"flex-shrink-0\"><button aria-label=\"Copy Key\" type=\"button\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none enabled:active:scale-[0.97]\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body2 py-1 px-2 gap-1\n    \n    bg-background-accent100 text-fg-primary cursor-pointer hover:bg-background-accent200\n    \n    \n    \n  \"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Copy</span></div></div></button></div><pre id=\"c-code\" tabindex=\"0\" role=\"region\" aria-label=\"Key\" class=\"col-span-2 m-0 max-w-full overflow-x-auto rounded-control bg-background-panel p-medium font-mono text-body2 text-fg-primary  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><code>a\nb</code></pre><span role=\"status\" class=\"sr-only col-span-2\"></span></figure>",
  "buttonDisabled": "<button type=\"button\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none enabled:active:scale-[0.97]\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body1 py-1 px-2 gap-1\n    \n    \n    \n    cursor-not-allowed text-fg-disabled bg-actionBackground-disabled\n    \n  \" disabled=\"\"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Save</span></div></div></button>",
  "menuItem": "<div role=\"menuitem\" tabindex=\"0\" class=\"\n        flex items-center p-2 rounded-control cursor-pointer justify-between text-left transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        hover:bg-background-accent200 \n        \n      \" style=\"width:100%\"><div class=\"flex items-center gap-2 min-w-0\"><div class=\"flex flex-col min-w-0\"><span class=\"truncate text-body1 text-fg-primary\">Keyboard Shortcuts</span></div></div><div class=\"flex items-center gap-2 flex-shrink-0\"><div class=\"inline-flex items-center gap-1 rounded-full whitespace-nowrap transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none text-caption px-2 py-0.5  text-fg-secondary border border-transparent    \"><div class=\"flex flex-col text-center\"><span>Cmd+/</span></div></div></div></div>",
  "textField": "<div class=\"flex flex-col w-full\"><label for=\"f\" class=\"mb-1 text-body2 text-fg-secondary\">Code</label><div class=\"relative\"><input id=\"f\" type=\"text\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\" value=\"\"/></div></div>",
  "cluster": "<div class=\"flex flex-wrap items-start gap-medium \">x</div>"
};

test('CodeBlock, Button, MenuItem, TextField and Cluster render as on 2.32.0 without the new props, and with them at their defaults', () => {
  assert.equal(html(h(CodeBlock, { id: 'c', label: 'Key', code: 'a\nb' })), base232.codeBlock);
  assert.equal(html(h(CodeBlock, { id: 'c', label: 'Key', code: 'a\nb', framed: false })), base232.codeBlock);
  assert.equal(html(h(Button, { size: 'medium', type: 'primary', state: 'disabled', label: 'Save' })), base232.buttonDisabled);
  assert.equal(html(h(Button, { size: 'medium', type: 'primary', state: 'disabled', label: 'Save', focusableWhenDisabled: false })), base232.buttonDisabled);
  assert.equal(html(h(MenuItem, { label: 'Keyboard Shortcuts', tag: { label: 'Cmd+/', variant: 'textOnly' } })), base232.menuItem);
  assert.equal(html(h(TextField, { id: 'f', label: 'Code', value: '', onChange() {} })), base232.textField);
  assert.equal(html(h(Cluster, { align: 'start' }, 'x')), base232.cluster);
});

test('useHotkey with shift takes Cmd+Shift+key or Ctrl+Shift+key only, and without it Shift still stops a shortcut', () => {
  assert.equal(isHotkey(press({}), 'z'), true);
  assert.equal(isHotkey(press({ shiftKey: true, key: 'Z' }), 'z'), false);
  assert.equal(isHotkey(press({ shiftKey: true, key: 'Z' }), 'z', true), true);
  assert.equal(isHotkey(press({ shiftKey: true, key: 'Z', metaKey: false, ctrlKey: true }), 'z', true), true);
  assert.equal(isHotkey(press({}), 'z', true), false);
  assert.equal(isHotkey(press({ shiftKey: true, key: 'Z', altKey: true }), 'z', true), false);
  assert.equal(isHotkey(press({ shiftKey: true, key: 'Z', metaKey: false }), 'z', true), false);
  // A non-Latin layout still matches the physical key
  assert.equal(isHotkey(press({ shiftKey: true, key: 'Я', code: 'KeyZ' }), 'z', true), true);
});

test('TimeStamp written prints the house date, 12-hour unless hourCycle says 24', () => {
  assert.match(written({}), />Nov 16, 2026, 2:40 PM</);
  assert.match(written({ data: 'date' }), />Nov 16, 2026</);
  assert.match(written({ data: 'time' }), />2:40 PM</);
  assert.match(written({ hourCycle: '24' }), />Nov 16, 2026, 14:40</);
  assert.match(written({ createdAt: '2026-01-05T00:05:00' }), />Jan 5, 2026, 12:05 AM</);
  // absolute keeps its 24-hour default
  assert.match(noDateTime(html(h(TimeStamp, { createdAt: '2026-11-16T14:40:00', dateFormat: 'absolute', data: 'time' }))), />14:40</);
});

test('CodeBlock framed draws a divider line around the code', () => {
  const out = html(h(CodeBlock, { id: 'c', label: 'Key', code: 'a', framed: true }));
  assert.match(out, /<pre[^>]*class="[^"]*bg-background-panel border border-misc-divider p-medium/);
  assert.equal(out.replace('border border-misc-divider ', ''), html(h(CodeBlock, { id: 'c', label: 'Key', code: 'a' })));
});

test('MenuItem passes aria-keyshortcuts to the row, or to the link', () => {
  assert.match(html(h(MenuItem, { label: 'K', 'aria-keyshortcuts': 'Meta+/ Control+/' })), /^<div role="menuitem"[^>]* aria-keyshortcuts="Meta\+\/ Control\+\/"/);
  const link = html(h(MenuItem, { label: 'K', href: '/help', 'aria-keyshortcuts': 'Meta+/' }));
  assert.match(link, /^<a [^>]*aria-keyshortcuts="Meta\+\/"/);
  assert.equal((link.match(/aria-keyshortcuts/g) || []).length, 1);
});

test('TextField inputMode wins over the one type picks, and type text still sets none', () => {
  assert.match(html(h(TextField, { id: 'f', label: 'Code', value: '', onChange() {}, inputMode: 'numeric' })), /<input id="f" type="text" inputMode="numeric"/);
  assert.match(html(h(TextField, { id: 'f', value: '', onChange() {}, type: 'email', inputMode: 'text' })), /inputMode="text"/);
  assert.match(html(h(TextField, { id: 'f', value: '', onChange() {}, type: 'email' })), /inputMode="email"/);
});

test('Button focusableWhenDisabled keeps the button focusable with aria-disabled and the disabled look', () => {
  const out = html(h(Button, { size: 'medium', type: 'primary', state: 'disabled', label: 'Save', focusableWhenDisabled: true }));
  assert.doesNotMatch(out, / disabled=""/);
  assert.match(out, /aria-disabled="true"/);
  assert.equal(out.replace(' aria-disabled="true"', ''), base232.buttonDisabled.replace(' disabled=""', ''));
  // Only with state="disabled"
  const enabled = html(h(Button, { size: 'medium', type: 'primary', state: 'enabled', label: 'Save', focusableWhenDisabled: true }));
  assert.doesNotMatch(enabled, /aria-disabled|disabled=""/);
});

test('Cluster align end lines the row up on the bottom edge', () => {
  assert.equal(html(h(Cluster, { align: 'end' }, 'x')), base232.cluster.replace('items-start', 'items-end'));
});

test('KeyCap is a kbd with a kbd per key, read as words, with no plus sign', () => {
  const out = html(h(KeyCap, { keys: ['Cmd', 'Shift', 'Z'] }));
  assert.match(out, /^<kbd class="inline-flex[^"]*">(<kbd class="[^"]*">[A-Za-z]+<\/kbd>){3}<\/kbd>$/);
  assert.doesNotMatch(out, /\+/);
  assert.match(out, />Cmd<\/kbd><kbd[^>]*>Shift<\/kbd><kbd[^>]*>Z<\/kbd>/);
  assert.match(out, /text-caption/);
  assert.match(html(h(KeyCap, { keys: ['Ctrl'], size: 'medium' })), /text-body2/);
});

test('Quote is a figure with the words in a blockquote and the person in a figcaption, and adds the marks', () => {
  const large = html(h(Quote, { size: 'large', words: 'We stopped.', name: 'Mia Park', detail: 'Head of Support, Harbor Studio' }));
  assert.match(large, /^<figure[^>]*><blockquote[^>]*><p[^>]*><span aria-hidden="true">“<\/span>We stopped\.<span aria-hidden="true">”<\/span><\/p><\/blockquote><figcaption/);
  assert.match(large, /Mia Park<\/span><span[^>]*>Head of Support, Harbor Studio<\/span>/);
  // The avatar is beside the name, so it is hidden
  assert.match(large, /<figcaption[^>]*><div aria-hidden="true"/);
  const medium = html(h(Quote, { words: 'W', name: 'Leo Grant', detail: ['Engineering Manager', 'Tindrel Labs'] }));
  // The person comes first in a medium quote
  assert.match(medium, /^<figure[^>]*><figcaption[\s\S]*<\/figcaption><blockquote/);
  assert.match(medium, />Engineering Manager<\/span><span[^>]*>Tindrel Labs<\/span>/);
});

test('VisuallyHidden is sr-only text, with an optional polite status role and an id', () => {
  assert.equal(html(h(VisuallyHidden, null, 'Saved')), '<span class="sr-only">Saved</span>');
  assert.equal(html(h(VisuallyHidden, { role: 'status', id: 's' }, '3 found')), '<span id="s" role="status" class="sr-only">3 found</span>');
});

test('TableContainer and TableHeader paint no background, so a table on a panel takes its colour', () => {
  assert.doesNotMatch(html(h(TableContainer, null, h(TableHeader, null, 'x'))), /bg-/);
  assert.doesNotMatch(html(h(TableContainer, { 'aria-label': 'T', minWidth: '640px' }, 'x')), /bg-/);
  assert.equal(html(h(TableHeader, null, 'x')), '<div role="rowgroup">x</div>');
});
