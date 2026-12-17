// Speaks MCP over stdio to the in-package server (mcp/server.js) and checks its answers
// against the files the build puts in dist/. Covers the initialize handshake (2025-11-25 and
// earlier) and the per-request _meta revision (2026-07-28).
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const serverPath = path.join(root, 'mcp', 'server.js');
const pkg = require(path.join(root, 'package.json'));
const { cases } = JSON.parse(fs.readFileSync(path.join(root, 'dist', 'cases.json'), 'utf8'));

const WAIT_MS = 10000;
const MODERN = '2026-07-28';
const meta = (version = MODERN) => ({
  'io.modelcontextprotocol/protocolVersion': version,
  'io.modelcontextprotocol/clientInfo': { name: 'test', version: '0.0.0' },
  'io.modelcontextprotocol/clientCapabilities': {},
});

// Every server a test starts is killed when the file ends, even if an assert fails first.
const children = new Set();
after(() => { for (const c of children) c.kill(); });

// Starts a server and returns helpers to send lines and wait for replies.
function start(script = serverPath) {
  const child = spawn(process.execPath, [script], { stdio: ['pipe', 'pipe', 'pipe'] });
  children.add(child);
  const lines = [];
  const waiters = [];
  let stderr = '';
  let buf = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (d) => { stderr += d; });
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i);
      buf = buf.slice(i + 1);
      lines.push(line);
      const msg = JSON.parse(line);
      for (const w of waiters.splice(0)) {
        if (w.match(msg)) w.resolve(msg);
        else waiters.push(w);
      }
    }
  });
  const waitFor = (match, what = 'a reply') => {
    const found = lines.map((l) => JSON.parse(l)).find(match);
    if (found) return Promise.resolve(found);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`No ${what} within ${WAIT_MS} ms. stderr: ${stderr}`)), WAIT_MS);
      waiters.push({ match, resolve: (m) => { clearTimeout(timer); resolve(m); } });
    });
  };
  let nextId = 1;
  const write = (text) => child.stdin.write(text);
  const request = (method, params) => {
    const id = nextId++;
    write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    return waitFor((m) => m.id === id, `reply to ${method}`);
  };
  const exited = new Promise((resolve) => child.on('exit', (code) => resolve(code)));
  const stop = () => { child.kill(); children.delete(child); };
  return { child, lines, write, request, waitFor, exited, stop, stderr: () => stderr };
}

// Runs fn with a fresh server and always stops it.
async function withServer(fn, script) {
  const s = start(script);
  try {
    return await fn(s);
  } finally {
    s.stop();
  }
}

let server;
let ready;
function shared() {
  if (!server) {
    server = start();
    ready = server.request('initialize', {
      protocolVersion: '2025-11-25',
      capabilities: {},
      clientInfo: { name: 'test', version: '0.0.0' },
    }).then((r) => {
      server.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
      return r;
    });
  }
  return ready.then(() => server);
}

const call = async (name, args) => {
  const s = await shared();
  const reply = await s.request('tools/call', { name, arguments: args });
  assert.ok(reply.result, `tools/call ${name} answered with ${JSON.stringify(reply.error)}`);
  return reply.result;
};
const textOf = (result) => result.content.map((c) => c.text).join('\n');
// The JSON a list tool writes after its first lines.
const jsonOf = (result) => JSON.parse(textOf(result).slice(textOf(result).indexOf('\n{') + 1));

// --- Handshake revisions ---

test('initialize returns the package version and a tools capability', async () => {
  await shared();
  const init = await ready;
  assert.equal(init.result.protocolVersion, '2025-11-25');
  assert.equal(init.result.serverInfo.name, 'oneslash-design-system');
  assert.equal(init.result.serverInfo.version, pkg.version);
  assert.ok(init.result.capabilities.tools);
  assert.equal('resultType' in init.result, false);
});

