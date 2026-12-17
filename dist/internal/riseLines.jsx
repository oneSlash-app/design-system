'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import useReducedMotion from '../components/useReducedMotion';
// A layout effect does not run on the server and warns there
var useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
// Only a line the effect has claimed (data-rise-pending) is pushed down, so the server markup hides nothing.
// The hiding applies on screen only: a printed page shows every line.
var line = 'block transition-[transform,translate] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none [@media_screen]:[&[data-rise-pending]]:translate-y-full';
/**
 * The lines of a heading. With `motion="rise"` and several lines, each line rises out of a clip when the heading scrolls into view.
 * Renders inline content to sit inside the heading. Shared by `Hero` and `SectionIntro`, not public.
 */
export function RiseLines(_a) {
    var lines = _a.lines, motion = _a.motion;
    var list = typeof lines === 'string' ? [lines] : lines;
    var rise = motion === 'rise' && typeof lines !== 'string';
    var reduced = useReducedMotion();
    var armed = rise && !reduced;
    var inner = useRef([]);
    var key = list.join('\n');
    // Claim every line (hide it), then show them one after another when the heading is 15% in view. A heading already in
    // view rises on the first callback, so it always moves. A layout effect arms before the first paint.
    useIsomorphicLayoutEffect(function () {
        var _a;
        var els = inner.current.slice(0, list.length).filter(function (el) { return !!el; });
        var first = (_a = els[0]) === null || _a === void 0 ? void 0 : _a.parentElement;
        if (!armed || !first || typeof IntersectionObserver === 'undefined')
            return;
        els.forEach(function (el) { return el.setAttribute('data-rise-pending', ''); });
        var observer = new IntersectionObserver(function (entries) {
            if (!entries.some(function (entry) { return entry.isIntersecting; }))
                return;
            els.forEach(function (el, i) {
                el.style.transitionDelay = "".concat(Math.min(i, 5) * 80, "ms");
                el.removeAttribute('data-rise-pending');
            });
            observer.disconnect();
        }, { threshold: 0.15 });
        observer.observe(first);
        return function () {
            observer.disconnect();
            els.forEach(function (el) {
                el.style.removeProperty('transition-delay');
                el.removeAttribute('data-rise-pending');
            });
        };
    }, [armed, key]);
    if (!rise) {
        return (<>
        {list.map(function (text, i) { return (<React.Fragment key={i}>
            {i > 0 && <br />}
            {text}
          </React.Fragment>); })}
      </>);
    }
    return (<>
      {list.map(function (text, i) { return (<React.Fragment key={i}>
          {i > 0 && ' '}
          <span className="block overflow-clip">
            <span ref={function (el) {
                inner.current[i] = el;
            }} className={line}>
              {text}
            </span>
          </span>
        </React.Fragment>); })}
    </>);
}
