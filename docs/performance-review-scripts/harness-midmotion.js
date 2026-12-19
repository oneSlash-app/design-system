const OUT = process.env.ODS_PERF_OUT || require('node:path').join(require('node:os').tmpdir(), 'ods-perf'); require('node:fs').mkdirSync(OUT, { recursive: true });
// Usage: node midmotion.js <repo>   Unmounts parts in the middle of a press, a drag, a swipe and a slide, with and without reduced motion.
const path = require('node:path'); const root = path.resolve(process.argv[2]);
const { chromium } = require(path.join(root, 'node_modules/@playwright/test'));
(async () => {
  const browser = await chromium.launch();
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const page = await (await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion })).newPage(); const pageErrors = []; page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 200)));
    await page.addInitScript({ path: path.join(__dirname, 'harness-instrument.js') });
    await page.goto('about:blank'); await page.setContent('<!doctype html><html><head></head><body></body></html>');
    await page.addStyleTag({ path: path.join(root, 'dist/browser/ods-default.css') }); await page.addScriptTag({ path: path.join(OUT, 'browser.development.js') });
    const rows = await page.evaluate(async () => {
      const { React, ReactDOM, createRoot, parts } = H; const h = React.createElement; const P = (n) => parts[n].default; const out = [];
      const errors = []; console.error = (...a) => errors.push(a.map(String).join(' ').slice(0, 200));
      const frame = () => new Promise((r) => requestAnimationFrame(r)); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const send = (target, kind, x, y, type = 'touch') => target.dispatchEvent(new PointerEvent(kind, { bubbles: true, cancelable: true, pointerId: 7, pointerType: type, button: 0, buttons: kind === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
      const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const dragFrom = async (el, dx, dy, type) => { const [x, y] = mid(el); const t = document.elementFromPoint(x, y) ?? el; send(t, 'pointerdown', x, y, type); for (let i = 1; i <= 6; i++) { await frame(); send(t, 'pointermove', x + (dx * i) / 6, y + (dy * i) / 6, type); } return () => send(window, 'pointerup', x + dx, y + dy, type); };
      const items = Array.from({ length: 8 }, (_, i) => ({ id: `i${i}`, label: `Item ${i}` }));
      const Archive = (p) => h('svg', { width: 16, height: 16, ...p });
      const scenario = async (label, make, act) => {
        errors.length = 0; const el = document.createElement('div'); document.body.appendChild(el); const root = createRoot(el);
        ReactDOM.flushSync(() => root.render(make(0))); await frame(); await frame();
        const before = __snapshot(); const raf0 = __live.raf;
        const after = await act(el, (k) => ReactDOM.flushSync(() => root.render(make(k))));
        const moved = [...el.querySelectorAll('*')].some((n) => n.getAnimations().length || /translate|scale/.test(n.style.transform));
        const rafDuring = __live.raf - raf0;
        ReactDOM.flushSync(() => root.unmount()); el.remove();
        await wait(700); if (after) after(); await wait(500);
        const raf1 = __live.raf; __live.rafTrace = true; __live.rafLog.length = 0; await wait(300); __live.rafTrace = false;
        const d = __diff(before, __snapshot());
        out.push({ label, 'in motion at unmount': moved, 'frames asked during': rafDuring, 'frames still asked after': __live.raf - raf1, listeners: d.listeners.length, timers: d.timeouts.length + d.intervals.length, 'nodes left': [...document.body.children].filter((n) => !/SCRIPT|STYLE/.test(n.tagName)).length, errors: errors.length, detail: [...d.listeners, ...d.timeouts, ...new Set(__live.rafLog), ...errors].join(' || ').slice(0, 500) });
        [...document.body.children].forEach((n) => { if (!/SCRIPT|STYLE/.test(n.tagName)) n.remove(); });
      };
      await scenario('Button held down', () => h(P('button'), { id: 'b', size: 'medium', type: 'primary', state: 'enabled', label: 'Save' }), async (el) => { const b = el.querySelector('button'); const [x, y] = mid(b); send(b, 'pointerdown', x, y, 'mouse'); await frame(); await frame(); return () => send(window, 'pointerup', x, y, 'mouse'); });
      await scenario('Button held, pointer never lifts', () => h(P('button'), { id: 'b', size: 'medium', type: 'primary', state: 'enabled', label: 'Save' }), async (el) => { const b = el.querySelector('button'); const [x, y] = mid(b); send(b, 'pointerdown', x, y, 'mouse'); await frame(); });
      const list = (extra) => () => h(P('itemList'), { id: 'l', items, selectedId: 'i0', onSelect() {}, 'aria-label': 'List', ...extra });
      await scenario('ItemList row dragged by handle', list({ onReorder() {} }), async (el) => dragFrom(el.querySelector('[data-ods-grip]'), 0, 60, 'mouse'));
      await scenario('ItemList row swiped', list({ rowAction: { label: 'Archive', icon: Archive, onAction() {} } }), async (el) => dragFrom(el.querySelector('[data-ods-face]'), 120, 0, 'touch'));
      const pager = (k) => h(P('pager'), { index: k, count: 4, onIndexChange() {}, getLabel: (i) => `Page ${i}`, renderPage: (i) => h('div', { style: { height: 200 } }, `Body ${i}`) });
      await scenario('Pager sliding to the next page', pager, async (el, render) => { render(1); await frame(); await frame(); });
      await scenario('Pager under a finger', pager, async (el) => dragFrom(el.firstElementChild, -150, 0, 'touch'));
      const of = (k) => h(P('openFrom'), { openId: k ? 'a' : null, list: h('div', null, h('div', { 'data-open-id': 'a' }, h('a', { href: '#a' }, 'A'))), page: k ? h('h1', null, 'A') : null });
      await scenario('OpenFrom opening', of, async (el, render) => { render(1); await frame(); await frame(); });
      await scenario('Switch knob dragged', () => h(P('switch'), { id: 's', checked: false, onChange() {}, label: 'Wifi' }), async (el) => dragFrom(el.querySelector('button'), 14, 0, 'touch'));
      return out;
    });
    console.log(`\nreduced motion: ${reducedMotion}`, pageErrors.length ? pageErrors : ''); console.table(rows.map(({ detail, ...r }) => r)); rows.filter((r) => r.detail).forEach((r) => console.log(' ', r.label, '->', r.detail));
  }
  await browser.close();
})();
