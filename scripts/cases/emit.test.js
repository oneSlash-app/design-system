const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { emitCasesJson, emitCaseMd, emitCasesSection, emitCaseStories } = require('./emit');
const { generateCases } = require('../build-tokens');

const rule = {
  id: 'confirm-delete', title: 'Confirm delete', kind: 'rule', level: 'rule', area: 'confirm', surface: ['app'],
  situation: 'A user deletes `a | b`.\nIt cannot be undone.',
  answer: 'Ask first.', why: 'It is permanent.', do: ['Name the item'], dont: ['Use a generic title'],
  seenIn: [{ product: 'Scindo', path: 'SECRET/PATH/a.tsx' }, { product: 'Scindo', path: 'SECRET/PATH/b.tsx' }],
};
const design = {
  id: 'login-page', title: 'Login page', kind: 'design', level: 'page', area: 'auth', surface: ['site', 'app'],
  situation: 'People sign in with `a | b`.\nSecond line.', native: 'System sign in sheet',
  options: [
    { id: 'provider-first', title: 'Provider first', useWhen: 'One provider', do: ['Lead with it'], example: 'provider-first.tsx',
      source: 'export default function A() { return null; }\n', uses: ['Button'] },
    { id: 'email-first', title: 'Email first', useWhen: 'Many users', dont: ['Hide it'], example: 'email-first.tsx',
      source: 'export default function B() { return null; }\n', uses: ['Button', 'TextField'] },
  ],
  seenIn: [{ product: 'Scindo', path: 'SECRET/PATH/a.tsx' }, { product: 'Commentify', path: 'SECRET/PATH/c.tsx' }],
};
const cases = [rule, design];

test('cases.json has no seenIn, no notBuiltYet and no product name or path', () => {
  const out = emitCasesJson(cases.map((c) => ({ ...c, notBuiltYet: 'Scindo does not do this yet.' })));
  assert.doesNotMatch(out, /SECRET\/PATH|Scindo|Commentify|seenIn|notBuiltYet/);
  const data = JSON.parse(out);
  for (const c of data.cases) {
    assert.equal('seenIn' in c, false);
    assert.equal('notBuiltYet' in c, false);
  }
  assert.equal(data.cases[1].options[1].source, design.options[1].source);
  assert.deepEqual(data.cases[1].options[1].uses, ['Button', 'TextField']);
  assert.ok(out.endsWith('}\n'));
});

test('a case file and the DESIGN.md section never contain a seenIn path', () => {
  for (const c of cases) assert.doesNotMatch(emitCaseMd(c), /SECRET\/PATH/);
  assert.doesNotMatch(emitCasesSection(cases), /SECRET\/PATH/);
  assert.doesNotMatch(emitCaseMd(design), /Seen in|Scindo|Commentify/);
});

