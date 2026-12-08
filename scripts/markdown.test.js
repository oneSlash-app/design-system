// Markdown's parser and link check, from the compiled dist/internal/.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');

const { parseMarkdown, safeHref } = require(path.join(dist, 'internal', 'markdown.js'));

const text = (t) => ({ type: 'text', text: t });
const para = (...children) => ({ type: 'paragraph', children });
// The plain text of a block list, for checks that only care what is read
const plain = (nodes) =>
  nodes
    .map((n) => (n.text !== undefined && n.type !== 'code' ? n.text : n.type === 'code' ? n.text ?? n.code : n.children ? plain(n.children) : n.items ? n.items.map(plain).join(' ') : ''))
    .join('');

test('parseMarkdown reads headings, lists, code, rules and paragraphs', () => {
  const md = [
    '# Set up exports',
    '',
    'Turn on **exports** in *Settings* and `acme.json`.',
    'This line wraps.',
    '',
    '## Steps',
    '- Open Settings',
    '* Pick a format',
    '+ Save',
    '',
    '1. Run it',
    '2. Check it',
    '',
    '```ts',
    'const a = 1;',
    '',
    'const b = 2;',
    '```',
    '',
    '---',
    '#### Deep',
  ].join('\n');
  assert.deepEqual(parseMarkdown(md), [
    { type: 'heading', depth: 1, children: [text('Set up exports')] },
    para(
      text('Turn on '),
      { type: 'strong', children: [text('exports')] },
      text(' in '),
      { type: 'em', children: [text('Settings')] },
      text(' and '),
      { type: 'code', text: 'acme.json' },
      text('. This line wraps.'),
    ),
    { type: 'heading', depth: 2, children: [text('Steps')] },
    { type: 'list', ordered: false, items: [[para(text('Open Settings'))], [para(text('Pick a format'))], [para(text('Save'))]] },
    { type: 'list', ordered: true, items: [[para(text('Run it'))], [para(text('Check it'))]] },
    { type: 'code', language: 'ts', code: 'const a = 1;\n\nconst b = 2;' },
    { type: 'rule' },
    { type: 'heading', depth: 3, children: [text('Deep')] },
  ]);
  // _em_ works, and a snake_case word stays a word
  assert.deepEqual(parseMarkdown('an _easy_ step for my_file_name'), [
    para(text('an '), { type: 'em', children: [text('easy')] }, text(' step for my_file_name')),
  ]);
  // A star with spaces round it is a star
  assert.deepEqual(parseMarkdown('2 * 3 * 4'), [para(text('2 * 3 * 4'))]);
  // A backslash keeps a star a star
  assert.deepEqual(parseMarkdown('\\*not em\\*'), [para(text('*not em*'))]);
  // A link, with its text parsed
  assert.deepEqual(parseMarkdown('See [the **docs**](https://acme.example/docs).'), [
    para(text('See '), { type: 'link', href: 'https://acme.example/docs', children: [text('the '), { type: 'strong', children: [text('docs')] }] }, text('.')),
  ]);
});

test('a nested list is one level deep', () => {
  const md = ['1. Open Settings', '   - Pick Exports', '     - Pick CSV', '   - Save', '2. Wait for the email', '   still step two'].join('\n');
  assert.deepEqual(parseMarkdown(md), [
    {
      type: 'list',
      ordered: true,
      items: [
        [para(text('Open Settings')), { type: 'list', ordered: false, items: [[para(text('Pick Exports'))], [para(text('Pick CSV'))], [para(text('Save'))]] }],
        [para(text('Wait for the email still step two'))],
      ],
    },
  ]);
  // Code inside a step stays inside the step, so the numbers go on
  const steps = parseMarkdown(['1. Install', '', '   ```bash', '   npm i acme', '   ```', '2. Run'].join('\n'));
  assert.equal(steps.length, 1);
  assert.deepEqual(steps[0].items[0][1], { type: 'code', language: 'bash', code: 'npm i acme' });
  assert.deepEqual(steps[0].items[1], [para(text('Run'))]);
});

test('an unclosed fence runs to the end', () => {
  assert.deepEqual(parseMarkdown('Here:\n\n```ts\nconst a = 1;\nconst b'), [
    para(text('Here:')),
    { type: 'code', language: 'ts', code: 'const a = 1;\nconst b' },
  ]);
  assert.deepEqual(parseMarkdown('```'), [{ type: 'code', code: '' }]);
  // While a reply streams, a newline at the end does not add a blank line to the code
  assert.deepEqual(parseMarkdown('```js\nlet a\n'), [{ type: 'code', language: 'js', code: 'let a' }]);
  // A shorter fence does not close a longer one
  assert.deepEqual(parseMarkdown('````\n```\nx\n````'), [{ type: 'code', code: '```\nx' }]);
});

