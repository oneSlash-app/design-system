const OUT = process.env.ODS_PERF_OUT || require('node:path').join(require('node:os').tmpdir(), 'ods-perf'); require('node:fs').mkdirSync(OUT, { recursive: true });
// Usage: TZ=UTC node ssr.js   Server-renders every case example with no window, waiting for lazy parts. Writes ssr.json.
const fs = require('node:fs'), path = require('node:path'); const { Writable } = require('node:stream');
const warnings = {}; let current = '';
const orig = console.error; console.error = (...a) => { (warnings[current] ||= []).push(a.map(String).join(' ').slice(0, 300)); };
const H = require(path.join(OUT, 'node.js'));
const ready = (el) => new Promise((resolve, reject) => { let out = ''; const sink = new Writable({ write(c, _e, d) { out += c; d(); }, final(d) { resolve(out); d(); } }); const s = H.renderToPipeableStream(el, { onAllReady: () => s.pipe(sink), onError: reject, onShellError: reject }); });
(async () => {
  const html = {}, failed = {};
  for (const [key, C] of Object.entries(H.cases)) { current = key; try { html[key] = await ready(H.React.createElement(C)); } catch (e) { failed[key] = String(e && e.stack || e).slice(0, 600); } }
  console.error = orig;
  fs.writeFileSync(path.join(OUT, 'ssr.json'), JSON.stringify(html));
  console.log('rendered', Object.keys(html).length, 'failed', Object.keys(failed).length, 'with warnings', Object.keys(warnings).length);
  console.log(JSON.stringify({ failed, warnings }, null, 1).slice(0, 4000));
})();
