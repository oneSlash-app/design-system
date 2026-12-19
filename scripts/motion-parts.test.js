// What the server draws for the parts of the motion design: everything at rest, and nothing that needs a script to be read.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { createElement: h } = require('react');
const { renderToString } = require('react-dom/server');
const { Archive } = require('lucide-react');
const { dist } = require('./compile-dist');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`));

test('Pager draws the page shown only, with its name and place, and no button', () => {
  const { default: Pager, Pager: named } = load('pager');
  assert.equal(Pager, named);
  const drawn = [];
  const out = renderToString(h(Pager, { index: 2, count: 4, onIndexChange() {}, getLabel: (i) => `Page ${i}`, renderPage: (i) => { drawn.push(i); return h('p', null, `Body ${i}`); } }));
  assert.deepEqual(drawn, [2]);
  assert.match(out, /<p>Body 2<\/p>/);
  assert.match(out, /aria-live="polite" aria-atomic="true">Page 2, 3 of 4</);
  assert.doesNotMatch(out, /<button|style=/);
});

test('OpenFrom draws the list, or the open page with the list hidden', () => {
  const { default: OpenFrom, OpenItem } = load('openFrom');
  const list = h(OpenItem, { id: 'a', onOpen() {} }, h('a', { href: '/a' }, 'A'));
  assert.equal(renderToString(h(OpenFrom, { openId: null, list, page: null })), '<div><div><div data-open-id="a"><a href="/a">A</a></div></div></div>');
  const open = renderToString(h(OpenFrom, { openId: 'a', list, page: h('h1', null, 'A') }));
  assert.match(open, /<div hidden=""><div data-open-id="a">/);
  assert.match(open, /<div><h1>A<\/h1><\/div><\/div>$/);
});

test('ItemList: rowAction adds one button named for its row, and nothing without it', () => {
  const { default: ItemList } = load('itemList');
  const props = { id: 'l', 'aria-label': 'Tasks', items: [{ id: 'a', label: 'Budget review' }], onSelect() {} };
  const plain = renderToString(h(ItemList, props));
  assert.doesNotMatch(plain, /data-ods-(face|under|grip)|touch-pan-y/);
  const out = renderToString(h(ItemList, { ...props, rowAction: { label: 'Archive', icon: Archive, onAction() {} } }));
  assert.match(out, /aria-label="Archive Budget review"/);
  // What a swipe uncovers is not read out, and cannot be seen before one
  assert.match(out, /<div aria-hidden="true" data-ods-under="" class="pointer-events-none invisible /);
});