test('safeHref keeps http, https and mailto only', () => {
  assert.equal(safeHref('https://acme.example/a?b=1'), 'https://acme.example/a?b=1');
  assert.equal(safeHref('http://acme.example'), 'http://acme.example');
  assert.equal(safeHref('mailto:dana@acme.example'), 'mailto:dana@acme.example');
  // The scheme is lower-cased, so Link sees it as external
  assert.equal(safeHref('HTTPS://acme.example'), 'https://acme.example');
  assert.equal(safeHref('  https://acme.example  '), 'https://acme.example');
  for (const bad of [
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    'java\u0000script:alert(1)',
    '\u0001javascript:alert(1)',
    '&#106;avascript:alert(1)',
    'javascript&colon;alert(1)',
    'data:text/html;base64,PHNjcmlwdD4=',
    'DATA:text/html,x',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    '//evil.example',
    '/settings',
    '#top',
    'https://acme.example/a b',
    'https:\u0000//acme.example',
    '',
  ]) {
    assert.equal(safeHref(bad), null, JSON.stringify(bad));
  }
  // An unsafe link prints its text and nothing else
  assert.deepEqual(parseMarkdown('[x](javascript:alert(1))'), [para(text('x'))]);
  assert.deepEqual(parseMarkdown('[x](data:text/html,<script>alert(1)</script>)'), [para(text('x'))]);
  assert.deepEqual(parseMarkdown('[x](JaVaScRiPt:alert(1)) and [y](vbscript:z)'), [para(text('x and y'))]);
  assert.deepEqual(parseMarkdown('[**x**](javascript:alert(1))'), [para({ type: 'strong', children: [text('x')] })]);
  // Escapes in a URL are resolved before the check, which still refuses every scheme but the three
  assert.deepEqual(parseMarkdown('[x](https://a.example/\\))'), [para({ type: 'link', href: 'https://a.example/)', children: [text('x')] })]);
  for (const bad of ['\\javascript:alert(1)', 'java\\script:alert(1)', 'javascript\\:alert(1)', 'data\\:text/html,x', '\\/\\/evil.example', 'vbscript\\:x']) {
    assert.deepEqual(parseMarkdown(`[x](${bad})`), [para(text('x'))], bad);
  }
  // A title after the URL is dropped and the link stays; anything else after a space is not a link
  for (const title of ['"Docs"', "'Docs'", '(Docs)']) {
    assert.deepEqual(parseMarkdown(`[docs](https://acme.example ${title})`), [para({ type: 'link', href: 'https://acme.example', children: [text('docs')] })], title);
  }
  assert.deepEqual(parseMarkdown('[docs](https://acme.example Docs)'), [para(text('docs'))]);
  assert.deepEqual(parseMarkdown('[x](javascript:alert(1) "t")'), [para(text('x'))]);
  // A link never holds a link
  const nested = parseMarkdown('[a [b](https://b.example) c](https://a.example)');
  assert.equal(JSON.stringify(nested).match(/"link"/g).length, 1);
});

test('a table becomes a Table code block', () => {
  const md = ['Plans:', '| Plan | Price |', '| --- | ---: |', '| Free | $0 |', '| Pro | $12 |', '', 'After.'].join('\n');
  assert.deepEqual(parseMarkdown(md), [
    para(text('Plans:')),
    { type: 'code', code: '| Plan | Price |\n| --- | ---: |\n| Free | $0 |\n| Pro | $12 |', table: true },
    para(text('After.')),
  ]);
  // A pipe with no delimiter row is text
  assert.deepEqual(parseMarkdown('a | b'), [para(text('a | b'))]);
});

test('an image prints its alt text', () => {
  assert.deepEqual(parseMarkdown('Look: ![A chart of exports](https://acme.example/c.png) here'), [para(text('Look: A chart of exports here'))]);
  assert.deepEqual(parseMarkdown('![x](javascript:alert(1))'), [para(text('x'))]);
});

test('html is text', () => {
  assert.deepEqual(parseMarkdown('<script>alert(1)</script>'), [para(text('<script>alert(1)</script>'))]);
  assert.deepEqual(parseMarkdown('Hi <img src=x onerror=alert(1)> **there**'), [
    para(text('Hi <img src=x onerror=alert(1)> '), { type: 'strong', children: [text('there')] }),
  ]);
  // A block quote is its text, and the rest of the out list reads as text too
  assert.deepEqual(parseMarkdown('> quoted **line**'), [para(text('quoted '), { type: 'strong', children: [text('line')] })]);
  assert.deepEqual(parseMarkdown('- [ ] task'), [{ type: 'list', ordered: false, items: [[para(text('[ ] task'))]] }]);
  assert.deepEqual(parseMarkdown('~~gone~~ and https://acme.example'), [para(text('~~gone~~ and https://acme.example'))]);
});

test('#Heading with no space is text', () => {
  assert.deepEqual(parseMarkdown('#Heading'), [para(text('#Heading'))]);
  assert.deepEqual(parseMarkdown('####### seven'), [para(text('####### seven'))]);
  assert.deepEqual(parseMarkdown('## Closed ##'), [{ type: 'heading', depth: 2, children: [text('Closed')] }]);
});

