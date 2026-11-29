// Renders every compiled design case example (dist/cases/<id>/<option>.jsx) on the server.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const { dist, htmlWhenReady } = require('../compile-dist');

const h = React.createElement;
const { cases } = JSON.parse(fs.readFileSync(path.join(dist, 'cases.json'), 'utf8'));

for (const c of cases) {
  for (const o of c.options || []) {
    test(`${c.id}/${o.id} renders on the server`, async () => {
      const Example = require(path.join(dist, 'cases', c.id, `${o.id}.jsx`)).default;
      // React logs through console.error when a server render runs into something it cannot do.
      const errors = [];
      const original = console.error;
      console.error = (...args) => errors.push(args.join(' '));
      let out;
      try {
        out = await htmlWhenReady(h(Example));
      } finally {
        console.error = original;
      }
      assert.ok(out.length > 200);
      assert.deepEqual(errors, []);
    });
  }
}

test('there is at least one design case', () => {
  assert.ok(cases.some((c) => (c.options || []).length > 0));
});

// StrictMode runs a mount effect, its cleanup, then the effect again: a ref the cleanup sets
// to false has to be set back to true by the effect, or the example drops every reply.
test('every example that clears a mounted ref sets it again on mount', () => {
  const root = path.join(__dirname, '..', '..', 'cases');
  const missing = [];
  for (const id of fs.readdirSync(root)) {
    const dir = path.join(root, id);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.tsx'))) {
      const src = fs.readFileSync(path.join(dir, f), 'utf8');
      if (src.includes('mounted.current = false') && !src.includes('mounted.current = true')) missing.push(`${id}/${f}`);
    }
  }
  assert.deepEqual(missing, []);
});
