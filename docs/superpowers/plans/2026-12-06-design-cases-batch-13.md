# Design Cases, Batch 13 (Order, Moves, Long Jobs and Things That Fall Behind) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship one new rule and fifteen new design cases, with the parts they need (drag to reorder, a drop target, changed words, load more), as `oneslash-design-system` 2.35.0, after the owner approves a review page.

**Architecture:** Same as batches 1 to 12: a case is `cases/<id>/case.js` plus one `.tsx` per option, and `npm run build` validates, runs the ODS-only and product-name checks and emits `dist/cases.json`, `dist/cases/<id>.md`, the DESIGN.md index and the generated stories. Two released parts widen (`ItemList` reorder and drag, `MenuItem` drop target, `Message` ref) and stay byte-identical when the new props are unused. Two parts are new (`DiffText`, `LoadMore`), with two pure helpers (`moveItem`, `diffWords`).

**Tech Stack:** Node 24 (`node --test`), TypeScript, React 18/19, Tailwind v3 and v4 consumers, Storybook 8.6 + Playwright (snapshot gate and interaction tests, real fonts), Next.js 15 (docs site).

**Spec:** `docs/superpowers/specs/2026-12-06-design-cases-batch-13-design.md` (owner approved 2026-12-06). What a case is: `docs/superpowers/specs/2026-11-27-design-cases-design.md`. House format and standing decisions: `docs/superpowers/plans/2026-12-04-design-cases-batch-11.md`.

## Global Constraints

- Two repos. Part A: `/Users/jk/Desktop/oneSlash/design-system`, worktree `/Users/jk/Desktop/oneSlash/design-system/.claude/worktrees/design-cases-batch-13`, branch `feat/design-cases-batch-13`, cut from `origin/main` at 2.34.1 (`01806ec` or later). Check `git log` before each commit: another session may commit to the same branch. Part B: `/Users/jk/Desktop/oneSlash/design-system-docs`, branch `feat/cases-batch-13`, cut from `origin/main` after 2.35.0 is on npm and its bump PR has merged.
- Release version `2.35.0` (additive, minor). `dist/` and `native/` are committed. Merging the version bump to `main` publishes it. Never run `npm publish` or create tags by hand.
- **This batch waits for the owner.** Task 12 builds the review page; nothing is merged or released until the owner approves it.
- **Published output never names a product and never carries `notBuiltYet` or `seenIn`.** Both stay in `cases/<id>/case.js`; the generator strips them; the build fails on a product name in any published field or example. Every new case needs `seenIn` and a `notBuiltYet` verified at `origin/main`.
- Read product code only at `origin/main`: `git -C <repo> fetch -q && git -C <repo> show origin/main:<path>`. Scindo `/Users/jk/Desktop/oneSlash/scindo` (at `b4ebd2cd` when mined; web paths start at `apps/web/src/`). Commentify's app `/Users/jk/Desktop/oneSlash/commentify/commen` (at `eef73b9`, paths start at `src/`). Commentify website `/Users/jk/Desktop/oneSlash/commentify-website` (`ce70083`). oneSlash site `/Users/jk/Desktop/oneSlash/oneslash-homepage` (`313b062`). ODS docs `/Users/jk/Desktop/oneSlash/design-system-docs` (`7704909`). Portfolio: private repo `kim1017/portfolio` (`d3952e4`), read with `gh api`. Every repo is read-only.
- **Never copy product copy.** Every string in a case or an example is written for Acme. The mined strings below only state what a product does today.
- **No product is changed.** The two findings under "After batch 13" are reported on the review page only.
- Binding cases (read before writing a case; a new case must not contradict one): the sixteen rules, and `bulk-actions`, `import-checklist`, `connection-status`, `integrations-list`, `load-failure`, `undo-action`, `message-row`, `message-composer`, `message-attachments`, `message-send-failure`, `agent-changes-review`, `agent-says-what-it-is`, `artifact-card`, `master-detail`, `sidebar-nav`, `overflow-menu`, `filter-menu`, `tag-filter`, `range-switch`, `tabbed-panels`, `theme-switcher`, `product-demo`, `customer-quotes`, `landing-hero`, `tool-server-connect`, `api-keys`, `code-sample`, `unsaved-changes-guard`, `activity-timeline`, `upgrade-prompt`, `status-label`, `empty-search`.
- Standing decisions: "Log In / Log Out / Sign Up"; Title Case on visible Button labels, tabs, menu items and Modal titles; sentence case for messages, page headings, toasts and icon-button names, which name the row's thing; a loading Button keeps its label and stays focusable; only success changes a label; no 'successfully'; menus are `<Popover returnFocus>` around `<Menu navigable aria-label="…">`; the agent's face is `UserImage` with `icon={Bot}` and its name is 'Acme Agent'; delete is confirmed in the row, never in a Modal; 'Undo' sits in the page, never in a toast; dates are 'Nov 16, 2026' and times '2:40 PM'; "today" in examples is Nov 16, 2026; every spinner keeps turning under reduced motion and `Skeleton` stops.
- Examples are 100% ODS (`scripts/cases/ods-only.js`): imports only from `react`, `lucide-react` and `../../components/<name>`; no lower-case JSX, `className` or `style`; no `window`, `document` or `globalThis`. First line `'use client';`, no React import, server-rendered with no `console.error`, timers in refs cleared on unmount, ids `<case-id>-<thing>`. People: Dana Lee (the person using it), Ben Carter, Omar Reyes, then Mia Park, Leo Grant and Ana Silva.
- **Byte-identical when unused.** Capture today's markup in `scripts/components.test.js` before changing a released part; the capture passes before and after. Class names mean the same in Tailwind v3 and v4: plain utilities only.
- Every new file in `components/` needs a row in `native/mapping.js`, a story `Components/<Name>` (light and dark), a render test, `'use client'` when it uses hooks, and pure helpers in `internal/` with unit tests. Keyboard and focus behaviour gets interaction tests in `tests/interactions.spec.ts` (probe stories tagged `test-only`, `!dev`, `!autodocs`).
- **No new dependency. No new color token.** Any new text-on-fill pair is added as a gated pair and `npm run check:contrast` passes in every theme and mode.
- **Every pointer action has a keyboard way.** Added and removed text is never shown by color alone.
- **A case's claims about tests are checked, not assumed.** Before a `do` line, a commit message or the review page says a behaviour is tested, find the test by name and run it.
- Case text: plain words, short sentences (under about 30 words), no em dashes. `do` lines start with a verb; `dont` lines start with "Do not". Case titles are short noun phrases; rule titles are sentences. Ids never change.
- After every task: `npm test` (builds first), `npm run check:contrast`, `npm run build-storybook`, snapshots for new or changed stories only (`npx playwright test tests/stories.spec.ts -g '<story id>' --update-snapshots`, 375px too), `npm run test:interactions`, then the full `npm run test:visual` with 0 failures. Open every new or re-shot PNG. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## What the products do today (mined 2026-12-06)

