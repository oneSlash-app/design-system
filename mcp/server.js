#!/usr/bin/env node
// A read-only MCP server over stdio for the installed oneslash-design-system.
// Each line on stdin is one JSON-RPC 2.0 message; each reply is one line on stdout.
// Nothing else goes to stdout. Logs go to stderr.
//
// Two protocol eras are served side by side:
// - 2026-07-28: no handshake. Each request names its version in
//   params._meta["io.modelcontextprotocol/protocolVersion"], and each result has a resultType.
// - 2025-11-25 and earlier: an initialize handshake, then plain requests.
const readline = require('node:readline');
const { tools, resources, readResource, badArgs, fail, pkg, DataError } = require('./tools');

const MODERN_VERSIONS = ['2026-07-28'];
// Protocol versions that open with an initialize handshake, newest first.
const LEGACY_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const META = 'io.modelcontextprotocol/';
// The data changes only when the package is reinstalled.
const CACHE = { ttlMs: 3600000, cacheScope: 'public' };

const serverInfo = { name: pkg.name, title: 'oneSlash Design System', version: pkg.version };
const instructions = `Read-only lookup of the design cases and parts of ${pkg.name} ${pkg.version}, the version installed in this project. To build UI: find a case with list_cases, read it with get_case, start from its option's get_example, and check each part with get_part. For a page with no bundler, such as a claude.ai artifact, call get_browser_setup. To advise someone on how to design something: pick the surface (site for a marketing or public page, app for a screen in the product, agent for what an AI agent shows), find its cases with list_cases, recommend one option with the reason from its "Use when" line, and say what would make another option the better pick. Then show the options with show_options, which draws them in a view in clients that support MCP Apps. If no view shows, build one page with every option, the recommended one first: load the tags from get_browser_setup and ods-cases.js, and render each example with OneSlash.cases["<case id>/<option id>"] in its own framed box. Only offer options the cases have. If no case fits, say so.`;
const capabilities = { tools: { listChanged: false }, resources: { listChanged: false } };

const toolByName = new Map(tools.map((t) => [t.name, t]));
const listed = tools.map(({ run, ...t }) => t);

// A JSON-RPC error with an integer code, safe to send as it is.
class RpcError extends Error {
  constructor(code, message, data) {
    super(message);
    this.code = code;
    this.data = data;
  }
}

// A closed stdout means the client is gone: end quietly.
process.stdout.on('error', (e) => {
  if (e.code === 'EPIPE') process.exit(0);
  throw e;
});
const send = (msg) => process.stdout.write(`${JSON.stringify(msg)}\n`);

function callTool(params) {
  const tool = typeof params.name === 'string' ? toolByName.get(params.name) : undefined;
  if (!tool) throw new RpcError(-32602, `Unknown tool: ${String(params.name).slice(0, 80)}`);
  const args = params.arguments === undefined ? {} : params.arguments;
  const bad = badArgs(tool, args);
  if (bad) return fail(bad);
  try {
    return tool.run(args);
  } catch (e) {
    if (e instanceof DataError) return fail(e.message);
    throw e;
  }
}

// The options view of show_options is the one resource.
function readOne(params) {
  if (typeof params.uri !== 'string') throw new RpcError(-32602, 'The uri must be a string.');
  const result = readResource(params.uri);
  if (!result) throw new RpcError(-32002, 'Resource not found', { uri: params.uri.slice(0, 80) });
  return result;
}

const legacy = {
  initialize(params) {
    const asked = params.protocolVersion;
    return {
      protocolVersion: LEGACY_VERSIONS.includes(asked) ? asked : LEGACY_VERSIONS[0],
      capabilities,
      serverInfo,
      instructions,
    };
  },
  ping: () => ({}),
  'tools/list': () => ({ tools: listed }),
  'tools/call': callTool,
  'resources/list': () => ({ resources }),
  'resources/read': readOne,
};

const modern = {
  'server/discover': () => ({ supportedVersions: MODERN_VERSIONS, capabilities, instructions, ...CACHE }),
  'tools/list': () => ({ tools: listed, ...CACHE }),
  'tools/call': callTool,
  'resources/list': () => ({ resources, ...CACHE }),
  'resources/read': readOne,
};

// Picks the era from the request's _meta and returns its method table.
function methodsFor(params) {
  const meta = params._meta;
  const version = meta && typeof meta === 'object' ? meta[`${META}protocolVersion`] : undefined;
  if (version === undefined || LEGACY_VERSIONS.includes(version)) return { methods: legacy, modern: false };
  if (typeof version !== 'string') throw new RpcError(-32602, 'The protocol version must be a string.');
  if (!MODERN_VERSIONS.includes(version)) {
    throw new RpcError(-32022, 'Unsupported protocol version', {
      supported: [...MODERN_VERSIONS, ...LEGACY_VERSIONS],
      requested: version,
    });
  }
  const caps = meta[`${META}clientCapabilities`];
  if (!caps || typeof caps !== 'object') throw new RpcError(-32602, 'The request has no client capabilities in _meta.');
  return { methods: modern, modern: true };
}

function respond(msg) {
  const params = msg.params && typeof msg.params === 'object' ? msg.params : {};
  const era = methodsFor(params);
  const fn = Object.prototype.hasOwnProperty.call(era.methods, msg.method) ? era.methods[msg.method] : null;
  if (!fn) throw new RpcError(-32601, `Method not found: ${msg.method.slice(0, 80)}`);
  const result = fn(params);
  if (!era.modern) return result;
  return { resultType: 'complete', ...result, _meta: { [`${META}serverInfo`]: serverInfo } };
}

function handle(line) {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    return;
  }
  const isObject = msg && typeof msg === 'object' && !Array.isArray(msg);
  const hasId = isObject && 'id' in msg;
  if (!isObject || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    // A reply from the client needs no answer; anything else is not a valid request.
    if (isObject && hasId && ('result' in msg || 'error' in msg)) return;
    send({ jsonrpc: '2.0', id: hasId ? msg.id : null, error: { code: -32600, message: 'Invalid Request' } });
    return;
  }
  if (!hasId) return; // A notification, such as notifications/initialized, gets no reply.
  try {
    send({ jsonrpc: '2.0', id: msg.id, result: respond(msg) });
  } catch (e) {
    if (e instanceof RpcError) {
      send({ jsonrpc: '2.0', id: msg.id, error: { code: e.code, message: e.message, ...(e.data ? { data: e.data } : {}) } });
    } else {
      process.stderr.write(`${e.stack || e}\n`);
      send({ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: 'Internal error' } });
    }
  }
}

readline.createInterface({ input: process.stdin, crlfDelay: Infinity }).on('line', handle);
