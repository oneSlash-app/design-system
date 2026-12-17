const { test } = require('node:test');
const assert = require('node:assert/strict');
const tokens = require('../../designTokens.js');

test('semantic status tokens derive from the base shades', () => {
  assert.equal(tokens.colors.light.error.fill, tokens.colors.light.error.dark);
  assert.equal(tokens.colors.dark.error.fill, tokens.colors.dark.error.main);
  assert.equal(tokens.colors.dark.error.text, tokens.colors.dark.error.light);
  assert.equal(tokens.colors.dark.info.text, tokens.colors.dark.info.main);
  assert.equal(tokens.colors.light.warning.onFill, '#FFFFFF');
  assert.equal(tokens.colors.dark.warning.onFill, '#000000');
  assert.equal(tokens.colors.dark.success.textHover, tokens.colors.dark.success.light);
  assert.equal(tokens.colors.light.success.text, tokens.colors.light.success.dark);
  assert.equal(tokens.colors.light.info.textHover, tokens.colors.light.info.dark);
  for (const g of ['error', 'warning', 'info', 'success']) {
    assert.equal(tokens.colors.light[g].tint, tokens.colors.light[g].light);
    assert.equal(tokens.colors.dark[g].tint, tokens.colors.dark[g].dark);
    assert.equal(tokens.themes.forest.light[g].tint, tokens.themes.forest.light[g].light);
    assert.equal(tokens.themes.forest.dark[g].tint, tokens.themes.forest.dark[g].dark);
  }
});

test('background.elevated, background.overlay, primary.contrast and secondary.contrast', () => {
  assert.equal(tokens.colors.light.background.elevated, tokens.colors.light.background.default);
  assert.equal(tokens.colors.dark.background.elevated, tokens.colors.dark.background.accent100);
  assert.equal(tokens.colors.light.background.overlay, tokens.colors.light.background.accent300);
  assert.equal(tokens.colors.dark.background.overlay, tokens.colors.dark.background.accent100);
  assert.equal(tokens.colors.light.primary.contrast, '#ffffff');
  assert.equal(tokens.colors.dark.primary.contrast, '#000000');
  assert.equal(tokens.colors.light.secondary.contrast, tokens.colors.light.text.primary);
  assert.equal(tokens.colors.dark.secondary.contrast, tokens.colors.dark.text.primary);
  assert.equal(tokens.colors.light.secondary.contrast, '#000000');
  assert.equal(tokens.colors.dark.secondary.contrast, '#eeeeee');
  assert.equal(tokens.colors.light.error.dark, '#A82121');
  assert.equal(tokens.colors.dark.error.contrast, '#000000');
  assert.equal(tokens.colors.light.error.contrast, '#FFFFFF');
});

test('background.panel follows accent100 and background.paper stays white in every set', () => {
  const sets = [tokens.colors, ...Object.values(tokens.themes)];
  for (const set of sets) {
    for (const mode of ['light', 'dark']) {
      assert.equal(set[mode].background.panel, set[mode].background.accent100);
      assert.equal(set[mode].background.paper, '#FFFFFF');
    }
  }
});

test('page tokens: spacing steps rise, measures are in ch or rem, the column is rem', () => {
  const px = (v) => Number.parseInt(v, 10);
  const steps = ['small', 'medium', 'large', 'xlarge', 'xxlarge', 'huge', 'giant', 'section', 'page'].map((k) => px(tokens.spacing[k]));
  assert.deepEqual([...steps].sort((a, b) => a - b), steps);
  for (const v of Object.values(tokens.measure)) assert.match(v, /^\d+(ch|rem)$/);
  for (const v of Object.values(tokens.container)) assert.match(v, /^\d+rem$/);
  assert.deepEqual(Object.keys(tokens.stage), ['short', 'tall']);
});

test('forest is a full set with the same keys as default', () => {
  const keys = o => Object.entries(o).flatMap(([g, v]) => Object.keys(v).map(k => `${g}.${k}`)).sort();
  assert.deepEqual(keys(tokens.themes.forest.light), keys(tokens.colors.light));
  assert.deepEqual(keys(tokens.themes.forest.dark), keys(tokens.colors.dark));
  assert.equal(tokens.themes.forest.light.accent.main, '#3A5018');
  assert.equal(tokens.themes.forest.dark.background.accent300, '#424F34');
  assert.equal(tokens.themes.forest.light.warning.dark, '#A84600');
  assert.equal(tokens.themes.forest.light.error.main, tokens.colors.light.error.main);
});

