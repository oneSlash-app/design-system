# Design Cases, Batch 11 (Agent Runs, App States, and the Site Beside the App) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tag every case with the surface it is for (site, app, agent), and ship two new rules and thirteen new design cases for agent runs, app states and the seam between a marketing site and its app, as `oneslash-design-system` 2.29.0, after the owner approves a review page.

**Architecture:** Same as batches 1 to 10: a case is `cases/<id>/case.js` plus one `.tsx` per option, and `npm run build` validates, runs the ODS-only and product-name checks and emits `dist/cases.json`, `dist/cases/<id>.md`, the DESIGN.md index and the generated stories. One new field, `surface`, is added to every case and published. One new part, `Diff`, draws added and removed lines for the case where a person reviews an agent's changes. One released part widens (`Checkbox` `indeterminate`); its output stays byte-identical when the prop is unused.

**Tech Stack:** Node 24 (`node --test`), TypeScript, React 18/19, Tailwind v3 and v4 consumers, Storybook 8.6 + Playwright (snapshot gate and interaction tests, real fonts), Next.js 15 (docs site).

**Spec:** `docs/superpowers/specs/2026-11-27-design-cases-design.md` (what a case is, "A new part"). The inventory `docs/superpowers/specs/2026-11-27-design-cases-inventory.md` was finished in batch 9, so this batch has its own mining, in "What the products do today" below. House format and standing decisions: `docs/superpowers/plans/2026-11-29-design-cases-batch-9.md` and `2026-11-29-design-cases-batch-10.md`.

## Global Constraints

- Two repos. Part A: `/Users/jk/Desktop/oneSlash/design-system`, worktree `/Users/jk/Desktop/oneSlash/design-system-wt-cases11`, branch `feat/design-cases-batch-11`, cut from `origin/main` at 2.28.1 (`cef92af` or later). Check `git log` before each commit: another session may commit to the same branch. Part B: `/Users/jk/Desktop/oneSlash/design-system-docs`, branch `feat/cases-batch-11`, cut from `origin/main` after 2.29.0 is on npm and its bump PR has merged.
- Release version `2.29.0` (additive, minor). `dist/` and `native/` are committed. Merging the version bump to `main` publishes it. Never run `npm publish` or create tags by hand.
- **This batch waits for the owner.** The "go on without asking" calls of 2026-11-28 and 2026-11-29 named batches 4 to 10 and the part fixes only. Task 12 builds the review page; nothing is merged or released until the owner approves it.
- **Published output never names a product and never carries `notBuiltYet` or `seenIn`.** Both stay in `cases/<id>/case.js`; the generator strips them; the build fails on a product name in any published field or example. Every new case still needs `seenIn` and a `notBuiltYet` verified at `origin/main`.
- Read product code only at `origin/main`: `git -C <repo> fetch -q && git -C <repo> show origin/main:<path>`. Scindo `/Users/jk/Desktop/oneSlash/scindo` (at `4f4568e6` when mined; web paths start at `apps/web/src/`, site paths at `apps/marketing/`); Commentify's app `/Users/jk/Desktop/oneSlash/commentify/commen` (at `eef73b9`, paths start at `src/`); Commentify website `/Users/jk/Desktop/oneSlash/commentify-website` (at `ce70083`); admin, homepage and docs as in batch 9. Every repo is read-only.
- **Never copy product copy.** Every string in a case or an example is written for Acme. The mined strings below only state what a product does today.
- Binding cases (read before writing a case; a new case must not contradict one): the fourteen rules, and `agent-plan-proposal`, `agent-pending-reply`, `agent-question`, `agent-options`, `agent-settings`, `plan-sign-off`, `reply-sources`, `composer-limit`, `upgrade-prompt`, `usage-meters`, `integrations-list`, `oauth-consent`, `message-row`, `message-composer`, `message-actions`, `data-table-page`, `members-list`, `overflow-menu`, `load-failure`, `error-page`, `not-found-page`, `login-page`, `sign-up-page`, `site-header`, `landing-hero`, `pricing-section`, `plan-picker`, `plan-comparison`, `status-label`, `confirm-destructive-action`.
- Standing decisions: "Log In / Log Out / Sign Up"; Title Case on visible Button labels, tabs, menu items and Modal titles; sentence case for messages, page headings, toasts and icon-button names, which name the row's thing; a loading Button keeps its label and stays focusable; only success changes a label; no 'successfully'; menus are `<Popover returnFocus>` around `<Menu navigable aria-label="…">`; the agent's face is `UserImage` with `icon={Bot}` and its name is 'Acme Agent'; delete is confirmed in the row, never in a Modal, and focus moves with the confirm (the `focusNext` pattern of `cases/overflow-menu/on-a-row.tsx`); dates are 'Nov 16, 2026' and times '2:40 PM'; "today" in examples is Nov 16, 2026; money always with cents (Acme: Pro $8.00, Business $16.00 per member per month).
- Examples are 100% ODS (`scripts/cases/ods-only.js`): imports only from `react`, `lucide-react` and `../../components/<name>`; no lower-case JSX, `className` or `style`; no `window`, `document` or `globalThis`. First line `'use client';`, no React import, server-rendered with no `console.error`, timers in refs cleared on unmount, ids `<case-id>-<thing>`. People: Dana Lee (the person using it), Ben Carter, Omar Reyes, then Mia Park, Leo Grant and Ana Silva.
- **Byte-identical when unused.** Capture today's markup in `scripts/components.test.js` before changing a released part; the capture passes before and after. Class names mean the same in Tailwind v3 and v4: plain utilities only.
- Every new file in `components/` needs a row in `native/mapping.js`, a story `Components/<Name>` (light and dark), a render test, `'use client'` when it uses hooks, and pure helpers in `internal/` with unit tests. Keyboard and focus behaviour gets interaction tests in `tests/interactions.spec.ts` (probe stories tagged `test-only`, `!dev`, `!autodocs`).
- **No new dependency. No new colour token.** `Diff` uses `success` and `error` tokens that exist; any new text-on-fill pair is added as a gated pair and `npm run check:contrast` passes in every theme and mode.
- **A case's claims about tests are checked, not assumed.** Before a `do` line, a commit message or the review page says a behaviour is tested, find the test by name and run it.
- Case text: plain words, short sentences (under about 30 words), no em dashes. `do` lines start with a verb; `dont` lines start with "Do not". Case titles are short noun phrases; rule titles are sentences. Ids never change.
- After every task: `npm test` (builds first), `npm run check:contrast`, `npm run build-storybook`, snapshots for new or changed stories only (`npx playwright test tests/stories.spec.ts -g '<story id>' --update-snapshots`, 375px too), `npm run test:interactions`, then the full `npm run test:visual` with 0 failures. Open every new or re-shot PNG. Tests now render the real Inter and Fira Code, so a line that wraps at 375px is a real finding. Commit messages end with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## What the products do today (mined 2026-12-04)

