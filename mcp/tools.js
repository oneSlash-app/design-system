// The read-only tools and the options view. They read only what the build puts in dist/, next to this file,
// so they always answer for the installed version.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const PKG = pkg.name;
const VERSION_LINE = `${PKG} ${pkg.version}.`;

const VIEW_URI = 'ui://oneslash-design-system/options';
const SURFACES = ['site', 'app', 'agent'];
const KINDS = ['rule', 'design'];
const THEMES = ['default', 'forest', 'clay', 'indigo', 'wine'];
const MAX_INPUT = 200;
const MAX_REASON = 600;
const MAX_ECHO = 80;
// The browser bundle of this version, which get_browser_setup and the options view load.
const BUNDLE = `https://cdn.jsdelivr.net/npm/${PKG}@${pkg.version}/dist/browser`;

// A data file that is missing or cannot be read. The tool answers with a plain sentence.
class DataError extends Error {}
const MISSING = new Set(['ENOENT', 'ENOTDIR', 'EISDIR', 'EACCES', 'EPERM']);
function guard(what, fn) {
  try {
    return fn();
  } catch (e) {
    if (MISSING.has(e.code)) throw new DataError(`The ${what} is missing or cannot be read. Reinstall ${PKG}.`);
    throw e;
  }
}
const read = (what, ...segments) => guard(what, () => fs.readFileSync(path.join(dist, ...segments), 'utf8'));

// Reads the default export and the named value exports of a .d.ts. React contexts are left out.
function valueExports(text) {
  const def = text.match(/^export default (?:function |class )?([A-Za-z_$][\w$]*)/m);
  const named = [];
  for (const m of text.matchAll(/^export declare function ([A-Za-z_$][\w$]*)/gm)) named.push({ name: m[1] });
  for (const m of text.matchAll(/^export declare const ([A-Za-z_$][\w$]*): (.*)$/gm)) {
    if (!/^React\.Context\b/.test(m[2])) named.push({ name: m[1] });
  }
  for (const m of text.matchAll(/^export \{([^}]*)\}(?: from '([^']+)')?;/gm)) {
    for (const el of m[1].split(',')) {
      const t = el.trim();
      if (!t || t.startsWith('type ')) continue;
      named.push({ name: t.split(/\s+as\s+/).pop().trim(), from: m[2] });
    }
  }
  return { def: def && def[1], named };
}

// Loads cases.json, the parts and which cases use each part, once and only when a tool needs them.
let index;
function load() {
  if (index) return index;
  const { cases } = JSON.parse(read('design case data', 'cases.json'));
  const caseById = new Map(cases.map((c) => [c.id, c]));

  // A part is a value a consumer imports from oneslash-design-system/components/<file>: a
  // component, a hook or a helper such as toast or formatMoney. A module counts when it has a
  // default export or the package root re-exports it (layout, formatNumber).
  const rootTypes = read('part list', 'index.d.ts');
  const files = guard('part list', () => fs.readdirSync(path.join(dist, 'components'))).filter((f) => f.endsWith('.d.ts')).sort();
  const parts = [];
  const seen = new Set();
  const add = (name, mod, isDefault, from) => {
    if (seen.has(name.toLowerCase())) return;
    seen.add(name.toLowerCase());
    const importPath = `${PKG}/components/${mod}`;
    const line = isDefault ? `import ${name} from '${importPath}';` : `import { ${name} } from '${importPath}';`;
    // A helper re-exported from ../internal/<file> has its types there.
    const extra = from && /^\.\.\/internal\/[\w-]+$/.test(from) ? `${from.slice(3)}.d.ts` : null;
    parts.push({ name, module: mod, importPath, import: line, extra });
  };
  for (const file of files) {
    const mod = file.slice(0, -'.d.ts'.length);
    const { def, named } = valueExports(read('part list', 'components', file));
    if (!def && !rootTypes.includes(`'./components/${mod}'`)) continue;
    if (def) add(def, mod, true);
    for (const n of named) add(n.name, mod, false, n.from);
  }
  const partByName = new Map(parts.map((p) => [p.name.toLowerCase(), p]));

  // Which cases' examples use each part, from the "uses" list the build writes for each option.
  const usedBy = new Map();
  for (const c of cases) {
    for (const o of c.options || []) {
      for (const name of o.uses || []) {
        if (!usedBy.has(name)) usedBy.set(name, new Set());
        usedBy.get(name).add(c.id);
      }
    }
  }
  index = { cases, caseById, parts, partByName, usedBy };
  return index;
}

