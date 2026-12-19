const OUT = process.env.ODS_PERF_OUT || require('node:path').join(require('node:os').tmpdir(), 'ods-perf'); require('node:fs').mkdirSync(OUT, { recursive: true });
// Usage: node bench.js <repo>   Times the heavier parts in Chromium with the production build of React. Median of 7 runs, ms.
const path = require('node:path');
const root = path.resolve(process.argv[2]);
const { chromium } = require(path.join(root, 'node_modules/@playwright/test'));
(async () => {
  const browser = await chromium.launch(); const page = await (await browser.newContext({ viewport: { width: 1024, height: 768 } })).newPage();
  page.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 300)));
  await page.setContent('<!doctype html><html><head></head><body></body></html>');
  await page.addStyleTag({ path: path.join(root, 'dist/browser/ods-default.css') });
  await page.addScriptTag({ path: path.join(OUT, 'browser.production.js') });
  const rows = await page.evaluate(async () => {
    const { React, ReactDOM, createRoot, parts } = H; const h = React.createElement; const P = (n) => parts[n].default;
    const out = []; const median = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
    const idle = () => new Promise((r) => setTimeout(r, 30));
    // Counts layout reads made from script while fn runs
    const counted = (fn) => { let n = 0; const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetTop'); const g = Element.prototype.getClientRects; Object.defineProperty(HTMLElement.prototype, 'offsetTop', { configurable: true, get() { n++; return d.get.call(this); } }); Element.prototype.getClientRects = function () { n++; return g.call(this); }; try { fn(); } finally { Object.defineProperty(HTMLElement.prototype, 'offsetTop', d); Element.prototype.getClientRects = g; } return n; };
    const time = async (label, make, update) => {
      const mount = [], again = [], gone = []; let reads = 0;
      for (let i = 0; i < 7; i++) {
        const el = document.createElement('div'); document.body.appendChild(el); const root = createRoot(el); await idle();
        let t = performance.now(); ReactDOM.flushSync(() => root.render(make(0))); el.offsetHeight; mount.push(performance.now() - t); await idle();
        if (update) { t = performance.now(); reads = counted(() => { ReactDOM.flushSync(() => root.render(update(1))); }); el.offsetHeight; again.push(performance.now() - t); await idle(); }
        t = performance.now(); ReactDOM.flushSync(() => root.unmount()); gone.push(performance.now() - t); el.remove();
      }
      out.push({ label, mount: +median(mount).toFixed(1), update: update ? +median(again).toFixed(1) : '', unmount: +median(gone).toFixed(1), layoutReads: update ? reads : '' });
    };
    const items = (n) => Array.from({ length: n }, (_, i) => ({ id: `i${i}`, label: `Item number ${i}`, secondLabel: 'Second line of the row' }));
    const Archive = (p) => h('svg', { width: 16, height: 16, ...p });
    for (const n of [100, 500, 2000]) {
      const list = items(n);
      const il = (extra) => (k) => h(P('itemList'), { id: 'l', items: list, selectedId: `i${k}`, onSelect() {}, 'aria-label': 'List', ...extra });
      await time(`ItemList ${n} rows, plain`, il({}), il({}));
      await time(`ItemList ${n} rows, onReorder`, il({ onReorder() {} }), il({ onReorder() {} }));
      await time(`ItemList ${n} rows, onReorder + rowAction`, il({ onReorder() {}, rowAction: { label: 'Archive', icon: Archive, onAction() {} } }), il({ onReorder() {}, rowAction: { label: 'Archive', icon: Archive, onAction() {} } }));
    }
    const mi = (n) => (k) => h('div', null, items(n).map((it, i) => h(P('menuItem'), { key: it.id, id: it.id, label: it.label, secondLabel: it.secondLabel, isSelected: i === k })));
    await time('MenuItem x 2000 (no list)', mi(2000), mi(2000));
    const table = (n) => (k) => h(P('tableContainer'), { 'aria-label': 'T' }, h(P('tableHeader'), null, [0, 1, 2, 3, 4, 5].map((c) => h(P('tableHeaderCell'), { key: c }, `Col ${c}`))), Array.from({ length: n }, (_, r) => h(P('tableRow'), { key: r }, [0, 1, 2, 3, 4, 5].map((c) => h(P('tableCell'), { key: c }, `Cell ${r}.${c}${r === 0 ? k : ''}`)))));
    await time('Table 1000 rows x 6 cells', table(1000), table(1000));
    const btn = (n) => (k) => h('div', null, Array.from({ length: n }, (_, i) => h(P('button'), { key: i, id: `b${i}`, label: `Button ${i}${i === 0 ? k : ''}`, size: 'medium', type: 'primary', state: 'enabled', onClickButton() {} })));
    await time('Button x 1000', btn(1000), btn(1000));
    await time('Calendar', (k) => h(P('calendar'), { id: 'c', value: '2026-12-19', onChange() {}, 'aria-label': 'Date' }), (k) => h(P('calendar'), { id: 'c', value: '2026-12-20', onChange() {}, 'aria-label': 'Date' }));
    const pts = (n, s) => Array.from({ length: n }, (_, i) => Math.round(50 + 40 * Math.sin(i / 9 + s)));
    const chart = (n) => (k) => h(P('lineChart'), { id: 'ch', title: 'Tasks', summary: 'Summary', labels: pts(n, 0).map((_, i) => `D${i}`), series: [{ name: 'Opened', values: pts(n, k) }, { name: 'Done', values: pts(n, k + 2) }] });
    await time('LineChart 60 points x 2', chart(60), chart(60)); await time('LineChart 1000 points x 2', chart(1000), chart(1000));
    const para = (i) => `## Section ${i}\n\nSome **bold** text with a [link](https://example.com/${i}) and \`code\` in it. It runs on for a while so that it wraps a line or two in the page.\n\n- first item ${i}\n- second item with *emphasis*\n- third item\n\n\`\`\`ts\nconst x${i} = ${i};\nconsole.log(x${i});\n\`\`\`\n\n`;
    const doc = Array.from({ length: 40 }, (_, i) => para(i)).join('');
    await time(`Markdown ${doc.length} chars`, () => h(P('markdown'), { id: 'm', text: doc }), () => h(P('markdown'), { id: 'm', text: doc + 'x' }));
    { // A reply that streams in: the text grows by 40 chars a step
      const runs = []; let steps = 0;
      for (let i = 0; i < 5; i++) { const el = document.createElement('div'); document.body.appendChild(el); const root = createRoot(el); const t = performance.now(); steps = 0; for (let at = 40; at <= doc.length; at += 40) { ReactDOM.flushSync(() => root.render(h(P('markdown'), { id: 'm', text: doc.slice(0, at) }))); steps++; } el.offsetHeight; runs.push(performance.now() - t); root.unmount(); el.remove(); await idle(); }
      const { parseMarkdown } = parts.markdown; out.push({ label: `Markdown streamed, ${steps} steps to ${doc.length} chars (total)`, mount: +median(runs).toFixed(0), update: +(median(runs) / steps).toFixed(2), unmount: '', layoutReads: 'update = per step' });
    }
    return out;
  });
  console.table(rows);
  await browser.close();
})();
