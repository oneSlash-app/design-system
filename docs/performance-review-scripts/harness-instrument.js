// Counts what a page holds on to: listeners on global targets, timers, frames and observers.
(() => {
  const L = (window.__live = { listeners: new Map(), intervals: new Map(), timeouts: new Map(), observers: new Set(), raf: 0, rafLog: [] });
  const isGlobal = (t) => t === window || t === document || t === document.body || t === document.documentElement || (window.MediaQueryList && t instanceof MediaQueryList) || t === window.visualViewport;
  const name = (t) => (t === window ? 'window' : t === document ? 'document' : t === document.body ? 'body' : t === document.documentElement ? 'html' : t === window.visualViewport ? 'visualViewport' : 'mediaQuery');
  const add = EventTarget.prototype.addEventListener, remove = EventTarget.prototype.removeEventListener;
  const keyOf = (type, fn, o) => `${type}|${typeof o === 'boolean' ? o : !!(o && o.capture)}`;
  EventTarget.prototype.addEventListener = function (type, fn, o) {
    if (isGlobal(this) && fn) { const m = L.listeners.get(this) || L.listeners.set(this, new Map()).get(this); const k = keyOf(type, fn, o); const s = m.get(k) || m.set(k, new Map()).get(k); if (!s.has(fn)) s.set(fn, { target: name(this), type, once: !!(o && o.once), stack: new Error().stack.split('\n').slice(2, 5).join(' < ') }); }
    return add.call(this, type, fn, o);
  };
  EventTarget.prototype.removeEventListener = function (type, fn, o) { if (isGlobal(this)) L.listeners.get(this)?.get(keyOf(type, fn, o))?.delete(fn); return remove.call(this, type, fn, o); };
  if (window.MediaQueryList && MediaQueryList.prototype.addListener) { const al = MediaQueryList.prototype.addListener, rl = MediaQueryList.prototype.removeListener; MediaQueryList.prototype.addListener = function (fn) { this.addEventListener('change', fn); }; MediaQueryList.prototype.removeListener = function (fn) { this.removeEventListener('change', fn); }; }
  const si = window.setInterval, ci = window.clearInterval, st = window.setTimeout, ct = window.clearTimeout;
  window.setInterval = (fn, ms, ...a) => { const id = si(fn, ms, ...a); L.intervals.set(id, { ms, stack: new Error().stack.split('\n').slice(2, 5).join(' < ') }); return id; };
  window.clearInterval = (id) => { L.intervals.delete(id); return ci(id); };
  window.setTimeout = (fn, ms, ...a) => { const id = st((...b) => { L.timeouts.delete(id); return typeof fn === 'function' ? fn(...b) : undefined; }, ms, ...a); L.timeouts.set(id, { ms, stack: new Error().stack.split('\n').slice(2, 5).join(' < ') }); return id; };
  window.clearTimeout = (id) => { L.timeouts.delete(id); return ct(id); };
  const raf = window.requestAnimationFrame; window.requestAnimationFrame = (fn) => { L.raf++; if (L.rafTrace) L.rafLog.push(new Error().stack.split('\n').slice(2, 5).join(' < ')); return raf(fn); };
  for (const n of ['ResizeObserver', 'IntersectionObserver', 'MutationObserver']) { const O = window[n]; if (!O) continue; window[n] = class extends O { constructor(...a) { super(...a); this.__kind = n; this.__stack = new Error().stack.split('\n').slice(2, 5).join(' < '); } observe(...a) { L.observers.add(this); return super.observe(...a); } disconnect() { L.observers.delete(this); return super.disconnect(); } unobserve(...a) { this.__un = (this.__un || 0) + 1; return super.unobserve(...a); } }; }
  window.__snapshot = () => { const ls = []; L.listeners.forEach((m) => m.forEach((s) => s.forEach((v, fn) => ls.push([fn, v])))); return { ls: new Map(ls), intervals: new Map(L.intervals), timeouts: new Map(L.timeouts), observers: new Set(L.observers), raf: L.raf }; };
  window.__diff = (a, b) => ({ listeners: [...b.ls].filter(([fn, v]) => !a.ls.has(fn) && !v.once).map(([, v]) => `${v.target}:${v.type} @ ${v.stack}`), intervals: [...b.intervals].filter(([id]) => !a.intervals.has(id)).map(([, v]) => `${v.ms}ms @ ${v.stack}`), timeouts: [...b.timeouts].filter(([id]) => !a.timeouts.has(id)).map(([, v]) => `${v.ms}ms @ ${v.stack}`), observers: [...b.observers].filter((o) => !a.observers.has(o)).map((o) => `${o.__kind} @ ${o.__stack}`) });
})();
