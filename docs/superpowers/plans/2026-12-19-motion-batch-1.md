# Motion batch 1 (2.44.0, press and open) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Built in one session, then one fresh reviewer checks the whole branch.

**Goal:** Pressed parts give way under the finger and spring back, the Switch can be dragged, and menus grow out of the point pressed.

**Architecture:** Springs are tokens. The build samples them into CSS `linear()` easings, and `internal/spring.ts` runs the same numbers for moves that start from any place or speed. Motion that follows a finger is an additive Web Animation, so it adds to a position the app gave the control, in Tailwind v3 (`transform`) and v4 (`translate`, `scale`) alike. Press feedback is one listener on the window that acts on `[data-os-press]`, so parts need no new handlers.

**Tech Stack:** React 18/19, TypeScript, Tailwind v3/v4 classes, Web Animations, node:test, Playwright.

**Spec:** [2026-12-19-motion-design.md](../specs/2026-12-19-motion-design.md), batch 1

## Global Constraints

- No new runtime dependency. Only `transform`, `translate`, `scale`, `opacity` and `clip-path` change while animating.
- React 18 and 19, Tailwind v3 and v4, server render. Callbacks fire as often as today.
- Locked markup changes only for Button, IconButton, MenuItem, Tag, Card, LinkCard, LinkRows (links only), Switch, Popover, Select and PeoplePicker.
- A loading or disabled control does not move. Reduced motion lands at once.
- Case text: plain words, short sentences, no em dashes.
- `dist/` and `native/` are generated and committed. No merge or release before the owner reviews.

## Review Focus

1. A touch that turns into a scroll on a button or row: the press lets go and no click is made (Task 3).
2. An app that centers a button with `-translate-y-1/2`: it stays centered while pressed, in both Tailwind versions (Task 3).
3. A parent that ignores or delays a Switch change: the knob goes back, then follows a late change (Task 4).
4. A drag on a Switch ends with a click event: the change fires once, not twice (Task 4).
5. A menu opened from the keyboard, or by code after an old click: it grows from the trigger, not from a stale point (Task 5).

## Decisions

- Press depth is `clamp(1 - 8.4 / width, 0.93, 0.98)`: 93% up to 120px, 98% from 420px. Cards and rows with links are always 98%.
- Press in uses the `open` spring, and coming back uses `press`. Lean is 18% of the finger's move, 9px at most, on Button and IconButton only.
- `overlayTransition` (Modal, Tooltip) is unchanged, as the design says. Tabs keep `pressFeedbackAny`.
- Swift and Kotlin springs wait for batch 4. `tokens.json` gets them now.

### Task 1: Spring tokens

**Files:** Modify `designTokens.js`, `scripts/tokens/validate.js`, `emit-tokens-css.js`, `emit-dtcg.js`, and their tests. Create `scripts/tokens/spring.js`, `scripts/tokens/spring.test.js`.

**Produces:** `tokens.motion.spring[name] = { stiffness, damping }`; `sampleSpring({stiffness, damping}) -> { duration: '<n>ms', easing: 'linear(...)' }`; CSS `--os-spring-<name>` and `--os-spring-<name>-duration`.

- [ ] Tests first: the seven value pairs; `tokens.css` has both variables for each, the plain variables hold the fallback easing, and the `linear()` ones sit in `@supports (transition-timing-function: linear(0, 1))`; every easing starts at 0 and ends at 1; `open` and `zoom` are at least 0.95 by 150ms and never above 1.01; `validateTokens` rejects a missing number and a damping that does not oscillate (`damping >= 2 * sqrt(stiffness)`); `tokens.json` has `spring.open.stiffness` as a `number`.
- [ ] Fallbacks: `ease-spring` for `press`, `switch`, `settle`; `ease-emphasized` for the others.
- [ ] Run `node --test scripts/tokens/*.test.js`, then commit.

### Task 2: The core