// Edit distance, to suggest the closest known names.
function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length];
}
function closest(input, names, n = 3) {
  const q = input.toLowerCase();
  return names
    .map((name) => {
      const l = name.toLowerCase();
      return { name, score: l.includes(q) || q.includes(l) ? 0 : distance(q, l) };
    })
    .sort((x, y) => x.score - y.score || x.name.localeCompare(y.name))
    .slice(0, n)
    .map((x) => x.name);
}

// An input as it may appear in a message: at most 80 characters.
const quote = (s) => (s.length > MAX_ECHO ? `${s.slice(0, MAX_ECHO)}...` : s);
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const text = (t) => ({ type: 'text', text: t });
const ok = (body) => ({ content: [text(`${VERSION_LINE}\n${body}`)] });
const fail = (message) => ({ content: [text(`${VERSION_LINE}\n${message}`)], isError: true });

// Checks arguments against a tool's input schema. Returns a sentence, or null when they are fine.
function badArgs(tool, args) {
  if (typeof args !== 'object' || args === null || Array.isArray(args)) return 'The arguments must be an object.';
  const { properties, required = [] } = tool.inputSchema;
  const allowed = Object.keys(properties);
  for (const key of Object.keys(args)) {
    if (!allowed.includes(key)) return `Unknown argument "${quote(key)}". Allowed: ${allowed.join(', ')}.`;
  }
  for (const key of required) {
    if (args[key] === undefined) return `The argument "${key}" is required.`;
  }
  for (const [key, value] of Object.entries(args)) {
    if (value === undefined) continue;
    if (typeof value !== 'string') return `The argument "${key}" must be a string.`;
    const max = properties[key].maxLength || MAX_INPUT;
    if (value.length > max) return `The argument "${key}" is longer than ${max} characters.`;
  }
  return null;
}

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const str = (description, extra) => ({ type: 'string', maxLength: MAX_INPUT, description, ...extra });
// An empty or blank query counts as not given.
const queryOf = (args) => (args.query || '').trim();

