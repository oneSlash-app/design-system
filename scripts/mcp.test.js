// Speaks MCP over stdio to the in-package server (mcp/server.js) and checks its answers
// against the files the build puts in dist/.
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const serverPath = path.join(root, 'mcp', 'server.js');
const pkg = require(path.join(root, 'package.json'));
const { cases } = JSON.parse(fs.readFileSync(path.join(root, 'dist', 'cases.json'), 'utf8'));

// Starts a server and returns helpers to send lines and wait for replies by id.
function start() {
  const child = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'pipe'] });
  const lines = [];
  const waiters = [];
  let buf = '';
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
        if (!w.match(msg)) waiters.push(w);
        else w.resolve(msg);
      }
    }
  });
  const replies = () => lines.map((l) => JSON.parse(l));
  const waitFor = (match) => {
    const found = replies().find(match);
    if (found) return Promise.resolve(found);
    return new Promise((resolve) => waiters.push({ match, resolve }));
  };
  let nextId = 1;
  const write = (text) => child.stdin.write(text);
  const request = (method, params) => {
    const id = nextId++;
    write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    return waitFor((m) => m.id === id);
  };
  const exited = new Promise((resolve) => child.on('exit', (code) => resolve(code)));
  return { child, lines, write, request, waitFor, exited };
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
after(() => { if (server) server.child.kill(); });

const call = async (name, args) => {
  const s = await shared();
  const reply = await s.request('tools/call', { name, arguments: args });
  assert.ok(reply.result, `tools/call ${name} answered with ${JSON.stringify(reply.error)}`);
  return reply.result;
};
const textOf = (result) => result.content.map((c) => c.text).join('\n');

test('initialize returns the package version and a tools capability', async () => {
  await shared();
  const init = await ready;
  assert.equal(init.result.protocolVersion, '2025-11-25');
  assert.equal(init.result.serverInfo.name, 'oneslash-design-system');
  assert.equal(init.result.serverInfo.version, pkg.version);
  assert.ok(init.result.capabilities.tools);
});

test('initialize answers an unknown protocol version with one it supports', async () => {
  const s = start();
  const r = await s.request('initialize', { protocolVersion: '1900-01-01', capabilities: {}, clientInfo: { name: 't', version: '0' } });
  assert.equal(r.result.protocolVersion, '2025-11-25');
  const older = await s.request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } });
  assert.equal(older.result.protocolVersion, '2025-06-18');
  s.child.kill();
});

test('ping answers with an empty result', async () => {
  const s = await shared();
  const r = await s.request('ping');
  assert.deepEqual(r.result, {});
});

test('tools/list returns the five read-only tools with input schemas', async () => {
  const s = await shared();
  const r = await s.request('tools/list', {});
  const names = r.result.tools.map((t) => t.name).sort();
  assert.deepEqual(names, ['get_case', 'get_example', 'get_part', 'list_cases', 'list_parts']);
  for (const t of r.result.tools) {
    assert.equal(t.inputSchema.type, 'object', t.name);
    assert.equal(t.annotations.readOnlyHint, true, t.name);
    assert.ok(t.description.length > 20, t.name);
    assert.doesNotMatch(t.description, /—/, t.name);
  }
});

test('every tool result names the installed version once', async () => {
  const r = await call('list_cases', {});
  assert.equal(textOf(r).split(pkg.version).length - 1, 1);
});

test('list_cases filters by surface and the count matches cases.json', async () => {
  const r = await call('list_cases', { surface: 'agent' });
  assert.ok(!r.isError);
  const listed = r.structuredContent.cases;
  const expected = cases.filter((c) => c.surface.includes('agent'));
  assert.equal(listed.length, expected.length);
  assert.ok(listed.every((c) => c.surface.includes('agent')));
  const one = listed.find((c) => c.id === 'agent-run-failure');
  assert.deepEqual(one.options, ['step-failed', 'limit-reached']);
  for (const k of ['id', 'title', 'kind', 'area', 'surface', 'situation', 'options']) assert.ok(k in one, k);
});

test('list_cases query words narrow the list, all must match, case ignored', async () => {
  const all = (await call('list_cases', { surface: 'agent' })).structuredContent.cases;
  const some = (await call('list_cases', { surface: 'agent', query: 'RUN stopped' })).structuredContent.cases;
  assert.ok(some.length > 0 && some.length < all.length);
  assert.ok(some.some((c) => c.id === 'agent-run-failure'));
  for (const c of some) {
    const hay = `${c.id} ${c.title} ${c.situation}`.toLowerCase();
    assert.ok(hay.includes('run') && hay.includes('stopped'), c.id);
  }
});