- **Reorder.** Scindo (`components/chat/WorkspaceSidebar.tsx`, `lib/actions/reorder.ts`): workspaces and tasks are dragged in the sidebar, a line shows the drop place, the order saves at once. Commentify (`components/layout/ProjectsNav.tsx`): folders are dragged, with a line before or after the row. Neither has a keyboard way.
- **Move to a folder.** Commentify (`ProjectsNav.tsx`, `Navbar.tsx`, `components/comment/CommentCard.tsx`, `CommentPanel.tsx`, `ThreadPanel.tsx`): cards are dragged onto a sidebar folder, onto 'All comments' to unfile, or onto 'Checked'; the target row highlights; a bar reads '3 selected. Drag them to a project or Checked.'; the thread header has a 'Move to project' menu that marks the current folder.
- **Writing suggestion.** Scindo (`MessageInput.tsx`, `lib/text-diff.ts`) and Commentify (`components/comment/ProofreadSuggestion.tsx`, `utils/wordDiff.ts`): a Proofread button in the composer; the rewrite shows above the field with added and removed words marked, and Accept or 'Use suggestion' and Dismiss. Commentify also has loading, failed and 'No changes suggested', and drops the suggestion when the text changes.
- **Long jobs.** Commentify (`components/figmaImport/FigmaImportDialog.tsx`, `useFigmaImport.ts`, `app/(main)/layout.tsx`): phases with counts ('Importing comments: 3 of 12 files'), a dialog that cannot be closed while it runs, an end state '2 files could not be read' with names and 'Retry failed files', and a page-wide alert while a background import runs. Scindo (`RepoIndexStatus.tsx`, `NotionImportModal.tsx`, `McpImportModal.tsx`): a thin line 'Scanning files, 120/900 files (13%)', then 'Ready' that fades; 'Importing… 2/5' in a Button.
- **Arriving at a linked item.** Commentify (`CommentPanel.tsx`, `ThreadPanel.tsx`, `utils/savedCommentHref.ts`): a link opens the list with `?thread=` or `?comment=`, clears platform, search and date filters without saying so, selects the thread, scrolls to the comment and highlights it for 2 seconds. Scindo (`PlanSectionCards.tsx`, `MessageList.tsx`): a mark in a plan scrolls the thread to one message and flashes it.
- **Setup for a person's own agent.** Commentify website (`src/components/Landing/Agents.tsx`), portfolio (`components/McpConnect.js`), ODS docs (`src/app/get-started/page.tsx`): one address to copy and a link to a guide. Commentify app (`settings/.../Agents.tsx`): 'Install in Claude', the address with Copy, and steps that open per client.
- **Not ready yet.** Scindo (`settings/DataRetentionSettings.tsx`): four of five choices carry 'Coming soon', yet a choice can still be saved. Commentify (`settings/.../ConnectedAccounts.tsx`): a disabled tile with a 'Coming soon' tag.
- **Behind its source.** Scindo (`PlanPane.tsx`): the plan's header Button reads 'Update' when the thread has newer messages, else a disabled 'Up to date'; (`DocumentView.tsx`, `DocumentTree.tsx`) an imported page has 'Re-sync from source'. Commentify (`SummaryView.tsx`): 'Summarized 2 h ago · updated with 3 new comments'.
- **Category filter.** ODS docs (`src/app/cases/page.tsx`): a SegmentedControl All, Site, App, Agent, 'Showing n of m', a status announcement, the choice in the address. Portfolio (`components/ProjectGrid.js`): Tabs from a fixed list.
- **Motion.** oneSlash site (`src/app/useMotion.ts`): smooth scroll, reveals and hover effects, reduced motion checked. Portfolio (`PageTransition.js`, `ScrollTilt.js`). ODS docs (`design-tokens/motion/page.tsx`): Play and Pause. Commentify website (`Hero.tsx`): scenes advance every 6 seconds and the headline swaps every 2.6 seconds, paused on hover only.
- **Older messages.** Scindo (`MessageList.tsx`): the newest 50 show; scrolling near the top loads 50 more with a small spinner and keeps the scroll place. No Button.
- **Archived.** Scindo (`TaskView.tsx`, `ArchivedTasksPane.tsx`): an archived task is read-only with 'Archived <date>. Unarchive to send messages or run the agent.' and Unarchive; a pane lists archived tasks.
- **Long text.** Scindo (`MessageItem.tsx`): over 15 lines shows 15 and 'Show more'. (`MessageInput.tsx`): a paste of 15 or more lines becomes a chip 'Text #1 · 40 lines'.
- **Edit conflict.** Scindo (`lib/tasks/plan-core.ts`, `PlanPane.tsx`): a save over someone else's change is refused with one line that says to refresh. The person's text is lost on refresh.
- **Generated summary.** Commentify (`SummaryView.tsx`, `ThreadPanel.tsx`): a Summary tab with title, priority, people, overview and next steps, a skeleton while it works, and 'The summary couldn't be generated' with Try Again.
- **Refresh that failed.** Commentify (`CommentPanel.tsx`): after a failed Reload the old list stays and a line above it says so, with Retry.

