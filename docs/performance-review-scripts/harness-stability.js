const OUT = process.env.ODS_PERF_OUT || require('node:path').join(require('node:os').tmpdir(), 'ods-perf'); require('node:fs').mkdirSync(OUT, { recursive: true });
// Usage: node stability.js <repo> [timezone]   Hydrates every server-rendered example, then mounts and unmounts it under StrictMode.
const path = require('node:path'), fs = require('node:fs');
const root = path.resolve(process.argv[2]); const tz = process.argv[3] || 'UTC';
const { chromium } = require(path.join(root, 'node_modules/@playwright/test'));
(async () => {
  const ssr = JSON.parse(fs.readFileSync(path.join(OUT, 'ssr.json'), 'utf8'));
  const browser = await chromium.launch(); const ctx = await browser.newContext({ timezoneId: tz, locale: 'en-US', viewport: { width: 1024, height: 768 } });
  const page = await ctx.newPage(); const pageErrors = []; page.on('pageerror', (e) => pageErrors.push(String(e)));
  await page.addInitScript({ path: path.join(__dirname, 'harness-instrument.js') });
  await page.goto('about:blank'); await page.setContent('<!doctype html><html><head></head><body></body></html>');
  await page.addStyleTag({ path: path.join(root, 'dist/browser/ods-default.css') });
  await page.addScriptTag({ path: path.join(OUT, 'browser.development.js') });
  const result = await page.evaluate(async (ssr) => {
    const { React, createRoot, hydrateRoot, cases } = H; const out = {};
    const errors = []; const ce = console.error; console.error = (...a) => { errors.push(a.map((x) => (typeof x === 'string' ? x : String(x))).join(' ').slice(0, 400)); };
    const frames = (n) => new Promise((r) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : r()); f(); });
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (const key of Object.keys(cases)) {
      const C = cases[key]; const r = (out[key] = {});
      try {
        errors.length = 0; const recover = [];
        const el = document.createElement('div'); document.body.appendChild(el); el.appendChild(document.createRange().createContextualFragment(ssr[key]));
        const root = hydrateRoot(el, React.createElement(C), { onRecoverableError: (e) => recover.push(String(e).slice(0, 300)) });
        await frames(3); await wait(30);
        r.hydrate = [...recover, ...errors].filter((v, i, a) => a.indexOf(v) === i); root.unmount(); el.remove(); await frames(2);
        errors.length = 0; const before = __snapshot();
        const el2 = document.createElement('div'); document.body.appendChild(el2);
        const root2 = createRoot(el2); root2.render(React.createElement(React.StrictMode, null, React.createElement(C)));
        await frames(3); await wait(30); r.strict = errors.slice(); errors.length = 0;
        root2.unmount(); el2.remove(); await frames(3); await wait(120);
        const rafBefore = __live.raf; __live.rafTrace = true; __live.rafLog.length = 0; await wait(150); __live.rafTrace = false;
        r.leak = __diff(before, __snapshot()); r.rafAfter = __live.raf - rafBefore - 0; r.rafLog = [...new Set(__live.rafLog)].slice(0, 3); r.unmount = errors.slice();
        r.leftover = [...document.body.children].filter((n) => n.tagName !== 'SCRIPT' && n.tagName !== 'STYLE').map((n) => n.outerHTML.slice(0, 160));
        [...document.body.children].forEach((n) => { if (n.tagName !== 'SCRIPT' && n.tagName !== 'STYLE') n.remove(); });
      } catch (e) { r.crash = String(e && e.stack || e).slice(0, 500); }
    }
    return out;
  }, ssr);
  await browser.close();
  fs.writeFileSync(path.join(OUT, `stability.${tz.replace(/\W/g, '_')}.json`), JSON.stringify({ result, pageErrors }, null, 1));
  const keys = Object.keys(result); const bad = (f) => keys.filter((k) => f(result[k]));
  const sum = { examples: keys.length, crash: bad((r) => r.crash), hydrate: bad((r) => r.hydrate?.length), strict: bad((r) => r.strict?.length), unmountErr: bad((r) => r.unmount?.length), listeners: bad((r) => r.leak?.listeners.length), intervals: bad((r) => r.leak?.intervals.length), timeouts: bad((r) => r.leak?.timeouts.length), observers: bad((r) => r.leak?.observers.length), raf: bad((r) => r.rafAfter > 0), leftover: bad((r) => r.leftover?.length), pageErrors: pageErrors.length };
  for (const [k, v] of Object.entries(sum)) console.log(k, Array.isArray(v) ? `${v.length} ${v.slice(0, 12).join(', ')}` : v);
})();
