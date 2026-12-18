# Site sections, batch 4: moving parts and pages. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the parts that move, and whole pages built from every site-section part: `useAutoAdvance`, `TabbedPanels` (with a side layout), `CardStrip`, `SiteSection toneTurn` and `fadeUnderHeader`, `SiteHeader followTone`, the `product-demo` options `prompts` and `clickable-app`, a new `product-steps` case, and the page recipes in two cases, `site-home-page` and `content-home-page`.

**Architecture:** Plain React parts in `components/`, one job each. Motion is CSS first: the strip is an infinite keyframe, the fade is a scroll-driven animation behind `@supports`. Script only where CSS cannot do it: one `IntersectionObserver` for the tone turn, one rAF-throttled scroll read for the header, one timer in `useAutoAdvance`. The tone turn tells the header with a window event. Released `SiteSection`, `SiteHeader`, `TabsContainer` and `Tab` markup stays byte-identical without the new props, proved by fixtures captured at 2.41.0.

**Tech Stack:** React 18/19, TypeScript, Tailwind v3 preset and v4 theme, node:test on the compiled `dist/`, Playwright on Storybook (`page.clock` for timers).

**Spec:** `docs/superpowers/specs/2026-12-17-site-sections-design.md` (`SiteSection`, `SiteHeader`, `CardStrip`, `product-demo` options, Page recipes, Batches item 4, and the batch 3 change notes for the style). Inventory: `docs/superpowers/specs/2026-12-17-site-sections-inventory.md` (motions 3, 5, 11, 13; prompts, steps, app preview; the six home pages).

**Worktree:** `/Users/jk/Desktop/oneSlash/design-system-site-sections-4`, branch `feat/site-sections-batch-4`, cut from `origin/main` at 2.41.0 (23a84817).

## Changes to the design, made in this plan

Recorded in the design doc in Task 10, and listed for the owner on the review page.

1. **The recipes are two cases.** A design case has at most four options (`scripts/cases/validate.js:87`). `site-home-page` holds `panels`, `product-first`, `features` and `rails`, the pages that sell a product. A new case, `content-home-page`, holds `docs` and `portfolio`, the pages that do not sell. Both ids are free.
2. **`product-demo` gets `prompts` and `clickable-app`, and `steps-beside` becomes its own case.** `product-demo` has two options, so it has room for two. The steps go in a new case `product-steps` with one option, `beside`. The id is free.
3. **`TabbedPanels` is a new part.** The design names a `TabbedPanels` part, but none exists: `tabbed-panels` is a case built from `TabsContainer`, `Tab` and `TabPanel` (`cases/tabbed-panels/tabs.tsx:21`). The new part puts the tabs and their panels together, with `layout="top"` (default) or `layout="side"`: tabs down the left from `md`, a row of chips that scrolls sideways on a phone, the panel beside. To draw the side list, `TabsContainer` gains `layout?: 'top' | 'side'`. Released `TabsContainer` and `Tab` markup stays byte-identical without it. Case examples cannot use `className`, so the layout has to live in a part.
4. **`tabbed-panels` allows one timer.** Its rule "Do not change the tab on a timer" gains one exception: a product demo with a 'Pause' Button first, with each step shown for at least 6 seconds, as `product-demo` already asks. Scindo's 4.5 seconds is raised to 6.
5. **`motion-can-stop` allows `fadeUnderHeader`.** Its rule "Do not tie content to scroll" gains a line: content may fade as it leaves under the header. The fade is off with reduced motion, and it never hides something the reader still needs.
6. **`toneTurn` follows oneslash.io, not "a quarter into view".** The section turns when its top reaches 25% from the window top, and turns back on the way up. It eases over the section duration, **600ms, not 0.8s**: there is no 800ms token, and the batch adds none. The easing is `ease-section`, the same curve. With reduced motion the tone still changes, at once.
7. **`followTone` reads the tone under the bar.** It needs no new markup on released `tone="inverse"` sections. On scroll (one read per frame), on resize, and when a `toneTurn` section turns (a window event `os-tone-change`), the header reads `--os-mode` of the page under its bottom edge and puts `dark` on itself when that is `dark`. Its colors move over the slide duration, 200ms, the nearest token to oneSlash's 0.35s.
8. **`fadeUnderHeader` is CSS only, and fades a block by its bottom edge.** Blur 0 to 8px and opacity 1 to 0 come from oneslash.io. oneslash.io runs from the block's top at 110px to its bottom at 60px. On a tall block that would blur rows a reader is still reading, which change 5 forbids. So the fade runs from the block's bottom at 160px to its bottom at 60px from the window top. A short block fades about as on oneslash.io. It runs only behind `supports-[animation-timeline:view()]:` and `motion-safe:`, so where the browser lacks it, or with reduced motion, nothing fades.
9. **`CardStrip` is a CSS keyframe, not a frame loop.** The list is drawn twice; the copy is hidden from screen readers and `inert`. It stops under the pointer and on focus within. A 'Pause' Button comes first. Speed: Scindo's 0.6px a frame is about 36px a second; the strip takes 10s per card, about 36px a second at 340px cards with a 16px gap. With reduced motion, and in server HTML, there is no copy, no keyframe and no Button: the cards are a row that scrolls sideways. `customer-quotes` keeps its rule against a moving carousel: `CardStrip` is for cards, not quotes.
10. **`useAutoAdvance` is a hook in `components/useAutoAdvance.ts`.** It is exported from `index.ts` like `useReducedMotion`, with no native row (`.ts` hooks have none, `scripts/tokens/tokens.test.js:137-149`). It enforces 6 seconds as the shortest step.
11. **`prompts` keeps each question to 28 characters**, so `Button` does not cut it on a 375px phone (`Button` truncates its label, `components/button.tsx:170`). Each answer plays at oneSlash's timings and is at most 220 characters, so it ends within 5 seconds and needs no 'Pause'. There is no text field.
12. **`clickable-app` is `TabbedPanels layout="side"` in a `Surface`**, with app areas as tabs and released parts in each panel. No timer.

