// Usage: node rollup-check.mjs <repo> <part...>   Builds each part with Vite (Rollup) and reports eager vs lazy size.
import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module';
const root = path.resolve(process.argv[2]); const require = createRequire(path.join(root, 'x.js'));
const { build } = await import(require.resolve('vite').replace(/index\.cjs$/, 'dist/node/index.js'));
for (const part of process.argv.slice(3)) {
  const r = await build({ root, configFile: false, logLevel: 'silent', esbuild: { jsx: 'automatic' }, build: { write: false, minify: 'esbuild', rollupOptions: { input: path.join(root, 'dist/components', part), external: [/^react/, /^next\//], preserveEntrySignatures: 'strict', output: { format: 'es' } } } });
  const out = (Array.isArray(r) ? r[0] : r).output.filter(o => o.type === 'chunk');
  const entry = out.find(o => o.isEntry); const eager = new Set(); const by = Object.fromEntries(out.map(o => [o.fileName, o]));
  const walk = (o) => { if (eager.has(o)) return; eager.add(o); o.imports.forEach(i => by[i] && walk(by[i])); }; walk(entry);
  const size = (set) => { const c = [...set].map(o => o.code).join(''); return [c.length, zlib.gzipSync(c).length]; };
  const lazy = out.filter(o => !eager.has(o));
  console.log(part, 'eager min/gz', size(eager).join('/'), 'lazy min/gz', size(lazy).join('/'), 'eager lucide modules', [...eager].flatMap(o => Object.keys(o.modules)).filter(m => m.includes('lucide-react/dist/esm/icons/')).length);
}
