'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import useReducedMotion from '../components/useReducedMotion';

// A layout effect does not run on the server and warns there
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Server markup: on screen, a line rises on first paint with no script (a title in view on a server-rendered page never blinks).
// It ends in place, so a printed page, a reader without scripts and a reader who asks for reduced motion see every line.
// After hydration the effect claims only the lines not in view (data-rise-pending): those drop the animation and wait
// down, then rise by transition when they scroll into view.
const line =
  'block transition-[transform,translate] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none motion-safe:[@media_screen]:[animation:os-line-rise_var(--os-duration-section)_var(--os-ease-section)_both] [@media_screen]:[&[data-rise-pending]]:translate-y-full [@media_screen]:[&[data-rise-pending]]:[animation:none]';

// A line counts as in view at 15% of it
const SHOWN = 0.15;

/**
 * The lines of a heading. With `motion="rise"` and several lines, each line rises out of a clip when the heading scrolls into view.
 * Renders inline content to sit inside the heading. Shared by `Hero` and `SectionIntro`, not public.
 */
export function RiseLines({ lines, motion }: { lines: string | string[]; motion: 'none' | 'rise' }) {
  const list = typeof lines === 'string' ? [lines] : lines;
  const rise = motion === 'rise' && typeof lines !== 'string';
  const reduced = useReducedMotion();
  const armed = rise && !reduced;
  const inner = useRef<Array<HTMLSpanElement | null>>([]);
  const key = list.join('\n');

  // Claim each line that is not in view yet: hide it (data-rise-pending) and show it, with a delay by its place in the
  // batch, when it comes into view. A line in view is left to the CSS animation. A layout effect arms before paint.
  useIsomorphicLayoutEffect(() => {
    const els = inner.current.slice(0, list.length).filter((el): el is HTMLSpanElement => !!el);
    if (!armed || !els.length || typeof IntersectionObserver === 'undefined') return;
    const windowHeight = window.innerHeight;
    const pending = els.filter((el) => {
      const rect = el.parentElement!.getBoundingClientRect();
      const visible = Math.max(0, Math.min(rect.bottom, windowHeight) - Math.max(rect.top, 0));
      if (rect.height > 0 && visible / rect.height >= SHOWN) return false;
      el.setAttribute('data-rise-pending', '');
      return true;
    });
    const observer = new IntersectionObserver(
      (entries) => {
        let batch = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target.firstElementChild as HTMLElement;
          // The animation must not come back when the marker goes
          el.style.animation = 'none';
          el.style.transitionDelay = `${Math.min(batch++, 5) * 80}ms`;
          el.removeAttribute('data-rise-pending');
          observer.unobserve(entry.target);
        });
      },
      { threshold: SHOWN },
    );
    pending.forEach((el) => observer.observe(el.parentElement!));
    return () => {
      observer.disconnect();
      els.forEach((el) => {
        el.style.removeProperty('animation');
        el.style.removeProperty('transition-delay');
        el.removeAttribute('data-rise-pending');
      });
    };
  }, [armed, key]);

  if (!rise) {
    return (
      <>
        {list.map((text, i) => (
          <React.Fragment key={i}>
            {i > 0 && <br />}
            {text}
          </React.Fragment>
        ))}
      </>
    );
  }
  return (
    <>
      {list.map((text, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' '}
          <span className="block overflow-clip">
            <span
              ref={(el) => {
                inner.current[i] = el;
              }}
              className={line}
              style={{ animationDelay: `${Math.min(i, 5) * 80}ms` }}
            >
              {text}
            </span>
          </span>
        </React.Fragment>
      ))}
    </>
  );
}