## Global Constraints

- No new dependency. Motion is CSS, plus `IntersectionObserver`, a rAF-throttled scroll read or a timer where CSS cannot do it.
- No new color, type, spacing or duration token. Two new keyframes in `tokens.css` (`os-strip-move`, `os-fade-under-header`); the test in `scripts/tokens/emit-tokens-css.test.js` names all five.
- Released markup stays byte-identical when the new props are not used: `SiteSection`, `SiteHeader`, `TabsContainer` and `Tab`, against fixtures captured at 2.41.0.
- The same classes work in Tailwind v3 and v4. Scroll-driven animation uses longhand properties only: the `animation` shorthand resets `animation-timeline`.
- Every pointer action has a keyboard way. Every motion uses `useReducedMotion`, `motion-safe:` or `motion-reduce:` and is off for a reader who asks. Use `motion-safe:` for added motion (batch 3 found `motion-reduce:` overrides lose in v3).
- Anything that moves by itself for more than 5 seconds has a 'Pause' Button first, stops on hover and focus, and does not start with reduced motion.
- A row in `native/mapping.js` for each new `.tsx` in `components/` (`cardStrip`, `tabbedPanels`). `useAutoAdvance.ts` gets none.
- Case examples import only package parts. No `className`, `style` or raw HTML elements (`scripts/cases/ods-only.js`).
- A design case has at most four options, each with a use-when line that differs from its siblings'. Released option ids keep their look.
- Case text: plain words, short sentences, no em dashes. Examples are for the made-up Acme and Dana Lee, and made-up names that are not real companies. Product names only in `seenIn` and `notBuiltYet`.
- Run `npm test`, `npm run check:contrast`, `npm run build` (commit `dist/` and `native/`), then `npm run build-storybook`, `npm run test:interactions`, `npm run test:visual` (macOS).
- The owner reviews the batch before it is merged or released. No version bump, merge or release before the owner's yes.

## Review Focus