## Cases in this batch

- **New rule (1):** `motion-can-stop`.
- **New design cases (15):** `list-order`, `move-to-folder`, `draft-suggestion`, `long-job`, `linked-item-arrival`, `own-agent-setup`, `not-ready-option`, `behind-its-source`, `category-filter`, `older-messages`, `archived-item`, `long-text-in-a-thread`, `edit-conflict`, `record-summary`, `refresh-failure`. Result: 17 rules and 158 design cases, 175 in all (recount from `dist/cases.json`).
- **Updated, ids kept, one pointer line each (13):** `bulk-actions`, `import-checklist`, `load-failure`, `undo-action`, `message-row`, `message-composer`, `master-detail`, `connection-status`, `integrations-list`, `tool-server-connect`, `product-demo`, `customer-quotes`, `landing-hero`.

## Review Focus

1. Reorder at the ends and when it is called off. Expected: Arrow Up on the first row does nothing; Escape puts the row back where it started; a drop outside the list changes nothing; a list of one row shows no handle. Test in Task 1.
2. Something that is not a list item is dropped on a folder (a file, selected text), or an item is dropped on the folder it is already in. Expected: the first shows no drop state and does nothing; the second does nothing and says nothing. Test in Tasks 2 and 6.
3. A suggestion with nothing to change, or a draft that changes while the suggestion shows. Expected: 'No changes suggested.' with no 'Use Suggestion'; an edit to the draft takes the suggestion away, and the draft is never replaced without a press. Test in Tasks 3 and 7.
4. Load more when the list is shorter than its window, or when a load fails. Expected: one call per load, never a loop while a load is running; after a failure it stops loading by itself and the Button stays to press. Test in Task 4.
5. A long job closed mid-run, or ended with every item failed. Expected: closing the Modal does not stop the job and the line on the page takes over; 'Try Failed Again' runs only the failed items; with all failed there is no success line. Test in Task 8.

---

## Part A: design-system

### Task 1: Reorder in `ItemList`

**Files:**
- Create: `internal/reorder.ts`, `scripts/reorder.test.js`
- Modify: `components/itemList.tsx`, `index.ts`, `stories/ItemList.stories.tsx`, `native/mapping.js`
- Test: `scripts/reorder.test.js`, `scripts/components.test.js`, `tests/interactions.spec.ts`

**Interfaces:**
- Produces: `moveItem<T>(items: readonly T[], from: number, to: number): T[]` in `internal/reorder.ts`, exported from the package. `to` is clamped to the list; a `from` outside the list returns a copy unchanged.
- Produces: `ItemList` props `onReorder?: (id: string, toIndex: number) => void` and `reorderLabels?: Partial<ReorderLabels>`, with `type ReorderLabels = { handle: (label: string) => string; lifted: (label: string) => string; moved: (label: string, place: number, total: number) => string; dropped: (label: string, place: number, total: number) => string; cancelled: (label: string) => string }`. Defaults: `Reorder ${label}`, `${label} lifted. Use the arrow keys to move it.`, `${label}, place ${place} of ${total}`, `${label} dropped at place ${place} of ${total}`, `${label} put back`.
- Behaviour with `onReorder` set and two or more items: each row gets a handle (`IconButton`, grip icon, named by `handle`, `aria-pressed` while lifted). Space or Enter lifts; Arrow Up or Down calls `onReorder(id, index ∓ 1)` and focus stays on the handle; Space or Enter drops; Escape calls `onReorder(id, startIndex)`; leaving the handle drops. Rows are `draggable`; a 2px line in the focus color shows before or after the row under the pointer; a drop calls `onReorder` once. One polite live region inside the list speaks the `lifted`, `moved`, `dropped` and `cancelled` lines.

