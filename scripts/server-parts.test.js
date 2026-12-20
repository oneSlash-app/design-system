// A part with no 'use client' can run as a Server Component. Next.js refuses to pass a function,
// such as an icon component, from there to a client part: the page fails to build with
// "Functions cannot be passed directly to Client Components". An element (`<Check />`) is fine.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '..', 'components');

test('a server part hands icons to other parts as elements, never as components', () => {
  const wrong = [];
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.tsx'))) {
    const source = fs.readFileSync(path.join(dir, file), 'utf8');
    if (/^\s*['"]use client['"]/.test(source)) continue;
    const icons = [...source.matchAll(/import \{([^}]+)\} from 'lucide-react'/g)].flatMap((m) =>
      m[1].split(',').map((name) => name.trim().split(/\s+as\s+/).pop()).filter(Boolean),
    );
    for (const icon of icons) {
      // `icon={Check}` or `icon: Check`: the component itself, given away as a value
      if (new RegExp(`[=:]\\s*\\{?\\s*${icon}\\s*[},\\n]`).test(source)) wrong.push(`${file}: ${icon}`);
    }
  }
  assert.deepStrictEqual(wrong, [], 'write the icon as an element, such as icon={<Check />}');
});