const tools = [
  {
    name: 'list_cases',
    title: 'List design cases',
    description: 'Lists the design cases of the oneSlash Design System. A case is either a rule (text to follow) or a design (options with examples). Start here to find the case for a screen or a situation, then read it with get_case. All filters are optional. Returns id, title, kind, area, surface and option ids, and the situation when a filter is given.',
    inputSchema: {
      type: 'object',
      properties: {
        surface: str('Where the case applies: site, app or agent.', { enum: SURFACES }),
        area: str('The area of the case, such as auth, settings, chat, agent or dashboard.'),
        kind: str('rule for text to follow, design for options with examples.', { enum: KINDS }),
        query: str('Words to look for in the title, situation and id. Case is ignored. Every word must match.'),
      },
      additionalProperties: false,
    },
    annotations: { title: 'List design cases', ...readOnly },
    run(args) {
      if (args.surface !== undefined && !SURFACES.includes(args.surface)) return fail(`Unknown surface "${quote(args.surface)}". Use one of: ${SURFACES.join(', ')}.`);
      if (args.kind !== undefined && !KINDS.includes(args.kind)) return fail(`Unknown kind "${quote(args.kind)}". Use one of: ${KINDS.join(', ')}.`);
      const { cases } = load();
      const query = queryOf(args);
      const given = { surface: args.surface, area: args.area, kind: args.kind, query: query || undefined };
      const filters = Object.entries(given).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${quote(v)}`);
      const words = query.toLowerCase().split(/\s+/).filter(Boolean);
      const found = cases.filter((c) => {
        if (args.surface && !c.surface.includes(args.surface)) return false;
        if (args.area && c.area !== args.area) return false;
        if (args.kind && c.kind !== args.kind) return false;
        const hay = `${c.id} ${c.title} ${c.situation}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      }).map((c) => ({
        id: c.id, title: c.title, kind: c.kind, area: c.area, surface: c.surface,
        ...(filters.length ? { situation: c.situation } : {}),
        options: (c.options || []).map((o) => o.id),
      }));
      const used = filters.length ? `Filters: ${filters.join(', ')}.` : 'No filters. Add one to see each situation, or read a case with get_case.';
      const head = found.length ? `${count(found.length, 'case')}. ${used}` : `No case matches. ${used}`;
      return ok(`${head}\n${JSON.stringify({ cases: found })}`);
    },
  },
  {
    name: 'get_case',
    title: 'Read a design case',
    description: 'Returns one design case as Markdown. A rule has its rule text and why. A design has Do and Don\'t, then each option with its "Use when" line, the parts it uses and its example source. Get the id from list_cases.',
    inputSchema: {
      type: 'object',
      properties: { id: str('The case id, such as agent-run-failure.') },
      required: ['id'],
      additionalProperties: false,
    },
    annotations: { title: 'Read a design case', ...readOnly },
    run(args) {
      const { caseById } = load();
      if (!caseById.has(args.id)) return fail(`No case has the id "${quote(args.id)}". Closest ids: ${closest(args.id, [...caseById.keys()]).join(', ')}.`);
      return ok(read(`text of the case ${args.id}`, 'cases', `${args.id}.md`));
    },
  },
  {
    name: 'get_example',
    title: 'Read a case example',
    description: 'Returns the example source of one option of a design case, as React (TSX) that imports its parts from oneslash-design-system. Rules have no examples. Get the case id and option ids from list_cases.',
    inputSchema: {
      type: 'object',
      properties: {
        id: str('The case id, such as agent-run-failure.'),
        option: str('The option id, such as step-failed.'),
      },
      required: ['id', 'option'],
      additionalProperties: false,
    },
    annotations: { title: 'Read a case example', ...readOnly },
    run(args) {
      const { caseById } = load();
      const c = caseById.get(args.id);
      if (!c) return fail(`No case has the id "${quote(args.id)}". Closest ids: ${closest(args.id, [...caseById.keys()]).join(', ')}.`);
      if (c.kind === 'rule') return fail(`"${c.id}" is a rule. Rules have no examples. Read it with get_case.`);
      const options = c.options || [];
      const o = options.find((x) => x.id === args.option);
      if (!o) return fail(`The case "${c.id}" has no option "${quote(args.option)}". Its options: ${options.map((x) => x.id).join(', ')}.`);
      return ok(`Case ${c.id}, option ${o.id}: ${o.title}. Use when: ${o.useWhen}\n\n${o.source}`);
    },
  },
  {
    name: 'list_parts',
    title: 'List parts',
    description: 'Lists the parts a project can import from oneslash-design-system: components, hooks and helpers such as toast and formatMoney. Each comes with its import line. Build screens from these parts. Read one with get_part.',
    inputSchema: {
      type: 'object',
      properties: { query: str('Optional text to look for in the part name. Case is ignored.') },
      additionalProperties: false,
    },
    annotations: { title: 'List parts', ...readOnly },
    run(args) {
      const query = queryOf(args);
      const q = query.toLowerCase();
      const found = load().parts
        .filter((p) => p.name.toLowerCase().includes(q))
        .map(({ name, importPath, import: line }) => ({ name, importPath, import: line }));
      const head = found.length ? `${count(found.length, 'part')}.` : `No part name contains "${quote(query)}".`;
      return ok(`${head}\n${JSON.stringify({ parts: found })}`);
    },
  },
  {
    name: 'get_part',
    title: 'Read a part',
    description: 'Returns one part. Parts are components, hooks and helpers. It gives the import line, its props or signature as TypeScript types with their notes, and the ids of the design cases whose examples use it. The name is matched with case ignored, so diff finds Diff.',
    inputSchema: {
      type: 'object',
      properties: { name: str('The part name, such as Button, Diff or toast.') },
      required: ['name'],
      additionalProperties: false,
    },
    annotations: { title: 'Read a part', ...readOnly },
    run(args) {
      const { parts, partByName, usedBy } = load();
      const p = partByName.get(args.name.toLowerCase());
      if (!p) return fail(`No part is named "${quote(args.name)}". Closest names: ${closest(args.name, parts.map((x) => x.name)).join(', ')}.`);
      const cases = [...(usedBy.get(p.name) || [])].sort();
      let types = `${p.module}.d.ts:\n\`\`\`ts\n${read(`types of ${p.name}`, 'components', `${p.module}.d.ts`)}\`\`\``;
      if (p.extra) types += `\n\n${p.extra}:\n\`\`\`ts\n${read(`types of ${p.name}`, ...p.extra.split('/'))}\`\`\``;
      const used = cases.length ? `Used in the examples of: ${cases.join(', ')}.` : 'No case example uses it.';
      return ok(`${p.name}\n${p.import}\n${used}\n\nTypes from ${types}`);
    },
  },
  {
    name: 'get_browser_setup',
    title: 'Set up a page with no bundler',
    description: 'Returns the tags that load oneslash-design-system in a plain HTML page with no bundler, such as a claude.ai artifact, and a starter page. Use it when the page cannot import from npm. A project with a bundler imports the parts as list_parts shows.',
    inputSchema: {
      type: 'object',
      properties: { theme: str('The colour theme. Default: default.', { enum: THEMES }) },
      additionalProperties: false,
    },
    annotations: { title: 'Set up a page with no bundler', ...readOnly },
    run(args) {
      const theme = args.theme === undefined ? 'default' : args.theme;
      if (!THEMES.includes(theme)) return fail(`Unknown theme "${quote(theme)}". Use one of: ${THEMES.join(', ')}.`);
      const base = `https://cdn.jsdelivr.net/npm/${PKG}@${pkg.version}/dist/browser`;
      const tags = [
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Fira+Code:wght@400;500&display=swap">',
        `<link rel="stylesheet" href="${base}/ods-${theme}.css">`,
        `<script src="${base}/ods.js"></script>`,
      ];
      const page = [
        '<!DOCTYPE html>',
        '<html lang="en">',
        '<head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<title>Page</title>',
        ...tags,
        '</head>',
        '<body>',
        '<div id="root"></div>',
        '<script>',
        '  const { React, createRoot, html, Stack, Cluster, Heading, Paragraph, Button } = OneSlash;',
        '  function Page() {',
        '    const [count, setCount] = React.useState(0);',
        '    return html`',
        '      <${Stack} gap="small">',
        '        <${Heading} level=${1}>Hello<//>',
        '        <${Paragraph}>Pressed ${count} times.<//>',
        '        <${Cluster}>',
        '          <${Button} size="medium" type="primary" state="enabled" label="Press" onClickButton=${() => setCount(count + 1)} />',
        '        <//>',
        '      <//>',
        '    `;',
        '  }',
        "  createRoot(document.getElementById('root')).render(html`<${Page} />`);",
        '</script>',
        '</body>',
        '</html>',
      ].join('\n');
      return ok(
        [
          `Theme: ${theme}. Put these tags in the page, in this order:`,
          '```html',
          ...tags,
          '```',
          '',
          'How to use it:',
          '- Every part is on `window.OneSlash` under the name list_parts gives: `OneSlash.Button`, `OneSlash.toast`. `OneSlash.React` is React 18 and `OneSlash.createRoot` mounts a tree.',
          '- A page has no JSX. Write markup with `OneSlash.html`, a tagged template: `<${Button} label="Save" />`, `${value}` for a prop that is not a string, and `<//>` to close a part.',
          '- The page follows the viewer\'s light or dark setting on its own.',
          '- To show a shipped example as it is, add `<script src="' + base + '/ods-cases.js"></script>` after ods.js and render `OneSlash.cases["<case id>/<option id>"]`, with the ids from list_cases.',
          '- An example from get_example is TSX. To change it, rewrite its markup with `html` and take its parts from `OneSlash` in place of the imports.',
          '- Build the page from the parts. The stylesheet holds only the classes the parts and the examples use, so a Tailwind class you add yourself may do nothing. Use the layout parts (Stack, Cluster, Grid, PageShell) for spacing.',
          '- A link with a path is a plain `<a>` here.',
          '',
          'A starter page:',
          '```html',
          page,
          '```',
        ].join('\n'),
      );
    },
  },
  {
    name: 'show_options',
    title: 'Show the options of a design case',
    description: 'Shows the options of a design case side by side in a view the person can try: each live example in a frame, the recommended one first and tagged, in light and dark. Use it when advising someone how to design a page or a screen, after you pick the case and the option. The view shows in clients that support MCP Apps, such as claude.ai and Claude Desktop. Elsewhere the result is text, and you build the options page yourself.',
    inputSchema: {
      type: 'object',
      properties: {
        case: str('The id of a design case, such as login-page. Rules have no options.'),
        recommended: str('The id of the option you recommend. It is shown first and tagged.'),
        reason: { type: 'string', maxLength: MAX_REASON, description: 'Why you recommend that option, in one or two sentences, from its "Use when" line and what the person told you.' },
        theme: str('The colour theme. Default: default.', { enum: THEMES }),
      },
      required: ['case'],
      additionalProperties: false,
    },
    annotations: { title: 'Show the options of a design case', ...readOnly },
    _meta: { ui: { resourceUri: VIEW_URI }, 'ui/resourceUri': VIEW_URI },
    run(args) {
      const theme = args.theme === undefined ? 'default' : args.theme;
      if (!THEMES.includes(theme)) return fail(`Unknown theme "${quote(theme)}". Use one of: ${THEMES.join(', ')}.`);
      const { caseById } = load();
      const c = caseById.get(args.case);
      if (!c) return fail(`No case has the id "${quote(args.case)}". Closest ids: ${closest(args.case, [...caseById.keys()]).join(', ')}.`);
      if (c.kind === 'rule') return fail(`"${c.id}" is a rule. Rules have no options. Give its rule and why from get_case.`);
      const all = (c.options || []).map((o) => ({ id: o.id, title: o.title, useWhen: o.useWhen }));
      const pick = args.recommended === undefined ? null : all.find((o) => o.id === args.recommended);
      if (pick === undefined) return fail(`The case "${c.id}" has no option "${quote(args.recommended)}". Its options: ${all.map((o) => o.id).join(', ')}.`);
      const options = pick ? [pick, ...all.filter((o) => o !== pick)] : all;
      const reason = (args.reason || '').trim();
      const lines = [`Case ${c.id}: ${c.title}. ${count(options.length, 'option')}.`];
      if (pick) lines.push(`Recommended: ${pick.title} (${pick.id}).${reason ? ` ${reason}` : ''}`);
      for (const o of options) lines.push(`- ${o.id}: ${o.title}. Use when: ${o.useWhen}`);
      lines.push('', 'A client that supports MCP Apps shows these options in a view. If you see no view, show them in a page as your instructions say.');
      const result = ok(lines.join('\n'));
      result.structuredContent = {
        case: { id: c.id, title: c.title, situation: c.situation },
        recommended: pick ? pick.id : null,
        reason,
        theme,
        version: pkg.version,
        options,
      };
      return result;
    },
  },
];

// The options view. A host fetches it with resources/read and shows it with the result of show_options.
const VIEW_MIME = 'text/html;profile=mcp-app';
const viewResource = { uri: VIEW_URI, name: 'options', title: 'Design options', description: 'Shows the options of a design case with their live examples.', mimeType: VIEW_MIME };
let viewHtml;
const resources = [viewResource];
function readResource(uri) {
  if (uri !== VIEW_URI) return null;
  viewHtml ??= fs.readFileSync(path.join(__dirname, 'view.html'), 'utf8').replaceAll('__BASE__', BUNDLE).replaceAll('__VERSION__', pkg.version);
  return {
    contents: [{
      uri: VIEW_URI,
      mimeType: VIEW_MIME,
      text: viewHtml,
      _meta: { ui: { csp: { resourceDomains: ['https://cdn.jsdelivr.net', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com'] }, prefersBorder: true } },
    }],
  };
}

module.exports = { tools, resources, readResource, badArgs, fail, pkg, DataError };