- [ ] **Step 1: Capture.** Add today's `ItemList` markup (no `onReorder`) to the byte-identical captures in `scripts/components.test.js`. Run `npm test`. Expected: PASS.
- [ ] **Step 2: Write the failing tests.** `moveItem(['a','b','c'], 0, 2)` gives `['b','c','a']`; `moveItem(['a','b','c'], 2, -1)` gives `['c','a','b']`; `moveItem(['a','b'], 5, 0)` gives `['a','b']` as a new list. Render: handles appear only with `onReorder` and two or more items; each handle is named 'Reorder Budget review'.
- [ ] **Step 3: Run** `npm test`. Expected: FAIL.
- [ ] **Step 4: Implement** the helper, then the props. HTML drag events, no library.
- [ ] **Step 5: Stories and interaction tests.** Story `Reorder`; probe story for the tests. `'a lifted row moves with the arrow keys and focus stays on its handle'`, `'Escape puts a lifted row back where it started'`, `'Arrow Up on the first row does nothing'`, `'a row dragged below another lands after it'`, `'a drop outside the list changes nothing'`, `'a move is announced once with its new place'`.
- [ ] **Step 6: Full checks, then commit** `feat: ItemList rows can be put in a new order`.

### Task 2: Drop a row on a `MenuItem`

**Files:**
- Modify: `components/itemList.tsx`, `components/menuItem.tsx`, `internal/reorder.ts`, `stories/MenuItem.stories.tsx`
- Test: `scripts/components.test.js`, `tests/interactions.spec.ts`

**Interfaces:**
- Consumes: the row drag of Task 1.
- Produces: `ITEM_DRAG_TYPE = 'application/x-ods-item'` in `internal/reorder.ts`. `ItemList` prop `draggable?: boolean` (rows carry their id under that type; implied by `onReorder`). `MenuItem` prop `onDropItem?: (id: string) => void`: the row accepts only that type, shows the selected-row fill with a 2px outline in the focus color while such a drag is over it, and calls `onDropItem` once on drop. Any other drag shows nothing and does nothing.

- [ ] **Step 1: Capture** today's `MenuItem` markup with no `onDropItem`. Expected: PASS.
- [ ] **Step 2: Write the failing tests** `'a row dropped on a MenuItem calls onDropItem with the row id'`, `'a dragged file shows no drop state on a MenuItem'`. Run. Expected: FAIL.
- [ ] **Step 3: Implement.** Story `DropTarget` beside a draggable `ItemList`.
- [ ] **Step 4: Full checks, then commit** `feat: a MenuItem can take a dropped list row`.

### Task 3: `diffWords` and `DiffText`

**Files:**
- Create: `components/diffText.tsx`, `stories/DiffText.stories.tsx`
- Modify: `internal/diff.ts`, `index.ts`, `native/mapping.js`, `scripts/tokens/contrast-pairs.js` (only if a new pair is used)
- Test: `scripts/diff.test.js`, `scripts/components.test.js`

**Interfaces:**
- Produces: `type DiffWord = { kind: DiffKind; text: string }`, `MAX_DIFF_WORDS = 2000`, `diffWords(before: string, after: string): DiffWord[]`. Texts are split with `/(\s+)/` so spaces are tokens; a longest-common-subsequence match; neighbours of one kind are joined. Over `MAX_DIFF_WORDS` tokens on either side, the result is all of `before` removed, then all of `after` added.
- Produces: `DiffText` with props `words: DiffWord[]` and `label: string` (hidden, names the block). Removed words are a `<del>` with a line through them, added words an `<ins>` with an underline, each on the quiet error or success fill `Diff` uses, each with the hidden 'Removed: ' or 'Added: ' text `Diff` uses. With no added or removed word it renders the text plain.

- [ ] **Step 1: Write the failing tests.** `diffWords('the quick fox', 'the slow fox')` gives same `'the '`, removed `'quick'`, added `'slow'`, same `' fox'`. Equal texts give one `same`. An empty `before` gives one `added`. 2,001 words fall back as above. Render: `<ins>` and `<del>` carry their hidden text; no changes renders no `<ins>` or `<del>`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.** Stories `Changes`, `NoChanges`, `LongWord` (one unbroken 80-character word must wrap inside the block at 375px).
- [ ] **Step 4: Full checks, then commit** `feat: DiffText shows changed words in a line of text`.

### Task 4: `LoadMore`, and a ref on `Message`

**Files:**
- Create: `components/loadMore.tsx`, `stories/LoadMore.stories.tsx`
- Modify: `components/message.tsx`, `index.ts`, `native/mapping.js`
- Test: `scripts/components.test.js`, `tests/interactions.spec.ts`

