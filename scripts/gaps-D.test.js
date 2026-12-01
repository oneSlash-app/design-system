// Group D: SidePane back, meta and padding; Popover tabWithin and a virtual anchor.
// The Popover mounts its portal after the page loads, so its behaviour is in tests/interactions.spec.ts.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { dist, htmlWhenReady } = require('./compile-dist');

const h = React.createElement;
const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const paneProps = { title: 'Plan', onClose() {} };
const pane = (extra) => htmlWhenReady(h(load('sidePane'), { ...paneProps, ...extra }, h('p', null, 'Body')));

// Rendered from a build of 2.26.0 (git show HEAD:components/sidePane.tsx)
const plain226 = "<aside aria-labelledby=\":R0:\" class=\"relative flex w-full min-w-0 flex-col bg-background-default lg:h-full lg:shrink-0 lg:border-l lg:border-misc-divider lg:w-[24rem]\"><div class=\"shrink-0 border-b border-misc-divider py-2 pl-4 pr-2\"><div class=\"flex min-w-0 items-center gap-2\"><h2 id=\":R0:\" tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Plan</h2><div class=\"flex shrink-0 items-center gap-2\"><button type=\"button\" class=\"p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none enabled:active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Close Plan\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-x size-6\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></div></div></div><div class=\"min-h-0 flex-1 overflow-y-auto px-4 py-4 text-body1 text-fg-primary\" style=\"scrollbar-width:thin\"><p>Body</p></div></aside>";
const full226 = "<aside aria-labelledby=\":R0:\" style=\"--side-pane-width:400px\" class=\"relative flex w-full min-w-0 flex-col bg-background-default lg:h-full lg:shrink-0 lg:border-l lg:border-misc-divider lg:w-[var(--side-pane-width)]\"><div role=\"separator\" aria-orientation=\"vertical\" aria-valuenow=\"400\" aria-valuemin=\"320\" aria-valuemax=\"640\" aria-label=\"Resize Plan\" tabindex=\"0\" class=\"group absolute inset-y-0 left-0 z-10 w-3 -translate-x-1/2 cursor-col-resize touch-none hidden lg:block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><div class=\"mx-auto h-full w-0.5 group-hover:bg-fg-secondary group-active:bg-fg-primary\"></div></div><div class=\"shrink-0 border-b border-misc-divider py-2 pl-4 pr-2\"><div class=\"flex min-w-0 items-center gap-2\"><h2 id=\":R0:\" tabindex=\"-1\" class=\"text-h5 text-fg-primary min-w-0 flex-1 break-words outline-none\">Plan</h2><div class=\"flex shrink-0 items-center gap-2\"><button>Invite</button><button type=\"button\" class=\"p-1 rounded-control leading-none relative   text-fg-primary enabled:hover:bg-background-accent200/75 cursor-pointer transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none enabled:active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary flex items-center justify-center\" aria-label=\"Close Plan\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-x size-6\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></div></div></div><div class=\"min-h-0 flex-1 overflow-y-auto px-4 py-4 text-body1 text-fg-primary\" style=\"scrollbar-width:thin\"><p>Body</p></div></aside>";
const full = () => ({ actions: h('button', null, 'Invite'), width: 400, onWidthChange() {}, maxWidth: 640 });

test('SidePane with no new prop renders as on 2.26.0', async () => {
  assert.equal(await pane({}), plain226);
  assert.equal(await pane(full()), full226);
});

test('SidePane with the new props at their defaults renders as on 2.26.0', async () => {
  assert.equal(await pane({ padding: 'default', back: undefined, meta: undefined }), plain226);
  assert.equal(await pane({ ...full(), padding: 'default' }), full226);
});

test("SidePane padding 'none' drops only the body's px-4 py-4", async () => {
  assert.equal(await pane({ padding: 'none' }), plain226.replace('overflow-y-auto px-4 py-4 text-body1', 'overflow-y-auto text-body1'));
});

test('SidePane back is a Button before the title, in TitleBar', async () => {
  const out = await pane({ back: h('button', null, 'Back to Plan') });
  assert.match(out, /<div class="flex min-w-0 items-center gap-2 flex-wrap md:flex-nowrap"><div class="flex shrink-0 basis-full items-center md:basis-auto"><button>Back to Plan<\/button><\/div><h2 /);
  assert.match(out, /aria-label="Close Plan"/);
});

test('SidePane meta sits under the title, and the pane is still named by the title alone', async () => {
  const out = await pane({ meta: '2 of 5 done' });
  const [, id] = out.match(/<aside aria-labelledby="([^"]+)"/);
  const heading = out.match(/<h2 [^>]*>(.*?)<\/h2>/);
  assert.ok(heading[0].includes(`id="${id}"`));
  assert.equal(heading[1], 'Plan');
  assert.match(out, /<\/h2><div class="flex flex-wrap items-center gap-small text-body2 text-fg-secondary">2 of 5 done<\/div>/);
});

test('Popover renders nothing on the server with tabWithin or a virtual anchor', async () => {
  const Popover = load('popover');
  const anchorEl = { getBoundingClientRect: () => ({}), contextElement: {} };
  for (const extra of [{ returnFocus: true, tabWithin: true }, { anchorEl }, { anchorEl, returnFocus: true, tabWithin: true }]) {
    assert.equal(await htmlWhenReady(h(Popover, { open: true, onClose() {}, 'aria-label': 'Quote', ...extra }, 'x')), '');
  }
});