**Files:** Create `internal/reducedMotion.ts`, `internal/spring.ts`, `internal/layer.ts`, `internal/drag.ts`, `scripts/motion-core.test.js`. Modify `components/slidingIndicator.tsx`, `components/onThisPage.tsx` (import only).

**Produces:**
- `prefersReducedMotion(): boolean`
- `SPRINGS`, `springAt(offset, velocity, spring, seconds): [offset, velocity]`
- `runSpring({ from, velocity?, to, spring, precision?, onFrame(values, velocities), onEnd? }): { stop() }`, arrays of numbers
- `layer(el): { set(transform), clear() }`, additive
- `drag(el, { axis, canStart?, onStart?, onMove(delta, velocity), onEnd(delta, velocity, cancelled) }): () => void`

- [ ] Tests first: `SPRINGS` equals the tokens; `springAt` matches the sampled CSS easing; a run lands exactly on its target; stop then run again keeps place and speed; reduced motion calls `onFrame(to)` and `onEnd` at once. For `drag`: nothing under 6px; gives up when the other axis leads; speed from the last 90ms; a cancel reports `cancelled`; a pointer click after a drag is stopped and a keyboard click is not; a sideways touch within 24px of the window's edge is ignored.
- [ ] Commit.

### Task 3: Press

**Files:** Create `internal/press.ts`, `tests/motion.spec.ts`, `stories/Motion.probe.stories.tsx`. Modify `components/sharedStyles.tsx`, `button.tsx`, `iconButton.tsx`, `menuItem.tsx`, `tag.tsx`, `card.tsx`, `linkCard.tsx`, `linkRows.tsx`, `playwright.config.ts` (a `webkit` project for `motion.spec.ts` only), `package.json` (`test:motion`), and the locked markup in `scripts/`.

**Produces:** `pressable(kind?: 'lean' | 'flat'): { 'data-os-press': string }`, `pressPoint(within: Element): { x, y } | null` (offset from the element's top left).

- [ ] Browser tests first, in Chromium and WebKit: the pressed point stays still while the button shrinks; it leans and never past 9px; it is back to no transform after release; a button centered with a transform stays centered; a disabled and a loading button do not move; `pointercancel` lets go; Space and Enter press around the center; reduced motion does not spring.
- [ ] Remove `pressFeedback`. Commit.

### Task 4: Switch drag

**Files:** Modify `components/switch.tsx`, `tests/motion.spec.ts`, locked markup.

- [ ] Browser tests first: a drag past half calls `onChange` once; a short drag calls nothing; a flick changes it; a busy or disabled switch does not move; a parent that ignores the change sees the knob return after 0.1s; a late change still moves it; a click still works.
- [ ] Commit.

### Task 5: Popover, Select, PeoplePicker

**Files:** Modify `components/sharedStyles.tsx`, `popover.tsx`, `select.tsx`, `peoplePicker.tsx`, `tests/motion.spec.ts`, locked markup.

- [ ] Browser tests first: the Popover's origin is the point pressed, and the trigger's center from the keyboard; the list scales in height only; both are at rest within 200ms.
- [ ] The transition lists `scale` beside `transform`, because Tailwind v4 moves `scale-*` by the `scale` property.
- [ ] Commit.

### Task 6: Cases

**Files:** Create `cases/motion-in-your-hand/case.js`. Modify `cases/motion-can-stop/case.js`.

- [ ] Run `node --test scripts/cases/*.test.js`. Commit.

### Task 7: Release prep and checks

- [ ] CHANGELOG 2.44.0, `package.json` version, `npm run build`, commit `dist/` and `native/`.
- [ ] `npm test`, `npm run check:contrast`, `npm run build-storybook`, `npm run test:interactions`, `npm run test:visual` (no snapshot changes), `npm run test:motion`.
- [ ] A fresh reviewer reads the whole branch. Fix what it finds.
- [ ] Review page from the real build, light and dark, for a phone.