- **A run that fails or stops short.** Scindo (`components/chat/PendingAgentMessage.tsx`, `MessageInput.tsx`, `lib/agent-loop.ts`): the progress `StepList` only ever shows done and running. A failure is one error Alert above the composer with no Retry. A run that runs out of steps or budget ends in plain text ('I ran out of steps before completing the task…'). 'Regenerate' exists on the newest reply only. Commentify: a failed thread summary shows a line and 'Try Again' (`src/components/layout/ThreadPanel.tsx`).
- **Reviewing changes.** Scindo (`CanvasPane.tsx`, the PR buttons in the thread): 'View Changes' writes the whole branch diff as one code block; accept is for the whole pull request ('Approve PR', 'Merge PR', 'Request Changes', 'Close & Redo'). Nothing accepts or rejects one change.
- **Hand-off.** Scindo (`UserQuestion.tsx`, `MessageItem.tsx`, `TaskHeader.tsx`): agent-to-agent hand-off is a caption ('Handing off to', 'Handed off from') and a role tag; a task can be set to 'Needs Approval'. The agent never assigns work to a named person.
- **What the agent may do.** Scindo (`AgentChannelSettingsModal.tsx`, `settings/AgentModelSettings.tsx`): 'Autonomy Level' with four levels, four permission Checkboxes per channel, and blocked tools as one comma-separated text field. Commentify (`settings/.../Agents.tsx`): 'Authorized clients' with 'Authorized {date}' and a red 'Revoke'.
- **Memory.** Scindo shows counts only (`settings/WorkspaceIntelligence.tsx`) and a read-only `/context` list. No product lets a person edit or delete what the agent remembers.
- **Status of a connected source.** Commentify (`src/components/connections/ConnectionStatus.tsx`, `connectionLabel.ts`, `dashboard/ConnectionsCard.tsx`, `settings/.../TeamList.tsx`): a colored dot and a label ('Connected · 2 min ago', 'Reconnect needed', 'Rate limited, retrying', 'Not responding'), a blinking red dot, 'Reconnect', an 'Importing' spinner with counts. Scindo (`settings/ConnectSettings.tsx`): 'Token expired' on a row.
- **Bulk select.** Commentify (`layout/CommentPanel.tsx`, `saved/ScrapSection.tsx`): Cmd or Shift click picks cards, a strip says 'N selected' with 'Clear', and the only action is a drag; the Saved page has 'Select All', 'Remove' and a tag menu. Scindo: checkbox lists in import modals only.
- **A message that did not send.** Commentify (`ThreadPanel.tsx`, `store/replyOutbox/store.ts`, `helper/api/replyErrors.ts`): the reply stays in the thread, faded, with 'Sending…', 'Not sent yet. Trying again automatically.' or 'Not sent.' and a reason, and 'Retry' and 'Discard'. Scindo: an inline line 'You appear to be offline…' and the text stays in the composer.
- **No access, and a session that ended.** Scindo: settings tabs for a member show who the admin is and disable every control; there is no 403 page. Both apps: an expired session is a silent redirect to the login page, and what was typed is lost.
- **The product shown on a site.** Commentify website (`src/components/Landing/Hero.tsx`, `Mockups.tsx`): a browser frame cycling four made-up screens every 6 seconds, paused on hover only. Scindo site (`apps/marketing/…/demo-module.tsx`, `app-preview-scenarios.tsx`): six scripted agent chats and a clickable picture of the app. Neither says it is an example, neither has a pause control, and both show labels the app does not have.
- **Comparison page.** Scindo site (`compare/compare-page.tsx`, `compare/cursor/page.tsx`): a feature table, 'When to use which.' cards and 'Start free'.
- **From the site into the app.** Every site button on both products goes to the app with no plan in the address. Commentify's 'Get started' lands on Log In, not Sign Up. 'Start with Pro' and 'Choose Team' drop the plan. Both site headers show the same buttons to a logged-in visitor. Commentify's site says Free has every platform; its app caps Free at one connected account.

