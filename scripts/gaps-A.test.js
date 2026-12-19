// Composer's drop, paste, language and composition props, and FileChip's thumbnail.
// The before-strings are what 2.26.0 renders, captured from the dist/ committed at 'git show HEAD:'.
// Drags, real pastes, image errors and widths need a browser: tests/interactions.spec.ts.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist, htmlWhenReady } = require('./compile-dist');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const Composer = load('composer');
const DropZone = load('dropZone');
const FileChip = load('fileChip');
const h = React.createElement;
const noop = () => {};
const html = (element) => renderToStaticMarkup(element);

const composer = { id: 'm', value: '', onChange: noop, onSubmit: noop, 'aria-label': 'Message' };

const composerEmpty226 = "<div class=\"flex flex-col gap-small w-full p-2 border rounded-control transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none bg-background-default border-fg-disabled hover:border-fg-secondary cursor-text\"><textarea id=\"m\" rows=\"1\" class=\"block w-full px-1 bg-transparent outline-none resize-none [&amp;::-webkit-scrollbar]:hidden text-body1 leading-[1.375rem] placeholder:text-fg-disabled text-fg-primary\" aria-label=\"Message\" autoComplete=\"off\"></textarea><div class=\"flex flex-wrap items-center gap-medium justify-end \"><button type=\"button\" class=\"p-1 rounded-control leading-none relative bg-actionBackground-disabled text-fg-disabled enabled:hover:bg-accent-dark/75 cursor-not-allowed transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" disabled=\"\" aria-label=\"Send\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-up size-5\" aria-hidden=\"true\"><path d=\"m5 12 7-7 7 7\"></path><path d=\"M12 19V5\"></path></svg></button></div></div>";
const composerDisabled226 = "<div class=\"flex flex-col gap-small w-full p-2 border rounded-control transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none bg-transparent border-fg-disabled\"><textarea id=\"m\" rows=\"1\" class=\"block w-full px-1 bg-transparent outline-none resize-none [&amp;::-webkit-scrollbar]:hidden text-body1 leading-[1.375rem] placeholder:text-fg-disabled text-fg-disabled cursor-not-allowed\" aria-label=\"Message\" disabled=\"\" autoComplete=\"off\">Hi</textarea><div class=\"flex flex-wrap items-center gap-medium justify-end \"><button type=\"button\" class=\"p-1 rounded-control leading-none relative bg-actionBackground-disabled text-fg-disabled enabled:hover:bg-accent-dark/75 cursor-not-allowed transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" disabled=\"\" aria-label=\"Send\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-up size-5\" aria-hidden=\"true\"><path d=\"m5 12 7-7 7 7\"></path><path d=\"M12 19V5\"></path></svg></button></div></div>";
const chipReady226 = "<div class=\"inline-flex max-w-md items-center gap-1 rounded-control border px-2 py-1 border-fg-disabled\"><span class=\"flex min-w-0 flex-1 items-center gap-2 rounded-control text-left\"><span aria-hidden=\"true\" class=\"flex h-6 shrink-0 items-center rounded-inline bg-background-accent300 px-1.5 text-caption text-fg-primary\">PNG</span><span class=\"truncate text-body2 text-fg-primary\">photo.png</span><span class=\"shrink-0 text-caption text-fg-secondary\">2 MB</span></span><button type=\"button\" class=\"p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Remove photo.png\" data-os-press=\"lean\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-x size-5\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></div>";
const chipUploading226 = "<div aria-busy=\"true\" class=\"inline-flex max-w-md items-center gap-1 rounded-control border px-2 py-1 border-fg-disabled\"><span class=\"flex min-w-0 flex-1 items-center gap-2 rounded-control text-left\"><span aria-hidden=\"true\" class=\"flex size-6 shrink-0 items-center justify-center text-fg-primary\"><div role=\"status\" aria-label=\"Loading\" class=\"flex justify-center items-center\"><div class=\"rounded-full border-current border-t-transparent animate-spin w-4 h-4 border-2\"></div></div></span><span class=\"truncate text-body2 text-fg-primary\">a.png</span><span class=\"shrink-0 text-caption text-fg-secondary\">Uploading</span></span></div>";
const chipFailed226 = "<div class=\"inline-flex max-w-md items-center gap-1 rounded-control border px-2 py-1 border-error-main\"><span class=\"flex min-w-0 flex-1 items-center gap-2 rounded-control text-left\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-circle-alert size-6 shrink-0 p-1 text-error-text\" role=\"img\" aria-label=\"Failed\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"></line><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"></line></svg><span class=\"truncate text-body2 text-fg-primary\">a.png</span></span></div>";
const chipBare226 = "<div class=\"inline-flex max-w-md items-center gap-1 rounded-control border px-2 py-1 border-fg-disabled\"><span class=\"flex min-w-0 flex-1 items-center gap-2 rounded-control text-left\"><span class=\"truncate text-body2 text-fg-primary\">a.png</span></span></div>";
const zoneLarge226 = "<div id=\"z\" role=\"group\" aria-labelledby=\"z-label\" class=\"flex flex-col items-center gap-2 rounded-control border-2 border-dashed px-4 py-6 text-center transition-[transform,scale] duration-[var(--os-spring-settle-duration)] ease-[var(--os-spring-settle)] motion-reduce:transition-none border-misc-divider\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-upload h-6 w-6 text-fg-secondary transition-[transform,translate] duration-[var(--os-spring-settle-duration)] ease-[var(--os-spring-settle)] motion-reduce:transition-none\" aria-hidden=\"true\"><path d=\"M12 3v12\"></path><path d=\"m17 8-5-5-5 5\"></path><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"></path></svg><span id=\"z-label\" class=\"text-subtitle1 text-fg-primary\">Drop</span><span aria-hidden=\"true\" class=\"text-body2 text-fg-secondary\">or</span><button type=\"button\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none \n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body2 py-1 px-2 gap-1\n    \n    bg-secondary-main text-secondary-contrast cursor-pointer hover:bg-secondary-dark\n    \n    \n    \n  \" data-os-press=\"lean\"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Choose File</span></div></div></button><input id=\"z-input\" type=\"file\" class=\"hidden\" tabindex=\"-1\" aria-hidden=\"true\"/><span role=\"status\" aria-live=\"polite\" class=\"sr-only\"></span></div>";
const zoneCompact226 = "<div id=\"z\" role=\"group\" aria-labelledby=\"z-label\" class=\"flex flex-row flex-wrap items-center gap-3 rounded-control border-2 border-dashed p-2 transition-[transform,scale] duration-[var(--os-spring-settle-duration)] ease-[var(--os-spring-settle)] motion-reduce:transition-none border-transparent\"><button aria-describedby=\"z-hint\" type=\"button\" class=\"\n    flex flex-row items-center rounded-control justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none \n    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n    text-body2 py-1 px-2 gap-1\n    \n    bg-secondary-main text-secondary-contrast cursor-pointer hover:bg-secondary-dark\n    \n    \n    \n  \" data-os-press=\"lean\"><div class=\"flex items-center gap-1\"><div class=\"flex flex-col text-center px-1\"><span class=\"whitespace-nowrap overflow-hidden truncate\">Choose File</span></div></div></button><div class=\"flex flex-col\"><span id=\"z-label\" class=\"sr-only\">Drop</span><span id=\"z-hint\" class=\"text-body2 text-fg-secondary\">PNG</span></div><input id=\"z-input\" type=\"file\" class=\"hidden\" tabindex=\"-1\" aria-hidden=\"true\"/><span role=\"status\" aria-live=\"polite\" class=\"sr-only\"></span></div>";