test('initialize answers an unknown protocol version with one it supports', () => withServer(async (s) => {
  const r = await s.request('initialize', { protocolVersion: '1900-01-01', capabilities: {}, clientInfo: { name: 't', version: '0' } });
  assert.equal(r.result.protocolVersion, '2025-11-25');
  const older = await s.request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } });
  assert.equal(older.result.protocolVersion, '2025-06-18');
}));

test('ping answers with an empty result', async () => {
  const s = await shared();
  const r = await s.request('ping');
  assert.deepEqual(r.result, {});
});

test('tools/list returns the seven read-only tools with input schemas', async () => {
  const s = await shared();
  const r = await s.request('tools/list', {});
  const names = r.result.tools.map((t) => t.name).sort();
  assert.deepEqual(names, ['get_browser_setup', 'get_case', 'get_example', 'get_part', 'list_cases', 'list_parts', 'show_options']);
  for (const t of r.result.tools) {
    assert.equal(t.inputSchema.type, 'object', t.name);
    assert.equal(t.inputSchema.additionalProperties, false, t.name);
    assert.equal(t.annotations.readOnlyHint, true, t.name);
    assert.ok(t.description.length > 20, t.name);
    assert.doesNotMatch(t.description, /—/, t.name);
  }
  for (const n of ['list_parts', 'get_part']) {
    assert.match(r.result.tools.find((t) => t.name === n).description, /helpers/, n);
  }
});

// --- The options view (an MCP App) ---

const VIEW = 'ui://oneslash-design-system/options';
const optionsOf = (id) => cases.find((c) => c.id === id).options;

test('show_options links to the view in both _meta forms', async () => {
  const s = await shared();
  const r = await s.request('tools/list', {});
  const t = r.result.tools.find((x) => x.name === 'show_options');
  assert.equal(t._meta.ui.resourceUri, VIEW);
  assert.equal(t._meta['ui/resourceUri'], VIEW);
  assert.deepEqual(t.inputSchema.required, ['case']);
  assert.equal(t.inputSchema.properties.reason.maxLength, 600);
});