**Interfaces:**
- Produces: `LoadMore` with props `id: string`, `label: string`, `onLoad: () => void`, `loading?: boolean`, `failed?: boolean`, `auto?: boolean`, `edge?: 'top' | 'bottom'` (default `'bottom'`). It renders one small tertiary `Button` that keeps its label while `loading` and stays focusable. With `auto`, it calls `onLoad` when it scrolls into view, at most once until `loading` has gone true and back to false, and never while `failed`. With `edge="top"`, when `loading` goes back to false it keeps the scroll parent's distance from the bottom, so the rows in view do not move. The app unmounts it when nothing is left.
- Produces: `Message` forwards its ref to its root element. Markup unchanged.

- [ ] **Step 1: Capture** today's `Message` markup. Expected: PASS.
- [ ] **Step 2: Write the failing tests.** Render: the Button keeps its label and is `aria-disabled` while `loading`. Interaction: `'LoadMore loads once when it comes into view and not again while loading'`, `'LoadMore stops loading by itself after a failure'`, `'rows in view stay in place when older rows are added above'`, `'a short list that does not fill its window loads one page at a time'`.
- [ ] **Step 3: Run.** Expected: FAIL.
- [ ] **Step 4: Implement.** `IntersectionObserver`, no scroll listener.
- [ ] **Step 5: Full checks, then commit** `feat: LoadMore, and Message takes a ref`.

### Tasks 5 to 8: the rule and cases

Every case: read the product files named for it at `origin/main`; write `case.js` (with `surface`) and one example per option; add every option's story id to a new test `'no case of batch 13 scrolls sideways at 375px'`; run the checks; commit. Verify each `notBuiltYet` at `origin/main` before writing it.

### Task 5: The rule, and the pointer lines

Commit `feat: a rule for motion that can stop`.

| id (title) | area, surface | Answer | Do / Do not |
|---|---|---|---|
| `motion-can-stop` (Motion stops for a reader who asks, and anything that starts by itself can be paused) | `state`, site + app | Under the reduced-motion setting, nothing slides, fades in on scroll, tilts or swaps by itself; the content is simply there. Anything that starts by itself and runs over 5 seconds has a 'Pause' control a keyboard can reach. A spinner is the one thing that keeps turning. | Do: read the setting with `useReducedMotion`; show the end state at once; put 'Pause' first and give it `aria-pressed`; keep a spinner turning, because a still ring reads as stuck. Do not: pause on hover only; swap the words of a heading on a timer; tie content to scroll so it cannot be read with motion off; flash anything more than three times a second. |

Updated cases, one `do` line each, no example changes, commit `fix: released cases point to the batch 13 cases`:
- `product-demo`, `customer-quotes`, `landing-hero`: "Follow the rule 'Motion stops for a reader who asks' for anything that moves."
- `bulk-actions`: "Follow the case 'Move to a folder' when the action moves the rows."
- `import-checklist`: "Follow the case 'Long job and its result' once the import starts."
- `load-failure`: "Follow the case 'Refresh that failed' when a list is already showing."
- `undo-action`: "Follow the case 'Archived item' for how an archived thing reads later."
- `message-row`: "Follow the cases 'Older messages' and 'Long text in a thread'."
- `message-composer`: "Follow the case 'Writing suggestion on a draft' for a rewrite of the draft."
- `master-detail`: "Follow the case 'Arrival at a linked item' when a link opens one item."
- `connection-status`: "Follow the case 'Copy that is behind its source' for one document."
- `integrations-list`: "Follow the case 'Option that is not ready yet' for a source that cannot be connected yet."
- `tool-server-connect`: "Follow the case 'Setup for your own agent' for the other direction."

### Task 6: List cases

Commit `feat: cases for list order, a move, a category filter, a linked item and an archived item`.

