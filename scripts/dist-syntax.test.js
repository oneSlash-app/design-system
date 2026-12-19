// Every built file must be valid JavaScript or JSX. The other tests compile the files with TypeScript, which forgives
// syntax that an app's own build refuses.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { transformSync } = require('esbuild');

test('every built file parses in a strict compiler', () => {
  const dist = path.join(__dirname, '..', 'dist');
  const files = fs.readdirSync(dist, { recursive: true }).filter((file) => /\.jsx?$/.test(file));
  assert.ok(files.length > 100);
  const broken = files.filter((file) => {
    try {
      transformSync(fs.readFileSync(path.join(dist, file), 'utf8'), { loader: 'jsx', logLevel: 'silent' });
      return false;
    } catch {
      return true;
    }
  });
  assert.deepEqual(broken, []);
});
