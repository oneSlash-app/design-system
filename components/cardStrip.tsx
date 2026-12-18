'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from './button';
import useReducedMotion from './useReducedMotion';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface CardStripProps {
  /** Names the strip for a screen reader, such as 'What Acme can do' */
  'aria-label': string;
  /** The `Card`s, in reading order */
  children: React.ReactNode;
  /** The Button's words while the strip moves. Default 'Pause'. */
  pauseLabel?: string;
  /** The Button's words while the strip is paused. Default 'Play'. */
  playLabel?: string;
  className?: string;
}

// The row moves left by one set of cards and one gap (--os-strip-set, measured), so it lands on the first copy and
// starts over with no jump. Enough copies follow to fill the viewport at the end of each loop. Before the first measure
// there is one copy, and the end padding equals the gap, so the keyframe's 50% fallback is one set too.
const row = 'flex w-max gap-large pr-large';
// The keyframe is behind motion-safe, so reduced motion never starts it. Ten seconds a card. Hover and focus inside the
// viewport hold it where it is. The group is the viewport only, so focus on the Pause Button does not hold it.
// Pause takes the keyframe off and turns the row into the still one that scrolls, at the same place.
const move =
  'motion-safe:[animation:os-strip-move_calc(var(--os-strip-cards)*10s)_linear_infinite] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]';
const item = 'w-[300px] md:w-[340px] shrink-0';

// Joins the class names that are set, so no stray spaces reach the markup
const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

/**
 * A row of cards that moves slowly sideways and starts over, for a site's list of what a product does.
 * For cards, not quotes: a quote needs time to read, and a moving one is hard to read.
 * A 'Pause' Button comes first. Hover and focus inside the row hold it too. Paused, the row stays where it is and
 * scrolls sideways, so Tab and the arrow keys reach every card. 'Play' starts it again from where it paused.
 * The server sends a still row that scrolls sideways, and it stays still for a reader who asks for reduced motion.
 * Once the browser says motion is fine, the Button shows and the row moves, with copies of the cards after it
 * that a screen reader and Tab skip. The copies repeat the children as they are, so give the children no `id`.
 */
export default function CardStrip({ 'aria-label': ariaLabel, children, pauseLabel = 'Pause', playLabel = 'Play', className = '' }: CardStripProps) {
  const moving = !useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [fill, setFill] = useState({ copies: 1, set: 0 });
  const listRef = useRef<HTMLUListElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const buttonHadFocus = useRef(false);
  // Where the keyframe was when Pause was pressed: its time, and how far the row had moved
  const pausedAt = useRef<{ time: CSSNumberish | null; left: number } | null>(null);
  const cards = React.Children.toArray(children);
  const n = cards.length;
  const copies = moving ? fill.copies : 0;
  // Still: the row that scrolls sideways, under reduced motion and while paused
  const still = !moving || paused;

  // Read while the Button is still in the page: if reduced motion takes it away, focus moves to the row (below)
  if (typeof document !== 'undefined') buttonHadFocus.current = !!buttonRef.current && document.activeElement === buttonRef.current;

  // inert is set here, not as a prop, so React 18 and 19 write the same attribute. A layout effect runs before
  // the browser paints, so a copy is never reachable for a frame.
  useIsomorphicLayoutEffect(() => {
    listRef.current?.querySelectorAll(':scope > li[aria-hidden="true"]').forEach((li) => li.setAttribute('inert', ''));
  });

  // One set is from the first card to the first copy. Enough copies to cover the viewport, so the row's end never shows.
  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    const viewport = viewportRef.current;
    if (!moving || !list || !viewport || n === 0 || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const items = list.children as HTMLCollectionOf<HTMLElement>;
      if (!items[n]) return;
      const set = items[n].offsetLeft - items[0].offsetLeft;
      if (set <= 0) return;
      const next = Math.max(1, Math.ceil(viewport.clientWidth / set));
      setFill((f) => (f.copies === next && f.set === set ? f : { copies: next, set }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(list.children[0]);
    return () => observer.disconnect();
  }, [moving, n]);

  // Paused: the row is still and scrolls to where the keyframe had moved it, so nothing jumps.
  // Moving: the viewport clips, but it still scrolls to show a focused card. Back at the start once the strip moves
  // again, and the keyframe goes on from where it paused.
  useIsomorphicLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!moving || !viewport) return;
    const at = pausedAt.current;
    if (paused) {
      if (at) viewport.scrollLeft = at.left;
      return;
    }
    viewport.scrollLeft = 0;
    pausedAt.current = null;
    const anim = at && listRef.current?.getAnimations?.()[0];
    if (anim && at.time !== null) anim.currentTime = at.time;
  }, [moving, paused]);

  const toggle = () => {
    const list = listRef.current;
    const viewport = viewportRef.current;
    if (!paused && list && viewport) {
      pausedAt.current = {
        time: list.getAnimations?.()[0]?.currentTime ?? null,
        left: viewport.getBoundingClientRect().left - list.getBoundingClientRect().left,
      };
    }
    setPaused((p) => !p);
  };

  // Reduced motion took the Button away while it had focus: keep focus on the strip, not the page
  useIsomorphicLayoutEffect(() => {
    if (!moving && buttonHadFocus.current) {
      buttonHadFocus.current = false;
      viewportRef.current?.focus();
    }
  }, [moving]);

  const leave = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!still && !e.currentTarget.contains(e.relatedTarget as Node | null)) e.currentTarget.scrollLeft = 0;
  };

  const style = {
    '--os-strip-cards': n,
    ...(moving && fill.set > 0 && { '--os-strip-set': `${fill.set}px` }),
  } as React.CSSProperties;

  return (
    <div className={cx('flex flex-col items-start gap-medium', className)}>
      {moving && (
        <Button
          ref={buttonRef}
          size="small"
          type="secondary"
          state="enabled"
          label={paused ? playLabel : pauseLabel}
          onClickButton={toggle}
        />
      )}
      <div
        ref={viewportRef}
        onBlur={leave}
        role="region"
        aria-label={ariaLabel}
        tabIndex={still ? 0 : undefined}
        className={still ? 'w-full overflow-x-auto' : 'group w-full overflow-hidden'}
      >
        <ul ref={listRef} className={cx(row, !still && move)} style={style}>
          {cards.map((card, i) => (
            <li key={`card-${i}`} className={item}>
              {card}
            </li>
          ))}
          {Array.from({ length: copies }, (_, c) =>
            cards.map((card, i) => (
              <li key={`copy-${c}-${i}`} aria-hidden="true" className={item}>
                {card}
              </li>
            )),
          )}
        </ul>
      </div>
    </div>
  );
}

export { CardStrip };