| id (title) | area, level, surface | Options (id: use when) | Notes |
|---|---|---|---|
| `list-order` (List order) | `shell`, organism, app | `drag`: a short list a person arranges by hand, such as folders in a sidebar. `menu`: rows that already have a More menu, or a list mostly used on a phone | `drag`: `ItemList` with `onReorder` and `moveItem`. The order saves at once per `settings-save`; a failed save puts the row back and says so in an error toast. `menu`: 'Move Up' and 'Move Down' in the row's menu per `overflow-menu`; the item at an end has that entry disabled; focus stays on the row's More button. Do: say the new place to a screen reader. Do not: make dragging the only way; reorder a list that is sorted by a rule. Review Focus 1. |
| `move-to-folder` (Move to a folder) | `menu`, organism, app | `menu`: always, as the way that works everywhere. `drop`: a list beside a sidebar of folders, on a screen with a pointer | `menu`: a Button 'Move to' opens a `Menu` of folders as `menuitemradio`, the current one checked, 'No Folder' first. `drop`: `ItemList draggable` beside `Navigation` rows with `onDropItem`; the menu is there too. After a move, one line above the list per `undo-action` `line`: 'Budget review moved to Design.' and 'Undo'. Several rows move through the selection bar of `bulk-actions` with the same menu; a drag carries one row. Do not: tell a person to drag in a line of text. Review Focus 2. Test `'a row dropped on its own folder changes nothing and shows no line'`. |
| `category-filter` (Category filter on an index) | `content`, organism, site | `few`: two to four categories. `many`: five or more | `few`: `SegmentedControl` with 'All' first. `many`: a row of `Tab`s that follows `tabbed-panels` on a phone. Both: a count line 'Showing 12 of 48' with `role="status"`, the choice kept in the address, and `empty-search` wording when a category has nothing. Do not: use it for tags a person makes (`tag-filter`) or for a time range (`range-switch`). |
| `linked-item-arrival` (Arrival at a linked item) | `state`, organism, app | `in-a-list`: the link opens one item in a list that may be filtered. `in-a-thread`: the link points at one message | `in-a-list`: clear only the filters that would hide the item and say so in a line above the list, 'Filters cleared to show this thread.' with 'Undo'; select the item per `master-detail`. `in-a-thread`: scroll the `Message` into view by its ref, give it `tone="highlight"` for 2 seconds and move focus to it; under reduced motion it does not animate the scroll. An item that is gone shows one line, 'This message was deleted.', and the list as it is. Do not: clear filters silently; leave the mark on for good. Test `'a linked message is scrolled to, marked for 2 seconds and takes focus'`, `'a link to a deleted message says so'`. |
| `archived-item` (Archived item) | `state`, organism, app | `item`: a person opens something that was archived. `list`: a person looks for what was archived | `item`: an info `Alert` at the top, 'Archived on Nov 12, 2026. Unarchive it to send messages.', with 'Unarchive'; fields are `readOnly` and the `Composer` is gone, not disabled. `list`: a page per `data-table-page` with name, who archived it and when, and 'Unarchive' on each row; empty per `empty-lists`. After 'Unarchive' the row turns into the `undo-action` `in-the-row` line. Do not: delete from the archive list without the row confirm; show archived things in the main list grayed out. |

### Task 7: Chat cases

Commit `feat: cases for a writing suggestion, older messages, long text and a generated summary`.

| id (title) | area, level, surface | Options (id: use when) | Notes |
|---|---|---|---|
| `draft-suggestion` (Writing suggestion on a draft) | `chat`, organism, app + agent | `above-the-field`: a person asks for a rewrite of what they typed | One example. A tool Button 'Proofread' in the `Composer`'s `tools`; the suggestion in the `above` slot as a `Surface` with a `DiffText` (`diffWords` of draft and rewrite), 'Use Suggestion' primary small and 'Dismiss' tertiary small. States: working (the Button keeps its label, loading), 'No changes suggested.', and failed with 'Try Again'. 'Use Suggestion' replaces the draft and focus goes back to the field; 'Dismiss' does the same without replacing. An edit to the draft removes the suggestion. Nothing is sent. Do not: replace the text without a press; show the change by color alone. Review Focus 3. |
| `older-messages` (Older messages) | `chat`, organism, app + agent | `button`: by default. `auto`: a busy thread where people scroll back often | Both use `LoadMore edge="top"` above the first `Message`, label 'Show Earlier Messages'; `auto` adds the `auto` prop. The date line of `message-row` stays right when rows are added. When nothing is left, one line says where the thread begins. A failed load shows a line under the Button and the Button stays. Do not: jump the rows in view; load the whole history at once. Review Focus 4. |
| `long-text-in-a-thread` (Long text in a thread) | `chat`, organism, app + agent | `long-message`: a message in the thread runs past 15 lines. `long-paste`: a person pastes 15 lines or more into the composer | `long-message`: show the first 15 lines and a link Button 'Show More' with `aria-expanded`; 'Show Less' puts it back and keeps the message's top in view. The agent's own newest reply is never cut. `long-paste`: the `Composer`'s `onPaste` turns the text into a `FileChip` in `above`, named 'Pasted text' with `meta` '40 lines', with a remove button named for it and a press that opens the text in a small `Modal`; the message sends with the text attached. A second paste makes a second chip. Do not: cut inside a code block's first line; drop pasted text if the send fails (`message-send-failure`). |
| `record-summary` (Generated summary) | `agent`, organism, app + agent | `tab`: a long thread or record has a summary a person can open | One example. `TabPanel` with 'Comments' and 'Summary'. The summary says it was written by Acme Agent per `agent-says-what-it-is`, and its age: 'Summarized 2 hours ago. 3 comments are newer.' with 'Update'. Working is a `Skeleton` with a status line; failed is 'The summary could not be made.' with 'Try Again'. Each claim that names a decision links to its comment per `agent-shows-sources`. Do not: make it without being asked on a plan that pays per use; show an old summary with no age. |

- [ ] Interaction tests on the generated stories: `'Use Suggestion replaces the draft and returns focus to the field'`, `'typing in the draft removes the suggestion'`, `'a draft with nothing to change says so and offers no Use Suggestion'`, `'Show More opens the rest and Show Less keeps the message top in view'`, `'a long paste becomes a chip and the field stays empty'`.

### Task 8: Job, source and setup cases

Commit `feat: cases for a long job, a failed refresh, an edit conflict, a copy behind its source, an option that is not ready and agent setup`.