test('list_cases filters by kind and area', async () => {
  const rules = (await call('list_cases', { kind: 'rule', area: 'agent' })).structuredContent.cases;
  assert.equal(rules.length, cases.filter((c) => c.kind === 'rule' && c.area === 'agent').length);
  assert.ok(rules.every((c) => c.options.length === 0));
});

test('list_cases with no match names the filters used', async () => {
  const r = await call('list_cases', { surface: 'site', query: 'zzzz-nothing' });
  assert.ok(!r.isError);
  assert.equal(r.structuredContent.cases.length, 0);
  assert.match(textOf(r), /surface: site/);
  assert.match(textOf(r), /query: zzzz-nothing/);
});

test('list_cases refuses an unknown surface or a wrong type', async () => {
  const r = await call('list_cases', { surface: 'watch' });
  assert.equal(r.isError, true);
  assert.match(textOf(r), /site, app, agent/);
  const t = await call('list_cases', { query: 5 });
  assert.equal(t.isError, true);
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

test('list_parts includes Button and Diff with import paths', async () => {
  const r = await call('list_parts', {});
  const parts = r.structuredContent.parts;
  const button = parts.find((p) => p.name === 'Button');
  const diff = parts.find((p) => p.name === 'Diff');
  assert.ok(button && diff);
  assert.equal(diff.importPath, 'oneslash-design-system/components/diff');
  assert.ok(parts.find((p) => p.name === 'Stack' && p.importPath.endsWith('/layout')));
  const names = parts.map((p) => p.name.toLowerCase());
  assert.equal(new Set(names).size, names.length, 'part names are unique, case ignored');
  const some = (await call('list_parts', { query: 'table' })).structuredContent.parts;
  assert.ok(some.length > 0 && some.every((p) => /table/i.test(p.name)));
});

test('get_part, case ignored, returns props and cases that use it', async () => {
  const r = await call('get_part', { name: 'diff' });
  assert.ok(!r.isError);
  assert.match(textOf(r), /interface DiffProps/);
  assert.ok(r.structuredContent.cases.length > 0);
  for (const id of r.structuredContent.cases) assert.ok(cases.some((c) => c.id === id), id);
  assert.match(textOf(r), /import Diff from 'oneslash-design-system\/components\/diff'/);
});

test('get_part for an unknown name suggests matches', async () => {
  const r = await call('get_part', { name: 'Buton' });
  assert.equal(r.isError, true);
  assert.match(textOf(r), /Button/);
  const trick = await call('get_part', { name: '../index' });
  assert.equal(trick.isError, true);
});

test('an unknown tool is a JSON-RPC error', async () => {
  const s = await shared();
  const r = await s.request('tools/call', { name: 'delete_case', arguments: {} });
  assert.equal(r.error.code, -32602);
});

test('an unknown method gives -32601', async () => {
  const s = await shared();
  const r = await s.request('resources/list', {});
  assert.equal(r.error.code, -32601);
});

test('a malformed line gives -32700 and the server keeps running', async () => {
  const s = start();
  s.write('{not json\n');
  const err = await s.waitFor((m) => m.error && m.error.code === -32700);
  assert.equal(err.id, null);
  const r = await s.request('ping');
  assert.deepEqual(r.result, {});
  s.child.kill();
});

test('two requests in one write are both answered, stdout holds only JSON lines', async () => {
  const s = start();
  s.write('{"jsonrpc":"2.0","id":"a","method":"ping"}\n{"jsonrpc":"2.0","id":"b","method":"tools/list"}\n');
  await s.waitFor((m) => m.id === 'a');
  await s.waitFor((m) => m.id === 'b');
  s.child.stdin.end();
  const code = await s.exited;
  assert.equal(code, 0);
  assert.ok(s.lines.length >= 2);
  for (const l of s.lines) assert.equal(JSON.parse(l).jsonrpc, '2.0');
});

test('notifications get no reply', async () => {
  const s = start();
  s.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
  await s.request('ping');
  assert.equal(s.lines.length, 1);
  s.child.kill();
});

test('the package ships the server and its bin', () => {
  assert.equal(pkg.bin['oneslash-design-system-mcp'], './mcp/server.js');
  assert.ok(fs.existsSync(path.join(root, pkg.bin['oneslash-design-system-mcp'])));
  assert.match(fs.readFileSync(serverPath, 'utf8'), /^#!\/usr\/bin\/env node\n/);
  const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const files = JSON.parse(out)[0].files.map((f) => f.path);
  assert.ok(files.includes('mcp/server.js'));
  assert.ok(!files.some((f) => f.startsWith('mcp/') && f.endsWith('.test.js')));
});
