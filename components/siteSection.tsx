'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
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
  id?: string;
  'aria-labelledby'?: string;
  children: React.ReactNode;
}

// A layout effect does not run on the server and warns there
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const width = 'mx-auto w-full max-w-page-wide px-xlarge py-section md:px-xxlarge';
// Clips the glow without breaking `position: sticky` in the content (overflow-hidden would)
const glowHost = 'relative isolate overflow-clip';
const reveal =
  '[&_[data-reveal]]:transition-[opacity,transform,translate] [&_[data-reveal]]:duration-[var(--os-duration-section)] [&_[data-reveal]]:ease-section [&_[data-reveal]]:[transition-delay:calc(var(--os-reveal-i,0)*80ms)] [&[data-reveal-armed]_[data-reveal]:not([data-revealed])]:opacity-0 [&[data-reveal-armed]_[data-reveal]:not([data-revealed])]:translate-y-[18px]';

const SoftGlow = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 -bottom-24 mx-auto h-72 w-[min(60rem,100%)] rounded-full bg-[radial-gradient(closest-side,rgb(var(--os-color-accent-main)/0.25),transparent)] blur-3xl [animation:os-glow-drift_24s_ease-in-out_infinite_alternate] motion-reduce:[animation:none]"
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
  id,
  'aria-labelledby': labelledBy,
  children,
}: SiteSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const armReveal = !!revealOn && !reduced;

  // Hide the children and show each one as it comes into view. A layout effect arms before the first paint,
  // so a child that starts in view does not flash. The server markup hides nothing.
  useIsomorphicLayoutEffect(() => {
    const section = ref.current;
    if (!armReveal || !section || typeof IntersectionObserver === 'undefined') return;
    const items = Array.from(section.querySelectorAll<HTMLElement>('[data-reveal]'));
    items.forEach((el, i) => el.style.setProperty('--os-reveal-i', String(i)));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).setAttribute('data-revealed', '');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15 },
    );
    section.setAttribute('data-reveal-armed', '');
    items.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      section.removeAttribute('data-reveal-armed');
      items.forEach((el) => {
        el.style.removeProperty('--os-reveal-i');
        el.removeAttribute('data-revealed');
      });
    };
  }, [armReveal]);

  const glowLayer = glow === 'soft' ? <SoftGlow /> : glow === 'rings' ? <Rings /> : null;
  // In a panel the glow lives inside the panel, or the panel color would cover it
  const onSection = frame !== 'panel' && glow !== 'none';
  const sectionClasses = [
    frame === 'panel' ? 'px-2' : '',
    tone === 'inverse' ? 'dark bg-background-default text-fg-primary' : '',
    onSection ? glowHost : '',
    revealOn ? reveal : '',
  ]
    .filter(Boolean)
    .join(' ');
  // Content sits above the glow
  const inner = (
    <div className={`${width}${glow !== 'none' ? ' relative' : ''}${frame === 'rails' ? ' border-x border-misc-divider border-t' : ''}`}>
      {children}
    </div>
  );

  return (
    <section id={id} aria-labelledby={labelledBy} ref={ref} className={sectionClasses || undefined}>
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