| id (title) | area, level, surface | Options (id: use when) | Notes |
|---|---|---|---|
| `long-job` (Long job and its result) | `state`, organism, app | `modal`: the person started it and is likely to wait. `line`: it runs while the person works on | `modal`: a small `Modal` with the phase in words, a `Progress` and a count line '3 of 12 files'. It can always be closed; closing does not stop the job, and the `line` takes over. 'Stop Import' is its own Button and is confirmed. `line`: an info `Alert` on the page, 'Importing 3 of 12 files. You can keep working.' Result, in both: 'Imported 10 of 12 files.', the names of the two that failed with the reason, 'Try Failed Again' and 'Done'. With all failed there is no success line. The count is never in a Button label (`import-checklist`). Review Focus 5. Tests `'closing the Modal keeps the job and shows the line'`, `'Try Failed Again runs only the failed files'`. |
| `refresh-failure` (Refresh that failed) | `state`, organism, app | `line`: a list on screen could not be refreshed | One example. The old rows stay. A warning `Alert` above them: 'Could not refresh. Showing comments from 2:40 PM.' with 'Try Again'. The 'Refresh' `IconButton` keeps its name and shows loading while it works. Success shows no toast; the line goes away. Do not: empty the list; swap in the `load-failure` state; show a toast for it. |
| `edit-conflict` (Edit conflict) | `state`, organism, app | `keep-mine`: short text, where reading both is quick. `compare`: a long document | Both start with an error `Alert` by the Save Button: 'Ben Carter changed this plan at 2:40 PM. Your changes are not saved.' `keep-mine`: 'Copy My Text' and 'Load Their Version'; the person's text stays in the field until they choose. `compare`: a `Diff` of theirs against mine, then 'Save Mine Over Theirs' (confirmed per `confirm-dialogs`) and 'Discard Mine'. Do not: merge by itself; lose the person's text on reload; say only 'refresh and try again'. |
| `behind-its-source` (Copy that is behind its source) | `content`, organism, app | `made-here`: the document was written from a thread that has moved on. `imported`: the document came from another tool | `made-here`: a line under the title, 'Written from this thread on Nov 12, 2026. 5 messages are newer.', and 'Update'; when nothing is newer there is no Button and no 'Up to date' Button. `imported`: 'Imported from Notion on Nov 12, 2026.' with 'Sync Again'; if the person edited the copy, 'Sync Again' says the edits will be replaced and is confirmed. Do not: update a document a person has edited without asking; show a disabled Button as a status. |
| `not-ready-option` (Option that is not ready yet) | `settings`, organism, app | `tile`: one of a set of things to connect or turn on. `choice`: one choice in a list of settings | `tile`: the tile per `integrations-list` with a `Tag` 'Coming Soon' and no Button. `choice`: a `RadioGroup` whose option is `disabled` with `badge` 'Coming Soon'; it cannot be picked or saved. One line may say what it will do; no date unless it is certain. Do not: save a choice the product does not act on; use `upgrade-prompt` wording for something no plan has; list more options that are not ready than options that are. |
| `own-agent-setup` (Setup for your own agent) | `settings`, page, site + app | `on-a-site`: a public page tells a visitor their agent can use the product. `in-settings`: a person sets it up inside the app | `on-a-site`: a section with one sentence on what the agent can do, the address in a `CopyField`, and a link 'Setup Guide'; it is the page's second action per `one-main-action`. `in-settings`: a `SettingsSection` with the address in a `CopyField`, an `Accordion` of steps per client (first open), and the connected clients with 'Revoke' per `agent-permissions`. The address is not a secret and is shown whole; a key, if one is needed, follows `api-keys`. Do not: ask for a pasted password; list a client the steps were not checked on. |

### Task 9: Whole-branch reviews

- [ ] **Review A (parts, build, tests)** on the most capable model, given `git diff origin/main` and this plan: the reorder keyboard model and its live region, HTML drag in Chromium, Firefox and Safari, the drop target ignoring other drags, `diffWords` (the fallback, joined neighbours, spaces), `DiffText` with no color-only meaning and contrast in every theme and mode, `LoadMore` (no loop, the scroll hold, a failure), the three captures, the five Review Focus lines and their tests (run them), no new dependency, no new color token.
- [ ] **Review B (cases as one voice)**, a fresh reviewer: the 16 new and 13 updated cases read with the 159 released, for contradictions (especially `list-order` and `move-to-folder` with `bulk-actions` and `undo-action`; `long-job` with `import-checklist` and `connection-status`; `refresh-failure` with `load-failure`; `draft-suggestion` with `agent-changes-review` and `message-composer`; `archived-item` with `undo-action`; `category-filter` with `filter-menu`, `tag-filter` and `range-switch`; `own-agent-setup` with `tool-server-connect`, `api-keys` and `one-main-action`; `motion-can-stop` with `product-demo` and the spinner decision), surface tags, case text rules, no product names or copy, and every `do` line that claims a test.

### Task 10: One fix wave

- [ ] Fix every accepted finding; record rejected ones with one line why for the review page. Full checks from a clean `npm run build`. Commit as `fix: …`.

