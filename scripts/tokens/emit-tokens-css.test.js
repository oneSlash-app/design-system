const { test } = require('node:test');
const assert = require('node:assert/strict');
const { emitTokensCss } = require('./emit-tokens-css');
const tokens = require('../../designTokens.js');

test('tokens.css carries non-color tokens', () => {
  const t = emitTokensCss(tokens);
  for (const line of ['--os-radius-control: 8px;', '--os-z-tooltip: 1000;', '--os-duration-fast: 150ms;',
                      '--os-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);', '--os-shadow-overlay: 0 10px 15px -3px',
                      '--os-spacing-small: 4px;']) {
    assert.ok(t.includes(line), line);
  }
  assert.match(t, /^\/\* Generated from designTokens\.js/);
  assert.match(t, /:root \{/);
  assert.doesNotMatch(t, /font/i);
});

test('tokens.css has the section easing, duration and the five keyframes', () => {
  const css = emitTokensCss(tokens);
  assert.match(css, /--os-ease-section: cubic-bezier\(0\.625, 0\.05, 0, 1\);/);
  assert.match(css, /--os-duration-section: 600ms;/);
  assert.match(css, /@keyframes os-glow-drift \{/);
  assert.match(css, /@keyframes os-rings-turn \{/);
  assert.match(css, /@keyframes os-line-rise \{\s*from \{ transform: translateY\(100%\); \}\s*to \{ transform: translateY\(0\); \}/);
  assert.match(css, /@keyframes os-strip-move \{\s*from \{ transform: translateX\(0\); \}\s*to \{ transform: translateX\(calc\(-1 \* var\(--os-strip-set, 50%\)\)\); \}/);
  assert.match(css, /@keyframes os-fade-under-header \{\s*from \{ filter: none; \}\s*to \{ filter: blur\(8px\) opacity\(0\); \}/);
});
