// Gaps group C: Paragraph tone and role, Heading subtitle2, Image className, List start and itemProps,
// AvatarStack grayscale, TextField ref. Renders the compiled components (dist/).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const Paragraph = load('paragraph');
const Heading = load('heading');
const ImageEl = load('image');
const List = load('list');
const AvatarStack = load('avatarStack');
const TextField = load('textField');

const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);
const noop = () => {};
const people = [{ name: 'Dana Lee' }, { name: 'Ben Carter', imageUrl: 'b.png' }, { name: 'Mia Park' }];
const items = ['a', 'b'];
const field = { id: 'f', value: 'v', onChange: noop };

// Output captured from the 2.26.0 sources (git show HEAD:), before these props existed.
const before = {
  p: "<p class=\"text-body1 text-fg-primary max-w-measure-body  \">Line</p>",
  pAll: "<p id=\"x\" class=\"text-body2 text-fg-secondary  font-mono my-1\">Line</p>",
  head: "<h3 class=\"text-h6 text-fg-primary \">Title</h3>",
  img: "<img src=\"a.png\" alt=\"A\"/>",
  imgFit: "<img src=\"a.png\" alt=\"\" width=\"4\" height=\"3\" loading=\"lazy\" class=\"object-cover\"/>",
  ul: "<ul class=\"flex flex-col gap-medium text-body2 text-fg-primary \"><li>a</li><li>b</li></ul>",
  ol: "<ol class=\"flex flex-col gap-medium list-decimal pl-xlarge text-body2 text-fg-primary \"><li>a</li><li>b</li></ol>",
  stack: "<span role=\"img\" aria-label=\"Dana Lee, Ben Carter and Mia Park\" class=\"inline-flex items-center\"><span class=\"inline-flex shrink-0 rounded-full border-2 border-background-default\"><div aria-hidden=\"true\" style=\"--light-bg:hsl(328, 80%, 80%);--dark-bg:hsl(328, 80%, 30%);width:24px;height:24px;font-size:16px\" class=\"flex items-center justify-center w-6 h-6 rounded-full overflow-hidden bg-[var(--light-bg)] dark:bg-[var(--dark-bg)] text-fg-primary\"><span class=\"leading-none text-fg-primary\">D</span></div></span><span aria-hidden=\"true\" style=\"width:28px;height:28px\" class=\"inline-flex shrink-0 items-center justify-center bg-background-accent200 text-fg-primary text-caption rounded-full border-2 border-background-default -ml-2\">+2</span></span>",
  input: "<div class=\"flex flex-col w-full\"><label for=\"f\" class=\"mb-1 text-body2 text-fg-secondary\">Name</label><div class=\"relative\"><input id=\"f\" type=\"text\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\" aria-describedby=\"f-helper\" value=\"v\"/></div><p id=\"f-helper\" class=\"mt-1 text-fg-secondary text-body2\">Help</p></div>",
  area: "<div class=\"flex flex-col w-full\"><div class=\"relative\"><textarea id=\"f\" rows=\"6\" class=\"\n    bg-background-default text-fg-primary\n    w-full border rounded-control outline-none transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\n    placeholder:text-fg-disabled\n    text-body1 p-2 leading-[1.375rem]\n    border-fg-disabled\n      hover:border-fg-secondary\n      focus:outline focus:outline-1 focus:outline-offset-2 focus:outline-fg-primary\n  \" autoComplete=\"off\">v</textarea></div></div>",
};

