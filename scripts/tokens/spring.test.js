const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sampleSpring } = require('./spring');
const { emitTokensCss } = require('./emit-tokens-css');
const { emitDtcg } = require('./emit-dtcg');
const { validateTokens } = require('./validate');
const tokens = require('../../designTokens.js');

const springs = tokens.motion.spring;
const points = (easing) => easing.slice('linear('.length, -1).split(',').map(Number);

test('the seven springs the owner picked', () => {
  assert.deepEqual(springs, {
    press: { stiffness: 420, damping: 17 },
    switch: { stiffness: 520, damping: 30 },
    settle: { stiffness: 380, damping: 27 },
    sheet: { stiffness: 260, damping: 26 },
    slide: { stiffness: 420, damping: 39 },
    zoom: { stiffness: 900, damping: 57 },
    open: { stiffness: 2200, damping: 84 },
  });
});

test('every easing starts at 0 and ends at 1', () => {
  for (const [name, spring] of Object.entries(springs)) {
    const { easing, duration } = sampleSpring(spring);
    assert.match(duration, /^\d+ms$/, name);
    assert.equal(points(easing)[0], 0, name);
    assert.equal(points(easing).at(-1), 1, name);
  }
});

test('what a person opens is 95% there in 150ms and does not bounce', () => {
  for (const name of ['open', 'zoom']) {
    const { easing, duration } = sampleSpring(springs[name]);
    const p = points(easing);
    const at = Math.min((150 / parseInt(duration, 10)) * (p.length - 1), p.length - 1);
    const [low, high] = [p[Math.floor(at)], p[Math.ceil(at)]];
    const place = low + (high - low) * (at % 1);
    assert.ok(place >= 0.95, `${name} is at ${place} by 150ms`);
    assert.ok(Math.max(...p) <= 1.01, `${name} passes its stop`);
  }
});

test('tokens.css has each spring, with a plain easing for a browser without linear()', () => {
  const css = emitTokensCss(tokens);
  const [plain, supports] = css.split('@supports (transition-timing-function: linear(0, 1)) {');
  for (const name of Object.keys(springs)) {
    const { easing, duration } = sampleSpring(springs[name]);
    assert.match(plain, new RegExp(`--os-spring-${name}: var\\(--os-ease-(spring|emphasized)\\);`));
    assert.ok(plain.includes(`--os-spring-${name}-duration: ${duration};`));
    assert.ok(supports.includes(`--os-spring-${name}: ${easing};`));
  }
});

test('tokens.json has the stiffness and damping', () => {
  assert.deepEqual(JSON.parse(emitDtcg(tokens)).spring.open, {
    stiffness: { $type: 'number', $value: 2200 },
    damping: { $type: 'number', $value: 84 },
  });
});

test('validator rejects a spring with a missing number or no swing left', () => {
  const t = structuredClone(tokens);
  delete t.motion.spring.open.damping;
  assert.throws(() => validateTokens(t), /motion\.spring\.open needs a stiffness and a damping/);
  const u = structuredClone(tokens);
  u.motion.spring.open.damping = 94;
  assert.throws(() => validateTokens(u), /motion\.spring\.open: damping must be under/);
});
