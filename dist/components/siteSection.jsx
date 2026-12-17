'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import useReducedMotion from './useReducedMotion';
// A layout effect does not run on the server and warns there
var useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
var width = 'mx-auto w-full max-w-page-wide px-xlarge py-section md:px-xxlarge';
// Clips the glow without breaking `position: sticky` in the content (overflow-hidden would)
var glowHost = 'relative isolate overflow-clip';
var reveal = '[&_[data-reveal]]:transition-[opacity,transform,translate] [&_[data-reveal]]:duration-[var(--os-duration-section)] [&_[data-reveal]]:ease-section [&_[data-reveal]]:[transition-delay:calc(var(--os-reveal-i,0)*80ms)] [&[data-reveal-armed]_[data-reveal]:not([data-revealed])]:opacity-0 [&[data-reveal-armed]_[data-reveal]:not([data-revealed])]:translate-y-[18px]';
var SoftGlow = function () { return (<div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-24 mx-auto h-72 w-[min(60rem,100%)] rounded-full bg-[radial-gradient(closest-side,rgb(var(--os-color-accent-main)/0.25),transparent)] blur-3xl [animation:os-glow-drift_24s_ease-in-out_infinite_alternate] motion-reduce:[animation:none]"/>); };
var Rings = function () { return (<div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
    <div className="relative size-[56rem] shrink-0 [animation:os-rings-turn_120s_linear_infinite] motion-reduce:[animation:none]">
      <div className="absolute inset-0 rounded-full border border-dashed border-misc-divider"/>
      <div className="absolute inset-[12%] rounded-full border border-dashed border-misc-divider"/>
      <div className="absolute inset-[26%] rounded-full border border-dashed border-misc-divider"/>
    </div>
  </div>); };
export default function SiteSection(_a) {
    var _b = _a.frame, frame = _b === void 0 ? 'open' : _b, _c = _a.tone, tone = _c === void 0 ? 'page' : _c, _d = _a.glow, glow = _d === void 0 ? 'none' : _d, revealOn = _a.reveal, id = _a.id, labelledBy = _a["aria-labelledby"], children = _a.children;
    var ref = useRef(null);
    var reduced = useReducedMotion();
    var armReveal = !!revealOn && !reduced;
    // Hide the children and show each one as it comes into view. A layout effect arms before the first paint,
    // so a child that starts in view does not flash. The server markup hides nothing.
    useIsomorphicLayoutEffect(function () {
        var section = ref.current;
        if (!armReveal || !section || typeof IntersectionObserver === 'undefined')
            return;
        var items = Array.from(section.querySelectorAll('[data-reveal]'));
        items.forEach(function (el, i) { return el.style.setProperty('--os-reveal-i', String(i)); });
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting)
                    return;
                entry.target.setAttribute('data-revealed', '');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.15 });
        section.setAttribute('data-reveal-armed', '');
        items.forEach(function (el) { return observer.observe(el); });
        return function () {
            observer.disconnect();
            section.removeAttribute('data-reveal-armed');
            items.forEach(function (el) {
                el.style.removeProperty('--os-reveal-i');
                el.removeAttribute('data-revealed');
            });
        };
    }, [armReveal]);
    var glowLayer = glow === 'soft' ? <SoftGlow /> : glow === 'rings' ? <Rings /> : null;
    // In a panel the glow lives inside the panel, or the panel color would cover it
    var onSection = frame !== 'panel' && glow !== 'none';
    var sectionClasses = [
        frame === 'panel' ? 'px-2' : '',
        tone === 'inverse' ? 'dark bg-background-default text-fg-primary' : '',
        onSection ? glowHost : '',
        revealOn ? reveal : '',
    ]
        .filter(Boolean)
        .join(' ');
    // Content sits above the glow
    var inner = (<div className={"".concat(width).concat(glow !== 'none' ? ' relative' : '').concat(frame === 'rails' ? ' border-x border-misc-divider border-t' : '')}>
      {children}
    </div>);
    return (<section id={id} aria-labelledby={labelledBy} ref={ref} className={sectionClasses || undefined}>
      {onSection && glowLayer}
      {frame === 'panel' ? (<div className={"rounded-container bg-background-panel ".concat(glow !== 'none' ? glowHost : '')}>
          {glowLayer}
          {inner}
        </div>) : (inner)}
    </section>);
}