test('a rule in the DESIGN.md section is its answer and file; a design case is one table row', () => {
  const md = emitCasesSection(cases);
  assert.match(md, /^### Confirm delete$/m);
  assert.match(md, /Answer: Ask first\./);
  assert.match(md, /^File: cases\/confirm-delete\.md$/m);
  assert.doesNotMatch(md, /It is permanent\./);
  assert.doesNotMatch(md, /Name the item/);
  assert.doesNotMatch(md, /Use a generic title/);
  assert.doesNotMatch(md, /### Login page/);
  const rows = md.split('\n').filter((l) => l.startsWith('|'));
  const body = rows.slice(2);
  assert.equal(body.length, cases.filter((c) => c.kind === 'design').length);
  for (const row of rows) assert.equal(row.replace(/\\\|/g, '').split('|').length - 2, 3, row);
  assert.match(body[0], /cases\/login-page\.md/);
  assert.doesNotMatch(body[0], /\n/);
});

test('with no design cases the DESIGN.md section says so', () => {
  assert.match(emitCasesSection([]), /no design cases yet/i);
});

test('a design case file has one fenced example per option, in order', () => {
  const md = emitCaseMd(design);
  assert.ok(md.startsWith('# Login page\n'));
  const headings = md.split('\n').filter((l) => l.startsWith('## '));
  assert.deepEqual(headings, ['## Option: Provider first', '## Option: Email first', '## Native']);
  assert.equal(md.split('```tsx').length - 1, 2);
  assert.ok(md.indexOf('function A') < md.indexOf('function B'));
  assert.match(md, /Uses: `Button`, `TextField`/);
  assert.match(md, /Use when: One provider/);
});

test('a one-option case says Example where a many-option case says Option', () => {
  const one = emitCaseMd({ ...design, options: [design.options[0]] });
  const headings = one.split('\n').filter((l) => l.startsWith('## '));
  assert.deepEqual(headings, ['## Example: Provider first', '## Native']);
  assert.doesNotMatch(one, /Option/);
  assert.doesNotMatch(one, /Use when:/);
  assert.match(emitCaseMd(design), /^Use when: One provider$/m);
  assert.match(emitCaseMd(design), /^## Option: Provider first$/m);
});

test('the DESIGN.md row for a one-option case is the same row shape as for any design case', () => {
  const row = (c) => emitCasesSection([c]).split('\n').pop();
  assert.equal(row({ ...design, options: [design.options[0]] }), row(design));
});

test('a two-option design case file is unchanged (login-page snapshot)', () => {
  assert.equal(emitCaseMd(design), [
    '# Login page',
    'People sign in with `a | b`.\nSecond line.',
    'For: a marketing site, an app',
    '## Option: Provider first',
    'Use when: One provider',
    'Do:\n- Lead with it',
    'Uses: `Button`',
    '```tsx\nexport default function A() { return null; }\n```',
    '## Option: Email first',
    "Use when: Many users",
    "Don't:\n- Hide it",
    'Uses: `Button`, `TextField`',
    '```tsx\nexport default function B() { return null; }\n```',
    '## Native\n\nSystem sign in sheet',
  ].join('\n\n') + '\n');
});

test('a design case file prints its own Do and Don\'t before the options', () => {
  const md = emitCaseMd({ ...design, do: ['Put the error above the fields'], dont: ['Clear the email'] });
  const headings = md.split('\n').filter((l) => l.startsWith('## '));
  assert.deepEqual(headings, ['## Do', "## Don't", '## Option: Provider first', '## Option: Email first', '## Native']);
  assert.match(md, /^- Put the error above the fields$/m);
  assert.match(md, /^- Clear the email$/m);
});

test('a rule file has Answer, Why, Do and Don\'t', () => {
  const headings = emitCaseMd(rule).split('\n').filter((l) => l.startsWith('## '));
  assert.deepEqual(headings, ['## Answer', '## Why', '## Do', "## Don't"]);
});

test('the stories file has one export per example and a valid identifier for each', () => {
  const src = emitCaseStories(cases);
  assert.match(src, /title: "Cases"/);
  assert.match(src, /export const LoginPage_ProviderFirst/);
  assert.match(src, /export const LoginPage_EmailFirst/);
  assert.match(src, /from "\.\.\/cases\/login-page\/provider-first"/);
  assert.equal(src.split('export const ').length - 1, 2);
});

test('an id that starts with a digit still gives a valid identifier', () => {
  const c = { ...design, id: '2fa-code', options: design.options };
  assert.match(emitCaseStories([c]), /export const _2faCode_ProviderFirst|export const _2FaCode_ProviderFirst/);
});

test('with no design cases the stories file still exports one story', () => {
  const src = emitCaseStories([rule]);
  assert.equal(src.split('export const ').length - 1, 1);
  assert.match(src, /No design cases yet/);
  assert.match(src, /EmptyBox/);
});

function caseFolder(root, id, source) {
  fs.mkdirSync(path.join(root, id), { recursive: true });
  fs.writeFileSync(path.join(root, id, 'case.js'), `module.exports = ${JSON.stringify({
    id, title: 'T', kind: 'design', level: 'organism', area: 'auth', surface: ['app'], situation: 'S',
    seenIn: [{ product: 'P', path: 'p' }],
    options: [
      { id: 'one', title: 'One', useWhen: 'u', example: 'one.tsx' },
      { id: 'two', title: 'Two', useWhen: 'u', example: 'two.tsx' },
    ],
  })};\n`);
  fs.writeFileSync(path.join(root, id, 'one.tsx'), source);
  fs.writeFileSync(path.join(root, id, 'two.tsx'), source);
}

test('generateCases throws and lists every violation when an example is not ODS only', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cases-src-'));
  caseFolder(root, 'bad-case', 'export default function A() { return <div className="x" />; }\n');
  assert.throws(() => generateCases(root), (e) => /one\.tsx/.test(e.message) && /two\.tsx/.test(e.message));
});

test('generateCases returns cases.json, one md per case and the stories file', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cases-src-'));
  caseFolder(root, 'good-case', "import Button from '../../components/button';\nexport default function A() { return <Button size=\"medium\" type=\"primary\" state=\"enabled\" label=\"Go\" />; }\n");
  const { dist, stories } = generateCases(root);
  assert.deepEqual(Object.keys(dist).sort(), ['cases.json', 'cases/good-case.md']);
  assert.deepEqual(Object.keys(stories), ['Cases.generated.stories.tsx']);
});

test('a build into a temp dir removes stale case files and keeps current ones', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'out-'));
  const casesDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cases-'));
  caseFolder(casesDir, 'kept-case', "import Button from '../../components/button';\nexport default function A() { return <Button size=\"medium\" type=\"primary\" state=\"enabled\" label=\"Go\" />; }\n");
  fs.mkdirSync(path.join(casesDir, 'a-rule'));
  fs.writeFileSync(path.join(casesDir, 'a-rule/case.js'), `module.exports = ${JSON.stringify({
    id: 'a-rule', title: 'T', kind: 'rule', level: 'rule', area: 'agent', surface: ['agent'], situation: 's', answer: 'a', why: 'w',
    do: ['d'], dont: ['n'], seenIn: [{ product: 'P', path: 'p' }],
  })};\n`);
  const args = ['scripts/build-tokens.js', '--out', tmp,
    '--native-out', fs.mkdtempSync(path.join(os.tmpdir(), 'native-')),
    '--android-out', fs.mkdtempSync(path.join(os.tmpdir(), 'android-')),
    '--stories-out', fs.mkdtempSync(path.join(os.tmpdir(), 'stories-')),
    '--cases-dir', casesDir];
  const put = (rel) => {
    fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
    fs.writeFileSync(path.join(tmp, rel), 'x');
  };
  for (const rel of ['cases/old-case.md', 'cases/old-case/one.jsx', 'cases/kept-case/removed.jsx', 'cases/kept-case/removed.d.ts',
    'cases/kept-case/removed.js', 'cases/a-rule/leftover.jsx', 'cases/kept-case/one.jsx', 'cases/kept-case/one.d.ts']) put(rel);
  const listed = (() => {
    try { execFileSync('node', [...args, '--check'], { stdio: 'pipe' }); return ''; } catch (e) { return String(e.stdout); }
  })();
  for (const gone of ['old-case.md', 'old-case', 'kept-case/removed.jsx', 'kept-case/removed.d.ts', 'kept-case/removed.js', 'a-rule']) {
    assert.ok(listed.includes(path.join(tmp, 'cases', gone)), `--check lists ${gone}`);
  }
  assert.ok(!listed.includes(path.join(tmp, 'cases/kept-case/one.jsx')));
  execFileSync('node', args);
  for (const gone of ['old-case.md', 'old-case', 'kept-case/removed.jsx', 'kept-case/removed.d.ts', 'kept-case/removed.js', 'a-rule']) {
    assert.ok(!fs.existsSync(path.join(tmp, 'cases', gone)), `${gone} is removed`);
  }
  assert.ok(fs.existsSync(path.join(tmp, 'cases/kept-case/one.jsx')));
  assert.ok(fs.existsSync(path.join(tmp, 'cases/kept-case/one.d.ts')));
  assert.ok(fs.existsSync(path.join(tmp, 'cases/kept-case.md')));
  assert.equal(JSON.parse(fs.readFileSync(path.join(tmp, 'cases.json'), 'utf8')).cases.length, 2);
  execFileSync('node', [...args, '--check']);
});

