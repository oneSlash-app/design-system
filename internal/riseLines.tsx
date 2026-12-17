'use client';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import useReducedMotion from '../components/useReducedMotion';

// A layout effect does not run on the server and warns there
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Only a line the effect has claimed (data-rise-pending) is pushed down, so the server markup hides nothing.
// The hiding applies on screen only: a printed page shows every line.
const line =
  'block transition-[transform,translate] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none [@media_screen]:[&[data-rise-pending]]:translate-y-full';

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

  // Claim every line (hide it), then show them one after another when the heading is 15% in view. A heading already in
  // view rises on the first callback, so it always moves. A layout effect arms before the first paint.
  useIsomorphicLayoutEffect(() => {
    const els = inner.current.slice(0, list.length).filter((el): el is HTMLSpanElement => !!el);
    const first = els[0]?.parentElement;
    if (!armed || !first || typeof IntersectionObserver === 'undefined') return;
    els.forEach((el) => el.setAttribute('data-rise-pending', ''));
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        els.forEach((el, i) => {
          el.style.transitionDelay = `${Math.min(i, 5) * 80}ms`;
          el.removeAttribute('data-rise-pending');
        });
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(first);
    return () => {
      observer.disconnect();
      els.forEach((el) => {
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
            >
              {text}
            </span>
          </span>
        </React.Fragment>
      ))}
    </>
  );
}
