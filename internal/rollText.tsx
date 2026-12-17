import React from 'react';

/** Link text whose letters roll up one by one when the link (a `group/roll`) is hovered or focused. Shared by `SiteHeader` and `SiteFooter`, not public. */
export function RollText({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex overflow-hidden leading-[1.3em]">
        {Array.from(text).map((letter, i) => (
          <span
            key={i}
            data-roll-letter=""
            style={{ transitionDelay: `${i * 10}ms` }}
            className="inline-block whitespace-pre [text-shadow:0_1.3em_currentColor] transition-transform duration-[var(--os-duration-section)] ease-section group-hover/roll:-translate-y-[1.3em] group-focus-visible/roll:-translate-y-[1.3em] motion-reduce:transition-none motion-reduce:group-hover/roll:translate-y-0 motion-reduce:group-focus-visible/roll:translate-y-0"
          >
            {letter}
          </span>
        ))}
      </span>
    </>
  );
}