test('background.row is the opaque grouped-row surface in every theme and mode', () => {
  assert.equal(tokens.themes.forest.light.background.row, '#EBF1E0');
  assert.equal(tokens.themes.forest.dark.background.row, '#27301B');
  const all = { default: tokens.colors, ...tokens.themes };
  for (const [name, modes] of Object.entries(all)) {
    assert.equal(modes.light.background.row, modes.light.background.accent200, `${name} light`);
    assert.equal(modes.dark.background.row, modes.dark.background.accent100, `${name} dark`);
  }
});

test('forest overrides and derived keys follow forest groups', () => {
  const f = tokens.themes.forest;
  assert.equal(f.light.text.primary, '#1C2213');
  assert.equal(f.light.text.secondary, '#515E3C');
  assert.equal(f.light.text.disabled, '#8A9670');
  assert.deepEqual(f.light.accent, { main: '#3A5018', dark: '#2F4213', light: '#4F6B28', contrast: '#E7ECDA' });
  assert.deepEqual(f.light.secondary, { main: '#5D6849', dark: '#3B4628', light: '#6E7A5A', contrast: '#FFFFFF' });
  assert.deepEqual(
    { ...f.light.background },
    { default: '#D9E5C7', accent100: '#E2ECD4', accent200: '#EBF1E0', accent300: '#F4F7EC', elevated: '#D9E5C7', overlay: '#F4F7EC', panel: '#E2ECD4', row: '#EBF1E0', paper: '#FFFFFF' }
  );
  assert.equal(f.dark.text.primary, '#D9E5C7');
  assert.equal(f.dark.text.secondary, '#9DAA85');
  assert.equal(f.dark.text.disabled, '#6D7956');
  assert.deepEqual(f.dark.accent, { main: '#B9D283', dark: '#A3BE6B', light: '#CFE3A3', contrast: '#1C2213' });
  assert.deepEqual(f.dark.secondary, { main: '#5D6849', dark: '#3B4628', light: '#6E7A5A', contrast: '#FFFFFF' });
  assert.deepEqual(
    { ...f.dark.background },
    { default: '#1C2213', accent100: '#27301B', accent200: '#364228', accent300: '#424F34', elevated: '#27301B', overlay: '#27301B', panel: '#27301B', row: '#27301B', paper: '#FFFFFF' }
  );
  assert.equal(f.dark.error.text, f.dark.error.light);
  assert.equal(f.light.success.fill, f.light.success.dark);
  assert.equal(f.dark.primary.contrast, '#000000');
  assert.equal(f.light.info.text, '#0068A3');
  assert.equal(f.light.info.textHover, '#0068A3');
});