1. **The strip's copy.** No card in the copy is read or reached by Tab, and with reduced motion or no script there is no copy at all. Test in Task 4.
2. **Pause beats every timer.** 'Pause' is the first Tab stop of the strip and of `product-steps`; hover and focus hold; picking a step pauses; reduced motion starts stopped. Tests in Tasks 2, 4 and 7.
3. **The header over a turning section.** The header turns with the section without a scroll, turns back on the way up, and the phone menu does not turn. Tests in Tasks 5 and 6.
4. **The fade never hides what is being read.** A tall block is sharp until its last 160px, nothing fades at the top of the page, and nothing fades with reduced motion. Test in Task 5.
5. **Snapshots hold still.** The strip is paused at its start, scroll-driven fades are left at the scroll position, and every new story is the same on two runs. Task 1.

---

### Task 0: Fixtures

- [ ] **Step 1:** `npm test`. Expected: all pass. If not, stop and report.
- [ ] **Step 2:** Capture released markup at 2.41.0, before any change, as batch 3 did (`scripts/fixtures/capture-middle-parts.js` is the pattern): `scripts/fixtures/moving-parts-props.js`, `scripts/fixtures/capture-moving-parts.js`, output `scripts/fixtures/moving-parts-2.41.0.json`.
  - `siteSectionCases`: `plain`, `panel`, `rails`, `inverse`, `glowSoft`, `glowRings`, `panelGlow`, `reveal`, `underHeader`, `spacingNone`, `panelSpacingNone`, `idAndLabel`.
  - `siteHeaderCases`: the seven `headerCases` from `site-parts-props.js`, plus `glass`, `clear`, `clearUntilScrolled`, `linksCenter`, `roll`.
  - `tabsCases` (rendered as `TabsContainer` with three `Tab`s): `plain`, `fill`, `small`, `tiny`, `labelledBy`, `secondLabel`, `decoIcon`, `noneSelected`, and `tabAlone` (a `Tab` outside a container).
  Commit: `test: capture site section, header and tabs markup at 2.41.0`.

### Task 1: Keyframes and the snapshot harness

**Files:** Modify `scripts/tokens/emit-tokens-css.js`, `scripts/tokens/emit-tokens-css.test.js`, `tests/stories.spec.ts`.

- `@keyframes os-strip-move { from { transform: translateX(0); } to { transform: translateX(-50%); } }`.
- `@keyframes os-fade-under-header { from { filter: blur(0) opacity(1); } to { filter: blur(8px) opacity(0); } }`. It uses `filter`, so it never fights the opacity of `reveal`.
- Harness: in the settle loop (`tests/stories.spec.ts:58-69`), leave alone any animation whose `timeline` is not `document.timeline`. `finish()` would jump a scroll-driven fade to its end, blurred. At scroll 0 the fade sits before its range, so the content is sharp. Infinite animations (the strip) are already paused at time 0.
- [ ] Test `tokens.css has the section easing, duration and the five keyframes`: the three released asserts, plus `os-strip-move` to `translateX(-50%)` and `os-fade-under-header` to `blur(8px) opacity(0)`. Run, fail, implement, pass. `npm run test:visual`: no released snapshot changes. Commit `feat(tokens): strip and fade keyframes`.

### Task 2: `useAutoAdvance`

**Files:** Create `components/useAutoAdvance.ts`. Modify `index.ts` (after `useHotkey`: `export { default as useAutoAdvance } from './components/useAutoAdvance'` and `export type { AutoAdvanceHold } from './components/useAutoAdvance'`). Tests in `scripts/site-sections-4.test.js` (new, same setup as `scripts/site-sections-3.test.js`) and `tests/interactions.spec.ts`. Story `stories/useAutoAdvance.stories.tsx` (title `Hooks/useAutoAdvance`, tags `["!dev","!autodocs","test-only"]`).