test('Composer with the new props unused renders as on 2.26.0', async () => {
  const unused = { onDropFiles: undefined, onPaste: undefined, spellCheck: undefined, lang: undefined, onCompositionStart: undefined, onCompositionEnd: undefined };
  assert.equal(await htmlWhenReady(h(Composer, composer)), composerEmpty226);
  assert.equal(await htmlWhenReady(h(Composer, { ...composer, ...unused })), composerEmpty226);
  assert.equal(await htmlWhenReady(h(Composer, { ...composer, value: 'Hi', disabled: true })), composerDisabled226);
});

test('Composer: the handlers alone do not change the markup', async () => {
  const set = { onDropFiles: noop, onPaste: noop, onCompositionStart: noop, onCompositionEnd: noop };
  assert.equal(await htmlWhenReady(h(Composer, { ...composer, ...set })), composerEmpty226);
});

test('Composer spellCheck and lang go to the text area', () => {
  const area = (props) => html(h(Composer, { ...composer, ...props })).match(/<textarea[^>]*>/)[0];
  assert.match(area({ spellCheck: true, lang: 'ko' }), / spellcheck="true"/i);
  assert.match(area({ lang: 'ko' }), / lang="ko"/);
  assert.match(area({ spellCheck: false }), / spellcheck="false"/i);
  assert.doesNotMatch(area({}), /spellcheck| lang=/i);
});

// There is no DOM here, so take the element Composer or DropZone returns and call its handlers
function tree(render) {
  let element;
  function Probe() {
    element = render();
    return element;
  }
  html(h(Probe));
  return element;
}
const box = (props) => tree(() => Composer.render({ ...composer, ...props }, null));
const textareaOf = (element) => React.Children.toArray(element.props.children).find((c) => c.type === 'textarea');

const dropNames = ['onDragEnter', 'onDragOver', 'onDragLeave', 'onDrop'];
const dragEvent = (types, files = []) => {
  const event = { prevented: false, dataTransfer: { types, files }, preventDefault: () => (event.prevented = true) };
  return event;
};

