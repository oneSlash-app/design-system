#!/usr/bin/env node
// A read-only MCP server over stdio for the installed oneslash-design-system.
// Each line on stdin is one JSON-RPC 2.0 message; each reply is one line on stdout.
// Nothing else goes to stdout. Logs go to stderr.
const readline = require('node:readline');
const { tools, badArgs, fail, pkg } = require('./tools');

// Protocol versions that open with an initialize handshake, newest first.
const SUPPORTED_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];

const toolByName = new Map(tools.map((t) => [t.name, t]));
const listed = tools.map(({ run, ...t }) => t);

const send = (msg) => process.stdout.write(`${JSON.stringify(msg)}\n`);
const reply = (id, result) => send({ jsonrpc: '2.0', id, result });
const error = (id, code, message) => send({ jsonrpc: '2.0', id, error: { code, message } });

const methods = {
  initialize(params) {
    const asked = params && params.protocolVersion;
    return {
      protocolVersion: SUPPORTED_VERSIONS.includes(asked) ? asked : SUPPORTED_VERSIONS[0],
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: pkg.name, title: 'oneSlash Design System', version: pkg.version },
      instructions: `Read-only lookup of the design cases and parts of ${pkg.name} ${pkg.version}, the version installed in this project. Find a case with list_cases, read it with get_case, and look up the parts it uses with get_part.`,
    };
  },
  ping: () => ({}),
  'tools/list': () => ({ tools: listed }),
  'tools/call'(params) {
    const tool = params && typeof params.name === 'string' ? toolByName.get(params.name) : undefined;
    if (!tool) {
      const e = new Error(`Unknown tool: ${params && params.name}`);
      e.code = -32602;
      throw e;
    }
    const args = params.arguments === undefined ? {} : params.arguments;
    const bad = badArgs(tool, args);
    if (bad) return fail(bad);
    return tool.run(args);
  },
};

function handle(line) {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    error(null, -32700, 'Parse error');
    return;
  }
  const isObject = msg && typeof msg === 'object' && !Array.isArray(msg);
  const hasId = isObject && 'id' in msg;
  if (!isObject || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    // A reply from the client needs no answer; anything else is not a valid request.
    if (isObject && hasId && ('result' in msg || 'error' in msg)) return;
    error(hasId ? msg.id : null, -32600, 'Invalid Request');
    return;
  }
  const fn = Object.prototype.hasOwnProperty.call(methods, msg.method) ? methods[msg.method] : null;
  if (!hasId) return; // A notification, such as notifications/initialized, gets no reply.
  if (!fn) {
    error(msg.id, -32601, `Method not found: ${msg.method}`);
    return;
  }
  try {
    reply(msg.id, fn(msg.params));
  } catch (e) {
    if (e.code) error(msg.id, e.code, e.message);
    else {
      process.stderr.write(`${e.stack || e}\n`);
      error(msg.id, -32603, 'Internal error');
    }
  }
}

readline.createInterface({ input: process.stdin, crlfDelay: Infinity }).on('line', handle);
