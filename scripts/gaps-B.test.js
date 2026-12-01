// Group B of the 2.27.0 additions: Alert closeLabel, SourceCard onLinkClick, AccordionItem secondTitle, CodeBlock maxRows.
// Renders the compiled components (dist/) on the server.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const Alert = load('alert');
const SourceCard = load('sourceCard');
const Accordion = load('accordion');
const CodeBlock = load('codeBlock');

const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);

// The close icon is looked up by name and loads lazily: the first render has an empty box where later ones have the icon
const noIcon = (markup) => markup.replace(/<span aria-hidden="true" class="inline-block size-5"><\/span>|<svg.*?<\/svg>/g, '');

// An Alert renders nothing until its effect has run, and the server runs no effect. This starts its false state at true.
const shown = (element) => {
  const useState = React.useState;
  React.useState = (initial) => useState(initial === false ? true : initial);
  try {
    return noIcon(renderToStaticMarkup(element));
  } finally {
    React.useState = useState;
  }
};

// Captured from the 2.26.0 sources (git show HEAD:), before these props existed
const alert226 = "<div role=\"status\" class=\"flex items-start justify-between w-full p-2 rounded-control transition-[opacity,transform] duration-[var(--os-duration-pop)] ease-spring motion-reduce:transition-none bg-info-alertBg opacity-100 translate-y-0 \"><div class=\"flex items-start gap-2 text-fg-primary\"><div class=\"flex flex-col text-left pt-[3px]\"><span class=\"text-body2\">Plan mode</span><span class=\"text-body2 opacity-70\">Next</span></div></div><div class=\"ml-4\"><button type=\"button\" class=\"p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none enabled:active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Dismiss\"><span aria-hidden=\"true\" class=\"inline-block size-5\"></span></button></div></div>";
const sourceInternal226 = "<a class=\"flex w-full min-w-0 items-center gap-medium rounded-container border border-fg-disabled p-3 text-left cursor-pointer hover:bg-background-accent200 transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" aria-label=\"Roadmap, Docs, Open\" href=\"/docs/roadmap\"><span class=\"flex min-w-0 flex-1 flex-col\"><span class=\"truncate text-body1 text-fg-primary\">Roadmap</span><span class=\"truncate text-caption text-fg-secondary\">Docs</span></span><span class=\"shrink-0 text-body2 text-info-text\">Open</span></a>";
const sourceExternal226 = "<a href=\"https://example.com/a\" class=\"flex w-full min-w-0 items-center gap-medium rounded-container border border-fg-disabled p-3 text-left cursor-pointer hover:bg-background-accent200 transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\" aria-label=\"Roadmap\" target=\"_blank\" rel=\"noopener noreferrer\"><span class=\"flex min-w-0 flex-1 flex-col\"><span class=\"truncate text-body1 text-fg-primary\">Roadmap</span></span></a>";
const accordion226 = "<div class=\"w-full border-y border-misc-divider divide-y divide-misc-divider\"><div><h3 id=\"a-one\" class=\"m-0 scroll-mt-[var(--os-header-offset,0px)]\"><button id=\"a-one-button\" type=\"button\" aria-expanded=\"true\" aria-controls=\"a-one-panel\" class=\"flex w-full items-center justify-between gap-3 rounded-control py-3 text-left text-subtitle1 text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><span class=\"min-w-0 break-words\">One</span><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down h-6 w-6 shrink-0 text-fg-secondary transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none rotate-180\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></button></h3><div id=\"a-one-panel\" role=\"region\" aria-labelledby=\"a-one-button\" class=\"pb-4 text-body1 text-fg-secondary\">First</div></div><div><h3 id=\"a-two\" class=\"m-0 scroll-mt-[var(--os-header-offset,0px)]\"><button id=\"a-two-button\" type=\"button\" aria-expanded=\"false\" aria-controls=\"a-two-panel\" class=\"flex w-full items-center justify-between gap-3 rounded-control py-3 text-left text-subtitle1 text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><span class=\"min-w-0 break-words\">Two</span><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down h-6 w-6 shrink-0 text-fg-secondary transition-transform duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg></button></h3><div id=\"a-two-panel\" hidden=\"\" role=\"region\" aria-labelledby=\"a-two-button\" class=\"pb-4 text-body1 text-fg-secondary\">Second</div></div></div>";
const codeBlock226 = "<figure class=\"m-0 grid w-full min-w-0 max-w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1\"><figcaption class=\"min-w-0 break-words text-caption text-fg-secondary\">Result</figcaption><div class=\"flex-shrink-0\"><button aria-label=\"Copy Result\" type=\"button\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none enabled:active:scale-[0.97]\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body2 py-1 px-2 gap-1\n    \n    bg-background-accent100 text-fg-primary cursor-pointer hover:bg-background-accent200\n    \n    \n    \n  \"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Copy</span></div></div></button></div><pre id=\"c-code\" tabindex=\"0\" role=\"region\" aria-label=\"Result\" class=\"col-span-2 m-0 max-w-full overflow-x-auto rounded-control bg-background-panel p-medium font-mono text-body2 text-fg-primary  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><code>a\nb</code></pre><span role=\"status\" class=\"sr-only col-span-2\"></span></figure>";
const codeBlockWrap226 = "<figure class=\"m-0 grid w-full min-w-0 max-w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1\"><figcaption class=\"min-w-0 break-words text-caption text-fg-secondary\">Result<span class=\"ml-2 text-caption text-fg-secondary\">bash</span></figcaption><div class=\"flex-shrink-0\"><button aria-label=\"Copy Result\" type=\"button\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none enabled:active:scale-[0.97]\n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body2 py-1 px-2 gap-1\n    \n    bg-background-accent100 text-fg-primary cursor-pointer hover:bg-background-accent200\n    \n    \n    \n  \"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Copy</span></div></div></button></div><pre id=\"c-code\" tabindex=\"0\" role=\"region\" aria-label=\"Result\" class=\"col-span-2 m-0 max-w-full overflow-x-auto rounded-control bg-background-panel p-medium font-mono text-body2 text-fg-primary whitespace-pre-wrap break-words focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><code>a\nb</code></pre><span role=\"status\" class=\"sr-only col-span-2\"></span></figure>";

