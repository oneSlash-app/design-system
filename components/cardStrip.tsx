'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from './button';
import useReducedMotion from './useReducedMotion';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface CardStripProps {
  /** Names the strip for a screen reader, such as 'What Acme can do' */
  label: string;
  /** The `Card`s, in reading order */
  children: React.ReactNode;
  /** The Button's words while the strip moves. Default 'Pause'. */
  pauseLabel?: string;
  /** The Button's words while the strip is paused. Default 'Play'. */
  playLabel?: string;
  className?: string;
}

// The row moves left by half its width, so it lands on the copy and starts over with no jump.
// The end padding equals the gap, so half the width is exactly one set of cards and one gap.
const row = 'flex w-max gap-large pr-large';
// The keyframe is behind motion-safe, so reduced motion never starts it. Ten seconds a card. Hover, focus inside the
// viewport and Pause hold it where it is. The group is the viewport only, so focus on the Pause Button does not hold it.
const move =
  'motion-safe:[animation:os-strip-move_calc(var(--os-strip-cards)*10s)_linear_infinite] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] data-[paused=true]:[animation-play-state:paused]';
const item = 'w-[300px] md:w-[340px] shrink-0';

// Joins the class names that are set, so no stray spaces reach the markup
const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

/**
 * A row of cards that moves slowly sideways and starts over, for a site's list of what a product does.
 * For cards, not quotes: a quote needs time to read, and a moving one is hard to read.
 * A 'Pause' Button comes first. Hover and focus inside the row hold it too.
 * The server sends a still row that scrolls sideways, and it stays still for a reader who asks for reduced motion.
 * Once the browser says motion is fine, the Button shows and the row moves, with a copy of the cards after it
 * that a screen reader and Tab skip.
 */
export default function CardStrip({ label, children, pauseLabel = 'Pause', playLabel = 'Play', className = '' }: CardStripProps) {
  const moving = !useReducedMotion();
  const [paused, setPaused] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const cards = React.Children.toArray(children);

  // inert is set here, not as a prop, so React 18 and 19 write the same attribute. A layout effect runs before
  // the browser paints, so a copy is never reachable for a frame.
  useIsomorphicLayoutEffect(() => {
    listRef.current?.querySelectorAll(':scope > li[aria-hidden="true"]').forEach((li) => li.setAttribute('inert', ''));
  });

  const style = { '--os-strip-cards': cards.length } as React.CSSProperties;

  return (
    <div className={cx('flex flex-col items-start gap-medium', className)}>
      {moving && (
        <Button
          size="small"
          type="secondary"
          state="enabled"
          label={paused ? playLabel : pauseLabel}
          onClickButton={() => setPaused((p) => !p)}
        />
      )}
      <div
        role="region"
        aria-label={label}
        tabIndex={moving ? undefined : 0}
        className={moving ? 'group w-full overflow-hidden' : 'w-full overflow-x-auto'}
      >
        <ul ref={listRef} className={cx(row, moving && move)} style={style} data-paused={moving ? paused : undefined}>
          {cards.map((card, i) => (
            <li key={`card-${i}`} className={item}>
              {card}
            </li>
          ))}
          {moving &&
            cards.map((card, i) => (
              <li key={`copy-${i}`} aria-hidden="true" className={item}>
                {card}
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}

export { CardStrip };
