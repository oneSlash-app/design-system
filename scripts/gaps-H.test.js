// Group H: the two part gaps held from 2.33.0. PeoplePicker, and a table that stacks on a phone
// (TableContainer stackOnPhone, TableCell label and lead).
// The picker's list, keys and focus need a browser: tests/interactions.spec.ts covers them.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const TableContainer = load('tableContainer');
const TableHeader = load('tableHeader');
const TableHeaderCell = load('tableHeaderCell');
const TableRow = load('tableRow');
const TableCell = load('tableCell');
const PeoplePicker = load('peoplePicker');
const { looksLikeEmail, matchPeople, pastedAddresses } = require(path.join(dist, 'internal', 'people.js'));

const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);

// Output captured from 2.33.0
const base233 = {
  row: '<div role="row" class="flex w-full">x</div>',
  header: '<div role="rowgroup">x</div>',
  cell: '<div role="cell" class=" p-2 text-body2 text-fg-primary border-t border-misc-divider text-right" style="width:100px;min-width:100px">x</div>',
  flexCell: '<div role="cell" class="flex-1 p-2 text-body2 text-fg-primary border-t border-misc-divider text-left">x</div>',
  unnamed: '<div role="table" class="relative w-full overflow-x-auto">x</div>',
  named: '<div role="region" aria-label="Invoices" tabindex="0" class="relative w-full overflow-x-auto rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary"><div role="table" aria-label="Invoices" class="w-full" style="min-width:640px">x</div></div>',
};

test('the table parts render as on 2.33.0 without the new props, and with them at their defaults', () => {
  assert.equal(html(h(TableRow, null, 'x')), base233.row);
  assert.equal(html(h(TableHeader, null, 'x')), base233.header);
  assert.equal(html(h(TableCell, { width: '100px', align: 'right' }, 'x')), base233.cell);
  assert.equal(html(h(TableCell, { width: '100px', align: 'right', lead: false }, 'x')), base233.cell);
  assert.equal(html(h(TableCell, null, 'x')), base233.flexCell);
  assert.equal(html(h(TableContainer, null, 'x')), base233.unnamed);
  assert.equal(html(h(TableContainer, { stackOnPhone: false }, 'x')), base233.unnamed);
  assert.equal(html(h(TableContainer, { 'aria-label': 'Invoices', minWidth: '640px' }, 'x')), base233.named);
});

test('a label or a lead does nothing in a table that does not stack', () => {
  assert.equal(html(h(TableContainer, null, h(TableRow, null, h(TableCell, { label: 'Created' }, 'x')))),
    base233.unnamed.replace('>x<', `>${base233.row.replace('>x<', `>${base233.flexCell}<`)}<`));
  assert.equal(html(h(TableCell, { lead: true, label: 'Created' }, 'x')), base233.flexCell);
});

const stacked = (rows, props = {}) => html(h(TableContainer, { stackOnPhone: true, ...props }, rows));

test('stackOnPhone stacks each row under 640px and keeps every table role', () => {
  const markup = stacked([
    h(TableHeader, { key: 'h' }, h(TableRow, null, h(TableHeaderCell, null, 'Name'), h(TableHeaderCell, { width: '100px' }, 'Created'))),
    h(TableRow, { key: 'r' }, h(TableCell, null, 'Deploy bot'), h(TableCell, { width: '100px', label: 'Created' }, 'Today')),
  ]);
  // The header row is hidden from the eye only: it stays in the page for a screen reader
  assert.match(markup, /<div role="rowgroup" class="max-sm:sr-only">/);
  assert.equal((markup.match(/role="columnheader"/g) || []).length, 2);
  assert.equal((markup.match(/role="row"/g) || []).length, 2);
  assert.equal((markup.match(/role="cell"/g) || []).length, 2);
  // Every stacking class starts under the sm breakpoint, so a desktop row is the flex row it was
  assert.match(markup, /<div role="row" class="flex w-full max-sm:grid [^"]*max-sm:border-t max-sm:border-misc-divider max-sm:grid-cols-1">/);
  for (const cls of markup.match(/class="[^"]*"/g).join(' ').split(/[\s"]+/).filter((c) => /grid|sr-only|!w-auto|border-t-0|\[&>/.test(c))) {
    assert.match(cls, /^max-sm:/, cls);
  }
  // The cell drops its fixed width while stacked
  assert.match(markup, /max-sm:!w-auto max-sm:!min-w-0/);
});