const alertProps = { type: 'info', message: 'Plan mode', secondMessage: 'Next', variant: 'inline', showCloseButton: true };
const items = [
  { id: 'one', title: 'One', content: 'First' },
  { id: 'two', title: 'Two', content: 'Second' },
];

test('Alert without closeLabel renders as on 2.26.0', () => {
  assert.equal(shown(h(Alert, alertProps)), noIcon(alert226));
});

test('Alert closeLabel names the close button and changes nothing else', () => {
  assert.equal(
    shown(h(Alert, { ...alertProps, closeLabel: 'Turn off plan mode' })),
    noIcon(alert226).replace('aria-label="Dismiss"', 'aria-label="Turn off plan mode"'),
  );
});

test('Alert closeLabel does nothing without a close button', () => {
  const props = { ...alertProps, showCloseButton: false };
  assert.equal(shown(h(Alert, { ...props, closeLabel: 'Turn off' })), shown(h(Alert, props)));
});

const internal = { title: 'Roadmap', meta: 'Docs', action: 'Open', href: '/docs/roadmap' };
const external = { title: 'Roadmap', href: 'https://example.com/a' };

test('SourceCard link cards without onLinkClick render as on 2.26.0', () => {
  assert.equal(html(h(SourceCard, internal)), sourceInternal226);
  assert.equal(html(h(SourceCard, external)), sourceExternal226);
});

// SourceCard has no hooks, so its render function gives the link element, with no DOM needed
const element = (props) => SourceCard.render(props, null);

test('SourceCard onLinkClick is the click handler of the next/link and of the plain <a>', () => {
  const onLinkClick = () => {};
  for (const props of [internal, external, { ...internal, openInNewTab: true }]) {
    assert.equal(element({ ...props, onLinkClick }).props.onClick, onLinkClick);
    assert.equal(element(props).props.onClick, undefined);
    assert.equal(html(h(SourceCard, { ...props, onLinkClick })), html(h(SourceCard, props)));
  }
});

test('SourceCard keeps onClick off a link, and onLinkClick off a button and a static card', () => {
  const onClick = () => {};
  const onLinkClick = () => {};
  assert.equal(element({ ...internal, onClick }).props.onClick, undefined);
  assert.equal(element({ title: 'Task', onClick, onLinkClick }).props.onClick, onClick);
  assert.equal(element({ title: 'Task', onLinkClick }).type, 'div');
  assert.equal(element({ title: 'Task', onLinkClick }).props.onClick, undefined);
});

test('Accordion without secondTitle renders as on 2.26.0', () => {
  assert.equal(html(h(Accordion, { id: 'a', defaultOpen: ['one'], items })), accordion226);
});

test('Accordion secondTitle: the title alone names the heading, button and region, and the line describes the button', () => {
  const out = html(h(Accordion, { id: 'a', items: [{ ...items[0], secondTitle: 'A preview' }, items[1]] }));
  assert.match(out, /<h3 id="a-one" aria-labelledby="a-one-title"/);
  assert.match(out, /<button id="a-one-button"[^>]*aria-controls="a-one-panel" aria-labelledby="a-one-title" aria-describedby="a-one-second"/);
  assert.match(out, /<span class="flex min-w-0 flex-col"><span id="a-one-title" class="min-w-0 break-words">One<\/span><span id="a-one-second" class="truncate text-body2 text-fg-secondary">A preview<\/span><\/span>/);
  assert.match(out, /<div id="a-one-panel" hidden="" role="region" aria-labelledby="a-one-title"/);
  // The item without it is as released
  const second = (markup) => markup.slice(markup.indexOf('<h3 id="a-two"'));
  assert.equal(second(out), second(html(h(Accordion, { id: 'a', items }))));
});

test('Accordion with more than 6 items gives a second line no region', () => {
  const many = Array.from({ length: 7 }, (_, i) => ({ id: `i${i}`, title: `T${i}`, secondTitle: 'Line', content: 'x' }));
  const out = html(h(Accordion, { id: 'm', items: many }));
  assert.doesNotMatch(out, /role="region"/);
  assert.doesNotMatch(out, /<div id="m-i0-panel"[^>]*aria-labelledby/);
});

const code = { id: 'c', label: 'Result', code: 'a\nb' };

test('CodeBlock without maxRows renders as on 2.26.0', () => {
  assert.equal(html(h(CodeBlock, code)), codeBlock226);
  assert.equal(html(h(CodeBlock, { ...code, wrap: true, language: 'bash' })), codeBlockWrap226);
});

test('CodeBlock maxRows caps the pre at that many lines plus its padding, and scrolls both ways', () => {
  const out = html(h(CodeBlock, { ...code, maxRows: 5 }));
  assert.equal(
    out,
    codeBlock226
      .replace('aria-label="Result" class="col-span-2', 'aria-label="Result" style="max-height:calc(5lh + 2 * var(--os-spacing-medium))" class="col-span-2')
      .replace('overflow-x-auto', 'overflow-auto'),
  );
});
