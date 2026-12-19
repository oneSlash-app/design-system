// The spring and the drag behind every held part, run without a browser: a fake window with hand-turned frames and events.
const { test, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { dist } = require('./compile-dist');
const { sampleSpring } = require('./tokens/spring');
const tokens = require('../designTokens.js');

const { SPRINGS, springAt, runSpring } = require(path.join(dist, 'internal', 'spring.js'));
const { drag } = require(path.join(dist, 'internal', 'drag.js'));

let reduced, frames, now;
const before = { window: globalThis.window, raf: globalThis.requestAnimationFrame, caf: globalThis.cancelAnimationFrame };
beforeEach(() => {
  reduced = false;
  frames = new Map();
  now = 1000;
  globalThis.window = Object.assign(new EventTarget(), { innerWidth: 800, matchMedia: () => ({ matches: reduced }) });
  globalThis.requestAnimationFrame = (fn) => {
    const id = now + frames.size + 1;
    frames.set(id, fn);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => frames.delete(id);
});
after(() => {
  globalThis.window = before.window;
  globalThis.requestAnimationFrame = before.raf;
  globalThis.cancelAnimationFrame = before.caf;
});
const tick = (ms = 16) => {
  const due = [...frames.values()];
  frames.clear();
  for (const fn of due) fn(now);
  now += ms;
};

test('the springs are the tokens', () => {
  assert.deepEqual(SPRINGS, tokens.motion.spring);
});

test('a spring from rest is the CSS easing', () => {
  for (const name of Object.keys(SPRINGS)) {
    const { easing, duration } = sampleSpring(SPRINGS[name]);
    const points = easing.slice('linear('.length, -1).split(',').map(Number);
    for (const i of [1, 4, 12, 25]) {
      const [x] = springAt(1, 0, name, ((parseInt(duration, 10) / 1000) * i) / (points.length - 1));
      assert.ok(Math.abs(1 - x - points[i]) < 0.005, `${name} at point ${i}`);
    }
  }
});

test('the speed is how fast the place changes', () => {
  const step = 1e-5;
  const [a, v] = springAt(40, -300, 'sheet', 0.05);
  const [b] = springAt(40, -300, 'sheet', 0.05 + step);
  assert.ok(Math.abs((b - a) / step - v) < 1);
});

test('a run lands exactly on its stop and ends once', () => {
  const seen = [];
  let ends = 0;
  runSpring({ from: [0, 5], to: [100, -5], spring: 'settle', onFrame: (v) => seen.push(v), onEnd: () => ends++ });
  for (let i = 0; i < 200; i++) tick();
  assert.deepEqual(seen[0], [0, 5]);
  assert.deepEqual(seen.at(-1), [100, -5]);
  assert.equal(ends, 1);
  assert.equal(frames.size, 0);
});

test('a caught run goes on from its place and speed', () => {
  let at, speed;
  const onFrame = (v, s) => ([at, speed] = [v, s]);
  const first = runSpring({ from: [0], to: [100], spring: 'sheet', onFrame });
  for (let i = 0; i < 6; i++) tick();
  first.stop();
  const caught = at[0];
  assert.ok(caught > 5 && caught < 95 && speed[0] > 0);
  tick();
  assert.equal(at[0], caught);
  runSpring({ from: at, velocity: speed, to: [0], spring: 'sheet', onFrame });
  tick();
  tick();
  assert.ok(at[0] > caught, 'it still goes the way it went');
});

test('a run stopped from its own frame stays stopped', () => {
  let count = 0;
  const run = runSpring({ from: [0], to: [100], spring: 'sheet', onFrame: () => { if (++count === 2) run.stop(); } });
  for (let i = 0; i < 5; i++) tick();
  assert.equal(count, 2);
});

test('reduced motion lands at once', () => {
  reduced = true;
  const seen = [];
  let ended = false;
  runSpring({ from: [0], to: [9], spring: 'press', onFrame: (v) => seen.push(v), onEnd: () => { ended = true; } });
  assert.deepEqual(seen, [[9]]);
  assert.ok(ended);
  assert.equal(frames.size, 0);
});

// A drag on a fake element. The events go to the element for the press and to the window after it.
const fakeDrag = (options = {}) => {
  const el = new EventTarget();
  el.contains = () => true;
  const log = [];
  const off = drag(el, {
    axis: 'x',
    onStart: () => log.push(['start']),
    onMove: (d, v) => log.push(['move', d, Math.round(v)]),
    onEnd: (d, v, c) => log.push(['end', d, Math.round(v), c]),
    ...options,
  });
  const send = (target, type, x, y, time, rest = {}) => {
    const e = new Event(type, { cancelable: true });
    Object.defineProperties(e, Object.fromEntries(
      Object.entries({ clientX: x, clientY: y, timeStamp: time, pointerId: 1, button: 0, pointerType: 'mouse', ...rest }).map(([k, value]) => [k, { value }]),
    ));
    target.dispatchEvent(e);
    return e;
  };
  return {
    log,
    off,
    down: (x, y, rest) => send(el, 'pointerdown', x, y, 0, rest),
    move: (x, y, time) => send(window, 'pointermove', x, y, time),
    up: (x, y, time) => send(window, 'pointerup', x, y, time),
    cancel: (time) => send(window, 'pointercancel', 0, 0, time),
    click: (detail) => send(window, 'click', 0, 0, 0, { detail }),
  };
};

test('a press that moves under 6px is not a drag, and its click passes', () => {
  const d = fakeDrag();
  d.down(100, 100);
  d.move(105, 100, 10);
  d.up(105, 100, 20);
  assert.deepEqual(d.log, []);
  assert.equal(d.click(1).defaultPrevented, false);
  d.off();
});

test('a drag reports where it is from where it took hold, and its speed', () => {
  const d = fakeDrag();
  d.down(100, 100);
  d.move(110, 100, 10);
  d.move(130, 102, 60);
  d.up(130, 102, 60);
  assert.deepEqual(d.log, [['start'], ['move', 20, 500], ['end', 20, 500, false]]);
  d.off();
});

test('a flick that arrives in one move has a speed', () => {
  const d = fakeDrag();
  d.down(100, 100);
  d.move(118, 100, 20);
  d.up(118, 100, 20);
  assert.deepEqual(d.log, [['start'], ['end', 0, 900, false]]);
  d.off();
});

test('when the browser starts its own drag, this one is cancelled', () => {
  const d = fakeDrag();
  d.down(100, 100);
  d.move(110, 100, 10);
  window.dispatchEvent(new Event('dragstart'));
  d.move(150, 100, 20);
  d.up(150, 100, 30);
  assert.deepEqual(d.log, [['start'], ['end', 0, 0, true]]);
  d.off();
});

test('holding still before letting go leaves no speed', () => {
  const d = fakeDrag();
  d.down(100, 100);
  d.move(110, 100, 10);
  d.move(160, 100, 60);
  d.up(160, 100, 400);
  assert.deepEqual(d.log.at(-1), ['end', 50, 0, false]);
  d.off();
});

test('a move that goes the other way first is left to the page', () => {
  const d = fakeDrag();
  d.down(100, 100);
  d.move(103, 112, 10);
  d.move(160, 112, 30);
  d.up(160, 112, 40);
  assert.deepEqual(d.log, []);
  d.off();
});

test('a cancelled drag says so and has no speed', () => {
  const d = fakeDrag();
  d.down(100, 100);
  d.move(110, 100, 10);
  d.move(150, 100, 30);
  d.cancel(40);
  assert.deepEqual(d.log.at(-1), ['end', 40, 0, true]);
  d.off();
});

test('the click after a drag is stopped once; a click from a key is not', () => {
  const d = fakeDrag();
  d.down(100, 100);
  d.move(110, 100, 10);
  d.up(110, 100, 20);
  assert.equal(d.click(0).defaultPrevented, false);
  assert.equal(d.click(1).defaultPrevented, true);
  assert.equal(d.click(1).defaultPrevented, false);
  d.off();
});

test("a sideways touch at the window's side is left to the phone", () => {
  for (const x of [10, 790]) {
    const d = fakeDrag();
    d.down(x, 100, { pointerType: 'touch' });
    d.move(x > 400 ? x - 60 : x + 60, 100, 10);
    assert.deepEqual(d.log, []);
    d.off();
  }
});

test("a small control can be dragged at the window's side", () => {
  const d = fakeDrag({ atEdge: true });
  d.down(10, 100, { pointerType: 'touch' });
  d.move(30, 100, 10);
  assert.deepEqual(d.log, [['start']]);
  d.off();
});

test('a press that may not start, another button and a removed listener do nothing', () => {
  const no = fakeDrag({ canStart: () => false });
  no.down(100, 100);
  no.move(150, 100, 10);
  const right = fakeDrag();
  right.down(100, 100, { button: 2 });
  right.move(150, 100, 10);
  const gone = fakeDrag();
  gone.down(100, 100);
  gone.off();
  gone.move(150, 100, 10);
  assert.deepEqual([no.log, right.log, gone.log], [[], [], []]);
  no.off();
  right.off();
});

test("the browser's own drag ends a drag, unless the row it started in refused it", () => {
  const d = fakeDrag();
  d.down(100, 100);
  d.move(120, 100, 10);
  d.move(140, 100, 20);
  const refused = new Event('dragstart', { cancelable: true });
  refused.preventDefault();
  window.dispatchEvent(refused);
  assert.equal(d.log.some(([type]) => type === 'end'), false);
  window.dispatchEvent(new Event('dragstart', { cancelable: true }));
  assert.equal(d.log.filter(([type]) => type === 'end').length, 1);
  d.off();
});

const { mover } = require(path.join(dist, 'internal', 'mover.js'));

test('a mover keeps its place and speed when it is sent elsewhere on its way', () => {
  const seen = [];
  const m = mover((at) => seen.push(at));
  m.put(100);
  m.go(0, 'slide');
  for (let i = 0; i < 6; i++) tick();
  const { at, speed } = m;
  assert.ok(at > 0 && at < 100 && speed < 0);
  let ends = 0;
  m.go(100, 'slide', { onEnd: () => { ends += 1; } });
  tick();
  tick(1);
  assert.ok(Math.abs(seen.at(-1) - at) < 12, 'no jump');
  for (let i = 0; i < 90; i++) tick();
  assert.deepEqual([m.at, m.speed, m.moving, ends], [100, 0, false, 1]);
});

test('a mover that leaves ends as it reaches its stop, and under reduced motion at once', () => {
  let ends = 0;
  const m = mover(() => {});
  m.go(300, 'sheet', { velocity: 4000, past: true, onEnd: () => { ends += 1; } });
  for (let i = 0; i < 12; i++) tick();
  assert.deepEqual([m.at, ends], [300, 1]);
  reduced = true;
  m.go(0, 'sheet', { onEnd: () => { ends += 1; } });
  assert.deepEqual([m.at, m.moving, ends, frames.size], [0, false, 2, 0]);
});