## Cases in this batch

- **New field on all 134 cases:** `surface`, a list of one or more of `site`, `app`, `agent`.
- **New rules (2):** `site-matches-app`, `agent-says-where-it-stopped`.
- **New design cases (13):** agent `agent-run-failure`, `agent-changes-review`, `agent-handoff`, `agent-permissions`, `agent-memory`; app `connection-status`, `bulk-actions`, `message-send-failure`, `no-access`, `session-expired`; site and seam `product-demo`, `comparison-page`, `signup-from-site`. Result: 16 rules and 133 design cases, 149 in all (recount from `dist/cases.json`).
- **Updated, ids kept (6):** `site-header`, `pricing-section`, `plan-picker`, `sign-up-page`, `agent-plan-proposal`, `agent-pending-reply`.
- **Not taken, recorded as calls:** run history, scheduled runs, a finished-run notice, a confidence line, a notification inbox, saved views, share dialog and presence, two-factor and SSO setup, undo toast, customer logos and quotes, a demo form, a download page, a blog post page.

## Review Focus

1. A `Diff` with one very long line, no changes, only additions, or 2,000 lines. Expected: a long line scrolls inside the block and the page never scrolls sideways at 375px; no changes shows `emptyText`; every line says added or removed in hidden text and with a `+` or `-` mark, never by color alone; past `maxRows` it scrolls inside, with a keyboard-focusable region. Test in Task 2.
2. Per-change review by keyboard. Expected: after 'Accept' or 'Reject' on a change, focus moves to the next undecided change's first Button, then to 'Apply 2 Changes'; the count in that label is always the accepted count; with none accepted it is disabled with a line that says why. Test in Task 5.
3. Select all on a paged table, then change page. Expected: the header Checkbox is `indeterminate` (`aria-checked="mixed"`) when some rows are picked; the bar says '3 selected' and, on a paged table, offers 'Select All 240'; the selection is announced politely once per change; clearing returns focus to the header Checkbox. Test in Tasks 3 and 7.
4. A scripted demo under reduced motion, by keyboard, and with a screen reader. Expected: it does not start by itself under reduced motion; 'Pause' is the first control and has `aria-pressed`; the scene is not a live region; the frame is labelled 'Example'. Test in Task 8.
5. Sign-up reached with a plan that does not exist, or with none. Expected: an unknown plan falls back to no plan with no error shown; a known plan shows 'You picked Pro' with 'Change Plan'; the plan survives a failed submit. Test in Task 8.

---

## Part A: design-system

### Task 1: The `surface` field

**Files:**
- Modify: `scripts/cases/validate.js`, `scripts/cases/emit.js`, every `cases/<id>/case.js` (134 files)
- Test: `scripts/cases/validate.test.js`, `scripts/cases/emit.test.js`

**Interfaces:**
- Produces: `surface: ('site' | 'app' | 'agent')[]` on every case, required, one to three values, no repeats, in the order site, app, agent. Published in `dist/cases.json` and as a line 'For: a marketing site, an app' in `dist/cases/<id>.md`. `SURFACES = ['site', 'app', 'agent']` is exported from `scripts/cases/validate.js`.