test('initialize and server/discover declare a resources capability', () => withServer(async (s) => {
  const init = await s.request('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 't', version: '0' } });
  assert.ok(init.result.capabilities.resources);
  const d = await s.request('server/discover', { _meta: meta() });
  assert.ok(d.result.capabilities.resources);
}));

test('resources/list names the view as an MCP App', async () => {
  const s = await shared();
  const r = await s.request('resources/list', {});
  assert.equal(r.result.resources.length, 1);
  const [v] = r.result.resources;
  assert.equal(v.uri, VIEW);
  assert.equal(v.mimeType, 'text/html;profile=mcp-app');
  assert.ok(v.name);
});

test('resources/read returns the view, which loads the pinned browser bundle', () => withServer(async (s) => {
  for (const params of [{ uri: VIEW }, { uri: VIEW, _meta: meta() }]) {
    const r = await s.request('resources/read', params);
    const [c] = r.result.contents;
    assert.equal(c.uri, VIEW);
    assert.equal(c.mimeType, 'text/html;profile=mcp-app');
    const base = `https://cdn.jsdelivr.net/npm/${pkg.name}@${pkg.version}/dist/browser`;
    assert.match(c.text, /^<!DOCTYPE html>/);
    for (const file of ['ods.js', 'ods-cases.js', 'ods-default.css']) assert.ok(c.text.includes(`${base}/${file}`), file);
    assert.match(c.text, /ui\/initialize/);
    assert.ok(c._meta.ui.csp.resourceDomains.includes('https://cdn.jsdelivr.net'));
    assert.doesNotMatch(c.text, /—/);
  }
}));

test('resources/read for an unknown uri is resource not found', async () => {
  const s = await shared();
  const r = await s.request('resources/read', { uri: 'ui://oneslash-design-system/nope' });
  assert.equal(r.error.code, -32002);
  const missing = await s.request('resources/read', {});
  assert.equal(missing.error.code, -32602);
});

test('show_options puts the recommended option first and tells the model the same', async () => {
  const r = await call('show_options', { case: 'login-page', recommended: 'split', reason: 'The brand has a strong image.' });
  assert.equal(r.isError, undefined);
  const sc = r.structuredContent;
  assert.equal(sc.case.id, 'login-page');
  assert.equal(sc.recommended, 'split');
  assert.equal(sc.reason, 'The brand has a strong image.');
  assert.equal(sc.theme, 'default');
  assert.equal(sc.version, pkg.version);
  const ids = optionsOf('login-page').map((o) => o.id);
  assert.deepEqual(sc.options.map((o) => o.id), ['split', ...ids.filter((id) => id !== 'split')]);
  for (const o of sc.options) assert.equal(typeof o.useWhen, 'string');
  const t = textOf(r);
  assert.match(t, /Recommended: .*split/);
  assert.match(t, /The brand has a strong image\./);
  for (const o of optionsOf('login-page')) assert.ok(t.includes(o.useWhen), o.id);
});

test('show_options with no pick keeps the case order and takes a theme', async () => {
  const r = await call('show_options', { case: 'password-gate', theme: 'forest' });
  assert.equal(r.structuredContent.recommended, null);
  assert.deepEqual(r.structuredContent.options.map((o) => o.id), optionsOf('password-gate').map((o) => o.id));
  assert.equal(r.structuredContent.theme, 'forest');
});

test('show_options takes a reason up to 600 characters', async () => {
  assert.equal((await call('show_options', { case: 'login-page', reason: 'r'.repeat(600) })).isError, undefined);
  const r = await call('show_options', { case: 'login-page', reason: 'r'.repeat(601) });
  assert.equal(r.isError, true);
  assert.match(textOf(r), /600 characters/);
});

test('show_options refuses a rule, an unknown case, option or theme', async () => {
  const rule = cases.find((c) => c.kind === 'rule').id;
  for (const [args, re] of [
    [{ case: rule }, /is a rule/],
    [{ case: 'login-pag' }, /Closest ids: login-page/],
    [{ case: 'login-page', recommended: 'nope' }, /Its options: centered/],
    [{ case: 'login-page', theme: 'pink' }, /Unknown theme/],
    [{}, /"case" is required/],
  ]) {
    const r = await call('show_options', args);
    assert.equal(r.isError, true, JSON.stringify(args));
    assert.match(textOf(r), re);
  }
});

// --- 2026-07-28: per-request _meta, no initialize ---

test('server/discover returns versions, capabilities and server info', () => withServer(async (s) => {
  const r = await s.request('server/discover', { _meta: meta() });
  assert.equal(r.result.resultType, 'complete');
  assert.deepEqual(r.result.supportedVersions, [MODERN]);
  assert.ok(r.result.capabilities.tools);
  assert.deepEqual(r.result._meta['io.modelcontextprotocol/serverInfo'], { name: pkg.name, title: 'oneSlash Design System', version: pkg.version });
  assert.equal(typeof r.result.ttlMs, 'number');
  assert.ok(['public', 'private'].includes(r.result.cacheScope));
}));

test('a modern tools/list and tools/call work without initialize', () => withServer(async (s) => {
  const list = await s.request('tools/list', { _meta: meta() });
  assert.equal(list.result.resultType, 'complete');
  assert.equal(list.result.tools.length, 7);
  assert.equal(typeof list.result.ttlMs, 'number');
  assert.ok(list.result.cacheScope);
  assert.equal(list.result._meta['io.modelcontextprotocol/serverInfo'].version, pkg.version);
  const got = await s.request('tools/call', { name: 'get_case', arguments: { id: 'agent-run-failure' }, _meta: meta() });
  assert.equal(got.result.resultType, 'complete');
  assert.match(textOf(got.result), /# Run that stopped short/);
  const bad = await s.request('tools/call', { name: 'get_case', arguments: { id: 'nope' }, _meta: meta() });
  assert.equal(bad.result.resultType, 'complete');
  assert.equal(bad.result.isError, true);
}));

test('an unsupported version in _meta gets UnsupportedProtocolVersionError', () => withServer(async (s) => {
  const r = await s.request('tools/list', { _meta: meta('1900-01-01') });
  assert.equal(r.error.code, -32022);
  assert.equal(r.error.data.requested, '1900-01-01');
  assert.ok(r.error.data.supported.includes(MODERN));
  assert.ok(r.error.data.supported.includes('2025-11-25'));
}));

test('a modern request without clientCapabilities is invalid params', () => withServer(async (s) => {
  const r = await s.request('tools/list', { _meta: { 'io.modelcontextprotocol/protocolVersion': MODERN } });
  assert.equal(r.error.code, -32602);
}));

// --- Tools ---

test('every tool result names the installed version once', async () => {
  const calls = [
    ['list_cases', {}], ['list_cases', { surface: 'agent' }], ['list_cases', { surface: 'watch' }],
    ['get_case', { id: 'agent-run-failure' }], ['get_case', { id: 'nope' }],
    ['get_example', { id: 'agent-run-failure', option: 'step-failed' }], ['get_example', { id: 'agent-run-failure', option: 'x' }],
    ['list_parts', {}], ['get_part', { name: 'Diff' }], ['get_part', { name: 'nope' }],
    ['get_part', { name: 5 }], ['list_cases', { colour: 'red' }],
  ];
  for (const [name, args] of calls) {
    const r = await call(name, args);
    assert.equal(textOf(r).split(pkg.version).length - 1, 1, `${name} ${JSON.stringify(args)}`);
    assert.equal('structuredContent' in r, false, name);
  }
});

test('list_cases filters by surface and the count matches cases.json', async () => {
  const r = await call('list_cases', { surface: 'agent' });
  assert.ok(!r.isError);
  const listed = jsonOf(r).cases;
  const expected = cases.filter((c) => c.surface.includes('agent'));
  assert.equal(listed.length, expected.length);
  assert.ok(listed.every((c) => c.surface.includes('agent')));
  const one = listed.find((c) => c.id === 'agent-run-failure');
  assert.deepEqual(one.options, ['step-failed', 'limit-reached']);
  for (const k of ['id', 'title', 'kind', 'area', 'surface', 'situation', 'options']) assert.ok(k in one, k);
});

test('list_cases with no filter leaves out situation and says how to get more', async () => {
  const r = await call('list_cases', {});
  const listed = jsonOf(r).cases;
  assert.equal(listed.length, cases.length);
  assert.ok(listed.every((c) => !('situation' in c)));
  assert.match(textOf(r), /get_case/);
  const blank = await call('list_cases', { query: '   ' });
  assert.equal(jsonOf(blank).cases.length, cases.length);
  assert.doesNotMatch(textOf(blank), /query:/);
});

test('list_cases query words narrow the list, all must match, case ignored', async () => {
  const all = jsonOf(await call('list_cases', { surface: 'agent' })).cases;
  const some = jsonOf(await call('list_cases', { surface: 'agent', query: 'RUN stopped' })).cases;
  assert.ok(some.length > 0 && some.length < all.length);
  assert.ok(some.some((c) => c.id === 'agent-run-failure'));
  for (const c of some) {
    const hay = `${c.id} ${c.title} ${c.situation}`.toLowerCase();
    assert.ok(hay.includes('run') && hay.includes('stopped'), c.id);
  }
});

test('list_cases says 1 case, not 1 cases', async () => {
  const r = await call('list_cases', { query: 'agent-run-failure' });
  assert.equal(jsonOf(r).cases.length, 1);
  assert.match(textOf(r), /\b1 case\./);
});

test('list_cases filters by kind and area', async () => {
  const rules = jsonOf(await call('list_cases', { kind: 'rule', area: 'agent' })).cases;
  assert.equal(rules.length, cases.filter((c) => c.kind === 'rule' && c.area === 'agent').length);
  assert.ok(rules.every((c) => c.options.length === 0));
});

test('list_cases with no match names the filters used', async () => {
  const r = await call('list_cases', { surface: 'site', query: 'zzzz-nothing' });
  assert.ok(!r.isError);
  assert.equal(jsonOf(r).cases.length, 0);
  assert.match(textOf(r), /surface: site/);
  assert.match(textOf(r), /query: zzzz-nothing/);
});

test('list_cases refuses an unknown surface or a wrong type', async () => {
  const r = await call('list_cases', { surface: 'watch' });
  assert.equal(r.isError, true);
  assert.match(textOf(r), /site, app, agent/);
  const t = await call('list_cases', { query: 5 });
  assert.equal(t.isError, true);
  assert.match(textOf(t), /"query" must be a string/);
});

test('an unknown argument names the key and the allowed keys', async () => {
  const r = await call('list_cases', { colour: 'red' });
  assert.equal(r.isError, true);
  assert.match(textOf(r), /"colour"/);
  assert.match(textOf(r), /surface, area, kind, query/);
  const p = await call('list_parts', { name: 'x' });
  assert.equal(p.isError, true);
  assert.match(textOf(p), /query/);
});

test('inputs over 200 characters are refused without echoing them', async () => {
  const long = 'a'.repeat(201);
  for (const [name, args] of [['get_case', { id: long }], ['get_example', { id: 'agent-run-failure', option: long }],
    ['get_part', { name: long }], ['list_cases', { query: long }], ['list_parts', { query: long }]]) {
    const r = await call(name, args);
    assert.equal(r.isError, true, name);
    assert.ok(!textOf(r).includes('a'.repeat(81)), name);
    assert.match(textOf(r), /200 characters/, name);
  }
});

test('messages echo at most 80 characters of an input', async () => {
  const r = await call('get_case', { id: 'b'.repeat(150) });
  assert.equal(r.isError, true);
  assert.ok(textOf(r).includes('b'.repeat(80)));
  assert.ok(!textOf(r).includes('b'.repeat(81)));
});

test('get_case returns the case text with its title and a use when line', async () => {
  const r = await call('get_case', { id: 'agent-run-failure' });
  assert.ok(!r.isError);
  assert.match(textOf(r), /# Run that stopped short/);
  assert.match(textOf(r), /Use when: /);
});

test('get_case for an unknown id suggests close ids', async () => {
  const r = await call('get_case', { id: 'agent-run-failur' });
  assert.equal(r.isError, true);
  assert.match(textOf(r), /agent-run-failure/);
});

test('get_case refuses path tricks and a missing id', async () => {
  for (const id of ['../../package', '../cases', 'agent-run-failure/../../package', '/etc/passwd']) {
    const r = await call('get_case', { id });
    assert.equal(r.isError, true, id);
    assert.doesNotMatch(textOf(r), /"dependencies"/, id);
  }
  const missing = await call('get_case', {});
  assert.equal(missing.isError, true);
});

test('get_example returns source that imports from the package', async () => {
  const r = await call('get_example', { id: 'agent-run-failure', option: 'step-failed' });
  assert.ok(!r.isError);
  assert.match(textOf(r), /from 'oneslash-design-system\/components\/stepList'/);
});

test('get_example for an unknown option lists the options', async () => {
  const r = await call('get_example', { id: 'agent-run-failure', option: '../../../package' });
  assert.equal(r.isError, true);
  assert.match(textOf(r), /step-failed/);
  assert.match(textOf(r), /limit-reached/);
});

test('get_example for a rule says rules have no examples', async () => {
  const rule = cases.find((c) => c.kind === 'rule');
  const r = await call('get_example', { id: rule.id, option: 'anything' });
  assert.equal(r.isError, true);
  assert.match(textOf(r), /rule/i);
  assert.match(textOf(r), /no examples/);
});

test('list_parts includes Button, Diff and helpers with import paths', async () => {
  const r = await call('list_parts', {});
  const parts = jsonOf(r).parts;
  const diff = parts.find((p) => p.name === 'Diff');
  assert.ok(parts.find((p) => p.name === 'Button') && diff);
  assert.equal(diff.importPath, 'oneslash-design-system/components/diff');
  assert.ok(parts.find((p) => p.name === 'Stack' && p.importPath.endsWith('/layout')));
  const toast = parts.find((p) => p.name === 'toast');
  assert.equal(toast.import, "import { toast } from 'oneslash-design-system/components/toaster';");
  const names = parts.map((p) => p.name.toLowerCase());
  assert.equal(new Set(names).size, names.length, 'part names are unique, case ignored');
  const some = await call('list_parts', { query: 'table' });
  assert.ok(jsonOf(some).parts.length > 1 && jsonOf(some).parts.every((p) => /table/i.test(p.name)));
  const one = await call('list_parts', { query: 'dismissToast' });
  assert.match(textOf(one), /\b1 part\./);
});

test('every name a case example uses resolves with get_part', async () => {
  const uses = new Set(cases.flatMap((c) => (c.options || []).flatMap((o) => o.uses)));
  assert.ok(uses.has('formatMoney') && uses.has('diffLines'));
  for (const name of uses) {
    const r = await call('get_part', { name });
    assert.ok(!r.isError, `${name}: ${textOf(r)}`);
  }
});

test('get_part, case ignored, returns props and cases that use it', async () => {
  const r = await call('get_part', { name: 'diff' });
  assert.ok(!r.isError);
  assert.match(textOf(r), /interface DiffProps/);
  assert.match(textOf(r), /import Diff from 'oneslash-design-system\/components\/diff'/);
  const expected = cases.filter((c) => (c.options || []).some((o) => o.uses.includes('Diff'))).map((c) => c.id).sort();
  assert.ok(expected.length > 0);
  assert.ok(textOf(r).includes(`Used in the examples of: ${expected.join(', ')}.`));
  const helper = await call('get_part', { name: 'diffLines' });
  assert.match(textOf(helper), /interface DiffLine/);
});

test('get_part for an unknown name suggests matches', async () => {
  const r = await call('get_part', { name: 'Buton' });
  assert.equal(r.isError, true);
  assert.match(textOf(r), /Button/);
  const trick = await call('get_part', { name: '../index' });
  assert.equal(trick.isError, true);
});

// --- Missing or broken data ---

// Copies the server and package.json into a temp folder, with a dist/ made by setup.
function copyServer(setup) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ods-mcp-'));
  fs.cpSync(path.join(root, 'mcp'), path.join(dir, 'mcp'), { recursive: true });
  fs.copyFileSync(path.join(root, 'package.json'), path.join(dir, 'package.json'));
  setup(dir);
  after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return { dir, script: path.join(dir, 'mcp', 'server.js') };
}
const callOn = (s, name, args) => s.request('tools/call', { name, arguments: args });

test('a missing dist/ is a plain tool error without a path', async () => {
  const { dir, script } = copyServer(() => {});
  await withServer(async (s) => {
    const r = await callOn(s, 'list_cases', {});
    assert.equal(r.result.isError, true, JSON.stringify(r));
    assert.ok(!textOf(r.result).includes(dir));
    assert.doesNotMatch(textOf(r.result), /ENOENT|\//);
  }, script);
});

test('a missing case file is a plain tool error without a path', async () => {
  const { dir, script } = copyServer((d) => {
    fs.mkdirSync(path.join(d, 'dist', 'components'), { recursive: true });
    fs.copyFileSync(path.join(root, 'dist', 'cases.json'), path.join(d, 'dist', 'cases.json'));
    fs.copyFileSync(path.join(root, 'dist', 'index.d.ts'), path.join(d, 'dist', 'index.d.ts'));
  });
  await withServer(async (s) => {
    const r = await callOn(s, 'get_case', { id: 'agent-run-failure' });
    assert.equal(r.result.isError, true, JSON.stringify(r));
    assert.ok(!textOf(r.result).includes(dir));
    assert.doesNotMatch(textOf(r.result), /ENOENT/);
  }, script);
});

test('broken data is an internal error with an integer code', async () => {
  const { dir, script } = copyServer((d) => {
    fs.mkdirSync(path.join(d, 'dist'));
    fs.writeFileSync(path.join(d, 'dist', 'cases.json'), '{');
  });
  await withServer(async (s) => {
    const r = await callOn(s, 'list_cases', {});
    assert.equal(r.error.code, -32603, JSON.stringify(r));
    assert.ok(!r.error.message.includes(dir));
  }, script);
});

// --- Framing ---

test('an unknown tool is a JSON-RPC error', async () => {
  const s = await shared();
  const r = await s.request('tools/call', { name: 'delete_case', arguments: {} });
  assert.equal(r.error.code, -32602);
});

test('an unknown method gives -32601', async () => {
  const s = await shared();
  const r = await s.request('prompts/list', {});
  assert.equal(r.error.code, -32601);
});

test('a malformed line gives -32700 and the server keeps running', () => withServer(async (s) => {
  s.write('{not json\n');
  const err = await s.waitFor((m) => m.error && m.error.code === -32700, 'parse error');
  assert.equal(err.id, null);
  const r = await s.request('ping');
  assert.deepEqual(r.result, {});
}));

test('two requests in one write are both answered, stdout holds only JSON lines', () => withServer(async (s) => {
  s.write('{"jsonrpc":"2.0","id":"a","method":"ping"}\n{"jsonrpc":"2.0","id":"b","method":"tools/list"}\n');
  await s.waitFor((m) => m.id === 'a');
  await s.waitFor((m) => m.id === 'b');
  s.child.stdin.end();
  assert.equal(await s.exited, 0);
  assert.ok(s.lines.length >= 2);
  for (const l of s.lines) assert.equal(JSON.parse(l).jsonrpc, '2.0');
}));

test('notifications get no reply', () => withServer(async (s) => {
  s.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
  await s.request('ping');
  assert.equal(s.lines.length, 1);
}));

test('a closed stdout ends the server quietly', () => withServer(async (s) => {
  s.child.stdout.destroy();
  s.write('{"jsonrpc":"2.0","id":1,"method":"tools/list"}\n');
  assert.equal(await s.exited, 0);
  assert.equal(s.stderr(), '');
}));

// --- Packaging and docs ---

test('the package ships the server and its bin', () => {
  assert.equal(pkg.bin['oneslash-design-system-mcp'], './mcp/server.js');
  assert.ok(fs.existsSync(path.join(root, pkg.bin['oneslash-design-system-mcp'])));
  assert.match(fs.readFileSync(serverPath, 'utf8'), /^#!\/usr\/bin\/env node\n/);
  const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const files = JSON.parse(out)[0].files.map((f) => f.path);
  assert.ok(files.includes('mcp/server.js'));
  assert.ok(!files.some((f) => f.startsWith('mcp/') && f.endsWith('.test.js')));
});

test('the README starts the server through the package, never a bare npx name', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.match(readme, /"args": \["-p", "oneslash-design-system", "oneslash-design-system-mcp"\]/);
  assert.match(readme, /claude mcp add oneslash-design-system -- npx -p oneslash-design-system oneslash-design-system-mcp/);
  assert.doesNotMatch(readme, /npx oneslash-design-system-mcp/);
});
