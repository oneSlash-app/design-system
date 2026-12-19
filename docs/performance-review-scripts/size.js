// Usage: node size.js <repo>   Sizes are minified, React/next external. "eager" excludes chunks only reached by import().
const path = require('node:path'), fs = require('node:fs'), zlib = require('node:zlib');
const root = path.resolve(process.argv[2]);
const esbuild = require(path.join(root, 'node_modules/esbuild'));
const external = ['react', 'react-dom', 'react-dom/*', 'react/*', 'next/*'];
const build = async (contents) => {
  const r = await esbuild.build({ stdin: { contents, resolveDir: root, loader: 'js', sourcefile: 'entry.js' }, absWorkingDir: root, bundle: true, minify: true, format: 'esm', splitting: true, outdir: path.join(root, '.size-out'), write: false, external, metafile: true, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent' });
  const outs = r.metafile.outputs; const byName = {};
  for (const f of r.outputFiles) byName[path.relative(root, f.path)] = f.text;
  const entry = Object.keys(outs).find(k => outs[k].entryPoint);
  const eager = new Set(); const walk = (k) => { if (eager.has(k)) return; eager.add(k); for (const i of outs[k].imports) if (i.kind === 'import-statement' && outs[i.path]) walk(i.path); };
  walk(entry);
  let code = ''; const inputs = {};
  for (const k of eager) { code += byName[k]; for (const [i, v] of Object.entries(outs[k].inputs)) inputs[i] = (inputs[i] || 0) + v.bytesInOutput; }
  let lazy = 0; for (const k of Object.keys(outs)) if (!eager.has(k)) lazy += zlib.gzipSync(byName[k]).length;
  return { min: code.length, gz: zlib.gzipSync(code).length, inputs, lazyGz: lazy };
};
(async () => {
  const files = fs.readdirSync(path.join(root, 'dist/components')).filter(f => /\.jsx?$/.test(f));
  const rows = [];
  for (const f of files) {
    const r = await build(`export * from './dist/components/${f}';`);
    const ins = Object.entries(r.inputs).filter(([, v]) => v > 0);
    const sum = (p) => ins.filter(([k]) => p(k)).reduce((a, [, v]) => a + v, 0);
    rows.push({ f, min: r.min, gz: r.gz, lazyGz: r.lazyGz, ods: ins.filter(([k]) => k.startsWith('dist/')).length, lucide: sum(k => k.includes('lucide-react')), popper: sum(k => k.includes('popper')), top: ins.sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k.replace(/^dist\/|node_modules\//, '')}:${v}`).join(' ') });
  }
  rows.sort((a, b) => b.gz - a.gz);
  console.log('part\tmin\tgzip\tlazyGzip\todsFiles\tlucideBytes\tpopperBytes\ttop inputs');
  for (const r of rows) console.log([r.f, r.min, r.gz, r.lazyGz, r.ods, r.lucide, r.popper, r.top].join('\t'));
  console.log('median gz', rows[Math.floor(rows.length / 2)].gz, 'sum gz', rows.reduce((a, r) => a + r.gz, 0));
  for (const [label, src] of [
    ['deep: Button only', `import Button from './dist/components/button.jsx'; console.log(Button);`],
    ['barrel: one named export (cx)', `import { moveItem } from './dist/index.js'; console.log(moveItem);`],
    ['barrel: everything', `import * as all from './dist/index.js'; console.log(all);`],
    ['every part by deep import', files.map((f, i) => `import * as m${i} from './dist/components/${f}'; console.log(m${i});`).join('\n')],
  ]) {
    try { const r = await build(src); console.log(label, '| min', r.min, 'gz', r.gz, 'lazy gz', r.lazyGz, '| ods files', Object.keys(r.inputs).filter(i => i.startsWith('dist/') && r.inputs[i] > 0).length); } catch (e) { console.log(label, 'FAILED', e.errors?.[0]?.text); }
  }
})();