test('gaps C: with the new props unused, the markup is the same as on 2.26.0', () => {
  const now = {
    p: h(Paragraph, null, 'Line'),
    pAll: h(Paragraph, { tone: 'secondary', size: 'body2', measure: 'none', mono: true, className: 'my-1', id: 'x' }, 'Line'),
    head: h(Heading, null, 'Title'),
    img: h(ImageEl, { src: 'a.png', alt: 'A' }),
    imgFit: h(ImageEl, { src: 'a.png', alt: '', width: 4, height: 3, fit: 'cover', loading: 'lazy' }),
    ul: h(List, { items }),
    ol: h(List, { items, marker: 'number' }),
    stack: h(AvatarStack, { people, max: 2 }),
    input: h(TextField, { ...field, label: 'Name', helperText: 'Help' }),
    area: h(TextField, { ...field, multiline: true }),
  };
  assert.deepEqual(Object.keys(now), Object.keys(before));
  for (const [key, element] of Object.entries(now)) assert.equal(html(element), before[key], key);
});

// No DOM in this runner: call the render function and read the element it returns.
test('gaps C: Paragraph forwards its ref to the <p>', () => {
  const ref = React.createRef();
  const element = Paragraph.render({ children: 'Line' }, ref);
  assert.equal(element.type, 'p');
  assert.equal(element.ref ?? element.props.ref, ref);
});

test('gaps C: Paragraph tone inherit sets no color class, and role status reaches the <p>', () => {
  const out = html(h(Paragraph, { tone: 'inherit' }, 'Line'));
  assert.doesNotMatch(out, /text-fg-/);
  assert.match(out, /^<p class="text-body1 /);
  assert.match(html(h(Paragraph, { role: 'status' }, 'Line')), /^<p role="status" /);
});

test('gaps C: Heading subtitle2 changes the size only', () => {
  assert.equal(html(h(Heading, { level: 4, size: 'subtitle2' }, 'Title')), '<h4 class="text-subtitle2 text-fg-primary ">Title</h4>');
});

test('gaps C: Image className follows the fit class', () => {
  assert.match(html(h(ImageEl, { src: 'a.png', alt: 'A', className: 'my-2 block' })), /class="my-2 block"/);
  assert.match(html(h(ImageEl, { src: 'a.png', alt: 'A', fit: 'contain', className: 'my-2' })), /class="object-contain my-2"/);
  assert.equal(html(h(ImageEl, { src: 'a.png', alt: 'A', className: '' })), before.img);
});

test('gaps C: List start reaches a numbered list only', () => {
  assert.match(html(h(List, { items, marker: 'number', start: 4 })), /^<ol start="4" /);
  assert.doesNotMatch(html(h(List, { items, start: 4 })), /start=/);
  assert.doesNotMatch(html(h(List, { items, marker: 'dot', start: 4 })), /start=/);
});

test('gaps C: List itemProps are matched to items by position', () => {
  const out = html(h(List, { items: ['a', 'b', 'c'], itemProps: [{ id: 'fn-1' }, undefined, { className: 'task' }] }));
  assert.match(out, /<li id="fn-1">a<\/li><li>b<\/li><li class="task">c<\/li>/);
});

test('gaps C: AvatarStack grayscale greys the letter circles and keeps the name', () => {
  const out = html(h(AvatarStack, { people, grayscale: true }));
  assert.equal((out.match(/--light-bg:hsl\(\d+, 0%, 80%\)/g) || []).length, 3);
  assert.doesNotMatch(out, /80%, 80%\)/);
  assert.match(out, /aria-label="Dana Lee, Ben Carter and Mia Park"/);
});

test('gaps C: TextField forwards its ref to the input or the textarea', () => {
  assert.equal(TextField.$$typeof, Symbol.for('react.forward_ref'));
  assert.equal(TextField.displayName, 'TextField');
  // TextField calls no hooks, so its render function can run on its own.
  const find = (node, type) => {
    if (!React.isValidElement(node)) return undefined;
    if (node.type === type) return node;
    return React.Children.toArray(node.props.children).map((child) => find(child, type)).find(Boolean);
  };
  for (const [multiline, type] of [[false, 'input'], [true, 'textarea']]) {
    const ref = React.createRef();
    const found = find(TextField.render({ ...field, multiline }, ref), type);
    assert.equal(found.ref ?? found.props.ref, ref, type);
  }
});
