# Design Cases, Batch 10 (Small Items Left From Reviews) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the owner's list of small items left from the batch 2 to 9 reviews: make the flaky tests stable, fix five parts for screen readers and numbers (`Toaster`, `Select`, `Popover`, `formatMoney`, `Progress`), add a percent change in points, four tiles at 768px inside an `AppShell`, a `Markdown` part, three new cases (cookie choice, newsletter sign-up, plan comparison) and trial and refund amounts in the billing cases, as `oneslash-design-system` 2.25.0, then show them on the docs site and in the claude.ai Design System artifacts.

**Architecture:** Same as batches 1 to 9. A part is `components/<name>.tsx` with pure helpers in `internal/`, a story, a native row and tests. A case is `cases/<id>/case.js` plus one `.tsx` per option. `npm run build` validates the cases, runs the ODS-only and product-name checks, and emits `dist/cases.json`, `dist/cases/<id>.md`, the DESIGN.md index and the generated stories. The screen reader fixes change only client-rendered output (`Toaster`'s announcer, an open `Popover`) or one attribute set (`Select`). Every other output stays byte-identical, and capture tests pin it.

**Tech Stack:** Node 20+ (`node --test`), TypeScript, React 18/19, Tailwind v3 and v4 consumers, Storybook 8.6 + Playwright (snapshot gate and interaction tests), Next.js 15 (docs site).

**Spec:** `docs/superpowers/specs/2026-11-27-design-cases-design.md` ("A new part" rules; cases are ODS-only). House format, standing decisions and release tasks: `docs/superpowers/plans/2026-11-29-design-cases-batch-9.md`. Where each item was left: batch 3 and 4 plans ("a markdown renderer", "a toast announcer for screen readers"), the 2.20.0 note "`formatMoney` assumes a currency with two decimals", and the batch 6 plan (percent tiles, the `Progress` warning bar). The owner's list for this batch is the requirement set. Its items are numbered 1 to 13 below, and every task names the items it closes.

## Items at 2.24.0 (checked 2026-11-29 at `3c3b3ba`)

Every item is still open. None is dropped.

| # | Item | Proof it is open at 2.24.0 | Task |
|---|---|---|---|
| 1 | A toast is heard | `Toaster` renders `null` until the first toast, then mounts an `Alert` that already holds its text in `role="status"`. Many screen readers ignore a live region that arrives already filled. | 5 |
| 2 | Select's value | The combobox `div` takes its name from `aria-label` only. The chosen label is plain text inside it, and nothing ties that text to the control's name or value. Task 6 step 1 measures what Chromium exposes. | 6 |
| 3 | Popover names | `Popover` renders `role="dialog"` with no name, every time. It takes no `aria-label` and no `aria-labelledby`. | 7 |
| 4 | Markdown | There is no renderer. Batch 3: "ODS has no markdown renderer". Scindo (`MessageContent.tsx`) and Commentify (`GitHubMarkdown.tsx`) both use `react-markdown` with `remark-gfm`. | 8 |
| 5 | Cookie banner | No case exists. No product asks for consent. Scindo's marketing site loads `@vercel/analytics` (`apps/marketing/src/app/layout.tsx`). | 9 |
| 6 | Newsletter sign-up | No case exists. No product has a sign-up form. The `site-footer` `columns` example links to 'Newsletter' and nothing more. | 9 |
| 7 | Plan comparison table | No case exists. Scindo's `/compare` pages (`apps/marketing/src/app/compare/compare-page.tsx`) draw a grid of `div`s with no table semantics and hide the header row on a phone. | 9 |
| 8 | Trial and refund amounts | No billing case mentions a trial. `invoice-list` shows 'Refunded' as a Tag on a $24.00 row, with no refund amount and no refund row. Scindo treats `trialing` as active and says nothing about it (`BillingSettings.tsx` line 42). | 10 |
| 9 | `formatMoney` for non-two-decimal currencies | `money()` always sets `minimumFractionDigits: 2, maximumFractionDigits: 2`, so JPY prints '¥1,240.00'. | 2 |
| 10 | Percent change in points | `StatTile format="percent"` with `previous` calls `formatChange`, which gives a relative change: 12% against 9.6% reads 'Up 25% from last week'. | 2 |
| 11 | Four StatTiles at 768px in an AppShell | `Grid columns={4}` turns on at `md` (768px). At 768px, `AppShell` takes 16rem for the sidebar and pads `main` with `p-xxlarge`, which leaves about 94px per tile. That is narrower than '2 h 24 min' at h5. | 3 |
| 12 | Light-theme warning meter | `Progress` draws the warning bar in `bg-warning-main`, which is 2.35 to 2.51:1 on `background.default` in every light theme. The pair is not gated. | 4 |
| 13 | Flaky tests (batches 8 and 9) | These still fail now and then: EmojiPicker in-popover dark 375 visual, inline-form-feedback inline-alert dark visual, DateField 'Create Token' at 375, LineChart interaction, DropZone 'Choose File', and `page.goto` timeouts. | 1 |

Found while checking and not on the list (recorded, not fixed; see Call 23). The `Progress` `primary` bar is `bg-accent-main`, which is 1.53:1 (Clay light) and 1.60:1 (default light) on `background.default`.

## Global Constraints

- **Two repos.**
  - Part A: `/Users/jk/Desktop/oneSlash/design-system`, worktree `/Users/jk/Desktop/oneSlash/design-system-wt-cases10`, branch `feat/design-cases-batch-10`, cut from `origin/main` at 2.24.0 (`3c3b3ba`). Check `git log` before each commit, because another session may commit to the same branch.
  - Part B: `/Users/jk/Desktop/oneSlash/design-system-docs`, branch `feat/cases-batch-10`, cut from `origin/main` after 2.25.0 is on npm and its bump PR has merged.
- **Release version `2.25.0`** (additive, minor). `dist/` and `native/` are committed.
- **The release does not wait for the owner** (owner, 2026-11-29: go on without asking). Task 14 builds the review page for the record. Every call in "Calls" is applied as picked, and the release follows at once.
- **Published output never names a product and never carries `notBuiltYet` or `seenIn`.** Both stay in `cases/<id>/case.js`, and the generator strips them. The build fails on a product name (Scindo, Commentify, jinhwankim.com, oneSlash homepage, ODS docs) in any published field or example. Every new case still needs `seenIn` and a `notBuiltYet` verified at `origin/main`.
- **Read product code only at `origin/main`:** `git -C <repo> fetch -q && git -C <repo> show origin/main:<path>`. Every repo is read-only. The repos, with the commit each was at when mined:
  - Scindo `/Users/jk/Desktop/oneSlash/scindo` (`161d0f9c`)
  - Commentify's app `/Users/jk/Desktop/oneSlash/commentify/commen` (paths start at `src/`; `0fb5dd2`)
  - Commentify admin `/Users/jk/Desktop/oneSlash/commentify-admin` (`6ce7acb`)
  - Commentify website `/Users/jk/Desktop/oneSlash/commentify-website` (`e4c3711`)
  - homepage `/Users/jk/Desktop/oneSlash/oneslash-homepage` (`429b7ef`)
  - ODS docs `/Users/jk/Desktop/oneSlash/design-system-docs` (`22df217`)
- **The portfolio is the private repo `kim1017/portfolio`.** Read it at `main` (`ec38b4f`) with `gh` only, and never change it: `gh api 'repos/kim1017/portfolio/contents/<path>?ref=main' --jq .content | base64 -d`. Never copy its text, name, photos, links or contact details. In plans, commits and the review page, call its owner only "the owner". In `case.js`, use the `seenIn` product label the released cases already use for it.
- **Never copy product copy.** Every string in a case or an example is written for Acme. Mined strings appear below only to show what a product does today.
- **Binding cases.** Read these before writing a case. A new case must not contradict one:
  - the fourteen rules, especially `form-errors`, `success-feedback`, `settings-save`, `one-main-action`, `number-format` and `confirm-dialogs`;
  - `pricing-section`, `plan-picker`, `plan-change-confirm`, `billing-page`, `invoice-list`, `status-label`, `site-footer`, `page-end`, `check-your-email`, `stat-row`, `dashboard`, `usage-meters`, `message-row`, `ask-page` and `reply-sources`.
- **Standing decisions:**
  - Use "Log In / Log Out / Sign Up".
  - Use Title Case on visible Button labels, tabs, menu items and Modal titles, with short prepositions lowercase.
  - Use sentence case for messages, page headings, toasts and icon-button names.
  - A loading Button keeps its label and stays focusable. Only success changes a label ('Saved' for 2 seconds). Never write 'successfully'.
  - Menus are `<Popover returnFocus>` around `<Menu navigable aria-label="…">`.
  - Dates in text are 'Nov 16, 2026' and times '2:40 PM'. "Today" in examples is Nov 16, 2026.
  - Money goes through `formatMoney` and counts through `formatCount`.
  - A bad email reads 'Enter an email address, like name@example.com.'
- **Examples are 100% ODS** (`scripts/cases/ods-only.js`):
  - imports only from `react`, `lucide-react` and `../../components/<name>`;
  - no lower-case JSX, `className` or `style`, and no `window`, `document` or `globalThis`;
  - the first line is `'use client';`, with no React import;
  - server-rendered with no `console.error`;
  - timers in refs, cleared on unmount;
  - ids are `<case-id>-<thing>`.
  - Made-up people are Dana Lee, Ben Carter and Omar Reyes. The agent is 'Acme Agent'.
- **Byte-identical when unused.** Before changing a released part, capture today's markup in `scripts/components.test.js` (`htmlWhenReady`, constants named `<part>224`). The capture passes before and after the change. The only output changes allowed are the four fixes, each with a `Fixed` line in the CHANGELOG:
  - `Select`'s naming attributes;
  - the `Progress` warning bar class;
  - `formatMoney` for a currency whose own decimals are not 2;
  - `StatTile format="percent"`'s change line.

  `Toaster` and `Popover` change only after mount, which a server render never shows, so their server captures stay equal. Class names must mean the same in Tailwind v3 and v4: plain utilities only, no container queries, no arbitrary variants.
- **Every new part needs:**
  - a row in `native/mapping.js`;
  - a story `Components/<Name>` in light and dark;
  - a render test in `scripts/components.test.js`;
  - `'use client'` when it uses hooks;
  - its pure helpers in `internal/`, with unit tests.

  Keyboard and screen reader behaviour gets interaction tests in `tests/interactions.spec.ts`. Probe stories are tagged `test-only`, `!dev` and `!autodocs`. Stories do not import `@storybook/test`.
- **No new dependency.** ODS depends on `@popperjs/core`, `lucide-react` and `react-popper` only. No markdown library: the products' `react-markdown` stays in them.
- **No new colour token.** The warning bar moves to the existing `warning.fill`. Task 4 adds `warning.fill on background.default` as a gated pair at 3:1, and `npm run check:contrast` must pass in every theme and mode.
- **A case's claims about tests are checked, not assumed.** Before a `do` line, a commit message or the review page says a behaviour is tested, find the test by name and run it.
- **Case text:** plain words and short sentences (under about 30 words), with no em dashes. `do` lines start with a verb, and `dont` lines start with "Do not". Case titles are short noun phrases. Every area used is already in the validator's `AREAS`, so the validator does not change.
- **After every task, run:**
  1. `npm test` (it builds first);
  2. `npm run check:contrast`;
  3. `npm run build-storybook`;
  4. snapshots for new or changed stories only: `npx playwright test tests/stories.spec.ts -g '<story id>' --update-snapshots` (375px too);
  5. `npm run test:interactions`;
  6. the full `npm run test:visual`, with 0 failures.

  Open every new or re-shot PNG and check that it shows only what the task meant. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Hostile or half-written markdown.** Expected:
   - `[x](javascript:alert(1))` and `[x](data:…)` print 'x' with no link, and `<script>` prints as text;
   - an unclosed ```` ``` ```` fence (a reply still streaming) renders as a code block to the end;
   - `#Heading` with no space is text;
   - 20,000 lines parse in under 200 ms, because the parser is one linear pass with no backtracking regex.

   Test in Task 8.
2. **Currencies at their edges.** Expected:
   - `formatMoney(1240, { currency: 'JPY' })` is '¥1,240';
   - KRW 1240 is '₩1,240';
   - KWD 1240 is 'KWD 1,240.000';
   - JPY 0.4 is '< ¥1', and KWD 0.0004 is '< KWD 0.001';
   - compact JPY 1,234,567 is '¥1.2M';
   - USD output is byte-identical to 2.24.0 for every value the old tests use;
   - a code Intl rejects ('US') prints '–' and does not throw.

   Test in Task 2.
3. **A change in points at its edges.** Expected:
   - 0.12 against 0.09 is 'Up 3 pts from last week', and 0.12 against 0.11 is 'Up 1 pt from last week';
   - 0.1204 against 0.12 is 'Up < 1 pt from last week';
   - 0.12 against 0 is 'Up 12 pts from last week', not 'New this week', because 0% is a value;
   - equal values read 'No change from last week'.

   Test in Task 2.
4. **Toasts in a burst, a repeat, and a toast at load.** Expected:
   - three toasts fired within 50 ms are each heard once, in order;
   - the same text fired twice is heard twice;
   - an error goes to the assertive region;
   - a toast fired in the first effect after hydration is still heard (the regions mount first, the text after);
   - the visible toast carries no live role, so nothing is heard twice.

   Test in Task 5.
5. **Four tiles at 768px in an AppShell, and with a SidePane.** Expected:
   - at 768 the tiles sit two across with no tile narrower than its widest value ('2 h 24 min', '$12.4K');
   - at 1024 they sit four across;
   - at 1280 with a `SidePane` open, the page never scrolls sideways and no value is clipped.

   Test in Task 3.

---

## Part A: design-system

### Task 1: Stable tests (item 13)

First, so every later task's checks can be trusted.

**Files:** modify `tests/interactions.spec.ts`, `tests/stories.spec.ts`, and possibly one story or `playwright.config.ts` (only where a cause below says so).

**Causes found while writing this plan (each to be confirmed by reproduction):**
- **`page.goto` timeouts, and layout reads that move.** `index.css` imports Inter and Fira Code from `fonts.googleapis.com` with `display=swap`. `tests/stories.spec.ts` routes every non-localhost request to a placeholder, but `tests/interactions.spec.ts` (225 `page.goto` calls, 4 workers) routes nothing. As a result:
  - `goto` waits for `load` on the network and times out when Google is slow;
  - a font that arrives late swaps in and moves text after a `boundingBox()` read.
- **DateField 'Create Token' at 375** reads `before` right after `goto`, before fonts settle. This is the same font swap.
- **LineChart** reads `marker.boundingBox()` once, right after `keyboard.press`, without waiting for React to render the move. Also suspect the font swap.
- **DropZone 'Choose File'** calls `button.focus()` and presses Space while React is still re-rendering after `setFiles`. Suspect the second `filechooser` racing with that render.
- **EmojiPicker in-popover dark 375 (visual)**: Popper positions in a later frame than the animation-finish loop checks, and colour emoji glyphs rasterize lazily. Suspect both.
- **inline-form-feedback inline-alert dark (visual)**: `Alert` flips `isVisible` from a 10 ms timer after mount. Suspect a shot taken between the mount and that flip.

- [ ] **Step 1: Reproduce.** For each test, run `npx playwright test <spec> -g '<title>' --repeat-each=30 --workers=4`. Write the failure count and the error in a scratch note. A test that does not fail in 30 runs is run 100 times before its cause is called unknown.
- [ ] **Step 2: Route the network in interaction tests.** Add a `test.beforeEach` in `tests/interactions.spec.ts`. Fulfil `fonts.googleapis.com` and `fonts.gstatic.com` with an empty 200 `text/css`, and every other non-localhost request with the visual spec's placeholder PNG. Move that PNG into a shared `tests/offline.ts` with `export async function offline(page: Page): Promise<void>`, and use it from both specs. Re-run step 1 for the goto and DateField cases. Expected: 0 failures in 30.
- [ ] **Step 3: Fix the reads that do not wait.**
  - Replace each one-shot `boundingBox()` read that follows a key press in the LineChart, DateField and DropZone tests with `await expect.poll(async () => …).toBe…`.
  - In DateField, wait for `document.fonts.ready` before reading `before`.
  - In DropZone, wait for `getByTestId('files')` to show the file before the second chooser, then `await expect(button).toBeFocused()` before Space.
- [ ] **Step 4: Settle the two visual shots.**
  - In `tests/stories.spec.ts`, make the settle loop also wait until no element under `#storybook-root` or `body > [data-popper-placement]` changes its `getBoundingClientRect()` across three frames.
  - For the emoji, wait for `document.fonts.load('16px "Apple Color Emoji"')` when that font exists.
  - If the Alert shot still flips after this, wait for the alert's `opacity-100` class before the shot. Do not change `Alert`.
- [ ] **Step 5: Prove it.** Run each formerly flaky test with `--repeat-each=30`: 0 failures. Then run the full `npm run test:interactions` and `npm run test:visual` twice in a row: 0 failures. Record any test still flaky after a real attempt, with its cause and why it cannot be fixed, in the commit body and on the review page. Do not add `retries`.
- [ ] **Step 6: Commit** `test: interaction tests run offline and wait for what they measure`.

### Task 2: Money in a currency's own decimals, a percent change in points (items 9, 10)

**Files:** modify `components/formatNumber.ts`, `components/statTile.tsx`, `scripts/components.test.js`, `stories/StatTile.stories.tsx`, `native/mapping.js` (the `statTile` row: "a percent's change is in points").

**Interfaces:**
- Produces `formatMoney(n, { currency = 'USD', compact = false })`, with the signature unchanged. The decimals are the currency's own (`new Intl.NumberFormat('en-US', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits`), used as both minimum and maximum. The "under the smallest unit" line uses that unit (`10 ** -digits`): '< $0.01', '< ¥1', '< KWD 0.001'. Cache one formatter per currency and compact flag in a `Map`. A `RangeError` from Intl returns '–'.
- Produces `formatChange(value, previous, period = 'week', { as = 'relative' }: { as?: 'relative' | 'points' } = {})`. With `as: 'points'`, `value` and `previous` are fractions, and the change is `Math.round((value - previous) * 100)` points:
  - 'Up 3 pts from last week' and 'Down 1 pt from last week', singular at 1;
  - 'Up < 1 pt' and 'Down < 1 pt' when the difference is not zero but rounds to 0;
  - 'No change from last week' when the values are equal;
  - no 'New' case.

  The default stays relative and byte-identical.
- `StatTile format="percent"` passes `{ as: 'points' }`. Every other format is unchanged.

- [ ] **Step 1: Capture.** Add `test('formatMoney in USD prints as on 2.24.0')` with every USD value the current tests use, plus -1240.5, 0.004, -0.004, 12345 compact and 1,234,567 compact, as literal expected strings taken from the 2.24.0 output. Add `test('StatTile renders as on 2.24.0')` for `format` count, money and duration with `previous`, as `statTile224`. Run `npm test`: PASS.
- [ ] **Step 2: Write failing tests:**
  - `'formatMoney uses the currency's own decimals'`, with the Review Focus 2 values;
  - `'formatMoney prints a dash for a currency Intl rejects'`;
  - `'formatChange in points'`, with the Review Focus 3 values;
  - `'a percent StatTile says its change in points'` (0.12 against 0.09 renders 'Up 3 pts from last week').
- [ ] **Step 3: Run** `npm test`. Expected: the new tests FAIL and the captures PASS.
- [ ] **Step 4: Implement.** Update the JSDoc of both functions. Add a story `StatTile/Percent` (a percent tile with `previous`). Run: PASS. Shoot the new story (light and dark), and check that no other StatTile shot changed. Run the full checks.
- [ ] **Step 5: Commit** `fix: money in a currency's own decimals, a percent change in points`.

- [ ] **Extra (added by the controller): month BarChart labels at 375.** On the docs site the `components-barchart--month` story's x labels are cut short and nearly touch at 375px. Apply the same rule LineChart got in batch 9 (`labelEvery` by point count, no DOM measuring) to BarChart, with a unit test and a 375 interaction check that labels do not overlap or truncate; re-shoot only what changes.

### Task 3: Four tiles inside an AppShell (item 11)

**Files:** modify `components/layout.tsx` (`Grid`), `stories/StatTile.stories.tsx`, `scripts/components.test.js`, `tests/interactions.spec.ts`, `cases/stat-row/tiles.tsx`, `cases/stat-row/case.js`, `cases/dashboard/numbers-first.tsx`, `cases/dashboard/work-first.tsx` (only if it has a four-tile Grid), `native/mapping.js` (the `grid` row, if it names breakpoints).

**Interfaces:**
- Produces `Grid` `from?: 'md' | 'lg'` (default `'md'`, byte-identical). With `'lg'`, the column count applies from `lg` (`lg:grid-cols-N`, a second static map like `mdColumns`). Below `lg`, the Grid has two columns for `compact` and one otherwise.
- The stat-row rule: "Inside an `AppShell`, give the row `from=\"lg\"`: from md the sidebar takes the room four tiles need."

- [ ] **Step 1: Write the failing interaction test** `'four tiles in an AppShell fit at 768, 1024, and 1280 with a pane open'` (Review Focus 5) against a new story `StatTile/InAppShell`. The story is tagged `tablet`: an `AppShell` with a sidebar and four tiles at their widest values. A probe arg `pane:!true` opens a `SidePane`. For every tile, assert `scrollWidth <= clientWidth`, no value wraps (one line box), and `document.documentElement.scrollWidth <= innerWidth`. Run it. Expected: FAIL at 768 with today's `Grid columns={4}`.
- [ ] **Step 2: Capture** `grid224` (a `Grid compact columns={4}` and a `Grid columns={3}`). Write the failing render test `'Grid from lg sets its columns from lg'`.
- [ ] **Step 3: Implement** `from`. Use it in the story and in every case example that puts four tiles inside an `AppShell`, found with `grep -l "AppShell" cases/*/*.tsx | xargs grep -l "columns={4}"`. Add the `do` line to `stat-row`. Run: PASS at 768, 1024 and 1280. Shoot `StatTile/InAppShell` (768 light and dark) and the changed case examples. Run the full checks.
- [ ] **Step 4: Commit** `fix: four stat tiles inside an AppShell wait for lg`.

### Task 4: Warning meter contrast (item 12)

**Files:** modify `components/progress.tsx`, `scripts/tokens/contrast-pairs.js`, `scripts/tokens/contrast-pairs.test.js`, `scripts/components.test.js`.

**Interfaces:** the warning bar becomes `bg-warning-fill`. In light, `fill` is `warning.dark` (#A84600, about 4.8:1 on `background.default`). In dark, it is `warning.main`, which is unchanged. The error and primary bars are unchanged (Call 23).

- [ ] **Step 1: Capture** `progress224` (limit at 0.5 and at 1, a share). Write the failing tests `'the Progress warning bar is warning.fill'` and `'warning.fill on background.default is gated at 3'`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.** Add the pair after the chart mark pairs: `add('warning.fill', 'background.default', 3, true)`, with the comment `// The Progress warning bar is a non-text mark: 3:1 on the page.` Run `npm test && npm run check:contrast`: PASS in all five themes, both modes and increased contrast. Paste the 10 ratios into the commit body. Re-shoot every story and case option that shows a warning bar (`grep -rl "warnAt\|kind=\"limit\"" stories cases`), check that each changed only in the bar's colour, then run the full checks.
- [ ] **Step 4: Commit** `fix: the Progress warning bar meets 3:1 in light themes`.

### Task 5: A toast is heard (item 1)

**Files:** modify `components/toaster.tsx`, `components/alert.tsx`, `internal/toaster.ts`, `scripts/toaster.test.js`, `scripts/components.test.js`, `stories/Toaster.stories.tsx` (or its probe file), `tests/interactions.spec.ts`, `native/mapping.js` (the `toaster` row: "SwiftUI posts `AccessibilityNotification.Announcement`; Compose sets `liveRegion` on the snackbar host").

**Interfaces:**
- Produces `Alert` `announce?: boolean` (default `true`, byte-identical). With `false`, the alert has no `role`.
- Produces in `internal/toaster.ts`: `announcementText(item: ToastItem): string` (`message`, then `secondMessage` after '. ' when the message has no end mark) and `liveRegionFor(type: ToastItem['type']): 'polite' | 'assertive'` (errors are assertive).
- `Toaster`, once mounted on the client and when it is the first Toaster, always renders two visually hidden regions, even with no toasts:
  - `<div className="sr-only" role="status" aria-live="polite" aria-atomic="true">`;
  - `<div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">`.

  Each new toast id is queued. Every 150 ms the queue clears the region, then on the next frame writes the next toast's `announcementText`. Each text is cleared 5 s after it is written. The visible toasts render `Alert announce={false}`. The server render is still `''`.

- [ ] **Step 1: Write failing tests:**
  - unit: `'announcementText joins the two lines'` and `'errors are announced assertively'`;
  - render: `'Alert announce false has no role'` and `'Alert renders as on 2.24.0'` (capture `alert224` for every `type`);
  - the existing `'Toaster renders nothing on the server…'` stays as is.
- [ ] **Step 2: Run** `npm test`. Expected: the new tests FAIL and the captures PASS.
- [ ] **Step 3: Implement.** Run: PASS.
- [ ] **Step 4: Interaction tests** in `'Toaster announcer'`, on a probe story `Toaster/AnnouncerProbe` whose buttons fire one toast, three toasts in one handler, the same toast twice, an error, and a toast from a `useEffect` on mount:
  - `'the live regions are in the page before the first toast'`;
  - `'a burst of three is announced once each, in order'`, recording each region's text changes with a `MutationObserver` exposed on `window` by the test;
  - `'the same message twice is announced twice'`;
  - `'an error is announced assertively'`;
  - `'a toast fired on mount is announced'`;
  - `'the visible toast has no live role'`.

  Run: PASS. No snapshot changes (the regions are `sr-only`); confirm with the full visual run.
- [ ] **Step 5: Commit** `fix: Toaster announces each toast through live regions that are there first`.

### Task 6: Select names its value (item 2)

**Files:** modify `components/select.tsx`, `scripts/components.test.js`, `tests/interactions.spec.ts`.

**Interfaces:** the combobox gets an id (`id` or `useId()`) and the value span gets `id={`${comboId}-value`}`. The combobox sets `aria-labelledby={`${comboId} ${comboId}-value`}`, which takes its own `aria-label` first and the shown value second ('Language English'), the same pattern MUI's Select uses. Without an `aria-label`, it sets `aria-labelledby` to the value only, as today's name-from-contents would give. The placeholder is the value text while nothing is chosen. No prop changes.

- [ ] **Step 1: Measure.** Write `'the Select is heard with its label and its value'` in `tests/interactions.spec.ts`. Use `page.getByRole('combobox')` and `toHaveAccessibleName('Language English')`, and print Chromium's AX node through CDP `Accessibility.getPartialAXTree` (`name` and `value`). Run it at 2.24.0 and write the printed `value` in the commit body. Expected: FAIL on the name. If Chromium already exposes the chosen label as `value`, still apply the fix (Call 3) and say so in the commit body.
- [ ] **Step 2: Capture** `select224` (closed, with and without a value, single and multiple) and turn the capture into `'Select renders as on 2.24.0 except its labelledby and the value id'`: strip those two attributes before comparing.
- [ ] **Step 3: Implement.** Run `grep -n "combobox', { name" tests/interactions.spec.ts` and change any `exact: true` match on a Select's name to the new name. Run all tests: PASS. Add a multiple-select assertion: 'Tags Design, Research'.
- [ ] **Step 4: Commit** `fix: Select is named with its label and its value`.

### Task 7: Popover names (item 3)

**Files:** modify `components/popover.tsx`, `components/dateField.tsx`, `scripts/components.test.js`, `tests/interactions.spec.ts`, create `scripts/cases/popover-names.test.js`, modify each case example whose Popover holds something other than a `Menu`.

**Interfaces:**
- Produces `Popover` `'aria-label'?: string` and `'aria-labelledby'?: string`, set on the `role="dialog"` element. When neither is given and the child is a `Menu` (the existing `isMenu` check), the dialog takes the Menu's `aria-label`.
- `DateField` passes `aria-label={label || 'Choose date'}`, the same name its `Calendar` uses.
- A new test fails the build when a case example has a `<Popover>` with neither prop whose only child is not a `<Menu aria-label>`. It reads the TSX AST the way `pricing-plans.test.js` does.

- [ ] **Step 1: Write failing tests:**
  - interaction: `'a Popover is a dialog named by aria-label'`, `'a Popover around a Menu takes the Menu's name'` and `'the DateField calendar popover is named'`;
  - unit: `'every Popover in a case example has a name'`.
- [ ] **Step 2: Run.** Expected: FAIL, and the unit test lists the examples that need a name.
- [ ] **Step 3: Implement**, and name each listed example in sentence case for what it holds:
  - 'Pick a reaction' (`message-reactions/picker.tsx`);
  - 'People on Launch checklist' (`people-row/stack.tsx`);
  - 'Search' (`collapsible-search/popover.tsx`);
  - every other one the test lists, named in the same way.

  Run all tests: PASS. No snapshot changes, since the names are attributes only.
- [ ] **Step 4: Commit** `fix: every Popover has a name`.

### Task 8: Markdown (item 4)

**Files:** create `internal/markdown.ts`, `components/markdown.tsx`, `stories/Markdown.stories.tsx`, `scripts/markdown.test.js`; modify `native/mapping.js`, `scripts/components.test.js`, `index.ts` (export).

**The subset (Call 7):**
- **In:** paragraphs; ATX headings `#`, `##` and `###` (deeper ones read as `###`); `-`, `*` and `+` lists and `1.` lists, one nested level; fenced code with an optional language; `---` rules; inline `**strong**`, `*em*` and `_em_`, `` `code` ``, and `[text](url)` links.
- **Out, shown as plain text:** tables (the source lines go into a `CodeBlock` labelled 'Table'), images (their alt text), raw HTML (React escapes it), block quotes (the text without `>`), setext headings, task lists, footnotes, strikethrough, bare URLs (no auto-link).
- **Why:** these are what an agent reply needs: steps, a heading or two, code to copy, a link to a source. Each maps to an ODS part that already exists (`Heading`, `Paragraph`, `List`, `CodeBlock`, `Link`, `Line`). Tables and images would need parts or a layout that a chat column cannot hold, and raw HTML is unsafe.

**Interfaces:**
- Produces in `internal/markdown.ts`:
  - `type MdInline = { type: 'text'; text: string } | { type: 'strong' | 'em'; children: MdInline[] } | { type: 'code'; text: string } | { type: 'link'; href: string; children: MdInline[] }`;
  - `type MdBlock = { type: 'heading'; depth: 1 | 2 | 3; children: MdInline[] } | { type: 'paragraph'; children: MdInline[] } | { type: 'list'; ordered: boolean; items: MdBlock[][] } | { type: 'code'; language?: string; code: string; table?: boolean } | { type: 'rule' }`;
  - `parseMarkdown(text: string): MdBlock[]`: one pass over the lines, then inline parsing per block with a hand-written scanner (no regex with nested quantifiers). A soft line break is a space (Call 8). An unclosed fence runs to the end;
  - `safeHref(href: string): string | null`: only `http:`, `https:` and `mailto:`, otherwise `null`.
- Produces `Markdown({ id, text, headingLevel = 3, size = 'body1' })`, with `headingLevel: 2 | 3`, `size: 'body1' | 'body2'`, and no `'use client'` (no hooks; `CodeBlock` is its own client part). It renders a `Stack gap="medium"` of the blocks, mapped to parts:
  - `heading` → `Heading level={min(headingLevel + depth - 1, 4)} size={depth === 1 ? 'h6' : 'subtitle1'}`;
  - `paragraph` → `Paragraph measure="none" size={size}`;
  - `list` → `List marker="dot" | "number" size={size}`;
  - `code` → `CodeBlock id={`${id}-code-${n}`} label={table ? 'Table' : language ? `${language} code` : 'Code'} code language`;
  - `rule` → `Line`;
  - inline `code` → `<code className="font-mono text-[0.9em] rounded bg-background-accent200 px-1">`;
  - `link` → `Link href openInNewTab announceNewTab` for http(s) (Call 9) and same-tab `Link` for mailto.
- Native row: SwiftUI uses `Text(AttributedString(markdown:options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace)))` for inline text and lays out blocks with the same subset. Compose has no system markdown, so parse the same subset and use `AnnotatedString` with `LinkAnnotation.Url`.

- [ ] **Step 1: Write failing unit tests** in `scripts/markdown.test.js`:
  - `'parseMarkdown reads headings, lists, code, rules and paragraphs'`;
  - `'a nested list is one level deep'`;
  - `'an unclosed fence runs to the end'`;
  - `'safeHref keeps http, https and mailto only'`, where `javascript:` and `data:` give `null` and the link prints its text;
  - `'a table becomes a Table code block'`;
  - `'an image prints its alt text'`;
  - `'html is text'`;
  - `'#Heading with no space is text'`;
  - `'20,000 lines parse in under 200 ms'`.

  Render tests: `'Markdown maps blocks to ODS parts'` (an `h3` for `#`, an `h4` for `##` and `###`, `ul` and `ol`, a CodeBlock caption 'ts code'), and `'Markdown server and client markup match'` (server markup equals client hydration with no warnings, via `htmlWhenReady` and a jsdom `hydrateRoot` with `console.error` trapped, as earlier batches did).
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement** both files, the export and the mapping row. Run: PASS.
- [ ] **Step 4: Stories** `Markdown/AgentReply` (a heading, a paragraph with bold and a link, a numbered list with a nested dot list, a `ts` code block, a rule), `Markdown/Fallbacks` (a table, an image, raw HTML, a `javascript:` link) and `Markdown/Streaming` (an unclosed fence), all tagged `shell`. Shoot them (light, dark, 375; the code block scrolls in its own region and the page never scrolls sideways). Run the full checks.
- [ ] **Step 5: Commit** `feat: Markdown renders a message's markdown with ODS parts`.

### Task 9: New cases: cookie choice, newsletter sign-up, plan comparison (items 5, 6, 7)

**Files:** modify `components/tableCell.tsx`, `scripts/components.test.js`, `native/mapping.js` (the `tableCell` row), `scripts/cases/pricing-plans.test.js`; create `cases/cookie-choice/`, `cases/newsletter-signup/`, `cases/plan-comparison/`; modify `cases/pricing-section/case.js`, `cases/plan-picker/case.js`, `cases/site-footer/columns.tsx`, `tests/interactions.spec.ts`.

**Interfaces:**
- Produces `TableCell` `rowHeader?: boolean` (default `false`, byte-identical): `role="rowheader"` in place of `role="cell"`. Capture `tableCell224` first. Write the test `'TableCell rowHeader is a row header'`.
- The plan comparison keeps a `plans` array identical to `plan-picker/cards.tsx`'s, which the AST reader checks. It also has `rows: { feature: string; cells: Record<PlanId, string> }[]`. A cell is the plan's include string word for word, 'Included' when the include string equals the row's feature, or 'Not included'. New tests in `pricing-plans.test.js`:
  - `'the plan comparison has the plan picker's plans word for word'` (deepEqual, as for the pricing section);
  - `'every include of every plan is in the comparison, and every cell is an include, Included or Not included'`;
  - `'the comparison's Price row is each plan's price'`, where the Price row's cells are the `p.price` expressions.

Every case: read the product files named for it at `origin/main`, write `case.js` and one example per option, and add every option's story id to a new test `'no case of batch 10 scrolls sideways at 375px'`. Verify each `notBuiltYet` at `origin/main` before writing it.

| id (title) | area, level | Options (id: use when) | Notes |
|---|---|---|---|
| `cookie-choice` (Cookie choice) | `marketing`, organism | `banner`: the site sets cookies it does not need to run, such as for visit counts, and the visitor has not chosen yet. `settings`: the visitor opens 'Cookie Settings' from the footer to change a choice | `banner`: a `Surface` at the top of the page in the normal flow, before the `SiteHeader` (Call 10). It has `Heading level={2}` 'Cookies on Acme', a `Paragraph` 'Acme uses cookies to keep you logged in. With your OK, it also uses them to count visits.', then three Buttons of equal weight in this order: 'Accept All' secondary, 'Reject All' secondary, 'Choose Cookies' tertiary. Any choice removes the banner and moves focus to the page's `main`. `settings`: a `Modal` 'Cookie Settings' with three `Switch`es: 'Needed to run the site' (on and `disabled`, description 'Keeps you logged in. Always on.'), 'Visit counts' (off) and 'Marketing' (off). Then 'Cancel' and 'Save Choices' primary, one Save for the group per `settings-save`. 'Saved' shows in place of the label for 2 seconds per `success-feedback`. Do: ask only when the site sets a cookie it does not need; make Reject as easy as Accept; leave every choice off until the visitor turns it on; link 'Cookie Settings' in the footer. Dont: a banner fixed over the page that hides content at 375px or 400% zoom; 'Accept' as the only primary Button; a wall that blocks the page until a choice; switches turned on before the visitor chooses. Native: an app uses the system tracking prompt (App Tracking Transparency on Apple) and never a banner. Seen: Scindo `apps/marketing/src/app/layout.tsx`. notBuiltYet to verify: no site asks for consent; check whether `@vercel/analytics` sets a cookie, and say so plainly whichever it is |
| `newsletter-signup` (Newsletter sign-up) | `marketing`, organism | `inline`: a sign-up in the footer or at the end of a page, one field wide. `section`: the end of a post, where a reader decides whether to hear more, so it says what comes and how often | Both: a `Form` with a visible label 'Email address' on a `TextField type="email" autoComplete="email"` and a Button 'Subscribe'. A bad address shows 'Enter an email address, like name@example.com.' under the field on submit, per `form-errors` (the Button is never disabled). The pressed Button is `loading`. After success the form is replaced by 'Check your email to confirm.' as a polite status, and focus moves to that line. The same text shows for an address that is already subscribed, so the form does not tell who is on the list. `section`: a `Heading level={2}` 'Get the Acme newsletter' and 'One email a month with what shipped. Leave any time from the link in each email.' Do: say how often and how to leave; confirm by email before sending anything (the case 'Check your email'). Dont: a popup that opens on scroll or on leaving; a box ticked for marketing; a placeholder as the only label; 'Sign Up' (that word means an account). Seen: Commentify website `src/components/Landing/Closing.tsx`. notBuiltYet to verify: no product has a sign-up form. Update `site-footer/columns.tsx`: the 'Newsletter' link stays, and its `case.js` gains "Use the case 'Newsletter sign-up' for a sign-up in the footer." |
| `plan-comparison` (Plan comparison) | `marketing`, organism | `table`: a pricing page shows every limit of every plan side by side, under the plan cards | A `SectionIntro` 'Compare plans', then `TableContainer aria-label="Compare plans" minWidth="40rem"` (a named region that scrolls sideways on a phone, per `phone-navigation`). The header row has 'Feature' and then one `TableHeaderCell` per plan. Each row's first cell is `TableCell rowHeader`. The rows are Price, Members, AI agent responses, Storage, Export to PDF and Priority support. The cells are the `plan-picker` strings word for word, with 'Included' and 'Not included' in words, never an icon alone. No Buttons in the table: the plan cards above hold the one action per plan (`one-main-action`). Do: show the same plans as the case 'Plan picker', word for word; put the plan names in the header row and the features in the first column; say what is missing as 'Not included'. Dont: a check mark or a cross with no words; a grid of `div`s that a screen reader cannot read as a table; hiding the header row on a phone; a Button in every column. Seen: Scindo `apps/marketing/src/app/compare/compare-page.tsx`. notBuiltYet to verify: the `div` grid, the header row hidden on a phone, the tabs that dim columns. Add to `pricing-section` and `plan-picker`: "Do not change a price or a limit here without changing it in the cases 'Plan picker', 'Pricing section' and 'Plan comparison' too." |

- [ ] Interaction tests in `'Batch 10 cases'`:
  - `'Reject All is as easy to reach as Accept All and both remove the banner'`: same size and type, adjacent in Tab order, focus on `main` after;
  - `'Cookie Settings saves one choice for the group and starts with every optional switch off'`;
  - `'a bad newsletter address shows the error under the field and the Button stays enabled'`;
  - `'a newsletter success replaces the form and takes focus'`;
  - `'the plan comparison reads as a table with row headers'`: `getByRole('rowheader', { name: 'Members' })` and the Pro column's cell is 'Unlimited members'.
- [ ] Run the full checks. Shoot every option (light, dark, 375).
- [ ] Commit `feat: cases for a cookie choice, a newsletter sign-up and a plan comparison`.

### Task 10: Updated cases (ids kept): trial, refunds, numbers, markdown (items 4, 8, 9, 10)

Commit `fix: billing cases show trial and refund amounts, numbers in points and in a currency's decimals, agent replies in Markdown`.

- `billing-page`: a new option `trial` ('The workspace is in a free trial of a paid plan.'), example `trial.tsx`, built like `self-serve`:
  - a `Tag variant="dot"` 'Trial';
  - 'Acme is on a free trial of Pro until Dec 1, 2026.';
  - 'Then Acme pays $24.00 each month: 3 members at $8.00 per member per month.' The amounts come from `formatMoney` and match `plan-picker`;
  - with no card on file, 'Add Payment Method' primary;
  - with a card, 'Your card is charged $24.00 on Dec 1, 2026.' and 'Cancel Trial' tertiary, which opens a confirm per `confirm-dialogs` ('Cancel Trial?', 'Acme moves to Free now. Nothing is charged.', 'Keep Trial' and 'Cancel Trial').

  New `do` line: "In a trial, say the day it ends and the amount charged then, with how it is counted." New `dont` line: "Do not say 'Your trial ends soon' with no date or no amount."
- `invoice-list`: `table.tsx` adds two refund rows:
  - one for a full refund: 'Refund for Pro plan, Aug 2026', with an amount of `formatMoney(-24)` ('-$24.00'), dated the refund's day, and the charge it refunds marked 'Refunded';
  - one for a partial refund: 'Refund for 15 days of Pro, Oct 2026', '-$12.00', with the charge still 'Paid'.

  New `do` line: "Show a refund as its own row: what it refunds, the amount with a minus, and the day it was made. Mark a charge 'Refunded' only when all of it came back." The `Invoice` type gains `kind: 'charge' | 'refund'`.
- `number-format` (rule): the `answer` changes 'Money has its symbol and two decimals' to "Money has its symbol and its currency's decimals: '$1,240.00', '¥1,240', 'KWD 1,240.000'. A cost under the smallest unit reads '< $0.01'." It also adds: "A change in a percent is in points: 'Up 3 pts from last week'. A refund in a list of charges has a minus: '-$12.00'. In a sentence, say the word: 'Refunded $12.00'." The `do` and `dont` lines change to match. `dont` gains: "Do not say a change in a percent as a percent ('Up 25%' for 12% against 9.6%)."
- `stat-row`: `do` gains "Give a percent tile `previous` as a fraction too. Its change reads in points." `featured.tsx` or `tiles.tsx` shows one percent tile with a change (re-shoot).
- `message-row`: `do` gains "Render an agent's markdown with `Markdown`, never as raw text with its marks." `ask-page/answered.tsx` writes the agent's answer as a markdown string through `Markdown size="body2" headingLevel={3}`, with a short numbered list and one link. Its `do` gains the same line. The `agent-*` rules do not change.
- [ ] Verify each claim against its test by name (Global Constraints). Shoot the changed and new options only (light, dark, 375) and check each PNG. Run the full checks.

### Task 11: Whole-branch reviews

- [ ] **Review A (parts, build, tests)**, on the most capable model, given `git diff origin/main` and this plan. It checks:
  - the captures (byte-identical except the four listed fixes);
  - the Tailwind v3 and v4 meaning of every new class (`lg:grid-cols-*`, `text-[0.9em]`, `sr-only`);
  - the five Review Focus lines and their tests (it runs them);
  - the announcer against WAI-ARIA live-region practice (the regions exist before their text, one update per toast, nothing heard twice);
  - Select's name with and without `aria-label`, and multiple;
  - the Popover name rule and its AST test;
  - the Markdown parser's linear time, `safeHref`, and server-and-client markup equality;
  - the warning pair in every theme and mode;
  - the `native/mapping.js` rows;
  - Task 1's evidence (30 repeats each, two full runs);
  - no new dependency (`git diff origin/main -- package.json`) and no new colour token (`git diff origin/main -- tokens/ designTokens.js`).
- [ ] **Review B (cases as one voice)**, by a fresh reviewer. It reads the 3 new and 7 updated cases together with the 131 released, looking for:
  - contradictions, especially `cookie-choice` with `one-main-action`, `settings-save` and `site-footer`; `newsletter-signup` with `form-errors`, `success-feedback`, `check-your-email` and `page-end`; `plan-comparison` with `pricing-section`, `plan-picker` and `phone-navigation`; `billing-page` `trial` with `plan-change-confirm` and `confirm-dialogs`; `number-format` with `stat-row` and `chart`;
  - the case text rules, Title Case and sentence case;
  - no product names and no product copy;
  - every `do` line that claims a test.

### Task 12: One fix wave

- [ ] Fix every finding from both reviews that the controller accepts, and record each rejected one with one line why, for the review page. Then run the full checks from a clean `npm run build`. Commit as `fix: …` with the trailer.

### Task 13: Native rows

- [ ] Confirm that `markdown` has its `native/mapping.js` row (the test enforces it), and that the `toaster`, `statTile`, `tableCell` and `grid` rows say what changed. No Swift or Compose code in this batch.

### Task 14: Review page for the record

- [ ] Build it as in batches 5 to 9, as a private artifact page. It shows:
  - Task 1's table (each flaky test, its cause, the fix, runs before and after);
  - the announcer's recorded announcements for the burst probe;
  - Select's name before and after;
  - `formatMoney` in USD, JPY, KRW, KWD and BHD;
  - a percent tile in points;
  - the four tiles at 768, 1024 and 1280 with a pane;
  - the warning bar's 10 ratios before and after;
  - `Markdown/AgentReply` and `Markdown/Fallbacks` in light and dark at 1024 and 375;
  - every new and changed case option;
  - the Review Focus results;
  - the Calls below, numbered, with each pick applied.

  Publish it and go on without waiting.

### Task 15: Release 2.25.0

- [ ] **Version and notes.** Set version `2.25.0` in `package.json` and `package-lock.json`, then run `npm run build` to refresh `dist/`. Add the `CHANGELOG.md` entry `## [2.25.0] - <date>`, "Design cases, batch 10: small items left from the reviews. Web only.":
  - Added: `Markdown` (headings, lists, code in `CodeBlock`, links, from a fixed subset, with no library); `Popover` `aria-label` and `aria-labelledby`; `Grid` `from`; `TableCell` `rowHeader`; `Alert` `announce`; `formatChange` `{ as: 'points' }`. Cases `cookie-choice`, `newsletter-signup` and `plan-comparison`; the `trial` option of `billing-page`.
  - Changed: `invoice-list` shows refunds as rows; `number-format`, `stat-row`, `message-row`, `ask-page`, `pricing-section`, `plan-picker` and `site-footer` lines to match.
  - Fixed: `Toaster` announces each toast through live regions that are in the page before it. `Select` is heard with its label and its value. Every `Popover` has a name, and one around a `Menu` takes the Menu's. `formatMoney` uses the currency's own decimals ('¥1,240', 'KWD 1,240.000'), and USD is unchanged. A percent `StatTile`'s change is in points. Four stat tiles inside an `AppShell` wait for lg. The `Progress` warning bar meets 3:1 in light themes.
  - Notes: released parts render as on 2.24.0 when the new props are not used, except the fixes above. No new dependency and no new colour token; one gated pair for the warning bar. Known: the `Progress` primary bar is under 3:1 in default and Clay light (Call 23).
- [ ] **README.** The count line becomes '2.25.0 has 134: fourteen rules and 120 design cases for …'. Recount from `dist/cases.json` before writing it.
- [ ] **Ship.** Commit `chore: release 2.25.0`, push, open the PR and merge it. Confirm 2.25.0 on npm and let the docs bump PR merge. Then clean up per the global shipping rules: default branch fast-forwarded, merged and gone branches and this worktree removed, stashes checked, disk space checked.

---

## Part B: design-system-docs

### Task 16: Show batch 10 on the docs site

- [ ] Add a Markdown page in `src/app/navData.ts` ("Chat" group) and `src/app/components/markdown/page.tsx`, showing the subset table from Task 8 and the fallbacks.
- [ ] Add examples to existing pages: `Popover` (a named one), `Toaster` (a line on what is heard), `Select` (the name), the Grid/layout page (`from="lg"`), `StatTile` (a percent in points), `Table` (`rowHeader`).
- [ ] Regenerate the props tables. `caseAreaOrder` does not change.
- [ ] Run `npm run build`, then check in a browser: a toast heard in the accessibility tree, a Markdown reply in dark at 375px, the plan comparison at 375px scrolling in its region, and the cookie banner with Reject focused.
- [ ] Ship (PR, merge, clean up).

### Task 17: Re-sync the claude.ai Design System artifacts

- [ ] Re-sync all five artifacts (default, Forest, Clay, Indigo, Wine) to 2.25.0, using the scripts and HANDOVER in the notes folder named in the memory file `claude-design-system-artifact.md`:
  1. Rebuild `bundle.js` and each `bundle.css`.
  2. Regenerate the cases files.
  3. Add the Markdown preview and the new case cards.
  4. Check heights locally with Playwright.
  5. Publish in two calls per artifact: bundle files first, `design-system.json` last.
  6. Read each artifact back.
- [ ] Update the memory file's "Last synced" line. Send the owner the review page link with the release note.

---

## Calls

The controller decided each of these. They are applied without waiting, and the review page records them.

1. **Flaky tests are fixed at their cause, not retried.**
   - Pick: route the network offline in interaction tests and poll every measurement that follows an action.
   - Other: `retries: 2` (it hides real regressions in a zero-tolerance gate).
2. **The announcer is two regions that are always there.**
   - Pick: hidden polite and assertive regions mounted by `Toaster` before any toast, with the visible toast silenced through `Alert announce={false}`.
   - Other: keep `role="status"` on each toast (a region that arrives filled is often not read, and a fix there would announce twice).
3. **Select's name carries its value.**
   - Pick: `aria-labelledby` pointing at itself and at the value text ('Language English'), as MUI does, so every screen reader hears both.
   - Other: rely on the contents as the combobox's value, as in the APG select-only pattern (readers differ on reading a non-input combobox's value).
4. **A Popover is always named.**
   - Pick: new `aria-label` and `aria-labelledby` props, a Menu child's name as the default, and a build test on every case example.
   - Other: drop `role="dialog"` when the child is a Menu (53 interaction tests use the dialog role, and a Popover with other content still needs a name).
5. **Money uses the currency's own decimals.**
   - Pick: read them from `Intl` (`resolvedOptions().maximumFractionDigits`); USD is byte-identical.
   - Other: a `decimals` option for the caller (every caller would have to know ISO 4217).
6. **A percent's change is in points, by default in StatTile.**
   - Pick: `StatTile format="percent"` says 'Up 3 pts from last week'; `formatChange` stays relative unless asked (`{ as: 'points' }`).
   - Other: an opt-in StatTile prop (it would leave the misleading 'Up 25%' as the default).
7. **The Markdown subset.**
   - Pick: headings to `###`, lists one level deep, fenced code via `CodeBlock`, rules, bold, italic, inline code and safe links; tables as a 'Table' code block, images as alt text, HTML as text.
   - Other: full GFM with tables (a hand-written GFM parser is a project of its own, and a table does not fit a chat column).
8. **A single line break is a space.**
   - Pick: CommonMark's soft break, so wrapped text from a model reads as one paragraph.
   - Other: every newline a break, as some chat apps do (it breaks lines a model wrapped at 80 columns).
9. **A link in a reply opens in a new tab and says so.**
   - Pick: `openInNewTab announceNewTab` for http(s), so the person keeps the conversation; mailto stays in place.
   - Other: same tab, as `pricing-section` says for sign-up links (that case is a site page, not a conversation).
10. **The cookie choice sits in the page flow at the top.**
    - Pick: a `Surface` before the `SiteHeader`, reached first by Tab, never covering content.
    - Other: a fixed bar at the bottom (it hides content at 375px and at 400% zoom, and needs a new part).
11. **Accept and Reject have equal weight.**
    - Pick: both secondary, side by side.
    - Other: 'Accept All' primary per `one-main-action` (consent is not the page's main action, and a nudge toward Accept is a dark pattern).
12. **The newsletter confirms by email and does not tell who is on the list.**
    - Pick: 'Check your email to confirm.' for a new and for an existing address.
    - Other: 'You are already subscribed' (it tells anyone whether an address is on the list).
13. **'Subscribe', not 'Sign Up'.**
    - Pick: 'Subscribe', because 'Sign Up' means making an account in every released case.
    - Other: 'Sign Up' (it would contradict the standing decision).
14. **The plan comparison is a real table with row headers.**
    - Pick: `TableContainer` with a named sideways-scrolling region and a new `TableCell rowHeader`.
    - Other: stacked cards per plan on a phone (it repeats the plan cards above and loses the side-by-side reading).
15. **No Buttons in the comparison.**
    - Pick: the cards above hold the one action per plan.
    - Other: a Sign Up Button per column (a second set of the same actions on one page).
16. **Word for word is a test, not a promise.**
    - Pick: the comparison keeps the same `plans` array, and an AST test checks it and every cell.
    - Other: a shared data module (examples may import only ODS parts).
17. **Trial is a billing-page option.**
    - Pick: `billing-page` `trial`, with the end day and the amount charged then.
    - Other: a separate trial case (it shares the page, the card and the cancel of `self-serve`).
18. **A refund is its own row with a minus.**
    - Pick: a refund row in `invoice-list`, with the charge marked 'Refunded' only when refunded in full.
    - Other: an amount column note on the charge (a partial refund then has nowhere to go).
19. **Four tiles wait for lg inside an AppShell.**
    - Pick: `Grid from="lg"`: two across at 768 and four from 1024.
    - Other: shrink the tile's number below h5 at md (it changes every released tile and still clips '2 h 24 min').
20. **No container queries.**
    - Pick: a breakpoint prop.
    - Other: `@container` (it needs a plugin in Tailwind v3, so the class would mean nothing to v3 consumers).
21. **The warning bar uses `warning.fill`.**
    - Pick: the token the warning Tag already fills with, gated at 3:1.
    - Other: a new `warning.meter` token (no new colour token).
22. **Points are 'pts'.**
    - Pick: 'Up 3 pts from last week', as the owner wrote it, and 'pt' for one.
    - Other: 'points' in full (longer in a tile; screen readers read 'pts' as 'points').
23. **The primary meter bar is recorded, not changed.**
    - Pick: note in the CHANGELOG that `bg-accent-main` is 1.53 to 1.60:1 in default and Clay light, and leave it for the owner, because it is the brand accent.
    - Other: move it to `primary.main` as the charts did (a visible brand change nobody asked for in this batch).
24. **Three new cases, not more.**
    - Pick: one per new situation on the owner's list; trial, refunds, points and decimals go into released cases.
    - Other: a `trial` and a `refund` case of their own (they share every part and rule with the billing cases).

## After batch 10

- The reviews' small items are done.
- Follow-ups from this batch:
  - the primary meter bar contrast (Call 23);
  - GFM tables in `Markdown` if a product's replies need them;
  - each product moving from `react-markdown` to `Markdown` and to the fixed `Toaster`, `Select` and `Popover` (spec non-goal, one follow-up per app);
  - Swift and Compose for `Markdown`.
