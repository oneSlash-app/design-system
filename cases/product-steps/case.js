module.exports = {
  id: 'product-steps',
  title: 'Product steps',
  kind: 'design',
  level: 'organism',
  area: 'marketing',
  surface: ['site'],
  situation: 'A page on the public site shows how to get started, one step at a time, with the screen for each step.',
  options: [
    {
      id: 'beside',
      title: 'Steps beside a panel',
      useWhen: 'Getting started takes three to five steps, and each one has its own screen.',
      example: 'beside.tsx',
    },
  ],
  do: [
    'Show three to five steps. Give each a short label that fits the column, and its own screen.',
    "Put the steps in `TabbedPanels` with `layout=\"side\"`: the steps down the left, the screen beside them. On a phone the steps are a row that scrolls sideways.",
    'Move the steps with `useAutoAdvance`. It shows each step for at least 6 seconds, so a visitor can read it.',
    "Put one Button first, before the steps. It reads 'Pause' while the steps move and 'Play' while they do not. Keep it the same Button when its label changes, so focus stays on it.",
    'Spread the hook\'s `holdProps` on `TabbedPanels`. The steps hold while the pointer is over them or focus is inside them.',
    'Call `setIndex` when the visitor picks a step. It shows that step and pauses.',
    "Start the steps stopped, with 'Play', when the visitor asks for reduced motion. `useAutoAdvance` does this for you.",
    "Put a `Tag` 'Example' beside the Button. Use made-up people and work in the screens.",
  ],
  dont: [
    'Do not show a step for less than 6 seconds.',
    'Do not pause on hover only. A keyboard or touch visitor cannot hover.',
    'Do not build the steps from elements with a button role. Use `TabbedPanels`, so arrow keys move between them.',
    'Do not show more than five steps, or a label too long for the column.',
    'Do not put the steps in a live region. A screen reader would read each step as it changes.',
  ],
  native: 'On Apple and Android an app has no steps on a site. The store page shows screenshots in order, each with a short line.',
  notBuiltYet: "Verified at origin/main. Scindo's quick start (quick-start.tsx) moves to the next step every 4.5 seconds, less than the 6 seconds a reader needs. Its steps are `div role=\"button\"` elements with `aria-pressed`, not tabs, so arrow keys do not move between them. It has no Pause control, and it does not hold on hover or focus. It does stop when a step is picked, and it does not move with reduced motion.",
  seenIn: [
    { product: 'Scindo', path: 'apps/marketing/src/app/docs/quick-start.tsx' },
  ],
};