test('notBuiltYet and seenIn never reach a rule file, a design file or the DESIGN.md Cases index', () => {
  const r = { ...rule, notBuiltYet: 'Scindo has no confirm yet.' };
  const d = { ...design, notBuiltYet: 'Nobody ships it.' };
  for (const out of [emitCaseMd(r), emitCaseMd(d), emitCasesSection([r, d])]) {
    assert.doesNotMatch(out, /Not built yet|Seen in|Scindo|Commentify|has no confirm yet|Nobody ships it/i);
  }
  const section = emitCasesSection([r]);
  assert.match(section, /Answer: Ask first\.\n\nFile: cases\/confirm-delete\.md$/);
  assert.match(emitCaseMd(r), /## Answer\n\nAsk first\.\n\n## Why/);
  assert.match(emitCaseMd(d), /Second line\.\n\nFor: a marketing site, an app\n\n## Option: Provider first/);
});

test('a story of a shell case is tagged shell, so it is also shot at 375px, and no other story is', () => {
  const out = emitCaseStories([{ ...design, area: 'shell' }, { ...design, id: 'other-case', area: 'menu' }]);
  assert.match(out, /export const LoginPage_ProviderFirst: Story = \{ tags: \["shell"\], render:/);
  assert.match(out, /export const OtherCase_ProviderFirst: Story = \{ render:/);
});

test('a story whose example has a table that stacks on a phone is tagged shell too, whatever its area', () => {
  const stacks = { ...design, id: 'other-case', area: 'menu', options: design.options.map((o) => ({ ...o, source: '<TableContainer stackOnPhone>' })) };
  assert.match(emitCaseStories([stacks]), /export const OtherCase_ProviderFirst: Story = \{ tags: \["shell"\], render:/);
});

test('a story whose example moves on a useAutoAdvance timer is tagged reduced-motion, so it is shot stopped', () => {
  const moves = { ...design, id: 'other-case', area: 'menu', options: design.options.map((o) => ({ ...o, source: 'const a = useAutoAdvance(5);' })) };
  assert.match(emitCaseStories([moves]), /export const OtherCase_ProviderFirst: Story = \{ tags: \["reduced-motion"\], render:/);
  const page = { ...moves, area: 'marketing' };
  assert.match(emitCaseStories([page]), /export const OtherCase_ProviderFirst: Story = \{ tags: \["shell","reduced-motion"\], render:/);
});

test('a story of a dashboard case is tagged shell too, so it is also shot at 375px', () => {
  const out = emitCaseStories([{ ...design, area: 'dashboard' }]);
  assert.match(out, /export const LoginPage_ProviderFirst: Story = \{ tags: \["shell"\], render:/);
});

test('a story of a content or marketing case is tagged shell too, so it is also shot at 375px', () => {
  for (const area of ['content', 'marketing']) {
    const out = emitCaseStories([{ ...design, area }]);
    assert.match(out, /export const LoginPage_ProviderFirst: Story = \{ tags: \["shell"\], render:/);
  }
});

test('the generated stories file carries nothing from notBuiltYet or seenIn', () => {
  const out = emitCaseStories([{ ...design, notBuiltYet: 'Nobody ships it.' }]);
  assert.doesNotMatch(out, /Nobody ships it|Scindo|Commentify|seenIn|notBuiltYet/);
});

const importing = {
  ...design,
  options: [
    { ...design.options[0], source: "import Button from '../../components/button';\nimport Tab from \"../../components/tab\";\nimport { Mail } from 'lucide-react';\nexport default function A() { return null; }\n" },
    design.options[1],
  ],
};

test('published example source imports from the package, in the markdown and in cases.json', () => {
  const md = emitCaseMd(importing);
  assert.match(md, /from 'oneslash-design-system\/components\/button'/);
  assert.match(md, /from "oneslash-design-system\/components\/tab"/);
  assert.match(md, /from 'lucide-react'/);
  assert.doesNotMatch(md, /\.\.\/\.\.\/components/);
  const json = emitCasesJson([importing]);
  assert.doesNotMatch(json, /\.\.\/\.\.\/components/);
  assert.match(JSON.parse(json).cases[0].options[0].source, /from 'oneslash-design-system\/components\/button'/);
});

test('cases.json emits only the allowed fields and no example file name', () => {
  const noisy = { ...design, folder: 'x', extra: 1, options: design.options.map((o) => ({ ...o, extra: 2 })) };
  const data = JSON.parse(emitCasesJson([noisy]));
  assert.equal(data.cases[0].extra, undefined);
  assert.equal(data.cases[0].options[0].extra, undefined);
  assert.equal(data.cases[0].options[0].example, undefined);
  assert.deepEqual(Object.keys(data.cases[0].options[0]).sort(), ['do', 'id', 'source', 'title', 'useWhen', 'uses']);
  assert.deepEqual(Object.keys(data.cases[0]).sort(), ['area', 'id', 'kind', 'level', 'native', 'options', 'situation', 'surface', 'title']);
});

test('the stories file says it is generated from cases/', () => {
  const src = emitCaseStories(cases);
  assert.match(src, /^\/\/ Generated from cases\/ by npm run build\. Do not edit\./);
  assert.doesNotMatch(src, /designTokens/);
});

// The module names of real import and export statements. A `from '…'` inside a string is code text, not an import.
function moduleSpecifiers(source) {
  const ts = require('typescript');
  const sf = ts.createSourceFile('example.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const specs = [];
  sf.forEachChild((node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) specs.push(node.moduleSpecifier.text);
  });
  return specs;
}

test('a from clause inside a string is not an import', () => {
  assert.deepEqual(moduleSpecifiers("import a from 'react';\nconst c = `import { x } from '@acme/sdk';`;"), ['react']);
});

// Every import in a published example must resolve through the package's exports map to a file that exists.
test('every import in every published example resolves through package exports', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..', '..');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const { cases } = JSON.parse(fs.readFileSync(path.join(root, 'dist', 'cases.json'), 'utf8'));
  const resolve = (spec) => {
    const sub = `.${spec.slice(pkg.name.length)}`;
    let target = pkg.exports[sub];
    if (!target) {
      for (const [key, value] of Object.entries(pkg.exports)) {
        const star = key.indexOf('*');
        if (star === -1 || !sub.startsWith(key.slice(0, star))) continue;
        target = { default: (value.default || value).replace('*', sub.slice(star)) };
        break;
      }
    }
    const file = target && (typeof target === 'string' ? target : target.default);
    return file ? path.join(root, file) : null;
  };
  const bad = [];
  for (const c of cases) {
    for (const o of c.options || []) {
      for (const spec of moduleSpecifiers(o.source || '')) {
        if (spec === 'react' || spec === 'lucide-react') continue;
        const file = spec.startsWith(pkg.name) ? resolve(spec) : null;
        if (!file || !fs.existsSync(file)) bad.push(`${c.id}/${o.id}: ${spec}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('cases.json carries surface', () => {
  const data = JSON.parse(emitCasesJson(cases));
  assert.deepEqual(data.cases.map((c) => c.surface), [['app'], ['site', 'app']]);
});

test('a case page says who it is for', () => {
  assert.match(emitCaseMd(design), /^# Login page\n\n[^]*Second line\.\n\nFor: a marketing site, an app\n\n/);
  assert.match(emitCaseMd(rule), /\n\nFor: an app\n\n## Answer/);
  assert.match(emitCaseMd({ ...rule, surface: ['site', 'app', 'agent'] }), /\nFor: a marketing site, an app, an agent\n/);
  assert.match(emitCaseMd({ ...rule, surface: ['agent'] }), /\nFor: an agent\n/);
});
