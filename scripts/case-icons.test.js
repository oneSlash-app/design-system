// A case example is the code people and agents copy. An icon name such as "Plus" makes the app load
// the whole icon set in its own chunk. An icon component (`Plus` from `lucide-react`) bundles only
// that icon, so every example passes the component.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '..', 'cases');
const files = (at) => fs.readdirSync(at, { withFileTypes: true }).flatMap((entry) =>
  entry.isDirectory() ? files(path.join(at, entry.name)) : entry.name.endsWith('.tsx') ? [path.join(at, entry.name)] : [],
);

test('no case example passes an icon by name', () => {
  const wrong = [];
  for (const file of files(dir)) {
    fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      // `iconName` in any form, or an icon prop or field given a name: icon="Plus", decoIcon={'Plus'}, icon: 'Plus'
      if (/\biconName\b/.test(line) || /\b(icon|decoIcon|actionIcon|iconRight)(=\{?|: )['"][A-Z]/.test(line)) {
        wrong.push(`${path.relative(dir, file)}:${i + 1}`);
      }
    });
  }
  assert.deepStrictEqual(wrong, [], 'import the icon from lucide-react and pass it, such as icon={Plus}');
});
