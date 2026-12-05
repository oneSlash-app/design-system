// The five read-only tools. They read only what the build puts in dist/, next to this file,
// so they always answer for the installed version.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const PKG = pkg.name;
const VERSION_LINE = `${PKG} ${pkg.version}.`;

const SURFACES = ['site', 'app', 'agent'];
const KINDS = ['rule', 'design'];

// Loads cases.json, the parts and which cases use each part, once and only when a tool needs them.
let index;
function load() {
  if (index) return index;
  const { cases } = JSON.parse(fs.readFileSync(path.join(dist, 'cases.json'), 'utf8'));
  const caseById = new Map(cases.map((c) => [c.id, c]));

  // A part is a value a consumer imports from oneslash-design-system/components/<file>: the default
  // export of a module, plus its named functions that start with a capital (Stack, LoadingSmall).
  // A module with no default export counts only when the package root re-exports it (layout).
  const rootTypes = fs.readFileSync(path.join(dist, 'index.d.ts'), 'utf8');
  const parts = [];
  for (const file of fs.readdirSync(path.join(dist, 'components')).filter((f) => f.endsWith('.d.ts')).sort()) {
    const mod = file.slice(0, -'.d.ts'.length);
    const text = fs.readFileSync(path.join(dist, 'components', file), 'utf8');
    const importPath = `${PKG}/components/${mod}`;
    const def = text.match(/^export default (?:function |class )?([A-Za-z_$][\w$]*)/m);
    if (!def && !rootTypes.includes(`'./components/${mod}'`)) continue;
    if (def) parts.push({ name: def[1], module: mod, importPath, import: `import ${def[1]} from '${importPath}';` });
    for (const m of text.matchAll(/^export declare function ([A-Z][\w$]*)/gm)) {
      parts.push({ name: m[1], module: mod, importPath, import: `import { ${m[1]} } from '${importPath}';` });
    }
  }
  const partByName = new Map(parts.map((p) => [p.name.toLowerCase(), p]));

  // Which cases' examples import each part: "module:name" -> case ids.
  const usedBy = new Map();
  const importRe = /import\s+(?!type\s)([^;]*?)\s+from\s+['"]oneslash-design-system\/components\/([\w-]+)['"]/g;
  for (const c of cases) {
    for (const o of c.options || []) {
      for (const [, clause, mod] of o.source.matchAll(importRe)) {
        const names = [];
        const braces = clause.match(/\{([^}]*)\}/);
        const def = clause.replace(/\{[^}]*\}/, '').replace(/,/g, ' ').trim();
        if (def) names.push(def);
        if (braces) {
          for (const el of braces[1].split(',')) {
            const t = el.trim();
            if (t && !t.startsWith('type ')) names.push(t.split(/\s+as\s+/)[0].trim());
          }
        }
        for (const n of names) {
          const key = `${mod}:${n}`;
          if (!usedBy.has(key)) usedBy.set(key, new Set());
          usedBy.get(key).add(c.id);
        }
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

const text = (t) => ({ type: 'text', text: t });
const ok = (body, structured) => {
  const result = { content: [text(`${VERSION_LINE}\n${body}`)] };
  if (structured) result.structuredContent = structured;
  return result;
};
const fail = (message) => ({ content: [text(`${VERSION_LINE}\n${message}`)], isError: true });

// Checks arguments against a tool's input schema: known string properties, required ones present.
function badArgs(tool, args) {
  if (args === undefined) args = {};
  if (typeof args !== 'object' || args === null || Array.isArray(args)) return 'The arguments must be an object.';
  const { properties, required = [] } = tool.inputSchema;
  for (const key of required) {
    if (args[key] === undefined) return `The argument "${key}" is required.`;
  }
  for (const [key, value] of Object.entries(args)) {
    if (properties[key] && value !== undefined && typeof value !== 'string') return `The argument "${key}" must be a string.`;
  }
  return null;
}

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const str = (description, extra) => ({ type: 'string', description, ...extra });

const tools = [
  {
    name: 'list_cases',
    title: 'List design cases',
    description: 'Lists the design cases of the oneSlash Design System. A case is either a rule (text to follow) or a design (options with examples). Start here to find the case for a screen or a situation, then read it with get_case. All filters are optional. Returns id, title, kind, area, surface, situation and option ids.',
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
      if (args.surface !== undefined && !SURFACES.includes(args.surface)) return fail(`Unknown surface "${args.surface}". Use one of: ${SURFACES.join(', ')}.`);
      if (args.kind !== undefined && !KINDS.includes(args.kind)) return fail(`Unknown kind "${args.kind}". Use one of: ${KINDS.join(', ')}.`);
      const { cases } = load();
      const words = (args.query || '').toLowerCase().split(/\s+/).filter(Boolean);
      const found = cases.filter((c) => {
        if (args.surface && !c.surface.includes(args.surface)) return false;
        if (args.area && c.area !== args.area) return false;
        if (args.kind && c.kind !== args.kind) return false;
        const hay = `${c.id} ${c.title} ${c.situation}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      }).map((c) => ({
        id: c.id, title: c.title, kind: c.kind, area: c.area, surface: c.surface,
        situation: c.situation, options: (c.options || []).map((o) => o.id),
      }));
      const filters = ['surface', 'area', 'kind', 'query'].filter((k) => args[k] !== undefined).map((k) => `${k}: ${args[k]}`);
      const used = filters.length ? `Filters: ${filters.join(', ')}.` : 'No filters.';
      const head = found.length ? `${found.length} cases. ${used}` : `No case matches. ${used}`;
      return ok(`${head}\n${JSON.stringify({ cases: found })}`, { cases: found });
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
      if (!caseById.has(args.id)) return fail(`No case has the id "${args.id}". Closest ids: ${closest(args.id, [...caseById.keys()]).join(', ')}.`);
      return ok(fs.readFileSync(path.join(dist, 'cases', `${args.id}.md`), 'utf8'));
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
      if (!c) return fail(`No case has the id "${args.id}". Closest ids: ${closest(args.id, [...caseById.keys()]).join(', ')}.`);
      if (c.kind === 'rule') return fail(`"${c.id}" is a rule. Rules have no examples. Read it with get_case.`);
      const options = c.options || [];
      const o = options.find((x) => x.id === args.option);
      if (!o) return fail(`The case "${c.id}" has no option "${args.option}". Its options: ${options.map((x) => x.id).join(', ')}.`);
      return ok(`Case ${c.id}, option ${o.id}: ${o.title}. Use when: ${o.useWhen}\n\n${o.source}`);
    },
  },
  {
    name: 'list_parts',
    title: 'List parts',
    description: 'Lists the parts (components and hooks) a project can import from oneslash-design-system, each with its import line. Build screens from these parts. Read one with get_part.',
    inputSchema: {
      type: 'object',
      properties: { query: str('Optional text to look for in the part name. Case is ignored.') },
      additionalProperties: false,
    },
    annotations: { title: 'List parts', ...readOnly },
    run(args) {
      const q = (args.query || '').toLowerCase();
      const found = load().parts
        .filter((p) => p.name.toLowerCase().includes(q))
        .map(({ name, importPath, import: line }) => ({ name, importPath, import: line }));
      const head = found.length ? `${found.length} parts.` : `No part name contains "${args.query}".`;
      return ok(`${head}\n${JSON.stringify({ parts: found })}`, { parts: found });
    },
  },
  {
    name: 'get_part',
    title: 'Read a part',
    description: 'Returns one part: its import line, its props as TypeScript types with their notes, and the ids of the design cases whose examples use it. The name is matched with case ignored, so diff finds Diff.',
    inputSchema: {
      type: 'object',
      properties: { name: str('The part name, such as Button or Diff.') },
      required: ['name'],
      additionalProperties: false,
    },
    annotations: { title: 'Read a part', ...readOnly },
    run(args) {
      const { parts, partByName, usedBy } = load();
      const p = partByName.get(args.name.toLowerCase());
      if (!p) return fail(`No part is named "${args.name}". Closest names: ${closest(args.name, parts.map((x) => x.name)).join(', ')}.`);
      const cases = [...(usedBy.get(`${p.module}:${p.name}`) || [])].sort();
      const types = fs.readFileSync(path.join(dist, 'components', `${p.module}.d.ts`), 'utf8');
      const used = cases.length ? `Used in the examples of: ${cases.join(', ')}.` : 'No case example uses it.';
      return ok(
        `${p.name}\n${p.import}\n${used}\n\nProps (${p.module}.d.ts):\n\`\`\`ts\n${types}\`\`\``,
        { name: p.name, importPath: p.importPath, import: p.import, cases },
      );
    },
  },
];

module.exports = { tools, badArgs, fail, pkg };