test('a cell label is drawn before the value while stacked, and hidden from a screen reader', () => {
  const markup = stacked(h(TableRow, null, h(TableCell, null, 'Deploy bot'), h(TableCell, { label: 'Created' }, 'Today')));
  assert.match(markup, /<span aria-hidden="true" class="hidden w-\[5\.25rem\] shrink-0 text-fg-secondary max-sm:block">Created<\/span><div class="min-w-0 max-sm:flex-1">Today<\/div>/);
  // A cell with no label holds its children alone
  assert.match(markup, /max-sm:\[&amp;&gt;a\]:w-fit">Deploy bot<\/div>/);
});

test('a lead cell gives the row two columns: the picture, then everything else', () => {
  const markup = stacked(h(TableRow, null, h(TableCell, { width: '36px', lead: true }, 'i'), h(TableCell, null, 'Northwind'), h(TableCell, { width: '140px', align: 'right' }, 'b')));
  assert.match(markup, /<div role="row" class="[^"]*max-sm:grid-cols-\[auto_minmax\(0,1fr\)\]">/);
  assert.match(markup, /max-sm:col-start-1 max-sm:\[grid-row:1\/span_12\][^"]*" style="width:36px;min-width:36px">i<\/div>/);
  // The other cells take the last column, and a right-aligned cell starts at the start edge
  assert.equal((markup.match(/max-sm:col-\[-2\/-1\]/g) || []).length, 2);
  assert.match(markup, /text-right [^"]*max-sm:text-left[^"]*max-sm:\[&amp;&gt;\*\]:justify-start/);
});

test('with stackOnPhone a named table keeps its region, and its minWidth starts at 640px', () => {
  const markup = stacked('x', { 'aria-label': 'Connected sources', minWidth: '640px' });
  assert.match(markup, /^<div role="region" aria-label="Connected sources" tabindex="0"/);
  assert.match(markup, /<div role="table" aria-label="Connected sources" class="w-full sm:min-w-\[var\(--os-table-min-width\)\]" style="--os-table-min-width:640px">x<\/div>/);
});

test('in every shipped example whose table stacks, a cell label repeats one of the header cells', () => {
  const root = path.join(__dirname, '..', 'cases');
  let checked = 0;
  for (const id of fs.readdirSync(root)) {
    for (const file of fs.readdirSync(path.join(root, id)).filter((f) => f.endsWith('.tsx'))) {
      const source = fs.readFileSync(path.join(root, id, file), 'utf8');
      const labels = Array.from(source.matchAll(/<TableCell\b[^>]*\blabel="([^"]+)"/g), (m) => m[1]);
      if (labels.length === 0) continue;
      assert.match(source, /<TableContainer\b[^>]*\bstackOnPhone\b/, `${id}/${file} has a cell label but its table does not stack`);
      const headers = Array.from(source.matchAll(/<TableHeaderCell\b[^>]*>([^<]+)<\/TableHeaderCell>/g), (m) => m[1]);
      for (const label of labels) assert.ok(headers.includes(label), `${id}/${file}: label "${label}" is not a header cell (${headers.join(', ')})`);
      checked += labels.length;
    }
  }
  assert.ok(checked >= 3);
});

test('no shipped example has an unnamed table with three or more fixed columns that does not stack', () => {
  // The fault this batch fixed: a list wider than a phone, in a table with no name, scrolled sideways out of reach of a keyboard
  const root = path.join(__dirname, '..', 'cases');
  for (const id of fs.readdirSync(root)) {
    for (const file of fs.readdirSync(path.join(root, id)).filter((f) => f.endsWith('.tsx'))) {
      const source = fs.readFileSync(path.join(root, id, file), 'utf8');
      for (const table of source.split('<TableContainer').slice(1)) {
        const open = table.slice(0, table.indexOf('>'));
        if (/aria-label|stackOnPhone/.test(open)) continue;
        const firstRow = table.slice(0, table.indexOf('</TableRow>'));
        const fixed = Array.from(firstRow.matchAll(/<Table(?:Header)?Cell\b[^>]*\bwidth="(\d+)px"/g), (m) => Number(m[1])).reduce((a, b) => a + b, 0);
        assert.ok(fixed < 200, `${id}/${file}: an unnamed table with ${fixed}px of fixed columns needs stackOnPhone, or a name and a minWidth`);
      }
    }
  }
});

const people = [
  { id: 'dana', name: 'Dana Lee', email: 'dana@acme.example' },
  { id: 'ben', name: 'Ben Carter', email: 'ben@acme.example' },
  { id: 'leo', name: 'Leo Grant', email: 'leo@acme.example' },
  { id: 'mia', name: 'Mia Park', email: 'm.park@acme.example' },
];

test('matchPeople finds a person by the start of a word of the name, or of the email', () => {
  const ids = (query, picked) => matchPeople(people, query, picked).map((p) => p.id);
  assert.deepEqual(ids('le'), ['dana', 'leo']);
  assert.deepEqual(ids('LE'), ['dana', 'leo']);
  assert.deepEqual(ids('ee'), []);
  assert.deepEqual(ids('m.p'), ['mia']);
  assert.deepEqual(ids('ben c'), ['ben']);
  assert.deepEqual(ids('  '), []);
  assert.deepEqual(ids(''), []);
  // A picked person is left out
  assert.deepEqual(ids('le', ['dana']), ['leo']);
  // At most 8
  const many = Array.from({ length: 12 }, (_, i) => ({ id: `p${i}`, name: `Pat ${i}` }));
  assert.equal(matchPeople(many, 'pat').length, 8);
  assert.equal(matchPeople(many, 'pat', [], 3).length, 3);
});

test('looksLikeEmail is a small check, and pastedAddresses takes two or more addresses only', () => {
  assert.equal(looksLikeEmail('ada@example.com'), true);
  assert.equal(looksLikeEmail('ada@'), false);
  assert.equal(looksLikeEmail('ada example@x'), false);
  assert.equal(looksLikeEmail('a@b,c@d'), false);
  assert.deepEqual(pastedAddresses('ada@example.com, Sam@Partner.example\nada@example.com;'), ['ada@example.com', 'sam@partner.example']);
  assert.equal(pastedAddresses('ada@example.com'), null);
  assert.equal(pastedAddresses('ada@example.com and sam'), null);
  assert.equal(pastedAddresses('Leo Grant'), null);
});

const picker = (props) => html(h(PeoplePicker, { id: 'who', label: 'Name or email', people, value: [], onChange() {}, query: '', onQueryChange() {}, ...props }));

test('PeoplePicker is a labelled combobox that owns no list while it is closed', () => {
  const markup = picker({ helperText: 'They get an email.' });
  assert.match(markup, /<label for="who" class="mb-1 text-body2 text-fg-secondary">Name or email<\/label>/);
  assert.match(markup, /<input id="who" type="text"[^>]*role="combobox"[^>]*aria-expanded="false"/);
  assert.match(markup, /aria-describedby="who-helper"/);
  assert.match(markup, /aria-autocomplete="list"/);
  assert.doesNotMatch(markup, /aria-controls|aria-activedescendant|role="listbox"/);
  assert.match(markup, /<p id="who-helper" class="mt-1 text-fg-secondary text-body2">They get an email\.<\/p>/);
  // One status line, empty until something changes
  assert.match(markup, /<span role="status" class="sr-only"><\/span>/);
  // No chip list while no one is picked
  assert.doesNotMatch(markup, /role="list"/);
});

test('PeoplePicker shows a chip per person picked, each with a remove button named for the person, and one Tab stop', () => {
  const value = [people[3], { id: 'ada@example.com', name: 'ada@example.com', email: 'ada@example.com', isAddress: true }];
  const markup = picker({ value });
  assert.match(markup, /<ul role="list" aria-label="Picked people" class="contents">/);
  assert.equal((markup.match(/<li /g) || []).length, 2);
  assert.match(markup, /<button type="button" aria-label="Remove Mia Park" tabindex="-1"/);
  assert.match(markup, /<button type="button" aria-label="Remove ada@example\.com" tabindex="0"/);
  // The face is not read aloud, since the name is
  assert.equal((markup.match(/aria-hidden="true"/g) || []).length >= 2, true);
  assert.doesNotMatch(markup, /role="img"/);
});

test('PeoplePicker shows its error in place of the help text and marks the field invalid', () => {
  const markup = picker({ helperText: 'They get an email.', error: true, errorText: 'Enter a name.' });
  assert.match(markup, /aria-invalid="true"/);
  assert.match(markup, /aria-describedby="who-error"/);
  assert.match(markup, /<p id="who-error" class="mt-1 text-error-text text-body2">Enter a name\.<\/p>/);
  assert.doesNotMatch(markup, /who-helper/);
  assert.match(markup, /border-error-main/);
});

test('a read-only PeoplePicker keeps its colors and a disabled one drops its Tab stops', () => {
  const value = [people[3]];
  const readOnly = picker({ value, readOnly: true });
  assert.match(readOnly, /<input id="who"[^>]*readonly=""/);
  assert.match(readOnly, /aria-label="Remove Mia Park" tabindex="0" aria-disabled="true"/);
  assert.match(readOnly, /bg-background-default/);
  const disabled = picker({ value, disabled: true });
  assert.match(disabled, /<input id="who"[^>]*disabled=""/);
  assert.match(disabled, /aria-label="Remove Mia Park" tabindex="-1" disabled=""/);
});

test('every spinner keeps turning under reduced motion: none pairs animate-spin with motion-reduce:animate-none', () => {
  const dir = path.join(__dirname, '..', 'components');
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.tsx'))) {
    for (const line of fs.readFileSync(path.join(dir, file), 'utf8').split('\n')) {
      if (line.includes('animate-spin')) assert.doesNotMatch(line, /motion-reduce:animate-none/, file);
    }
  }
});