- [ ] **Step 1: Write the failing tests.** `'a case needs a surface'` (missing, empty list, unknown value, repeated value and wrong order each give one problem naming the case), `'cases.json carries surface'`, `'a case page says who it is for'`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement** the field in the validator (`CASE_KEYS`) and the emitter (`CASE_FIELDS`, the 'For:' line).
- [ ] **Step 4: Tag the 134 cases.** Defaults by area: `marketing` and `content` are `['site']`; `agent` is `['agent']`; `chat` is `['app', 'agent']`; the rest are `['app']`. Exceptions, set by hand: `site-header`, `site-footer`, `on-this-page`, `mobile-menu`, `theme-switcher`, `not-found-page`, `error-page`, `route-loading`, `empty-search` and the rules `form-errors` and `success-feedback` are `['site', 'app']`; `login-page`, `sign-up-page` and `accept-invite` stay `['app']`; `agent-settings`, `ask-page` and `oauth-consent` are `['app', 'agent']`; `changelog`, `docs-component-page` and `code-sample` are `['site']`; `admin-inbox` and `password-gate` are read and set by what they describe. Read each case's `situation` before accepting its default.
- [ ] **Step 5: Run** `npm test`. Expected: PASS, 134 cases, no problems.
- [ ] **Step 6: Commit** `feat: every case says which surface it is for`.

### Task 2: `Diff`

**Files:**
- Create: `components/diff.tsx`, `internal/diff.ts`, `stories/Diff.stories.tsx`
- Modify: `native/mapping.js`, `scripts/tokens/contrast-pairs.js` (only if a new pair is used)
- Test: `scripts/components.test.js`, `scripts/diff.test.js` (new, as `scripts/chart.test.js` is for the chart helpers), `tests/interactions.spec.ts`

**Interfaces:**
- Produces: `Diff` with props `id: string`, `label: string` (shown above, names the region), `lines: DiffLine[]`, `maxRows?: number`, `emptyText?: string` (default 'No changes'), `wrap?: boolean`. `type DiffLine = { kind: 'added' | 'removed' | 'same'; text: string; oldNumber?: number; newNumber?: number }`.
- Produces: `diffLines(before: string, after: string): DiffLine[]` in `internal/diff.ts`, a line-based longest-common-subsequence diff with line numbers, exported from the package beside `Diff`. Inputs over 2,000 lines on either side return every `before` line as removed and every `after` line as added, with no matching, so it never runs long.
- Markup: a `<table>` inside a focusable scroll region named by `label`; each row has a mark cell (`+`, `-` or empty, `aria-hidden`), hidden text 'Added: ' or 'Removed: ' before the line, and the text in Fira Code. Added rows use the success tokens and removed rows the error tokens, as a quiet fill with primary text.

- [ ] **Step 1: Write the failing tests.** Helper: `diffLines('a\nb\nc', 'a\nx\nc')` gives same a (1,1), removed b (2), added x (2), same c (3,3); equal texts give only `same`; an empty `before` gives only `added`; 2,001 lines fall back as above. Render: the four Review Focus 1 inputs.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement** `internal/diff.ts`, then `components/diff.tsx`. `maxRows` uses the same `lh` approach as `CodeBlock`.
- [ ] **Step 4: Stories and interaction test.** Stories `Short`, `LongLine`, `Capped`, `Empty`. Test `'a Diff scrolls inside itself and the page does not scroll sideways at 375px'`, and `'the Diff region takes focus and scrolls by keyboard'`.
- [ ] **Step 5: Full checks, then commit** `feat: Diff shows added and removed lines`.

### Task 3: `Checkbox` `indeterminate`

**Files:**
- Modify: `components/checkBox.tsx`, `stories/Checkbox.stories.tsx`
- Test: `scripts/components.test.js`

**Interfaces:**
- Produces: `Checkbox` prop `indeterminate?: boolean` (default `false`). When true and `checked` is false, the box shows a dash (`Minus` from lucide) and the control has `aria-checked="mixed"`. Pressing it calls `onChange(true)`. When `checked` is true the prop does nothing.

- [ ] **Step 1: Capture** today's Checkbox markup (unchecked, checked, disabled, with `secondLabel`) as `checkbox228`. Run `npm test`: PASS.
- [ ] **Step 2: Write the failing test** `'an indeterminate Checkbox is mixed and a press checks it'`.
- [ ] **Step 3: Implement.** Step 4: `npm test` PASS; story `Indeterminate`; full checks.
- [ ] **Step 5: Commit** `feat: Checkbox indeterminate for a partly selected list`.

