# Motion batches 2 to 4 (in 2.44.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Built in one session, then one fresh reviewer checks the whole branch.

**Goal:** Sheets, toasts, rows and pictures follow the finger, pages slide and grow out of their cards, and the native packages get the same springs.

**Architecture:** A `mover` (one value with a place, a speed and a spring) sits on the core of batch 1. Parts write its value to the element's style. `flip` moves rows from where they were seen to where a render put them. `usePages` runs two pages side by side and is shared by `Pager`, `Lightbox` and `TabbedPanels`.

**Tech Stack:** React 18/19, TypeScript, Tailwind v3/v4 classes, node:test, Playwright (Chromium and WebKit), Swift, Kotlin.

**Spec:** [2026-12-19-motion-design.md](../specs/2026-12-19-motion-design.md), batches 2, 3 and 4

**Change to the spec:** on 2026-12-19 the owner asked for all batches in one release, with one review at the end. So everything ships as 2.44.0.

## Global Constraints

- The constraints of [batch 1](2026-12-19-motion-batch-1.md) hold. Nothing is pushed, merged or released before the owner's review.
- Released props keep their meaning. A controlled callback fires once, on release. With no change from the app after 0.1 s, the thing springs back. A later change still moves it.
- A swipe is for touch and pen. Each one also has a button and a key.
- At rest, no part keeps a transform, a clip, an inert mark or a ghost.

## Review Focus

1. An app that refuses a swipe ("unsaved changes"): the Drawer, row or page goes back and stays usable (Tasks 2, 3, 5).
2. A second action during a move (reopen while closing, Next twice, Back while a page opens): nothing is left hidden, inert or out of place (Tasks 2, 5, 6).
3. A list that changes from the server while a row is held: the drag ends and no wrong row is moved (Task 3).
4. A swipe inside a swipe (a Switch or a table in a `Pager`): the inner one wins (Tasks 1, 5).
5. A long list scrolled down, opened into a page and closed: the scroll and the focus come back (Task 6).

## Decisions

- Swipe limits are the try-out's: a Drawer at `y + v * 0.18 > 45%`, a page at `42%`, a row or toast at `42%` or 550 px per second.
- A lifted row is scaled by 1.035 and gets the elevated fill and a shadow. The small tilt of the try-out is left out: it stays tilted when the hand holds still.
- A row taken out of `items` after its `rowAction` is drawn by a copy of its element until it is gone. The copy is hidden from screen readers.
- `TabbedPanels` slides only after a tab press, a key or a swipe. A change from anywhere else swaps, so `useAutoAdvance` is as today.
- `OpenFrom` with a new `openId` while open swaps the page with no motion. That step belongs to `Pager`.
- The button of a `rowAction` is named for its row: 'Archive Budget review'.

### Task 1: Core

**Files:** Create `internal/mover.ts`, `internal/flip.ts`. Modify `internal/drag.ts`, `scripts/motion-core.test.js`.

**Produces:** `mover(draw) -> { at, speed, moving, put(x), go(to, spring, { velocity?, past?, onEnd? }), stop() }`; `past` ends the move as it passes its stop. `flip(spring)`. `drag`: `onMove(delta, velocity, at)` with the pointer's place, the innermost drag of an axis wins, `ownsSwipe(target, root)`.

- [ ] Tests first: `go` keeps place and speed; `past` ends on crossing; an inner `x` drag stops an outer `x` one and not a `y` one; a prevented `dragstart` does not end a drag.

### Task 2: Drawer and Toaster

- [ ] Tests first, both engines: drag past 45% closes once; a short drag goes back; a flick closes; a refused close goes back; reopen while closing; no transform at rest; a Modal in the panel covers the window; the grab bar shows only on a bottom sheet; toast swipe by touch, not by mouse; its timer waits while held; the others close the gap.

### Task 3: ItemList

- [ ] Tests first: drag by the handle with mouse and touch calls `onReorder` once; others make room; refused goes back; Escape puts it back; a list changed while held; scrolls near the edge; keyboard moves slide; body drag onto a folder still works; `rowAction` by button, by swipe, refused; focus after the button.

### Task 4: DropZone and Composer

- [ ] Swell by 1% and lift the icon while files are over. None under reduced motion.

### Task 5: Pager, Lightbox, TabbedPanels, Calendar

- [ ] Tests first: buttons and swipes step once; ends stretch; focus stays; name and place are said; the leaving page is inert; height; inner scrollers and fields keep their swipe; refused goes back; Next twice; Lightbox 40px; a leaving video stops; TabbedPanels swaps when it steps by itself; Calendar's month name and arrows stay still.

### Task 6: OpenFrom, and the route test

- [ ] Tests first: grows from the item and back; scroll and focus both ways; item off screen fades; Back while opening; server render of an open page.
- [ ] Test view transitions between real addresses in the docs site. Ship the helper only if a slow page does not freeze the screen for more than 0.2 s.

### Task 7: Native

- [ ] `ODSSpring` and `OdsSpring` from the tokens, with tests. The feedback table and the six rules in the native guide.

### Task 8: Cases, stories, changelog

- [ ] New `step-between-records` and `open-from-a-card`. Update `list-order`, `archived-item`, `side-pane`, `image-viewer`, `move-to-folder`, `motion-in-your-hand`.

### Task 9: Checks, fresh review, one review page for everything