**Interface:** `useAutoAdvance(count: number, options?: { interval?: number; paused?: boolean })` returns `{ index, setIndex, playing, toggle, holdProps }`.
- `interval` defaults to 6000 and is raised to 6000 if lower (`Math.max`). The doc comment says so.
- `playing` is the visitor's choice once made, else `!paused && !useReducedMotion()`. So it is false on the server and while hydrating, and starts false under reduced motion.
- One `setTimeout` while `playing && !held && count > 1`, restarted when `index` changes; moves to `(index + 1) % count`. Cleared on pause, hold and unmount. `index` is clamped when `count` drops.
- `setIndex(i)` picks a step and pauses (the choice stands). `toggle()` flips `playing`.
- `holdProps: AutoAdvanceHold = { onPointerEnter, onPointerLeave, onFocus, onBlur }`. Enter and focus hold; leave releases; blur releases only when `relatedTarget` is outside `currentTarget`. A hold does not change `playing`, so the Button still reads 'Pause'.
- [ ] **Step 1: Failing tests** (node): `useAutoAdvance starts at the first step, stopped, in server markup` (a probe component prints `index` and `playing`: `0`, `false`).
- [ ] **Steps 2-4:** fail, implement, pass.
- [ ] **Step 5:** Story: a probe with three steps, a 'Pause'/'Play' Button and the hold props on a `Surface`, with an `interval` arg.
- [ ] **Step 6:** Interaction tests with `page.clock`: moves at 6000ms and not before; `interval: 2000` still waits 6000ms; hover holds, leaving resumes; focus inside holds, Tab out resumes; `toggle` stops and starts; `setIndex` pauses; reduced motion starts stopped and never moves; unmount leaves no timer (no console error after 20s).
- [ ] **Step 7:** `npm run build`, node tests, commit `feat: useAutoAdvance`. No snapshot (test-only).

### Task 3: `TabbedPanels` and `TabsContainer layout="side"`

**Files:** Create `components/tabbedPanels.tsx`. Modify `components/tabsContainer.tsx`, `components/tab.tsx`, `index.ts`, `native/mapping.js`. Tests as Task 2. Stories `stories/TabbedPanels.stories.tsx`, one added to `stories/TabsContainer.stories.tsx`.

**Interfaces:**
- `TabsContainer` gains `layout?: 'top' | 'side'` (default `top`). With `side` the track adds `md:flex-col md:overflow-x-visible md:w-full`, and Arrow Down and Arrow Up move like Right and Left (all four work, since it is a row on a phone; no `aria-orientation`). A `TabsLayoutContext` tells `Tab`; in `side`, its label adds `md:whitespace-normal md:text-left` and the tab `md:w-full`. The sliding pill already uses `offsetTop`. Without `layout`, markup matches the fixture byte for byte.
- `TabbedPanels` (named and default): `id: string`, `items: { id: string; label: string; secondLabel?: string; decoIcon?: string; panel: ReactNode }[]`, `selected: string`, `onSelect: (id: string) => void`, `layout?: 'top' | 'side'` (default `top`), `size?: 'medium' | 'small'` (default `small`), `'aria-label'?`, `'aria-labelledby'?`, plus `Partial<AutoAdvanceHold>` passed to the root. Tab ids `${id}-${item.id}-tab`, panel ids `${id}-${item.id}-panel`. Every panel is in the page; only the selected one shows (`TabPanel`).
  - `top`: root `flex flex-col gap-large`.
  - `side`: root `grid gap-large md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:items-start`.
- Native row `tabbedPanels`: SwiftUI segmented `Picker` over the content for `top`, a `NavigationSplitView` sidebar for `side`; Compose `TabRow` for `top`, `NavigationRail` for `side`.
- [ ] **Step 1: Failing tests:** every `tabsCases` fixture still matches; `TabsContainer side` classes and the plain row without them; `TabbedPanels` renders one tablist, a panel per item in order, one not hidden; ids and `aria-controls` pair up; `side` grid classes; hold handlers reach the root.
- [ ] **Steps 2-4:** fail, implement, pass.
- [ ] **Step 5:** Stories: Top, Side (five steps), Side on a phone (tag `phone`).
- [ ] **Step 6:** Interaction tests: at 1024 the tabs are a column (same x, rising y) and the panel is to their right; at 375 they are one row that scrolls inside itself, and the page does not scroll sideways; Arrow Down and Up move and select in `side`; the pill sits behind the selected tab in both layouts; Tab from the selected tab lands on its panel.
- [ ] **Step 7:** Build, tests, commit `feat: TabbedPanels, and side tabs`. Snapshots: three new stories light and dark; released Tab and TabsContainer snapshots unchanged.

