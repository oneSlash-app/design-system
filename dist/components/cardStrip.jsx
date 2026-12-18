'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from './button';
import useReducedMotion from './useReducedMotion';
var useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
// The row moves left by half its width, so it lands on the copy and starts over with no jump.
// The end padding equals the gap, so half the width is exactly one set of cards and one gap.
var row = 'flex w-max gap-large pr-large';
// The keyframe is behind motion-safe, so reduced motion never starts it. Ten seconds a card. Hover, focus inside the
// viewport and Pause hold it where it is. The group is the viewport only, so focus on the Pause Button does not hold it.
var move = 'motion-safe:[animation:os-strip-move_calc(var(--os-strip-cards)*10s)_linear_infinite] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] data-[paused=true]:[animation-play-state:paused]';
var item = 'w-[300px] md:w-[340px] shrink-0';
// Joins the class names that are set, so no stray spaces reach the markup
var cx = function () {
    var parts = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        parts[_i] = arguments[_i];
    }
    return parts.filter(Boolean).join(' ');
};
/**
 * A row of cards that moves slowly sideways and starts over, for a site's list of what a product does.
 * For cards, not quotes: a quote needs time to read, and a moving one is hard to read.
 * A 'Pause' Button comes first. Hover and focus inside the row hold it too.
 * The server sends a still row that scrolls sideways, and it stays still for a reader who asks for reduced motion.
 * Once the browser says motion is fine, the Button shows and the row moves, with a copy of the cards after it
 * that a screen reader and Tab skip.
 */
export default function CardStrip(_a) {
    var label = _a.label, children = _a.children, _b = _a.pauseLabel, pauseLabel = _b === void 0 ? 'Pause' : _b, _c = _a.playLabel, playLabel = _c === void 0 ? 'Play' : _c, _d = _a.className, className = _d === void 0 ? '' : _d;
    var moving = !useReducedMotion();
    var _e = useState(false), paused = _e[0], setPaused = _e[1];
    var listRef = useRef(null);
    var cards = React.Children.toArray(children);
    // inert is set here, not as a prop, so React 18 and 19 write the same attribute. A layout effect runs before
    // the browser paints, so a copy is never reachable for a frame.
    useIsomorphicLayoutEffect(function () {
        var _a;
        (_a = listRef.current) === null || _a === void 0 ? void 0 : _a.querySelectorAll(':scope > li[aria-hidden="true"]').forEach(function (li) { return li.setAttribute('inert', ''); });
    });
    var style = { '--os-strip-cards': cards.length };
    return (<div className={cx('flex flex-col items-start gap-medium', className)}>
      {moving && (<Button size="small" type="secondary" state="enabled" label={paused ? playLabel : pauseLabel} onClickButton={function () { return setPaused(function (p) { return !p; }); }}/>)}
      <div role="region" aria-label={label} tabIndex={moving ? undefined : 0} className={moving ? 'group w-full overflow-hidden' : 'w-full overflow-x-auto'}>
        <ul ref={listRef} className={cx(row, moving && move)} style={style} data-paused={moving ? paused : undefined}>
          {cards.map(function (card, i) { return (<li key={"card-".concat(i)} className={item}>
              {card}
            </li>); })}
          {moving &&
            cards.map(function (card, i) { return (<li key={"copy-".concat(i)} aria-hidden="true" className={item}>
                {card}
              </li>); })}
        </ul>
      </div>
    </div>);
}
export { CardStrip };