// The best of a few timed parses, so one slow moment on a shared CI machine does not fail the test
const bestMs = (md, runs = 3) =>
  Math.min(...Array.from({ length: runs }, () => {
    const s = performance.now();
    parseMarkdown(md);
    return performance.now() - s;
  }));

test('one document of 40,000 lines takes about as long as eight of 5,000', () => {
  const doc = (count) => {
    const lines = [];
    for (let i = 0; i < count; i += 1) {
      const k = i % 8;
      lines.push(
        k === 0 ? `## Part ${i}` : k === 1 ? `- step **${i}** with [a link](https://acme.example/${i})` : k === 2 ? `1. one *more* \`thing\`` : k === 3 ? '```ts' : k === 4 ? `const n = ${i};` : k === 5 ? '```' : k === 6 ? '' : `Some _text_ on line ${i}.`,
      );
    }
    return lines.join('\n');
  };
  const small = doc(5000);
  const large = doc(40000);
  const timeMs = (md, times) => {
    const s = performance.now();
    for (let i = 0; i < times; i += 1) parseMarkdown(md);
    return performance.now() - s;
  };
  parseMarkdown(large);
  // Both timings read 40,000 lines, so a busy runner slows them alike. A short timing against a long one does not:
  // the short one can finish between interruptions. The two are timed in turn and the best of each is kept.
  let smallMs = Infinity;
  let largeMs = Infinity;
  for (let run = 0; run < 5; run += 1) {
    smallMs = Math.min(smallMs, timeMs(small, 8));
    largeMs = Math.min(largeMs, timeMs(large, 1));
  }
  // Linear time makes the two about equal and quadratic time makes the large one eight times as long
  assert.ok(largeMs < 3 * smallMs, `8 x 5,000 lines ${smallMs} ms, 1 x 40,000 lines ${largeMs} ms`);
  // A far slower parser fails here even when its time grows in a straight line
  assert.ok(largeMs < 2000, `${largeMs} ms`);
  assert.ok(parseMarkdown(large).length > 10000);
});

// Hostile input: each case is a quarter of a million characters or more, and must finish fast and shallow
const depthOf = (value) => (Array.isArray(value) ? 1 + Math.max(0, ...value.map(depthOf)) : value && typeof value === 'object' ? Math.max(0, ...Object.values(value).map(depthOf)) : 0);

test('hostile markdown parses in bounded time and depth', () => {
  const n = 50000;
  const cases = {
    brackets: '['.repeat(n) + 'x' + '](https://a.example)'.repeat(n),
    openBrackets: '[a'.repeat(n),
    parens: '[a](' + '('.repeat(n) + ')'.repeat(n),
    stars: '*a **b '.repeat(n),
    underscores: '_a '.repeat(n) + 'b_'.repeat(n),
    backticks: Array.from({ length: 700 }, (_, i) => '`'.repeat(i + 1) + 'a').join(' '),
    manyTicks: '`'.repeat(n) + ' a',
    longLine: 'word '.repeat(n * 4),
    quotes: '>'.repeat(n) + ' deep',
    listIndents: Array.from({ length: n / 10 }, (_, i) => ' '.repeat(i % 40) + '- item').join('\n'),
    fences: '```\n'.repeat(n),
    tables: Array.from({ length: n / 10 }, () => '| a | b |\n| - | - |').join('\n'),
    escapes: '\\'.repeat(n) + '*a*',
    linkSoup: '[a](https://x.example/'.repeat(n / 10) + ')'.repeat(n / 10),
    emInLinks: '*[a](https://x.example/*b*)* '.repeat(n / 10),
    images: '![a](b)'.repeat(150000),
  };
  for (const [name, md] of Object.entries(cases)) {
    const ms = bestMs(md);
    // Quadratic time on these inputs takes many seconds, so a generous bound still catches it
    assert.ok(ms < 1000, `${name}: ${ms} ms`);
    const blocks = parseMarkdown(md);
    assert.ok(depthOf(blocks) < 20, `${name}: depth ${depthOf(blocks)}`);
  }
  assert.equal(plain(parseMarkdown(cases.quotes)), 'deep');
});

test('the parser is a pure function of the text, safe on any string', () => {
  for (const md of ['', '\n\n', '   ', '\r\n# A\r\n', '#', '-', '1.', '***', '[', ']', '(', '`', '**', '_', '\\']) {
    assert.ok(Array.isArray(parseMarkdown(md)), JSON.stringify(md));
  }
  assert.deepEqual(parseMarkdown(''), []);
  assert.deepEqual(parseMarkdown('\r\n# A\r\nb'), [{ type: 'heading', depth: 1, children: [text('A')] }, para(text('b'))]);
  assert.deepEqual(parseMarkdown('***'), [{ type: 'rule' }]);
  assert.deepEqual(parseMarkdown('a\n---'), [para(text('a')), { type: 'rule' }]);
});