### Task 4: `CardStrip`

**Files:** Create `components/cardStrip.tsx`. Modify `index.ts`, `native/mapping.js`. Tests as Task 2. Story `stories/CardStrip.stories.tsx` (`layout: "fullscreen"`).

**Interface:** `CardStrip` (named and default): `'aria-label': string` (names the strip, such as 'What Acme can do'), `children: ReactNode` (`Card`s), `pauseLabel?` ('Pause'), `playLabel?` ('Play'), `className?`. The doc comment says: for cards, not quotes.
- Moving (after mount, `!useReducedMotion()`): a `Button size="small" type="secondary"` first, reading 'Pause' or 'Play', the same Button so focus stays. Then a viewport `overflow-hidden` holding a `ul` `flex w-max gap-large pr-large` (the end padding equals the 16px gap, so -50% lands exactly on the copy), with `style={{ '--os-strip-cards': n }}`, `motion-safe:` keyframe `os-strip-move`, duration `calc(var(--os-strip-cards) * 10s)`, linear, infinite. Paused by `group-hover`, `group-focus-within` and `data-paused="true"`. Each item an `li` `w-[300px] md:w-[340px] shrink-0`. Then the copy: the same items, each `li` `aria-hidden="true"` and `inert` (set in an effect with `setAttribute`, so React 18 and 19 agree).
- Still (server HTML, reduced motion): no Button, no copy, no keyframe. The viewport is `overflow-x-auto`, `role="region"`, `aria-label={label}`, `tabIndex={0}`, so a keyboard can scroll it.
- Native row `cardStrip`: NA both, "A site is web only." as `card`.
- [ ] **Step 1: Failing tests:** server markup has the cards once, as `li`s in order, in a named region that scrolls, with no Button and no `aria-hidden` copy; `--os-strip-cards` equals the count; the keyframe classes are all `motion-safe:` (the `animation` shorthand is fine here, since there is no timeline).
- [ ] **Steps 2-4:** fail, implement, pass.
- [ ] **Step 5:** Stories: Six cards (a `Surface` mock on top, label, h6 title, body, as Scindo's), Reduced motion (`parameters` forcing `reducedMotion: 'reduce'`), On a phone (tag `phone`).
- [ ] **Step 6:** Interaction tests: 'Pause' is the first Tab stop; Tab goes through the six cards once and leaves the strip (copies skipped); copies are `inert` and out of the accessibility tree; hover and focus within set `animation-play-state: paused`; 'Pause' pauses and reads 'Play', focus stays; one cycle takes 60s for six cards; with reduced motion there is no animation, no copy, no Button, and the row scrolls sideways while the page does not at 375.
- [ ] **Step 7:** Build, tests, commit `feat: CardStrip`. Snapshots: strip paused at its start, light and dark.

### Task 5: `SiteSection toneTurn` and `fadeUnderHeader`

**Files:** Modify `components/siteSection.tsx`. Tests as Task 2. Stories in `stories/SiteSection.stories.tsx`.

**Interfaces:**
- `toneTurn?: boolean`. Section classes add `bg-background-default text-fg-primary transition-[background-color,color] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none`. One `IntersectionObserver`, `rootMargin: '0px 0px -75% 0px'`, threshold 0; on each entry, turned = `boundingClientRect.top <= rootBounds.bottom`, so it turns at 25% from the top, turns back on the way up, and does not turn back when it leaves at the top. Turned sets `dark` on the section (by `classList`, so React does not fight it) and dispatches `window` `CustomEvent('os-tone-change')`. It runs with reduced motion too; only the transition is off. Server markup: page tone. With `tone="inverse"` it is already dark and `toneTurn` does nothing.
- `fadeUnderHeader?: boolean`. On the inner wrapper's direct children (`[&>*]:`), all behind `motion-safe:supports-[animation-timeline:view()]:`: `[animation-name:os-fade-under-header]`, `[animation-timing-function:ease-in]`, `[animation-fill-mode:both]`, `[animation-duration:auto]`, `[animation-timeline:view()]`, `[animation-range:exit-crossing_calc(100%-160px)_exit-crossing_calc(100%-60px)]`. Check the compiled CSS reads `calc(100% - 160px)` in v3 and v4. The prop note says: not on the first section under the header.
- [ ] **Step 1: Failing tests:** every `siteSectionCases` fixture still matches; `toneTurn` server markup has no `dark` and has the transition; `fadeUnderHeader` classes carry `motion-safe:`, the `supports-` guard and the range, and no `animation:` shorthand.
- [ ] **Steps 2-4:** fail, implement, pass.
- [ ] **Step 5:** Stories: A section that turns (three tall sections, the middle one `toneTurn`), Fade under the header (a `SiteHeader surface="glass"` and five short blocks). Both scroll to the top for the snapshot.
- [ ] **Step 6:** Interaction tests: at top 30% from the window top the section is page tone, at 20% its `--os-mode` is `dark`, scrolling back up returns it; mid-turn the background is between the two (sample at 300ms); one `os-tone-change` per change; with reduced motion the tone changes and `transition-duration` is `0s`. Fade: a short block is sharp with its bottom at 200px, between at 110px, `blur(8px) opacity(0)` at 50px; a block 800px tall is sharp while its bottom is at 400px; nothing fades at scroll 0; with reduced motion `filter` is `none`.
- [ ] **Step 7:** Build, tests, commit `feat(site-section): tone turn and fade under the header`. Snapshots: two new stories; released `SiteSection` snapshots unchanged.

### Task 6: `SiteHeader followTone`

**Files:** Modify `components/siteHeader.tsx`. Tests as Task 2. Story in `stories/SiteHeader.stories.tsx`.

**Interface:** `followTone?: boolean`. With it, the bar and its links add `transition-colors duration-[var(--os-duration-slide)] ease-out motion-reduce:transition-none`. A layout effect reads the tone once, then on `scroll` (passive, one read per animation frame), `resize` and `os-tone-change`. The read: `document.elementsFromPoint(innerWidth / 2, barBottom - 1)`, skip the bar and its children, take the first element left, and compare `getComputedStyle(el).getPropertyValue('--os-mode').trim()` with `dark`. It toggles `dark` on the `<header>` only, so the phone menu (a sibling `Drawer`) keeps the page tone. Listeners are removed on unmount.
- [ ] **Step 1: Failing tests:** every `siteHeaderCases` fixture still matches; `followTone` server markup has no `dark` and has the transition classes.
- [ ] **Steps 2-4:** fail, implement, pass.
- [ ] **Step 5:** Story: Follows the tone (a `clear` header over a page, a `tone="inverse"` section, and a `toneTurn` section).
- [ ] **Step 6:** Interaction tests: the header is dark while an inverse section is under its bottom edge and light after; over a `toneTurn` section the header turns when the section does, from the event, without another scroll; the opened phone menu is not dark; with reduced motion the class still changes with `transition-duration` `0s`; a `glass` header follows too.
- [ ] **Step 7:** Build, tests, commit `feat(site-header): follow the tone under the bar`. Snapshot: the new story at the top of the page.

### Task 7: `product-demo` options, `product-steps`, and the rule lines

- `product-demo` `prompts` ('Questions that play an answer'). Use when: 'A visitor learns most by asking the product a question and seeing it answer.' Three `Button size="large" type="tertiary" decoIcon="MessageSquare"` questions of at most 28 characters, a `Tag` 'Example', then a `Surface` with the thread: the question as a `Message`, then thinking at 700ms, a tool step (`StepList`) at 1700ms, the reply at 2600ms typed 2 characters every 18ms, then `SourceCard`s. Replies of at most 220 characters. The first answer shows whole on load; nothing plays until a press. A press while one plays starts the new one. With reduced motion an answer shows whole at once. Timers are cleared on unmount. No live region, no text field.
- `product-demo` `clickable-app` ('A picture of the app to click through'). Use when: 'The app has a few areas, and a visitor wants to look around them.' A `Surface` with `TabbedPanels layout="side"`: four areas with `decoIcon` ('Inbox', 'Projects', 'Ask', 'Settings'), each panel built from released parts (`Message`, `List`, `StepList`, `SourceCard`, `Toggle`). A `Tag` 'Example'. No timer.
- `product-demo` rule text: "Put one Button first…" becomes "When the demo moves by itself, put one Button first…"; "Let the visitor pick a scene with a `SegmentedControl`" applies to `scripted`; new do lines for `prompts` (28 and 220 characters, nothing plays until a press) and `clickable-app` (only areas the app has).
- `product-steps` (new case, organism, area marketing, surface site): one option `beside` ('Steps beside a panel'). Use when: 'Getting started takes three to five steps, and each one has its own screen.' `SectionIntro`, then a `Cluster` with the 'Pause'/'Play' Button first and a `Tag` 'Example', then `TabbedPanels layout="side"` of five steps driven by `useAutoAdvance(5)` with its `holdProps`; picking a step calls `setIndex`. Do and dont lines: 6 seconds a step, Pause first, picking pauses, hover and focus hold, start stopped with reduced motion, three to five steps with short labels, no live region. `seenIn` Scindo `apps/marketing/src/app/docs/quick-start.tsx`; `notBuiltYet` names its 4.5 seconds, `div role="button"` steps and missing Pause.
- `tabbed-panels` dont "Do not change the tab on a timer." gains: "The one exception is a product demo with a 'Pause' Button first, as the case 'Product steps' says, with each step shown for at least 6 seconds." Add one do line: "`TabbedPanels` puts the Tabs and panels together. Use `layout=\"side\"` for steps or app areas beside the panel."
- `motion-can-stop` gains a do line: "`SiteSection fadeUnderHeader` may blur and fade a block as it leaves under the header. It is off with reduced motion and fades only the last 160px of a block, so nothing a reader still needs is hidden."
- [ ] Tests (node): each new option renders on the server; prompt labels are at most 28 characters and replies at most 220 (read from the example's exported data or the source); `product-steps` passes `validate`. Interaction: a prompt press shows thinking at 700ms, the tool step at 1700ms, the full reply by 5000ms (`page.clock`); reduced motion shows it at once; prompt labels are not cut at 375 (`scrollWidth <= clientWidth`); `clickable-app` areas switch by click and arrows; `product-steps` Pause is the first Tab stop and steps move at 6s.
- [ ] Snapshots: light, dark and 375 for each new option. Commit `feat(cases): prompts, clickable app and product steps`.

### Task 8: `site-home-page` (new case, page, area marketing, surface site)

Four options. Each a whole page in `PageShell sections`, built only from package parts, for Acme.

| Option | Title | Use when | Stacking |
|---|---|---|---|
| `panels` | Panels on a page that turns | 'One product told in a few calm sections, with a dark turn in the middle.' | `SiteHeader surface="clear-until-scrolled" followTone linkMotion="roll"`; `SiteSection frame="panel" underHeader spacing="none" glow="soft"` with `Hero height="window"` (pill, foot); `SiteSection toneTurn fadeUnderHeader` with `SectionIntro layout="beside"` and `LinkRows`; `CardGrid columns={4}` of point `Card`s (one accent); staggered product tiles (`Grid` and open `Card`s); quotes as `customer-quotes grid`; `SectionIntro beside` with `Accordion look="boxed" icon="plus" grow`; `SiteFooter closing largeName linkMotion="roll"` |
| `product-first` | The app first, then it at work | 'A product people try in minutes, and the page shows it working.' | `SiteHeader surface="glass"`; `Hero layout="centered"` with the app below and `glow="rings"`; `LogoRow layout="wrap"`; statement; `CardStrip` of six `Card`s; the `prompts` demo; setup as `own-agent-setup step-cards`; `PlanGrid layout="columns"`; `Accordion` ruled; `SiteFooter closing` |
| `features` | Many features, some paid | 'A product with many features, where some come with a paid plan.' | `SiteHeader surface="glass"`; `Hero layout="centered"` with a pill and the app; `CardGrid columns={3} ruled` of picture `Card`s, two with 'Pro'; setup card (`Surface`, `CopyField`); `PlanGrid layout="boxes" highlight="border"`; `Closing layout="centered"`; `SiteFooter brandBeside` |
| `rails` | A ruled page | 'A tool for builders, where hairlines and plain boxes fit the brand.' | Every section `frame="rails"`; `Hero layout="centered"` with `glow="soft"`; `LogoRow layout="ruled"`; two `CardGrid ruled` (bento); `MediaRows`; `PlanGrid layout="boxes"`; `Closing layout="centered"` in a `glow="soft"` section; `SiteFooter` with one row of `links` |

- Do lines: one `SiteHeader` and one h1; each section in a `SiteSection`; one moving part a page; `toneTurn` and `fadeUnderHeader` not on the first section. Dont: no product names, no second Pause-less motion. `seenIn`: oneSlash homepage, Scindo, Commentify website, aaside pages (paths from the inventory).
- [ ] Tests: each option renders on the server; one h1 each; no `className`. Interaction: no sideways scroll at 375; in `panels` the header turns over the turned section. Snapshots: `shell` at 1024 and 375, light and dark. Commit `feat(cases): site home page`.

### Task 9: `content-home-page` (new case, page, area content, surface site)

| Option | Title | Use when | Stacking |
|---|---|---|---|
| `docs` | Docs for something | 'The site is the docs or the guide for something, and readers come to find a page.' | `SiteHeader surface="glass"`; `Hero` with a large `mark`, `height="window"`; `MediaRows alternate` of three `MediaRow`s, each with one check line; section links as `section-index cards`; `SiteFooter` with one row of `links` |
| `portfolio` | One person's work | 'One person shows their work, and the work is the page.' | `SiteHeader`; `SiteSection frame="panel" underHeader` with `Hero layout="left"` and `media` a `CardGrid columns={4}` of open `Card`s, two `locked`; then filter tabs as `category-filter many`; `CardGrid layout="masonry"` of project `Card`s; no footer |

- This is the first case use of `MediaRow` (design doc: `MediaRow` first appears in `rails` and `docs`).
- [ ] Tests, snapshots and commit as Task 8: `feat(cases): content home page`.

### Task 10: README, design doc and checks

- [ ] **Step 1:** README count line (`README.md:73`): three new cases, "181: seventeen rules and 164 design cases". Version words unchanged.
- [ ] **Step 2:** In the design doc: the twelve changes at the top of this plan, under `SiteSection`, `SiteHeader`, `CardStrip`, `product-demo`, Page recipes and the batch 4 line. Add a `TabbedPanels` section. Replace "when it is a quarter into view" with the 25% trigger.
- [ ] **Step 3:** Run every check in Global Constraints. Expected: all pass, released snapshots unchanged. Commit `docs(site-sections): batch 4 changes`.

### Task 11: Draft PR and review page

- [ ] Push and open a draft PR. A private review page: each new part and option in light and dark at 1024 and 375, the use-when lines, rule text before and after (`product-demo`, `tabbed-panels`, `motion-can-stop`), the changes above, numbered calls with my picks. Wait for the owner.

### Task 12: Release, after the owner's yes only

- [ ] Apply the owner's answers, bump to 2.42.0, `CHANGELOG.md`, `README.md` version lines, build, merge. CI publishes. Clean up.
