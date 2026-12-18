'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import useReducedMotion from './useReducedMotion';

export interface SiteSectionProps {
  /** `open` is the page itself. `panel` is a rounded panel 8px from the window edge. `rails` draws a hairline down each side and across the top, and stacked sections share one rail. */
  frame?: 'open' | 'panel' | 'rails';
  /** `inverse` turns the section dark on a light page: it puts the theme's `.dark` class on the section. */
  tone?: 'page' | 'inverse';
  /** A slow glow behind the content, in the theme accent. `soft` drifts. `rings` are three dashed circles that turn. Both stop for a reader who asks for reduced motion. */
  glow?: 'none' | 'soft' | 'rings';
  /** Children marked `data-reveal` fade in one after another when the section scrolls into view. Nothing is hidden without a script or with reduced motion. */
  reveal?: boolean;
  /** The section starts under a sticky `SiteHeader`: it pulls up by the bar's height (`--os-header-offset`) and pads its content down by the same amount, so its background, glow and panel show behind the bar. Make it the first thing under the `SiteHeader`, in a `PageShell` with `sections`. Inside a plain `PageShell` the top padding keeps it below the bar. */
  underHeader?: boolean;
  /** `section` pads the content above and below by the section space. `none` drops that padding, for a `Hero` with `height="window"` that fills the window itself: a panel then keeps an 8px inset on every side, and the section sets `--os-hero-inset` (the panel's inset above and below) for the hero. Default `section`. */
  spacing?: 'section' | 'none';
  /** The section starts in the page tone and turns dark when its top reaches 25% from the window top. It turns back on the way up, and stays dark when it leaves at the top. Each turn sends a window event, `os-tone-change` (`detail.tone` is `dark` or `page`), that a `SiteHeader` with `followTone` reads. The colors ease over the section duration; with reduced motion they change at once. Not on the first section under the header. On a `tone="inverse"` section it does nothing. */
  toneTurn?: boolean;
  /** Each child of the content blurs and fades as its bottom edge rises under the header, from 160px to 60px from the window top, so a tall block stays sharp until its last 160px. CSS only: where the browser lacks scroll-driven animation, or with reduced motion, nothing fades. Not on the first section under the header. */
  fadeUnderHeader?: boolean;
  id?: string;
  'aria-labelledby'?: string;
  children: React.ReactNode;
}

// A layout effect does not run on the server and warns there
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const width = 'mx-auto w-full max-w-page-wide px-xlarge py-section md:px-xxlarge';
// The same without the section space above and below
const widthTight = 'mx-auto w-full max-w-page-wide px-xlarge md:px-xxlarge';
// Clips the glow without breaking `position: sticky` in the content (overflow-hidden would)
const glowHost = 'relative isolate overflow-clip';
// Only a child the effect has claimed (data-reveal-pending) is hidden, so one that mounts later is always visible.
// The hiding applies on screen only: a printed page shows everything.
const hide = '[@media_screen]:[&_[data-reveal-pending]]:opacity-0 [@media_screen]:[&_[data-reveal-pending]]:translate-y-[18px]';
const reveal = `[&_[data-reveal]]:transition-[opacity,transform,translate] [&_[data-reveal]]:duration-[var(--os-duration-section)] [&_[data-reveal]]:ease-section [&_[data-reveal]]:[transition-delay:calc(var(--os-reveal-i,0)*80ms)] ${hide}`;

// toneTurn: the section's own background, and its colors ease when it turns. Behind motion-safe, so reduced motion turns at once
const turn = 'bg-background-default text-fg-primary motion-safe:transition-[background-color,color] motion-safe:duration-[var(--os-duration-section)] motion-safe:ease-section';
// The section is turned while its top is at or above this share of the window height from the window top
const TURN_LINE = 0.25;

// fadeUnderHeader: a scroll-driven fade on each child of the content, by its bottom edge. Longhand properties only: the
// animation shorthand would reset animation-timeline. Without view() timelines the keyframe would run on load, so it is guarded.
// The range is set as start and end: Tailwind v3 breaks a second calc() in one animation-range value
// ("exit - crossing"). Written out in full so Tailwind finds each class
const fade = [
  'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-name:os-fade-under-header]',
  'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-timing-function:ease-in]',
  'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-fill-mode:forwards]',
  'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-duration:auto]',
  'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-timeline:view()]',
  'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-range-start:exit-crossing_calc(100%_-_160px)]',
  'motion-safe:supports-[animation-timeline:view()]:[&>*]:[animation-range-end:exit-crossing_calc(100%_-_60px)]',
].join(' ');

// A child counts as in view at 15% of it, or 15% of the window when it is taller than the window allows for that
const SHOWN = 0.15;
// A callback fires only when a ratio crosses one of these. A child far taller than the window needs a ratio under
// 15% to cover 15% of the window, so the ladder has small steps too
const STEPS = [0, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, SHOWN];
const inView = (visible: number, height: number, windowHeight: number) =>
  height > 0 && (visible / height >= SHOWN || visible >= SHOWN * windowHeight);

// The glow stays inside the section and fades out at its top and bottom edges, so overflow-clip never shows a hard line
const SoftGlow = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-72 w-[min(60rem,100%)] rounded-full bg-[radial-gradient(closest-side,rgb(var(--os-color-accent-main)/0.25),transparent)] blur-3xl [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_60%,transparent)] [animation:os-glow-drift_24s_ease-in-out_infinite_alternate] motion-reduce:[animation:none]"
  />
);