test('Composer without onDropFiles has no drag handlers', () => {
  const { props } = box({});
  for (const name of dropNames) assert.equal(name in props, false, name);
});

test('Composer with onDropFiles takes a file drag and passes every file, unchecked', () => {
  const calls = [];
  const { props } = box({ onDropFiles: (files) => calls.push(files) });
  for (const name of dropNames.slice(0, 2)) {
    const event = dragEvent(['Files']);
    props[name](event);
    assert.equal(event.prevented, true, name);
  }
  const files = [{ name: 'a.exe' }, { name: 'b.png' }];
  const drop = dragEvent(['Files'], files);
  props.onDrop(drop);
  assert.equal(drop.prevented, true);
  assert.deepEqual(calls, [files]);
});

test('Composer leaves a text drag to the browser, and an empty drop calls nothing', () => {
  const calls = [];
  const { props } = box({ onDropFiles: (files) => calls.push(files) });
  for (const name of dropNames) {
    const event = dragEvent(['text/plain']);
    props[name](event);
    assert.equal(event.prevented, false, name);
  }
  props.onDrop(dragEvent(['Files'], []));
  assert.deepEqual(calls, []);
});

test('Composer disabled takes a file drop from the page and ignores it', () => {
  const calls = [];
  const { props } = box({ disabled: true, onDropFiles: (files) => calls.push(files) });
  for (const name of ['onDragEnter', 'onDragOver', 'onDrop']) {
    const event = dragEvent(['Files'], [{ name: 'a.png' }]);
    props[name](event);
    assert.equal(event.prevented, true, name);
  }
  assert.deepEqual(calls, []);
});

test('Composer onPaste is the text area\'s own onPaste', () => {
  const onPaste = () => {};
  assert.equal(textareaOf(box({ onPaste })).props.onPaste, onPaste);
  assert.equal(textareaOf(box({})).props.onPaste, undefined);
});

test('Composer calls the caller\'s composition handlers with the event, and works without them', () => {
  const seen = [];
  const area = textareaOf(box({ onCompositionStart: (e) => seen.push(['start', e]), onCompositionEnd: (e) => seen.push(['end', e]) }));
  area.props.onCompositionStart('s');
  area.props.onCompositionEnd('e');
  assert.deepEqual(seen, [['start', 's'], ['end', 'e']]);
  const plain = textareaOf(box({}));
  assert.doesNotThrow(() => {
    plain.props.onCompositionStart({});
    plain.props.onCompositionEnd({});
  });
});

test('DropZone renders as on 2.26.0 with the shared drag state', async () => {
  assert.equal(await htmlWhenReady(h(DropZone, { id: 'z', label: 'Drop', onFiles: noop })), zoneLarge226);
  assert.equal(await htmlWhenReady(h(DropZone, { id: 'z', label: 'Drop', size: 'compact', hint: 'PNG', onFiles: noop })), zoneCompact226);
});

test('FileChip without a thumbnail renders as on 2.26.0', async () => {
  const cases = [
    [{ name: 'photo.png', kind: 'PNG', meta: '2 MB', onRemove: noop }, chipReady226],
    [{ name: 'a.png', kind: 'PNG', state: 'uploading', meta: 'Uploading' }, chipUploading226],
    [{ name: 'a.png', state: 'failed' }, chipFailed226],
    [{ name: 'a.png' }, chipBare226],
  ];
  for (const [props, before] of cases) {
    assert.equal(await htmlWhenReady(h(FileChip, props)), before);
    assert.equal(await htmlWhenReady(h(FileChip, { ...props, thumbnail: undefined })), before);
  }
});

test('FileChip thumbnail: a decorative square picture in place of kind', () => {
  const out = html(h(FileChip, { name: 'a.png', kind: 'PNG', thumbnail: '/t.png' }));
  assert.match(out, /<img src="\/t\.png" alt="" class="size-6 shrink-0 rounded-inline object-cover"\/>/);
  assert.doesNotMatch(out, />PNG</);
  assert.match(html(h(FileChip, { name: 'a.png', thumbnail: '/t.png' })), /<img /);
});

test('FileChip thumbnail: the chip\'s name is unchanged', () => {
  const out = html(h(FileChip, { name: 'a.png', meta: '2 MB', thumbnail: '/t.png', href: '/f' }));
  assert.match(out, /aria-label="a\.png, 2 MB"/);
});

test('FileChip thumbnail: the uploading and failed marks come first', () => {
  for (const state of ['uploading', 'failed']) {
    const props = { name: 'a.png', kind: 'PNG', state };
    assert.equal(html(h(FileChip, { ...props, thumbnail: '/t.png' })), html(h(FileChip, props)), state);
  }
});
