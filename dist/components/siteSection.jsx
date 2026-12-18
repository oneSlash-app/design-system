'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import useReducedMotion from './useReducedMotion';
// A layout effect does not run on the server and warns there
var useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
var width = 'mx-auto w-full max-w-page-wide px-xlarge py-section md:px-xxlarge';
// The same without the section space above and below
var widthTight = 'mx-auto w-full max-w-page-wide px-xlarge md:px-xxlarge';
// Clips the glow without breaking `position: sticky` in the content (overflow-hidden would)
var glowHost = 'relative isolate overflow-clip';
// Only a child the effect has claimed (data-reveal-pending) is hidden, so one that mounts later is always visible.
// The hiding applies on screen only: a printed page shows everything.
var hide = '[@media_screen]:[&_[data-reveal-pending]]:opacity-0 [@media_screen]:[&_[data-reveal-pending]]:translate-y-[18px]';
var reveal = "[&_[data-reveal]]:transition-[opacity,transform,translate] [&_[data-reveal]]:duration-[var(--os-duration-section)] [&_[data-reveal]]:ease-section [&_[data-reveal]]:[transition-delay:calc(var(--os-reveal-i,0)*80ms)] ".concat(hide);
// toneTurn: the section's own background, and its colors ease when it turns. Behind motion-safe, so reduced motion turns at once
var turn = 'bg-background-default text-fg-primary motion-safe:transition-[background-color,color] motion-safe:duration-[var(--os-duration-section)] motion-safe:ease-section';
// The section is turned while its top is at or above this share of the window height from the window top
var TURN_LINE = 0.25;
// fadeUnderHeader: a scroll-driven fade on each child of the content, by its bottom edge. Longhand properties only: the
// animation shorthand would reset animation-timeline. Without view() timelines the keyframe would run on load, so it is guarded.
// The range is set as start and end: Tailwind v3 breaks a second calc() in one animation-range value
// ("exit - crossing"). Written out in full so Tailwind finds each class
var fade = [
    'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-name:os-fade-under-header]',
    'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-timing-function:ease-in]',
    'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-fill-mode:forwards]',
    'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-duration:auto]',
    'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-timeline:view()]',
    'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-range-start:exit-crossing_calc(100%_-_160px)]',
    'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-range-end:exit-crossing_calc(100%_-_60px)]',
].join(' ');
// A child counts as in view at 15% of it, or 15% of the window when it is taller than the window allows for that
var SHOWN = 0.15;
// A callback fires only when a ratio crosses one of these. A child far taller than the window needs a ratio under
// 15% to cover 15% of the window, so the ladder has small steps too
var STEPS = [0, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, SHOWN];
var inView = function (visible, height, windowHeight) {
    return height > 0 && (visible / height >= SHOWN || visible >= SHOWN * windowHeight);
};
// The glow stays inside the section and fades out at its top and bottom edges, so overflow-clip never shows a hard line
var SoftGlow = function () { return (<div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-72 w-[min(60rem,100%)] rounded-full bg-[radial-gradient(closest-side,rgb(var(--os-color-accent-main)/0.25),transparent)] blur-3xl [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_60%,transparent)] [animation:os-glow-drift_24s_ease-in-out_infinite_alternate] motion-reduce:[animation:none]"/>); };
var Rings = function () { return (<div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
    <div className="relative size-[56rem] shrink-0 [animation:os-rings-turn_120s_linear_infinite] motion-reduce:[animation:none]">
      <div className="absolute inset-0 rounded-full border border-dashed border-misc-divider"/>
      <div className="absolute inset-[12%] rounded-full border border-dashed border-misc-divider"/>
      <div className="absolute inset-[26%] rounded-full border border-dashed border-misc-divider"/>
    </div>
  </div>); };
export default function SiteSection(_a) {
    var _b = _a.frame, frame = _b === void 0 ? 'open' : _b, _c = _a.tone, tone = _c === void 0 ? 'page' : _c, _d = _a.glow, glow = _d === void 0 ? 'none' : _d, revealOn = _a.reveal, underHeader = _a.underHeader, _e = _a.spacing, spacing = _e === void 0 ? 'section' : _e, toneTurn = _a.toneTurn, fadeUnderHeader = _a.fadeUnderHeader, id = _a.id, labelledBy = _a["aria-labelledby"], children = _a.children;
    var ref = useRef(null);
    var reduced = useReducedMotion();
    var armReveal = !!revealOn && !reduced;
    // Claim each [data-reveal] child that is not in view yet: hide it (data-reveal-pending) and show it, with a delay by its
    // place in the batch, when it comes into view. A child already in view is shown at once, never hidden, so nothing
    // blinks above the fold. A child that mounts later is not claimed and stays visible. A layout effect arms before
    // the first paint. The server markup hides nothing.
    useIsomorphicLayoutEffect(function () {
        var section = ref.current;
        if (!armReveal || !section || typeof IntersectionObserver === 'undefined')
            return;
        // A nested reveal section claims its own children, so this one leaves them
        var items = Array.from(section.querySelectorAll('[data-reveal]')).filter(function (el) { return el.closest('[data-os-reveal-section]') === section; });
        var windowHeight = window.innerHeight;
        var pending = items.filter(function (el) {
            var rect = el.getBoundingClientRect();
            var visible = Math.max(0, Math.min(rect.bottom, windowHeight) - Math.max(rect.top, 0));
            if (inView(visible, rect.height, windowHeight)) {
                el.setAttribute('data-revealed', '');
                return false;
            }
            el.setAttribute('data-reveal-pending', '');
            return true;
        });
        var observer = new IntersectionObserver(function (entries) {
            var batch = 0;
            entries.forEach(function (entry) {
                var _a, _b;
                var height = (_b = (_a = entry.rootBounds) === null || _a === void 0 ? void 0 : _a.height) !== null && _b !== void 0 ? _b : window.innerHeight;
                if (!entry.isIntersecting || !inView(entry.intersectionRect.height, entry.boundingClientRect.height, height))
                    return;
                var el = entry.target;
                el.style.setProperty('--os-reveal-i', String(Math.min(batch++, 5)));
                el.setAttribute('data-revealed', '');
                el.removeAttribute('data-reveal-pending');
                observer.unobserve(el);
            });
        }, { threshold: STEPS });
        section.setAttribute('data-reveal-armed', '');
        pending.forEach(function (el) { return observer.observe(el); });
        return function () {
            observer.disconnect();
            section.removeAttribute('data-reveal-armed');
            items.forEach(function (el) {
                el.style.removeProperty('--os-reveal-i');
                el.removeAttribute('data-revealed');
                el.removeAttribute('data-reveal-pending');
            });
        };
    }, [armReveal]);
    // An inverse section is dark already
    var turns = !!toneTurn && tone !== 'inverse';
    // null until the first measure, so the server markup is the page tone and the first measure always sends the event
    var _f = useState(null), turned = _f[0], setTurned = _f[1];
    // The tone comes from where the section is, read on mount, on scroll (once a frame) and on resize, so a jump scroll
    // lands on the right tone
    useEffect(function () {
        var section = ref.current;
        if (!turns || !section)
            return;
        var frame = 0;
        var measure = function () {
            frame = 0;
            setTurned(section.getBoundingClientRect().top <= window.innerHeight * TURN_LINE);
        };
        var schedule = function () {
            if (!frame)
                frame = requestAnimationFrame(measure);
        };
        measure();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        return function () {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            setTurned(null);
        };
    }, [turns]);
    // Sent after the class is on the page, so a header that reads the tone under it sees the new one
    useEffect(function () {
        if (turned === null)
            return;
        window.dispatchEvent(new CustomEvent('os-tone-change', { detail: { tone: turned ? 'dark' : 'page' } }));
    }, [turned]);
    var glowLayer = glow === 'soft' ? <SoftGlow /> : glow === 'rings' ? <Rings /> : null;
    // In a panel the glow lives inside the panel, or the panel color would cover it
    var onSection = frame !== 'panel' && glow !== 'none';
    var tight = spacing === 'none';
    // Under the header the content starts below the bar: the section space plus the bar, or the bar alone without the space
    var headerPad = tight ? ' pt-[var(--os-header-offset,0px)]' : ' pt-[calc(var(--os-spacing-section)+var(--os-header-offset,0px))]';
    var sectionClasses = [
        frame === 'panel' ? 'px-2' : '',
        tone === 'inverse' ? 'dark bg-background-default text-fg-primary' : '',
        turns ? turn : '',
        turns && turned ? 'dark' : '',
        onSection ? glowHost : '',
        revealOn ? reveal : '',
        underHeader ? 'mt-[calc(-1*var(--os-header-offset,0px))]' : '',
        // Without the section space a panel keeps its 8px inset above and below too, which a window Hero takes off its height
        tight ? (frame === 'panel' ? 'py-2 [--os-hero-inset:1rem]' : '[--os-hero-inset:0px]') : '',
    ]
        .filter(Boolean)
        .join(' ');
    // Content sits above the glow
    var inner = (<div className={"".concat(tight ? widthTight : width).concat(underHeader ? headerPad : '').concat(glow !== 'none' ? ' relative' : '').concat(frame === 'rails' ? ' border-x border-misc-divider border-t' : '').concat(fadeUnderHeader ? " ".concat(fade) : '')}>
      {children}
    </div>);
    return (<section id={id} aria-labelledby={labelledBy} ref={ref} className={sectionClasses || undefined} data-os-reveal-section={revealOn ? '' : undefined}>
      {onSection && glowLayer}
      {frame === 'panel' ? (<div className={"rounded-container bg-background-panel ".concat(glow !== 'none' ? glowHost : '')}>
          {glowLayer}
          {inner}
        </div>) : (inner)}
    </section>);
}
export { SiteSection };