const Rings = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
    <div className="relative size-[56rem] shrink-0 [animation:os-rings-turn_120s_linear_infinite] motion-reduce:[animation:none]">
      <div className="absolute inset-0 rounded-full border border-dashed border-misc-divider" />
      <div className="absolute inset-[12%] rounded-full border border-dashed border-misc-divider" />
      <div className="absolute inset-[26%] rounded-full border border-dashed border-misc-divider" />
    </div>
  </div>
);

export default function SiteSection({
  frame = 'open',
  tone = 'page',
  glow = 'none',
  reveal: revealOn,
  underHeader,
  spacing = 'section',
  toneTurn,
  fadeUnderHeader,
  id,
  'aria-labelledby': labelledBy,
  children,
}: SiteSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const armReveal = !!revealOn && !reduced;

  // Claim each [data-reveal] child that is not in view yet: hide it (data-reveal-pending) and show it, with a delay by its
  // place in the batch, when it comes into view. A child already in view is shown at once, never hidden, so nothing
  // blinks above the fold. A child that mounts later is not claimed and stays visible. A layout effect arms before
  // the first paint. The server markup hides nothing.
  useIsomorphicLayoutEffect(() => {
    const section = ref.current;
    if (!armReveal || !section || typeof IntersectionObserver === 'undefined') return;
    // A nested reveal section claims its own children, so this one leaves them
    const items = Array.from(section.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
      (el) => el.closest('[data-os-reveal-section]') === section,
    );
    const windowHeight = window.innerHeight;
    const pending = items.filter((el) => {
      const rect = el.getBoundingClientRect();
      const visible = Math.max(0, Math.min(rect.bottom, windowHeight) - Math.max(rect.top, 0));
      if (inView(visible, rect.height, windowHeight)) {
        el.setAttribute('data-revealed', '');
        return false;
      }
      el.setAttribute('data-reveal-pending', '');
      return true;
    });
    const observer = new IntersectionObserver(
      (entries) => {
        let batch = 0;
        entries.forEach((entry) => {
          const height = entry.rootBounds?.height ?? window.innerHeight;
          if (!entry.isIntersecting || !inView(entry.intersectionRect.height, entry.boundingClientRect.height, height)) return;
          const el = entry.target as HTMLElement;
          el.style.setProperty('--os-reveal-i', String(Math.min(batch++, 5)));
          el.setAttribute('data-revealed', '');
          el.removeAttribute('data-reveal-pending');
          observer.unobserve(el);
        });
      },
      { threshold: STEPS },
    );
    section.setAttribute('data-reveal-armed', '');
    pending.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      section.removeAttribute('data-reveal-armed');
      items.forEach((el) => {
        el.style.removeProperty('--os-reveal-i');
        el.removeAttribute('data-revealed');
        el.removeAttribute('data-reveal-pending');
      });
    };
  }, [armReveal]);

  // An inverse section is dark already
  const turns = !!toneTurn && tone !== 'inverse';
  // null until the first measure, so the server markup is the page tone and the first measure always sends the event
  const [turned, setTurned] = useState<boolean | null>(null);
  // The tone comes from where the section is, read on mount, on scroll (once a frame) and on resize, so a jump scroll
  // lands on the right tone
  useEffect(() => {
    const section = ref.current;
    if (!turns || !section) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      setTurned(section.getBoundingClientRect().top <= window.innerHeight * TURN_LINE);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      setTurned(null);
    };
  }, [turns]);
  // Sent after the class is on the page, so a header that reads the tone under it sees the new one
  useEffect(() => {
    if (turned === null) return;
    window.dispatchEvent(new CustomEvent('os-tone-change', { detail: { tone: turned ? 'dark' : 'page' } }));
  }, [turned]);

  const glowLayer = glow === 'soft' ? <SoftGlow /> : glow === 'rings' ? <Rings /> : null;
  // In a panel the glow lives inside the panel, or the panel color would cover it
  const onSection = frame !== 'panel' && glow !== 'none';
  const tight = spacing === 'none';
  // Under the header the content starts below the bar: the section space plus the bar, or the bar alone without the space
  const headerPad = tight ? ' pt-[var(--os-header-offset,0px)]' : ' pt-[calc(var(--os-spacing-section)+var(--os-header-offset,0px))]';
  const sectionClasses = [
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
  const inner = (
    <div className={`${tight ? widthTight : width}${underHeader ? headerPad : ''}${glow !== 'none' ? ' relative' : ''}${frame === 'rails' ? ' border-x border-misc-divider border-t' : ''}${fadeUnderHeader ? ` ${fade}` : ''}`}>
      {children}
    </div>
  );

  return (
    <section id={id} aria-labelledby={labelledBy} ref={ref} className={sectionClasses || undefined} data-os-reveal-section={revealOn ? '' : undefined}>
      {onSection && glowLayer}
      {frame === 'panel' ? (
        <div className={`rounded-container bg-background-panel ${glow !== 'none' ? glowHost : ''}`}>
          {glowLayer}
          {inner}
        </div>
      ) : (
        inner
      )}
    </section>
  );
}

export { SiteSection };
