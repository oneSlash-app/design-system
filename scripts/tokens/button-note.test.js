const { test } = require('node:test');
const assert = require('node:assert/strict');
const tokens = require('../../designTokens.js');
const { prominentLabelNote, withGeneratedNotes } = require('./button-note');
const { components } = require('../../native/mapping');

test('the note names every theme and mode where the themed label fails on the accent', () => {
  const note = prominentLabelNote(tokens);
  assert.match(note, /`\.odsProminentButton\(\)`/);
  // text.primary on accent.main is 10.69 in default light and 5.34 in clay light; every other set is below 4.5.
  assert.match(note, /default dark, forest light, forest dark, clay dark, indigo light, indigo dark, wine light, wine dark/);
  assert.doesNotMatch(note, /default light|clay light/);
  assert.doesNotMatch(note, /same color/);
});

test('a theme whose label is the same color as the accent is called out', () => {
  const t = structuredClone(tokens);
  t.themes.forest.light.accent.main = t.themes.forest.light.text.primary;
  assert.match(prominentLabelNote(t), /In forest light it is the same color as the fill, so the label cannot be seen\./);
});

test('a theme whose label passes everywhere is not named', () => {
  const t = structuredClone(tokens);
  for (const set of [t.colors, ...Object.values(t.themes)]) {
    for (const mode of ['light', 'dark']) set[mode].accent.main = set[mode].background.default;
  }
  assert.match(prominentLabelNote(t), /passes 4\.5:1 on the accent in every theme/);
  assert.doesNotMatch(prominentLabelNote(t), /same color/);
});

test('the Button row carries the generated note and no placeholder is left', () => {
  const rows = withGeneratedNotes(components, tokens);
  const button = rows.find((r) => r.ods === 'button');
  assert.match(button.swiftui, /`\.odsProminentButton\(\)`/);
  assert.ok(button.note.includes(prominentLabelNote(tokens)));
  assert.ok(!JSON.stringify(rows).includes('{prominentLabel}'));
  assert.equal(rows.length, components.length);
  assert.ok(components.find((r) => r.ods === 'button').note.includes('{prominentLabel}'));
});
