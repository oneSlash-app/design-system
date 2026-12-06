// Group F: the part gaps batch 11 found. Checkbox takes a ref, SegmentedControl disabled, TimeStamp hourCycle,
// Diff lineNumbers, a relative TableContainer and useReducedMotion.
// Checkbox following `checked` in the same render, the table's page width and the hook in a browser
// need a browser: tests/interactions.spec.ts covers them.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const load = (name) => require(path.join(dist, 'components', `${name}.jsx`)).default;
const Checkbox = load('checkBox');
const SegmentedControl = load('segmentedControl');
const TimeStamp = load('timeStamp');
const Diff = load('diff');
const TableContainer = load('tableContainer');
const useReducedMotion = require(path.join(dist, 'components', 'useReducedMotion.js')).default;
const { diffLines } = require(path.join(dist, 'internal', 'diff.js'));

const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);
// The machine-readable time depends on the time zone of the run; the words do not
const noDateTime = (markup) => markup.replace(/ dateTime="[^"]*"/i, '');
const options = [{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }];
const segment = (props) => html(h(SegmentedControl, { options, value: 'month', onChange() {}, 'aria-label': 'Range', ...props }));
const time = (props) => noDateTime(html(h(TimeStamp, { createdAt: '2026-11-16T14:40:00', dateFormat: 'absolute', ...props })));
const lines = diffLines('a\nb\nc', 'a\nx\nc');
const diff = (props) => html(h(Diff, { id: 'd', label: 'a.ts', lines, ...props }));

// Output captured from 2.29.0
const base229 = {
  "segment": "<div role=\"radiogroup\" aria-label=\"Range\" class=\"\n          relative flex gap-0.5 p-1 rounded-container overflow-x-auto w-full\n          bg-background-accent100\n        \" style=\"scrollbar-width:none;-ms-overflow-style:none\"><button type=\"button\" role=\"radio\" aria-checked=\"false\" tabindex=\"-1\" data-tab-selected=\"false\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer flex-1 justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-fg-primary hover:bg-background-accent200\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">Week</span></div></button><button type=\"button\" role=\"radio\" aria-checked=\"true\" tabindex=\"0\" data-tab-selected=\"true\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer flex-1 justify-center transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-primary-contrast\n      \"><div class=\"flex flex-col text-center px-[6px] text-body1\"><span class=\"whitespace-nowrap\">Month</span></div></button></div>",
  "segmentFit": "<div role=\"radiogroup\" aria-label=\"Range\" class=\"\n          relative flex gap-0.5 p-1 rounded-container overflow-x-auto\n          bg-background-accent100\n        \" style=\"scrollbar-width:none;-ms-overflow-style:none\"><button type=\"button\" role=\"radio\" aria-checked=\"true\" tabindex=\"0\" data-tab-selected=\"true\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-primary-contrast\n      \"><div class=\"flex flex-col text-center px-1 text-body2\"><span class=\"whitespace-nowrap\">Week</span></div></button><button type=\"button\" role=\"radio\" aria-checked=\"false\" tabindex=\"-1\" data-tab-selected=\"false\" class=\"\n        relative flex items-center space-x-1 rounded-control cursor-pointer justify-start transition duration-[var(--os-duration-fast)] ease-out motion-reduce:transition-none active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\n        py-1 px-[6px]\n        text-fg-primary hover:bg-background-accent200\n      \"><div class=\"flex flex-col text-center px-1 text-body2\"><span class=\"whitespace-nowrap\">Month</span></div></button></div>",
  "time": "<time class=\"block text-caption text-fg-secondary\">14:40</time>",
  "dateAndTime": "<time class=\"block text-caption text-fg-secondary\">11/16/2026 Mon 14:40</time>",
  "diff": "<figure class=\"m-0 grid w-full min-w-0 max-w-full gap-y-1\"><figcaption class=\"min-w-0 break-words text-caption text-fg-secondary\">a.ts</figcaption><div id=\"d-diff\" tabindex=\"0\" role=\"region\" aria-label=\"a.ts\" class=\"max-w-full overflow-x-auto rounded-control bg-background-panel font-mono text-body2 text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><table class=\"border-collapse w-max min-w-full\"><tbody><tr class=\"\"><td aria-hidden=\"true\" class=\"w-6 select-none px-2 text-center align-top\"></td><td class=\"pr-medium align-top whitespace-pre\">a</td></tr><tr class=\"bg-error-alertBg\"><td aria-hidden=\"true\" class=\"w-6 select-none px-2 text-center align-top\">-</td><td class=\"pr-medium align-top whitespace-pre\"><span class=\"sr-only\">Removed: </span>b</td></tr><tr class=\"bg-success-alertBg\"><td aria-hidden=\"true\" class=\"w-6 select-none px-2 text-center align-top\">+</td><td class=\"pr-medium align-top whitespace-pre\"><span class=\"sr-only\">Added: </span>x</td></tr><tr class=\"\"><td aria-hidden=\"true\" class=\"w-6 select-none px-2 text-center align-top\"></td><td class=\"pr-medium align-top whitespace-pre\">c</td></tr></tbody></table></div></figure>",
  "diffWrap": "<figure class=\"m-0 grid w-full min-w-0 max-w-full gap-y-1\"><figcaption class=\"min-w-0 break-words text-caption text-fg-secondary\">a.ts</figcaption><div id=\"d-diff\" tabindex=\"0\" role=\"region\" aria-label=\"a.ts\" style=\"max-height:calc(2lh)\" class=\"max-w-full overflow-auto rounded-control bg-background-panel font-mono text-body2 text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><table class=\"border-collapse w-full table-fixed\"><tbody><tr class=\"\"><td aria-hidden=\"true\" class=\"w-6 select-none px-2 text-center align-top\"></td><td class=\"pr-medium align-top whitespace-pre-wrap break-words\">a</td></tr><tr class=\"bg-error-alertBg\"><td aria-hidden=\"true\" class=\"w-6 select-none px-2 text-center align-top\">-</td><td class=\"pr-medium align-top whitespace-pre-wrap break-words\"><span class=\"sr-only\">Removed: </span>b</td></tr><tr class=\"bg-success-alertBg\"><td aria-hidden=\"true\" class=\"w-6 select-none px-2 text-center align-top\">+</td><td class=\"pr-medium align-top whitespace-pre-wrap break-words\"><span class=\"sr-only\">Added: </span>x</td></tr><tr class=\"\"><td aria-hidden=\"true\" class=\"w-6 select-none px-2 text-center align-top\"></td><td class=\"pr-medium align-top whitespace-pre-wrap break-words\">c</td></tr></tbody></table></div></figure>",
  "named": "<div role=\"region\" aria-label=\"Team\" tabindex=\"0\" class=\"w-full overflow-x-auto bg-background-default rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-primary\"><div role=\"table\" aria-label=\"Team\" class=\"w-full bg-background-default\" style=\"min-width:640px\">x</div></div>"
};