### Task 11: Native rows

- [ ] `native/mapping.js` rows: reorder (`List` with `onMove` and `EditButton` on Apple; a reorderable `LazyColumn` in Compose), drop target (`dropDestination` on Apple; `dragAndDropTarget` in Compose), `diffText` (an `AttributedString` with underline and strikethrough; an `AnnotatedString` in Compose), `loadMore` (a row that loads on `onAppear`; paging in Compose). No Swift or Compose code in this batch.

### Task 12: Review page, then wait

- [ ] Build a private artifact page as in batches 11 and 12: the four parts in light and dark at 1024 and 375, every new case option with its "use when" line, the rule text in full, the 13 pointer lines, the Review Focus results, the part gaps met on the way sorted into "now" and "later", the two product findings, and the Calls below, numbered, each with a pick. Send the owner the link. **Stop here until the owner answers.** Apply their changes as one more fix wave.

### Task 13: Release 2.35.0

- [ ] After the owner's yes: version `2.35.0` in `package.json` and `package-lock.json`, `npm run build`. `CHANGELOG.md` entry `## [2.35.0] - <date>`, "Design cases, batch 13: order, moves, long jobs and things that fall behind. Web only.": Added (`DiffText`, `diffWords`, `LoadMore`, `moveItem`, `ItemList` `onReorder` and `draggable`, `MenuItem` `onDropItem`, the `Message` ref, the rule and 15 cases by id), Changed (the 13 updated cases), Notes (released parts render as on 2.34.1 when the new props are unused; no new dependency or color token). README count line recounted from `dist/cases.json`.
- [ ] Commit `chore: release 2.35.0`, push, open the PR, bind it and read CI, merge, confirm 2.35.0 on npm, let the docs bump PR merge, then clean up per the global shipping rules. If the Android job fails on a Maven Central 429, `gh run rerun <id> --failed`.

---

## Part B: design-system-docs

### Task 14: Show batch 13 on the docs site

- [ ] Pages for `DiffText` and `LoadMore`; the reorder and drag props on the ItemList page and the drop prop on the MenuItem page; regenerated props tables and case pages. `npm run build`; a browser check of reorder by keyboard, `DiffText` at 375px in dark, and `LoadMore` at the top of a thread. Ship (PR, merge, clean up).

### Task 15: Re-sync the claude.ai Design System artifacts

- [ ] Re-sync all five from 2.33.0 to 2.35.0, following the memory file `claude-design-system-artifact.md`: cards for the new parts (and for what 2.34.0 and 2.34.1 added), the new case imports, measure the new case cards twice, check all five themes, publish, read back by sha256. Update the memory file's "Last synced" line.

---

## Calls

Each is applied as picked unless the owner changes it on the review page.

1. **The sixteen ids and titles** as in "Cases in this batch". Pick: as listed. Ids never change after release.
2. **Reorder lives in `ItemList`**, not in a new part. Pick: yes; it stays byte-identical when unused.
3. **Dragging uses the browser's own drag, with a keyboard handle.** Pick: yes, no library. On a phone the menu is the way.
4. **A drag carries one row.** Several rows move through the selection bar's 'Move to' menu. Pick: yes.
5. **A move shows a line with 'Undo'**, not a toast. Pick: yes, per the batch 12 call.
6. **Filters cleared for a linked item are said out loud, with 'Undo'.** Pick: yes; the products clear them silently today.
7. **A long job's Modal can always be closed, and closing never stops the job.** Pick: yes; 'Stop Import' is its own Button.
8. **Nobody can pick an option that is not ready.** Pick: yes; one product saves the choice today.
9. **'Coming Soon' is the tag**, Title Case, with no date unless certain. Pick: yes.
10. **A copy that is up to date shows no Button.** Pick: yes; a disabled 'Up to date' Button is a status dressed as an action.
11. **Older messages lead with a Button; auto-load is the same Button pressing itself.** Pick: yes.
12. **One case for long text in a thread, with two options** (reading and writing). Pick: one case; it can split into two.
13. **A long message is cut at 15 lines.** Pick: 15, as the product does; the agent's newest reply is never cut.
14. **An edit conflict never merges by itself.** Pick: yes; the person's text is kept until they choose.
15. **A summary says who wrote it and how old it is.** Pick: yes; made only when asked.
16. **Five or more categories use Tabs.** Pick: yes; two to four stay a `SegmentedControl`, as batch 4 decided.
17. **The motion rule covers sites and apps, and keeps the spinner call of 2.34.0.** Pick: yes; 'Pause' is needed for anything self-starting over 5 seconds.
18. **`DiffText` is its own part**, not a mode of `Diff`. Pick: yes; `Diff` is a table of lines and this is a line of text.
19. **Left for later:** the editor with a toolbar, and the lists at the end of the spec. Pick: a batch 14 only if the owner asks.

## After batch 13

- Product follow-ups this batch gives a rule for, not done here: the Commentify site hero swaps its headline every 2.6 seconds and pauses on hover only; drag reorder in Commentify and Scindo has no keyboard way; Scindo saves a retention choice it does not act on; both products clear filters or refuse a save without keeping the person's place or text.
