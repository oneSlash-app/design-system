// Builds dist/browser/: the package as plain files for a page with no bundler, such as a
// claude.ai artifact. Run by `npm run build`, after tsc, because the part list comes from dist/.
//
//   ods.js           every part on window.OneSlash, with React inside
//   ods-cases.js     every case example on window.OneSlash.cases; load it after ods.js
//   ods-<theme>.css  the styles of the parts and the examples, light and dark, one per theme
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const esbuild = require('esbuild');
const { tools } = require('../mcp/tools');

const root = path.join(__dirname, '..');
const out = path.join(root, 'dist', 'browser');
const THEMES = ['default', 'forest', 'clay', 'indigo', 'wine'];

const resultOf = (name) => {
  const text = tools.find((t) => t.name === name).run({}).content[0].text;
  return JSON.parse(text.slice(text.indexOf('{')));
};
const ident = (s) => s.replace(/[^A-Za-z0-9]/g, '_');

const common = {
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  platform: 'browser',
  target: 'es2020',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'none',
  absWorkingDir: root,
};
// A script tag must not see these inside the file.
const safe = (js) => js.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '\\x3C!--');

// next/link needs a Next.js app. In a plain page a link is an <a>.
const nextLink = `import { forwardRef, createElement } from 'react';
export default forwardRef(function Link({ href, prefetch, replace, scroll, shallow, legacyBehavior, passHref, ...rest }, ref) {
  return createElement('a', { ...rest, ref, href: typeof href === 'string' ? href : (href && href.pathname) || '#' });
});`;

async function buildParts() {
  const { parts } = resultOf('list_parts');
  const modules = [...new Set(parts.map((p) => p.importPath.split('/').pop()))].sort();
  const entry = [
    "import * as React from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import htm from 'htm';",
    ...modules.map((m) => `import * as m_${ident(m)} from './components/${m}';`),
    ...parts.map((p) => {
      const mod = `m_${ident(p.importPath.split('/').pop())}`;
      return `const ${p.name} = ${mod}.${p.import.startsWith('import {') ? p.name : 'default'};`;
    }),
    // Markup without JSX: html`<${Button} label="Save" />`
    'const html = htm.bind(React.createElement);',
    // What ods-cases.js imports from: one entry per file of components/.
    `const modules = { ${modules.map((m) => `'${m}': m_${ident(m)}`).join(', ')} };`,
    // The dark: classes follow a .dark class, so it mirrors the viewer's light or dark setting.
    "const dark = window.matchMedia('(prefers-color-scheme: dark)');",
    "const sync = () => document.documentElement.classList.toggle('dark', dark.matches);",
    'sync();',
    "dark.addEventListener('change', sync);",
    `export { React, createRoot, html, modules, ${parts.map((p) => p.name).join(', ')} };`,
    '',
  ].join('\n');
  const shim = {
    name: 'next-link',
    setup(b) {
      b.onResolve({ filter: /^next\/link$/ }, () => ({ path: 'next/link', namespace: 'shim' }));
      b.onLoad({ filter: /.*/, namespace: 'shim' }, () => ({ contents: nextLink, loader: 'js', resolveDir: root }));
    },
  };
  const res = await esbuild.build({ ...common, stdin: { contents: entry, resolveDir: root, loader: 'tsx' }, globalName: 'OneSlash', plugins: [shim] });
  fs.writeFileSync(path.join(out, 'ods.js'), safe(res.outputFiles[0].text));
}