test('SegmentedControl, TimeStamp and Diff render as on 2.29.0 without the new props, and with them at their defaults', () => {
  assert.equal(segment({}), base229.segment);
  assert.equal(segment({ disabled: false }), base229.segment);
  assert.equal(segment({ value: 'week', size: 'small', width: 'fit' }), base229.segmentFit);
  assert.equal(time({ data: 'time' }), base229.time);
  assert.equal(time({ data: 'time', hourCycle: '24' }), base229.time);
  assert.equal(time({}), base229.dateAndTime);
  assert.equal(diff({}), base229.diff);
  assert.equal(diff({ lineNumbers: false }), base229.diff);
  assert.equal(diff({ wrap: true, maxRows: 2 }), base229.diffWrap);
});

test('Checkbox takes a ref', () => {
  assert.equal(Checkbox.$$typeof, Symbol.for('react.forward_ref'));
  // A ref changes nothing in the markup
  assert.equal(html(h(Checkbox, { label: 'A', ref: React.createRef() })), html(h(Checkbox, { label: 'A' })));
});

test('a disabled SegmentedControl disables every option, keeps the value and drops hover and press styles', () => {
  const markup = segment({ disabled: true });
  assert.match(markup, /^<div role="radiogroup" aria-label="Range" aria-disabled="true"/);
  const radios = markup.split('<button').slice(1);
  assert.equal(radios.length, 2);
  for (const radio of radios) {
    assert.match(radio, / disabled=""/);
    assert.match(radio, /cursor-not-allowed/);
    assert.doesNotMatch(radio, /cursor-pointer|hover:|active:scale/);
  }
  assert.match(radios[0], /aria-checked="false"[^>]*text-fg-disabled/s);
  assert.match(radios[1], /aria-checked="true"[^>]*text-fg-contrast/s);
});

test("TimeStamp hourCycle '12' prints 2:40 PM, and midnight and noon as 12", () => {
  const words = (createdAt, props) => time({ createdAt, hourCycle: '12', ...props }).replace(/<[^>]*>/g, '');
  assert.equal(words('2026-11-16T14:40:00', { data: 'time' }), '2:40 PM');
  assert.equal(words('2026-11-16T00:05:00', { data: 'time' }), '12:05 AM');
  assert.equal(words('2026-11-16T12:00:00', { data: 'time' }), '12:00 PM');
  assert.equal(words('2026-11-16T09:07:00', { data: 'time' }), '9:07 AM');
  assert.equal(words('2026-11-16T14:40:00', {}), '11/16/2026 Mon 2:40 PM');
  // The date alone and a relative time have no clock time to change
  assert.equal(words('2026-11-16T14:40:00', { data: 'date' }), '11/16/2026 Mon');
  assert.equal(
    html(h(TimeStamp, { createdAt: Date.now() - 5 * 60 * 1000, dateFormat: 'relative', hourCycle: '12' })).replace(/<[^>]*>/g, ''),
    '5 minutes ago',
  );
});

test('Diff lineNumbers draws the old and the new number before the mark, hidden from a screen reader', () => {
  const rows = diff({ lineNumbers: true }).split('<tr').slice(1);
  const numbers = rows.map((row) => [...row.matchAll(/<td aria-hidden="true" class="[^"]*tabular-nums[^"]*">(\d*)<\/td>/g)].map((m) => m[1]));
  assert.deepEqual(numbers, [['1', '1'], ['2', ''], ['', '2'], ['3', '3']]);
  // The rest of each row is as without the prop
  const plain = diff({}).split('<tr').slice(1);
  rows.forEach((row, i) => assert.ok(row.endsWith(plain[i].slice(plain[i].indexOf('<td'))), `row ${i + 1}`));
});

test('TableContainer is relative, named or not, and is otherwise as on 2.29.0 but for the background 2.33.0 dropped', () => {
  const named = html(h(TableContainer, { 'aria-label': 'Team', minWidth: '640px' }, 'x'));
  assert.equal(named, base229.named.replace('class="w-full overflow-x-auto', 'class="relative w-full overflow-x-auto').split(' bg-background-default').join(''));
  assert.notEqual(named, base229.named);
  assert.match(html(h(TableContainer, null, 'x')), /^<div role="table" class="relative /);
});

test('useReducedMotion is true on the server, so nothing starts moving before the browser answers', () => {
  const Probe = () => String(useReducedMotion());
  assert.equal(html(h(Probe)), 'true');
});
