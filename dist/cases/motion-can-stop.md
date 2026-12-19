# Motion stops for a reader who asks, and anything that starts by itself can be paused

A page or a screen has something that moves: a reveal on scroll, a slide, a tilt, a demo that plays on its own, or words that change by themselves.

For: a marketing site, an app

## Answer

Under the reduced-motion setting, nothing slides, springs, fades in on scroll, tilts or swaps by itself. The content is simply there. A thing a person is holding may still follow the finger, and it lands at once when they let go. A spinner is the one thing that keeps turning, and a `Skeleton` stops. Anything that starts by itself and runs for more than 5 seconds has a 'Pause' control that a keyboard can reach. A spinner, a `Skeleton` and a progress bar show real work and need no 'Pause'.

## Why

Some people feel sick or lose their place when a page moves, so they ask their device for less motion. Others need more time to read than a timer gives them. A still ring reads as stuck, so a spinner keeps turning.

## Do

- Read the setting with `useReducedMotion`. Turn CSS motion off with `motion-reduce:`.
- Show the end state at once when the reader asks for reduced motion.
- Put a Button first that reads 'Pause' while it moves and 'Play' while it does not.
- Let the label say what a press does next, so it may change. It is not a status.
- Let a held thing follow the finger under reduced motion, then put it in its place at once on release.
- Keep the spinner turning under reduced motion, because a still ring reads as stuck.
- `SiteSection fadeUnderHeader` may blur and fade a block as it leaves under the header. It is off with reduced motion and fades only the last 160px of a block, so nothing a reader still needs is hidden.

## Don't

- Do not pause on hover only. A keyboard or touch reader cannot hover.
- Do not swap the words of a heading on a timer.
- Do not tie content to scroll, so that it cannot be read with motion off.
- Do not take a drag away under reduced motion. Take away only what moves by itself.
- Do not flash anything more than three times a second.

## Native

On Apple, read `accessibilityReduceMotion` and show the end state at once. On Android, follow the animator duration scale, which 'Remove animations' sets to zero. Keep a spinner turning on both, and check it on Android with animations removed.