test('non-color groups', () => {
  assert.deepEqual(tokens.radius, { inline: '2px', control: '8px', container: '12px', full: '9999px' });
  assert.deepEqual(tokens.shadow, { overlay: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' });
  assert.deepEqual(tokens.zIndex, { overlay: '50', tooltip: '1000' });
  assert.deepEqual(tokens.motion.duration, { fast: '150ms', slide: '200ms', pop: '220ms', section: '600ms' });
  assert.deepEqual(tokens.motion.easing, {
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    emphasized: 'cubic-bezier(0.16, 1, 0.3, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    section: 'cubic-bezier(0.625, 0.05, 0, 1)',
  });
});

test('tooltip tokens are inverted surfaces derived from the opposite mode of the same theme', () => {
  assert.equal(tokens.colors.light.misc.tooltipBg, '#4F4F4F');
  assert.equal(tokens.colors.light.misc.tooltipText.toUpperCase(), '#EEEEEE');
  assert.equal(tokens.colors.dark.misc.tooltipBg, '#FFFFFF');
  assert.equal(tokens.colors.dark.misc.tooltipText, '#000000');
  assert.equal(tokens.themes.forest.light.misc.tooltipBg, '#424F34');
  assert.equal(tokens.themes.forest.light.misc.tooltipText, '#D9E5C7');
  assert.equal(tokens.themes.forest.dark.misc.tooltipBg, '#F4F7EC');
  assert.equal(tokens.themes.forest.dark.misc.tooltipText, '#1C2213');
});

test('native type roles cover every typography style', () => {
  const { typeRoles } = require('../../native/mapping.js');
  const styles = Object.keys(tokens.typography).filter(
    (k) => !['family', 'monoFamily', 'alignments'].includes(k),
  );
  assert.deepEqual(Object.keys(typeRoles).sort(), styles.sort());
});

test('native mapping has exactly one row per component file', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { components } = require('../../native/mapping.js');
  const files = fs.readdirSync(path.join(__dirname, '../../components'))
    // Not components: class strings, and the icon lookup the components share
    .filter((f) => f.endsWith('.tsx') && !['sharedStyles.tsx', 'slidingIndicator.tsx', 'iconSlot.tsx', 'namedIcon.tsx'].includes(f))
    .map((f) => f.replace(/\.tsx$/, ''));
  assert.deepEqual((components || []).map((r) => r.ods).sort(), files.sort());
  for (const r of components) {
    assert.ok(r.swiftui && r.compose, r.ods);
  }
});

test('the four parts rows no longer say planned for SwiftUI', () => {
  const { components } = require('../../native/mapping.js');
  const row = (ods) => components.find((r) => r.ods === ods);
  assert.match(row('alert').swiftui, /`ODSBanner`/);
  assert.match(row('tag').swiftui, /`ODSTag`/);
  assert.match(row('userImage').swiftui, /`ODSAvatar`/);
  assert.match(row('emptyBox').swiftui, /`ContentUnavailableView`/);
  for (const ods of ['alert', 'tag', 'userImage', 'emptyBox']) assert.doesNotMatch(row(ods).swiftui, /planned/);
});

test('no row of the native mapping says planned any more', () => {
  const { components } = require('../../native/mapping.js');
  for (const r of components) {
    assert.doesNotMatch(`${r.swiftui} ${r.compose} ${r.note || ''}`, /planned/i, r.ods);
  }
  const row = (ods) => components.find((r) => r.ods === ods);
  assert.match(row('alert').compose, /`OdsBanner`/);
  assert.match(row('tag').compose, /`OdsTag`/);
  assert.match(row('userImage').compose, /`OdsAvatar`/);
  assert.match(row('emptyBox').compose, /`OdsEmptyState`/);
});

const NEUTRALS = [
  'misc.divider', 'action.hover', 'action.selected', 'actionOutlinedBorder.enabled',
  'actionOutlinedBorder.hovered', 'actionOutlinedBorder.selected', 'actionOutlinedBorder.disabled',
  'primary.main', 'primary.dark', 'primary.light',
];
const at = (set, role) => { const [g, k] = role.split('.'); return set[g][k]; };

test('brand themes tint every neutral, and none is fainter on the page than the gray it replaces', () => {
  const { contrastRatio, parseHex } = require('./color');
  for (const [name, modes] of Object.entries(tokens.themes)) {
    for (const mode of ['light', 'dark']) {
      const page = modes[mode].background.default;
      for (const role of NEUTRALS) {
        const hex = at(modes[mode], role);
        const gray = at(tokens.colors[mode], role);
        const [r, g, b] = parseHex(hex);
        assert.ok(!(r === g && g === b), `${name} ${mode} ${role} is still gray: ${hex}`);
        const ratio = contrastRatio(hex, page);
        // One step of an 8-bit channel moves the ratio by a few hundredths, more at the ends of the scale.
        const least = contrastRatio(gray, tokens.colors[mode].background.default);
        assert.ok(ratio > least * 0.98, `${name} ${mode} ${role}: ${ratio} is under default's ${least}`);
        if (!role.startsWith('primary.')) {
          const before = contrastRatio(gray, page);
          assert.ok(ratio > before * 0.98, `${name} ${mode} ${role}: ${ratio} is under the gray's ${before}`);
        }
      }
    }
  }
});

test('in light mode a selected item is darker than the primary button in every theme', () => {
  const { contrastRatio } = require('./color');
  for (const [name, { light }] of Object.entries({ default: tokens.colors, ...tokens.themes })) {
    const onPage = (hex) => contrastRatio(hex, light.background.default);
    assert.ok(onPage(light.primary.dark) > onPage(light.accent.main) * 1.4, name);
  }
});

test('a primary button keeps its label readable while hovered', () => {
  const { contrastRatio } = require('./color');
  for (const [name, modes] of Object.entries(tokens.themes)) {
    for (const mode of ['light', 'dark']) {
      const { accent } = modes[mode];
      assert.ok(contrastRatio(accent.contrast, accent.dark) >= 4.5, `${name} ${mode}`);
    }
  }
});

test('the default theme keeps its gray neutrals', () => {
  assert.equal(tokens.colors.light.misc.divider, '#D1D1D1');
  assert.equal(tokens.colors.dark.misc.divider, '#404040');
  assert.equal(tokens.colors.light.actionOutlinedBorder.enabled, '#888888');
  assert.equal(tokens.colors.light.action.hover, '#F3F3F3');
  assert.equal(tokens.colors.light.primary.dark, '#333333');
  assert.equal(tokens.colors.dark.primary.dark, '#DFDFDF');
});