### Tasks 4 to 8: the rules and cases

Every case: read the product files named for it at `origin/main`; write `case.js` (with `surface`) and one example per option; add every option's story id to a new test `'no case of batch 11 scrolls sideways at 375px'`; run the checks; commit. Verify each `notBuiltYet` at `origin/main` before writing it.

### Task 4: The two rules

Commit `feat: rules for a site beside its app and for an agent that stops short`.

| id (title) | area, surface | Answer | Do / Do not |
|---|---|---|---|
| `site-matches-app` (A site promises only what the app does, in the app's words) | `marketing`, site + app | The site and the app use the same plan names, prices, limits and feature names. A button on the site lands on the page it names and carries the choice. Anything on the site that looks like the app is marked as an example and shows only what the app has. | Do: take plan names, prices and limits from one source; send 'Sign Up' to the sign-up page; carry a chosen plan into sign-up; show a logged-in visitor 'Open App'. Do not: list a feature a plan does not include; show a control in a demo that the app does not have; send a 'Sign Up' button to the login page. |
| `agent-says-where-it-stopped` (An agent that stops short says what it finished and what is left) | `agent`, agent | When a run fails, is stopped or hits a limit, the agent says which steps are done, which one stopped and why, and what was not started. It offers the next move: try the step again, continue, or leave it. Work that was done stays done and is said to be. | Do: keep the step list on screen with its states; say the reason in plain words; say whether anything was changed. Do not: end with only 'Something went wrong'; start again from step one when a person asks to retry; hide finished steps. |

`notBuiltYet` for both, verified at `origin/main` from the mining above. Binding: `agent-refuses-clearly`, `agent-cancels-when-unanswered`, `agent-shows-progress`, `one-main-action`.

### Task 5: Agent cases

Commit `feat: cases for a failed run, reviewing changes, hand-off, permissions and memory`.

| id (title) | area, level | Options (id: use when) | Notes |
|---|---|---|---|
| `agent-run-failure` (Run that stopped short) | `agent`, organism | `step-failed`: one step failed and can be tried again. `limit-reached`: the run stopped at a limit of steps, time or budget with work left | The agent's progress row per `agent-pending-reply` `steps`, with `StepList` states done, failed (or cancelled) and waiting. Under it a `Paragraph`: what is done and whether anything changed ('2 of 4 steps are done. No files were changed after step 2.'). `step-failed`: the reason on the failed step, 'Try Step Again' primary and 'Stop Here' tertiary; a retry runs only that step and those after it. `limit-reached`: 'Continue' primary when the person can lift the limit, else the `composer-limit` `notice` wording with who can; never an upgrade Modal mid-thread. Focus goes to the row's first Button when the run stops, announced once (`role="status"`). |
| `agent-changes-review` (Review of an agent's changes) | `agent`, organism | `all-at-once`: the changes belong together, such as one fix across files. `per-change`: each change stands alone and a person may want only some | `all-at-once`: per `agent-plan-proposal` `changes`, with each file as a `Diff` in an `Accordion` (first open), a summary line '3 files, 24 lines added, 6 removed', then 'Apply Changes' primary and 'Request Changes'. `per-change`: each change a `SettingsSection`-like block with its `Diff` and 'Accept' and 'Reject' (small, secondary and tertiary); a decided change shows a `Tag` 'Accepted' or 'Rejected' and an 'Undo' tertiary; the footer 'Apply 2 Changes' primary and 'Reject All' tertiary. Review Focus 2. Do not: color as the only sign; apply on Accept (apply is one step at the end, per `agent-asks-before-risky-action`). |
| `agent-handoff` (Hand-off) | `agent`, organism | `to-person`: the agent cannot go on and a named person must. `to-agent`: another agent with a different job takes over | In the thread, a `Message` from the agent. `to-person`: says what it did, what it needs and from whom ('I need Ben Carter to approve the production deploy.'), a `SourceCard` to the thing, and the status `Tag` 'Waiting for Ben Carter'; the person is mentioned so they are notified; 'Take Over' secondary for the reader if they can do it. `to-agent`: one line 'Handed off to Acme Reviewer', the new agent's first message names itself per `agent-says-what-it-is`. Do: say what happens if nobody acts, per `agent-cancels-when-unanswered`. Do not: hand off silently; a caption with no reason. |
| `agent-permissions` (What an agent may do) | `settings`, organism; surface app + agent | `levels`: one setting for how much the agent does alone. `per-tool`: an admin sets each tool or action | `levels`: a `RadioGroup` of three levels in plain words ('Ask before every change', 'Ask before risky changes', 'Work alone and report'), each with a `secondLabel` example; saves per `settings-save`. `per-tool`: a table (`TableContainer`), one row per tool with a `SegmentedControl` 'Allow', 'Ask', 'Never' named for its row; risky tools cannot be set to 'Allow' and say why. Connected clients listed under it with 'Revoke' confirmed in the row. Do not: a free-text list of blocked tools; four levels whose names do not say what changes. |
| `agent-memory` (Agent memory) | `settings`, organism; surface app + agent | `list`: a person sees what the agent remembers about them or the workspace, and corrects it | One example. A `SettingsSection` 'What Acme Agent remembers', a search `TextField`, an `ItemList` of memories, each with its text, where it came from as a link ('From a chat on Nov 12, 2026') and a More menu with 'Edit' and 'Forget'; 'Forget' is confirmed in the row with the focus pattern; 'Forget Everything' in a danger zone per `danger-zone`. Empty per `empty-lists`. `notBuiltYet`: no product has it. Do: say who else can see a memory. Do not: show only a count. |

- [ ] Interaction tests on the generated case stories: Review Focus 2 as `'Accept moves focus to the next undecided change and the apply label counts accepted changes'`; `'Try Step Again reruns only the failed step'`; `'Forget in a memory row moves focus as the row confirm does'`.

### Task 6: App cases

Commit `feat: cases for connection status, bulk actions, unsent messages, no access and an ended session`.

| id (title) | area, level | Options (id: use when) | Notes |
|---|---|---|---|
| `connection-status` (Status of a connected source) | `settings`, organism | `row`: on the integrations page, per account. `card`: on a dashboard, when a broken source explains missing data | Status per `status-label`: a dot `Tag` with words, never a dot alone and never a blink: 'Connected', 'Syncing', 'Needs reconnect', 'Not responding'. Beside it `TimeStamp` 'Synced 2 minutes ago'. A broken source has 'Reconnect' on the row; a first import shows `Progress` with counts ('12 of 40 files'). `card`: lists only sources that need a person, with the same words; when all work it says so in one line. Builds on `integrations-list`. Do not: a rate limit shown as an error the person must fix. |
| `bulk-actions` (Bulk actions) | `dashboard`, organism | `list`: rows a person ticks, all on one page. `paged-table`: a table over many pages | A `Checkbox` per row named for its row, a header `Checkbox` with `indeterminate`. When any is picked, a bar takes the place of the toolbar: '3 selected' (`role="status"`), up to two Buttons and a More menu, 'Clear Selection' tertiary. `paged-table`: per `data-table-page` `paged`; the bar adds 'Select All 240' as a link Button, and changing page keeps the selection. A destructive bulk action follows `confirm-destructive-action` and names the count ('Delete 3 Invoices'). Review Focus 3. Do not: modifier-click as the only way to pick; drag as the only action. |
| `message-send-failure` (Message that did not send) | `chat`, organism | `retrying`: the app will send it again itself, such as when offline. `needs-a-person`: sending cannot work until the person does something | The message stays in the thread as a `Message` with a line under it. `retrying`: 'Not sent yet. Trying again.' with 'Send Now' and 'Discard'. `needs-a-person`: the reason and its fix ('Not sent. Reconnect Figma, then send again.') with a link to the fix, 'Try Again' and 'Discard'. An offline line sits above the `Composer` and the Composer stays usable. The text is never lost. Do not: fade the text as the only sign; a toast for a failure that stays. |
| `no-access` (No access) | `state`, organism | `page`: the person opened a page their role cannot see. `read-only`: the person can see a settings page and cannot change it | `page`: in the shell per `error-page` `in-shell`, `EmptyBox` 'You do not have access to Billing', who can give it ('Ask an admin: Dana Lee'), and 'Back to Home'. `read-only`: one info `Alert` at the top ('Only admins can change these settings. Your admin is Dana Lee.'), fields shown `readOnly`, no Save Button, no disabled Buttons with no reason. Do not: a 404 for a page that exists; hide the navigation item without a reason when a person followed a link. |
| `session-expired` (Session that ended) | `state`, organism | `in-place`: the person has unsaved work on the page. `redirect`: nothing would be lost | `in-place`: a small `Modal` 'Log In Again' with the password field (or the provider Button) over the page, so the work stays; after it, focus returns to where it was. `redirect`: the login page with an info `Alert` 'You were logged out. Log in to go back to Invoices.' and a return to that page after. Follows `login-page`. Do not: a silent redirect that drops typed text. |

### Task 7: Bulk-action interaction tests

- [ ] `'the header Checkbox is mixed when some rows are picked'`, `'the selection bar announces the count once per change'`, `'Select All 240 keeps the selection across pages'`, `'Clear Selection returns focus to the header Checkbox'` on the generated stories of `bulk-actions`. Full checks. Commit `test: bulk selection by keyboard and across pages`.

### Task 8: Site and seam cases, and the updated cases

Commit `feat: cases for a product demo, a comparison page and sign-up from the site`.

| id (title) | area, level | Options (id: use when) | Notes |
|---|---|---|---|
| `product-demo` (Product demo on a site) | `marketing`, organism | `still`: one picture of the product says enough. `scripted`: the product is about a flow, such as asking an agent | `still`: a `Figure` with a caption that says what is shown and a text alternative. `scripted`: a `Surface` holding a made-up thread built from the real parts (`Message`, `StepList`, `SourceCard`), a `Tag` 'Example', scene Buttons as a `SegmentedControl`, and 'Pause' / 'Play' first with `aria-pressed`. It does not auto-start under reduced motion and is not a live region. Per `site-matches-app`: only controls and labels the app has. Review Focus 4. Do not: pause on hover only; rotate words in the page's h1. |
| `comparison-page` (Comparison with another product) | `marketing`, page | `table`: a visitor is choosing between this product and one other | One example. `PageHeader`, a short 'When to pick which' `Grid` of two `Surface`s that is fair to both, a table per `plan-comparison` (`rowHeader`, 'Yes' and 'No' in words), a 'Checked on Nov 16, 2026' line, and one main action per `one-main-action`. Acme against the made-up 'Northwind'. Do not: a row with no source for a claim about the other product; a check mark alone. |
| `signup-from-site` (Sign-up from the site) | `auth`, page; surface site + app | `plain`: the visitor pressed 'Sign Up'. `with-plan`: the visitor chose a paid plan on the site | Both follow `sign-up-page` `centered`. `with-plan`: an info line above the form, 'You picked Pro, $8.00 per member per month. You pay after a 14-day trial.' with a `Link` 'Change Plan'; the plan is kept through a failed submit and shown again on the first page after sign-up. The example takes `plan?: string`; an unknown plan renders `plain`. Review Focus 5. Do not: ask for a card before the account exists; drop the plan silently. |

Updated cases (ids kept), commit `fix: released cases agree with the site rule and the new agent cases`:
- `site-header`: add `do` 'Show a logged-in visitor one Button, 'Open App', in place of 'Log In' and 'Sign Up'.' and a `loggedIn` variant in `links.tsx` behind an optional prop (default unset, so today's shot does not change).
- `pricing-section` and `plan-picker`: add `do` "Use the same plan names, prices and limits on the site and in the app, as the rule 'A site promises only what the app does' says." `pricing-section` adds: 'Send a paid plan's Button to sign-up with that plan.'
- `sign-up-page`: add `do` "Follow the case 'Sign-up from the site' when the visitor chose a plan first."
- `agent-plan-proposal`: add `do` 'Say what the run will touch before it starts: the files, tools or people.' and point `changes` to `agent-changes-review` for more than one file.
- `agent-pending-reply`: add `do` "When a run fails or stops at a limit, follow the case 'Run that stopped short'."
- [ ] Interaction tests: Review Focus 4 as `'the scripted demo does not start under reduced motion and Pause is the first control'`; Review Focus 5 as `'an unknown plan shows the plain sign-up'` and `'the picked plan survives a failed submit'`. Shoot the changed examples only and check each PNG.

### Task 9: Whole-branch reviews

- [ ] **Review A (parts, build, tests)** on the most capable model, given `git diff origin/main` and this plan: `Diff` (table semantics, the 2,000-line fallback, no color-only meaning, contrast pairs in every theme and mode, v3 and v4 class meaning), the `Checkbox` capture, the `surface` validator and emitter, the five Review Focus lines and their tests (run them), no new dependency, no new colour token.
- [ ] **Review B (cases as one voice)**, a fresh reviewer: the 15 new and 6 updated cases read with the 134 released, for contradictions (especially `agent-changes-review` with `agent-plan-proposal` and `agent-asks-before-risky-action`; `agent-run-failure` with `agent-pending-reply`, `composer-limit` and `upgrade-prompt`; `agent-permissions` with `agent-settings` and `oauth-consent`; `bulk-actions` with `data-table-page` and the row-confirm decision; `no-access` with `error-page` and `not-found-page`; `session-expired` with `login-page` and `unsaved-changes-guard`; `signup-from-site` with `sign-up-page` and `pricing-section`), the surface tags of all 149, case text rules, no product names or copy, and every `do` line that claims a test.

### Task 10: One fix wave

- [ ] Fix every accepted finding; record rejected ones with one line why for the review page. Full checks from a clean `npm run build`. Commit as `fix: …`.

### Task 11: Native rows

- [ ] `native/mapping.js` rows for `diff` (no system control: a monospaced text view with marks) and the `Checkbox` mixed state (`UISwitch` has none; a mixed checkbox row on Apple, `TriStateCheckbox` in Compose). No Swift or Compose code in this batch.

### Task 12: Review page, then wait

- [ ] Build a private artifact page as in batches 1 to 3: `Diff` and the mixed `Checkbox` in light and dark at 1024 and 375, every new and changed case option, the two rule texts in full, each option with its "use when" line, the surface tag table for all 149 cases, the Review Focus results, and the Calls below, numbered, each with a pick. Send the owner the link. **Stop here until the owner answers.** Apply their changes as one more fix wave.

### Task 13: Release 2.29.0

- [ ] After the owner's yes: version `2.29.0` in `package.json` and `package-lock.json`, `npm run build`. `CHANGELOG.md` entry `## [2.29.0] - <date>`, "Design cases, batch 11: agent runs, app states, and the site beside the app. Web only.": Added (`Diff`, `diffLines`, `Checkbox` `indeterminate`, `surface` on every case, the 2 rules and 13 cases by id), Changed (the 6 updated cases), Notes (released parts render as on 2.28.1 when the new prop is unused; no new dependency or colour token). README count line recounted from `dist/cases.json`.
- [ ] Commit `chore: release 2.29.0`, push, open the PR, bind it and read CI, merge, confirm 2.29.0 on npm, let the docs bump PR merge, then clean up per the global shipping rules.

---

## Part B: design-system-docs

### Task 14: Show batch 11 on the docs site

- [ ] A `Diff` page in the "Display" group, the mixed state on the Checkbox page, regenerated props tables. On the cases index, a filter by surface (Site, App, Agent, as a `SegmentedControl` with 'All' first) that reads `surface` from the generated index and keeps the choice in the address. `npm run build`; a browser check of the filter by keyboard, `Diff` at 375px in dark, and the scripted demo paused. Ship (PR, merge, clean up).

### Task 15: Re-sync the claude.ai Design System artifacts

- [ ] Re-sync all five to 2.29.0 with the scripts and HANDOVER in `ods-artifact-resync/v2.28.1/` (see the memory file `claude-design-system-artifact.md`): a new `cards229.js` with the `Diff` card and README edit pairs, `mkentry` for the new part and case imports, measure the new case cards twice, `check3.js` on all five themes, publish with `publish_files`, read back by sha256. Update the memory file's "Last synced" line.

---

## Calls

Each is applied as picked unless the owner changes it on the review page.

1. **`surface` is a list, not one value.** Chat cases serve the app and the agent; the site header serves a site and an app. Pick: a list of one to three.
2. **Areas stay as they are.** No new area for "seam" cases; they sit in `marketing` or `auth` and carry two surfaces. Pick: no validator change to `AREAS`.
3. **One rule for the seam, not three.** Pricing, button targets and demos are one promise. Pick: `site-matches-app`.
4. **No tone rule.** "The site persuades, the app stays quiet" is true and not checkable. Pick: leave it out; `one-main-action` and `site-matches-app` carry what can be checked.
5. **Apply is one step at the end of a per-change review.** Accept and Reject only mark. Pick: yes, so a risky apply is still one asked action.
6. **`Diff` is a part, with its own small line diff.** Pick: yes, line-based only, no word-level marks, no side-by-side view, no syntax color.
7. **Three autonomy levels, not four.** Pick: three, named by what the agent asks before.
8. **Agent memory ships though no product has it.** Pick: yes, one example, with `notBuiltYet`.
9. **A status never blinks and a rate limit is not an error.** Pick: yes.
10. **Bulk select is by Checkbox.** Modifier-click and drag may be added by an app; the case does not show them. Pick: yes.
11. **An ended session with unsaved work logs in over the page.** Pick: yes, a small Modal; this is the one login that is not a page.
12. **A scripted demo is built from the real parts and labelled 'Example'.** Pick: yes; no video case in this batch.
13. **The comparison names a made-up rival.** Pick: 'Northwind'.
14. **A logged-in visitor sees 'Open App'.** Pick: yes, one Button in place of both.
15. **Left for later:** the items under "Not taken" above. Pick: a batch 12 only if the owner asks.

## After batch 11

- Scindo and Commentify follow-ups this batch gives a rule for, not done here: Commentify's site says Free has every platform while the app caps it at one account; its 'Get started' lands on Log In; both sites drop the chosen plan; both demos show labels the apps lack; Scindo's `pricing-cta.tsx` Button does nothing.
