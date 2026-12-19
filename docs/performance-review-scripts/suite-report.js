// Usage: node suite-report.js <log.json...>   Summarises Playwright JSON reports: totals, failures and the slowest tests.
const fs = require('node:fs');
for (const file of process.argv.slice(2)) {
  let j; try { const t = fs.readFileSync(file, 'utf8'); j = JSON.parse(t.slice(t.indexOf('{'))); } catch (e) { console.log(file, 'not JSON:', fs.readFileSync(file, 'utf8').slice(0, 400)); continue; }
  const tests = []; const walk = (s, p) => { (s.specs || []).forEach((sp) => sp.tests.forEach((t) => tests.push({ title: `${p} > ${sp.title}`.slice(-110), project: t.projectName, status: t.status, results: t.results.map((r) => r.status), ms: t.results.reduce((a, r) => a + r.duration, 0), err: t.results.map((r) => r.error?.message?.replace(/\u001b\[[0-9;]*m/g, '').slice(0, 300)).filter(Boolean)[0] }))); (s.suites || []).forEach((c) => walk(c, c.title)); };
  j.suites.forEach((s) => walk(s, s.title));
  const by = {}; tests.forEach((t) => (by[t.status] = (by[t.status] || 0) + 1));
  console.log(`\n${file.split('/').pop()}: ${tests.length} tests`, JSON.stringify(by), 'wall', Math.round(j.stats.duration / 1000) + 's', 'sum of test time', Math.round(tests.reduce((a, t) => a + t.ms, 0) / 1000) + 's');
  tests.filter((t) => t.status !== 'expected' && t.status !== 'skipped').forEach((t) => console.log('  NOT OK', t.status, t.project, t.title, '\n     ', t.err));
  console.log('  slowest:', tests.sort((a, b) => b.ms - a.ms).slice(0, 6).map((t) => `${(t.ms / 1000).toFixed(1)}s ${t.project} ${t.title.slice(-70)}`).join('\n           '));
  const over = tests.filter((t) => t.ms > 3000).length; console.log('  tests over 3s:', over, ' median ms:', tests.map((t) => t.ms).sort((a, b) => a - b)[Math.floor(tests.length / 2)]);
}
