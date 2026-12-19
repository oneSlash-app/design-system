const OUT = process.env.ODS_PERF_OUT || require('node:path').join(require('node:os').tmpdir(), 'ods-perf'); require('node:fs').mkdirSync(OUT, { recursive: true });
// Usage: node build.js <repo>   Builds browser (dev, prod) and node bundles of every case example and part.
const path = require('node:path'), fs = require('node:fs');
const root = path.resolve(process.argv[2]); const out = OUT;
const esbuild = require(path.join(root, 'node_modules/esbuild'));
const { cases } = JSON.parse(fs.readFileSync(path.join(root, 'dist/cases.json'), 'utf8'));
const ex = cases.flatMap((c) => (c.options || []).map((o) => `${c.id}/${o.id}`)).filter((k) => fs.existsSync(path.join(root, 'dist/cases', k + '.jsx')));
const parts = fs.readdirSync(path.join(root, 'dist/components')).filter((f) => /\.jsx?$/.test(f)).map((f) => f.replace(/\.jsx?$/, ''));
const entry = (node) => [
  "import * as React from 'react';", "import * as ReactDOM from 'react-dom';",
  node ? "import { renderToString, renderToPipeableStream } from 'react-dom/server';" : "import { createRoot, hydrateRoot } from 'react-dom/client';",
  ...ex.map((k, i) => `import c${i} from './dist/cases/${k}.jsx';`),
  ...parts.map((p, i) => `import * as p${i} from './dist/components/${p}';`),
  `export const cases = { ${ex.map((k, i) => `'${k}': c${i}`).join(', ')} };`,
  `export const parts = { ${parts.map((p, i) => `'${p}': p${i}`).join(', ')} };`,
  `export { React, ReactDOM, ${node ? 'renderToString, renderToPipeableStream' : 'createRoot, hydrateRoot'} };`,
].join('\n');
const nextLink = `import { forwardRef, createElement } from 'react';
export default forwardRef(function Link({ href, prefetch, replace, scroll, shallow, legacyBehavior, passHref, ...rest }, ref) { return createElement('a', { ...rest, ref, href: typeof href === 'string' ? href : (href && href.pathname) || '#' }); });`;
const shim = { name: 'next-link', setup(b) { b.onResolve({ filter: /^next\/link$/ }, () => ({ path: 'next/link', namespace: 'shim' })); b.onLoad({ filter: /.*/, namespace: 'shim' }, () => ({ contents: nextLink, loader: 'js', resolveDir: root })); } };
const R19 = process.env.REACT_DIR; const common = { alias: R19 ? { react: R19 + '/node_modules/react', 'react-dom': R19 + '/node_modules/react-dom' } : {}, bundle: true, jsx: 'automatic', absWorkingDir: root, plugins: [shim], logLevel: 'error' };
(async () => {
  for (const mode of ['development', 'production'])
    await esbuild.build({ ...common, stdin: { contents: entry(false), resolveDir: root, loader: 'js' }, format: 'iife', globalName: 'H', platform: 'browser', define: { 'process.env.NODE_ENV': `"${mode}"` }, outfile: path.join(out, `browser.${mode}.js`) });
  await esbuild.build({ ...common, stdin: { contents: entry(true), resolveDir: root, loader: 'js' }, format: 'cjs', platform: 'node', define: { 'process.env.NODE_ENV': '"development"' }, outfile: path.join(out, 'node.js') });
  console.log('examples', ex.length, 'parts', parts.length);
})();