async function buildCases() {
  const { cases } = JSON.parse(fs.readFileSync(path.join(root, 'dist', 'cases.json'), 'utf8'));
  const examples = cases.flatMap((c) => (c.options || []).map((o) => ({ key: `${c.id}/${o.id}`, name: `c_${ident(c.id)}_${ident(o.id)}` })));
  const entry = [
    ...examples.map((e) => `import ${e.name} from './cases/${e.key}';`),
    `window.OneSlash.cases = { ${examples.map((e) => `'${e.key}': ${e.name}`).join(', ')} };`,
    '',
  ].join('\n');
  // React and the parts are already on the page, in ods.js. Icons the examples import are bundled.
  const shims = {
    react: 'module.exports = window.OneSlash.React;',
    'react/jsx-runtime':
      'var R = window.OneSlash.React; var j = function (t, p, k) { return R.createElement(t, k === undefined ? p : Object.assign({}, p, { key: k })); }; module.exports = { jsx: j, jsxs: j, Fragment: R.Fragment };',
  };
  const globals = {
    name: 'page-globals',
    setup(b) {
      b.onResolve({ filter: /^(react|react\/jsx-runtime)$/ }, (a) => ({ path: a.path, namespace: 'shim' }));
      b.onResolve({ filter: /^\.\.\/\.\.\/components\/[\w-]+$/ }, (a) => ({ path: a.path.split('/').pop(), namespace: 'part' }));
      b.onLoad({ filter: /.*/, namespace: 'shim' }, (a) => ({ contents: shims[a.path], loader: 'js' }));
      b.onLoad({ filter: /.*/, namespace: 'part' }, (a) => ({
        contents: `module.exports = Object.assign({ __esModule: true }, window.OneSlash.modules[${JSON.stringify(a.path)}]);`,
        loader: 'js',
      }));
    },
  };
  const res = await esbuild.build({ ...common, stdin: { contents: entry, resolveDir: root, loader: 'tsx' }, plugins: [globals] });
  fs.writeFileSync(path.join(out, 'ods-cases.js'), safe(res.outputFiles[0].text));
}

function buildCss() {
  const config = path.join(out, 'tailwind.config.js');
  const input = path.join(out, 'input.css');
  fs.writeFileSync(
    config,
    `const designTokens = require(${JSON.stringify(path.join(root, 'designTokens'))});
module.exports = {
  presets: [require(${JSON.stringify(path.join(root, 'dist', 'tailwind-preset.js'))})],
  darkMode: 'class',
  content: ['./components/**/*.{ts,tsx}', './internal/**/*.{ts,tsx}', './cases/**/*.tsx'],
  theme: { extend: { colors: { 'dark-misc-scrollbar-bg': designTokens.colors.dark.background.default, 'dark-misc-scrollbar-thumb': designTokens.colors.dark.background.accent200 } } },
  plugins: [require('tailwind-scrollbar')],
};
`,
  );
  const tokens = fs.readFileSync(path.join(root, 'dist', 'tokens.css'), 'utf8');
  const tailwind = path.join(root, 'node_modules', '.bin', 'tailwindcss');
  try {
    for (const theme of THEMES) {
      // The -auto file follows the viewer's light or dark setting with no script.
      const themeCss = fs.readFileSync(path.join(root, 'dist', 'themes', `${theme}-auto.css`), 'utf8').replace(/@import [^;]+;\n?/g, '');
      fs.writeFileSync(
        input,
        `${tokens}\n${themeCss}\n@tailwind base;\n@tailwind components;\n@tailwind utilities;\nbody { font-family: 'Inter', sans-serif; background: rgb(var(--os-color-background-default)); color: rgb(var(--os-color-text-primary)); }\n`,
      );
      execFileSync(tailwind, ['-c', config, '-i', input, '-o', path.join(out, `ods-${theme}.css`), '--minify'], {
        cwd: root,
        stdio: ['ignore', 'ignore', 'pipe'],
        env: { ...process.env, BROWSERSLIST_IGNORE_OLD_DATA: '1' },
      });
    }
  } finally {
    fs.rmSync(config, { force: true });
    fs.rmSync(input, { force: true });
  }
}

async function main() {
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  await buildParts();
  await buildCases();
  buildCss();
}

main().catch((e) => {
  console.error(e.stack || e);
  process.exit(1);
});
