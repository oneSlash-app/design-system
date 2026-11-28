# Design Cases, Batch 4 (Settings and Menus) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship one rule and 18 design cases for settings pages and menus, with the parts they need, as `oneslash-design-system` 2.18.0, then show them on the docs site.

**Architecture:** Same as batches 1 to 3: a case is `cases/<id>/case.js` plus one `.tsx` example per option; `npm run build` validates, checks 100% ODS and emits `dist/cases.json`, `dist/cases/<id>.md`, the Cases index in `dist/DESIGN.md` and the generated stories. Like batch 3, this batch is heavy on parts: settings pages cannot be built from ODS today without hand-written markup.

**Tech Stack:** Node 24 (`node --test`), TypeScript, React 18/19, Tailwind v3 and v4 consumers, Storybook + Playwright (snapshot gate and interaction tests), Next.js 15 (docs site).

**Spec:** `docs/superpowers/specs/2026-11-27-design-cases-design.md` (batch table: "4. Settings and menus: 10 settings cases, 8 menu and picker cases; Switch, FormField, settings section"). Inventory: `docs/superpowers/specs/2026-11-27-design-cases-inventory.md` (Settings, Menus and pickers). Patterns to copy: `docs/superpowers/plans/2026-11-27-design-cases-batch-3.md` and the cases it shipped.

## Global Constraints

- Two repos. Part A: `/Users/jk/Desktop/oneSlash/design-system`, branch `feat/design-cases-batch-4` cut from `origin/main`, in its own worktree. Part B: `/Users/jk/Desktop/oneSlash/design-system-docs`, branch `feat/cases-batch-4` cut from `origin/main` after 2.18.0 is on npm and the bump PR has merged.
- Release version `2.18.0` (additive, minor). `dist/` and `native/` are committed.
- **Nothing in Part A is merged or released before the owner's review (Task 10).**
- Binding cases: the ten rules (`cases/agent-*`, `confirm-dialogs`, `empty-lists`, `form-errors`, `success-feedback`) and the released cases these settings and menus touch: `type-to-confirm`, `confirm-destructive-action`, `log-out-confirm`, `rename`, `invite-member`, `upgrade-prompt`, `unsaved-changes-guard`, `inline-form-feedback`, `empty-search`, `message-actions` (menus). Read them before writing a case; a new case must not contradict one.
- Standing decisions (owner, 2026-11-27 and 28): "Log In / Log Out / Sign Up"; Title Case on visible Button labels, tabs, menu items and Modal titles; sentence case for messages, headings on a page, toasts and icon-button names (which name the row's thing when repeated); a loading Button keeps its label; only success changes a label ('Saved', 'Copied', 'Sent' for 2 seconds); no 'successfully'; a confirm is a small Modal with 'Cancel' first and the action named with the title's verb, or confirmed in the row when the thing is a row in a dense list; an avatar beside the same name is `UserImage decorative`.
- Menus: `<Popover returnFocus>` around `<Menu navigable aria-label="…">` with `onClick` items, opened from a Button or IconButton (anchor from the event or a ref); the trigger stays visible while its menu is open; a destructive item is `MenuItem color="danger"` and last.
- Examples are 100% ODS (`scripts/cases/ods-only.js`), server-rendered with no `console.error`. First line `'use client';`. No React import. Timers in refs, cleared on unmount; a clipboard promise checks a mounted ref; toasts dismissed on unmount; one `<Toaster />` per example that toasts. Fields `disabled` while their request runs. Every `Select`, `RadioGroup`, `Switch` and per-row repeated control has an accessible name that starts with its visible label and names the row's thing. Unique field ids `<case-id>-<field>`. "Acme", made-up people (Dana Lee is the person using the product; Ben Carter and Omar Reyes are others), never a oneSlash product name.
- New prop defaults keep 2.17.0 output byte-identical (capture today's output in a test before changing a component). Class names mean the same in Tailwind v3 and v4. Every new file in `components/` needs a row in `native/mapping.js`, a story `Components/<Name>`, a render test, `'use client'` when it uses hooks, and pure helpers in `internal/`. Keyboard and focus behaviour of a new part gets an interaction test in `tests/interactions.spec.ts` (probe stories tagged `test-only`).
- `seenIn[].path` never appears under `dist/`. Product names exactly: Scindo, Commentify, Commentify admin, jinhwankim.com, oneSlash homepage, ODS docs. Every `notBuiltYet` claim is verified on `origin/main` and backed by a `seenIn` path.
- All case text: plain words, sentences under about 30 words, no em dashes. `do` lines start with a verb; `dont` lines start with "Do not". Titles are short noun phrases (rules are sentences).
- After every task: `npm test`, `npm run check:contrast`, `npm run build-storybook`, snapshots for new or changed stories only, `npm run test:interactions`, then the full `npm run test:visual` with 0 failures.
- Commit messages end with the attribution line the session gives.

## Review Focus

1. A `Switch` whose save fails. Expected: it returns to its old state, says why next to it, and is not left showing the new state. Test in Task 1.
2. A `Switch` or `SegmentedControl` driven only by the keyboard. Expected: Space toggles a switch; arrow keys move a segmented control's selection; focus is visible. Test in Task 1 and Task 2.
3. `FormField` wrapping a `Select` or `RadioGroup`, which take no `aria-describedby` today. Expected: the help and error text are still tied to the control for a screen reader. Test in Task 1.
4. `CopyField` where the clipboard is missing or refuses. Expected: no throw, no 'Copied', a line saying to select and copy by hand. Test in Task 2.
5. A settings side nav on a phone. Expected: the nav and the pane are not both squeezed into 375px; the person drills in and back. Test in Task 6.

---

## Part A: design-system

### Task 1: Switch and FormField

**Files:** create `components/switch.tsx`, `components/formField.tsx`, stories, `internal/` helpers if any; modify `components/select.tsx`, `components/radioGroup.tsx`, `components/checkBox.tsx` (only the pass-through below), `native/mapping.js`, `scripts/components.test.js`, `tests/interactions.spec.ts`.

**Interfaces:**
- `Switch({ id, checked, onChange, label, description, disabled, busy, error, 'aria-label' })`: a `button` with `role="switch"` and `aria-checked`, a track and thumb, the label at the left and the switch at the right on one row, `description` under the label (tied with `aria-describedby`), `busy` shows a small spinner in the thumb and blocks presses (the switch keeps its new position while busy), `error` shows under the row in the error text style and is tied to the switch. Space and Enter toggle. `label` is required unless `aria-label` is given. Native row: SwiftUI `Toggle`, Compose `Switch`.
- `FormField({ id, label, help, error, required, children })`: a label element tied to the control with `id`, help text under it, error text replacing the help while set, a required mark that is also read ("required"). It gives its child the ids it needs through a render prop or by cloning only ODS controls that accept them; choose the way that needs no `className` or spread in examples and say why in the doc comment.
- `Select` and `RadioGroup` gain `'aria-describedby'?: string` and `id?: string` (on the element that carries the role), so `FormField` can tie text to them. `Checkbox` gains `id?` and `'aria-describedby'?`. Without the new props, output is byte-identical.

- [ ] Tests first: Switch renders `role="switch"` and `aria-checked`; description and error are tied; busy blocks `onChange`; FormField ties label, help and error for TextField, Select, RadioGroup and Textarea; default output of Select, RadioGroup and Checkbox unchanged. Interaction tests: Space toggles a Switch; a Switch whose `onChange` fails and resets returns to its old state with the error shown (a probe story).
- [ ] Stories `Switch/Default`, `Switch/WithDescription`, `Switch/Busy`, `Switch/Error`, `FormField/Fields`. Commit `feat: Switch and FormField`.

### Task 2: SegmentedControl and CopyField

**Files:** create `components/segmentedControl.tsx`, `components/copyField.tsx`, stories; modify `native/mapping.js`, tests.

**Interfaces:**
- `SegmentedControl({ options: { value, label }[], value, onChange, 'aria-label', size })`: the look of `TabsContainer fill` (reuse its classes and sliding indicator by sharing code, not copying it), but a `role="radiogroup"` of `role="radio"` buttons, because it changes a value on the same page and does not switch panels. Arrow keys move and select; only the selected one is in the tab order. Native: SwiftUI `Picker` with `.segmented`, Compose `SegmentedButton`.
- `CopyField({ id, label, value, copyLabel, copiedLabel, mono, reveal })`: a read-only field (`TextField readOnly` or the same look) and a 'Copy' Button at its right that reads 'Copied' for 2 seconds only after the clipboard write succeeds; when the clipboard is missing or refuses, a line under it says 'Copying is blocked here. Select the text and copy it.' `mono` for keys and addresses. `reveal="once"` shows a line 'Copy it now. You will not see it again.' under the field. Never touches `navigator` during render.
- [ ] Tests first; interaction tests: arrow keys in a SegmentedControl; CopyField with a refused clipboard shows the line and never 'Copied' (a probe story that stubs the clipboard). Stories `SegmentedControl/Default`, `CopyField/Default`, `CopyField/RevealOnce`. Commit `feat: SegmentedControl and CopyField`.

### Task 3: SettingsSection and side navigation

**Files:** create `components/settingsSection.tsx`, stories; modify `components/navigation.tsx`, `components/menuItem.tsx`, `native/mapping.js`, tests.

**Interfaces:**
- `SettingsSection({ title, description, children, tone, id })`: a section with a hairline above it, a `Heading` (level 2 by default) and a description in secondary text, then its controls in a column. `tone="danger"` gives the title the error text color and the hairline the error border (for a danger zone). `SettingsColumns({ children })` lays sections in one column, two from md up, each section kept whole.
- `Navigation`: `'aria-label'?: string` on the `<nav>`; `NavigationGroup({ label, children })` (named export) renders a small label above a group of items and ties it to the group.
- `MenuItem`: `'aria-current'?: 'page' | boolean` (set on the item's element), so the selected item in a side nav is announced. Without the new props, output is byte-identical.
- [ ] Tests first; stories `SettingsSection/Sections`, `SettingsSection/Danger`, `Navigation/Groups`. Commit `feat: SettingsSection and grouped Navigation`.

### Task 4: The rule

`cases/settings-save` (kind `rule`, area `settings`). Situation: a person changes a setting. Answer, decided:
- A switch, a radio choice or a select that stands alone saves as soon as it changes. It shows nothing on success; while saving it is busy; if the save fails it goes back and says why next to itself.
- A group of fields that belong together (a name, a profile, instructions, a budget) has one Save Button for the group. The Button shows `loading`, then 'Saved' for 2 seconds. It is disabled while nothing changed. Leaving with unsaved changes follows the case titled 'Unsaved changes'.
- Never mix both in one group. Never a toast for a setting saved in place. A failed group save follows the form-errors rule.
- A person who cannot change a setting sees it read-only with one line saying who can.
- [ ] Verify `notBuiltYet` against the products (six save-feedback styles in Scindo; checkbox for on/off on the web; a silent failed save on the Scindo profile). Commit `feat: rule for saving settings`.

### Tasks 5 to 8: the cases

Every case: read the product files named for it from `origin/main`; write `case.js`; one example per option; checks; commit. In the tables "1" under Options means one example.

### Task 5: Settings cases, part 1

Area `settings`. Commit `feat: settings cases for the page, profile, danger zone and on/off settings`.

| id (title) | level | Options (id: use when) | Notes |
|---|---|---|---|
| `settings-page` (Settings page) | page | `top-tabs`: four areas or fewer. `side-nav`: more areas, in groups | Tabs: `TabsContainer` with `href` tabs, content to 960px, sections in `SettingsColumns`. Side nav: `Navigation` with `NavigationGroup`s, `MenuItem aria-current`, 'Log Out' at the bottom; on a phone the nav is the page and an item drills in, with a back Button |
| `profile-form` (Profile) | organism | 1 | Sections: picture (change and remove, saves on choose), name (one Save), password (one Update Password, `TextField type="password"`). Follows the rule |
| `danger-zone` (Danger zone) | organism | `collapsed`: the page has more above it. `shown`: a page about the one thing to delete | `SettingsSection tone="danger"`. Delete account or workspace uses the case titled 'Type to confirm'. Leave workspace is a plain confirm. Say what is kept |
| `on-off-settings` (On and off settings) | organism | 1 | A list of `Switch`es with descriptions that save on change; one that fails and goes back. Checkbox only inside a form that has a Save Button |

### Task 6: Settings cases, part 2

Area `settings`. Commit `feat: settings cases for members, keys, integrations and the agent`.

| id (title) | level | Options (id: use when) | Notes |
|---|---|---|---|
| `members-list` (Members) | organism | `rows`: a workspace of a few dozen. `table`: more, with sorting by name and role | Each row: avatar (`decorative`), name, email, role `Select` (admins only), Remove confirmed in the row. Pending invites below with 'Copy Link' and 'Cancel Invite'. 'Invite Member' opens the released case's Modal. At the seat limit the button stays pressable and shows the upgrade notice |
| `api-keys` (API keys) | organism | 1 | A list (name, prefix in mono, created, last used) with 'Revoke' confirmed in the row. 'Create Key' opens a Modal; after creating, the Modal shows the key in a `CopyField reveal="once"` and 'Done'. The list never shows a full key |
| `integrations-list` (Integrations) | organism | `rows`: a few providers, each one account. `nested`: a provider holds several accounts or teams | Row: logo icon, name, one line on what connecting does, 'Connect' or the connected account with 'Disconnect' (a confirm that says what stops). Status when something needs attention ('Reconnect') |
| `agent-settings` (Agent settings) | organism | 1 | Provider as `RadioGroup variant="card"` (saves on change), routing as `SegmentedControl` or radio (decide and say), instructions as a `Textarea` in a `FormField` with one Save, a budget cap field with one Save. Follows the rule |

### Task 7: Menu cases, part 1

Area `menu`. Commit `feat: menu cases for filters, scope, notifications and range`.

| id (title) | level | Options (id: use when) | Notes |
|---|---|---|---|
| `filter-menu` (Filter menu) | organism | `presets`: dates or a few fixed choices. `with-clear`: the filter can be off | An IconButton with a Tooltip naming the current filter opens a navigable Menu of choices with the current one marked; the trigger's name says the current filter. No custom date range in ODS yet: say so |
| `scope-picker` (Scope picker) | organism | 1 | A tertiary Button with the scope as its label and a chevron opens a menu: 'All workspaces', a line, then each workspace |
| `notification-menu` (Notification setting) | organism | 1 | A bell IconButton (bell-off when muted) opens a menu of three choices with one line each; choosing saves at once; failure says so in a toast because the menu is gone |
| `range-switch` (Range switch) | organism | 1 | `SegmentedControl` for Week, Month, Quarter on a chart or a list. Not tabs: say why |

### Task 8: Menu cases, part 2

Area `menu`. Commit `feat: menu cases for search, switching, tags and the account`.

| id (title) | level | Options (id: use when) | Notes |
|---|---|---|---|
| `quick-switcher` (Quick switcher) | organism | 1 | Cmd or Ctrl+K opens a small Modal with a search field and a listbox of results (the combobox pattern from the case titled 'Mention list'); arrows move, Enter opens, Escape closes; empty search follows the case titled 'Empty search' |
| `collapsible-search` (Collapsible search) | organism | 1 | A search IconButton opens a Popover with a search field; the filter stays while closed and the trigger shows it is on; Escape clears and closes |
| `tag-filter` (Tag filter) | organism | 1 | A `SegmentedControl` or a row of `Tag`s ('All', then each tag) with a More menu per tag ('Rename', danger 'Delete') and 'Add Tag'. Rename follows the case titled 'Rename' (inline); delete says where the items go |
| `account-menu` (Account menu) | organism | 1 | The person's avatar and name as the trigger opens a menu: 'Settings', 'Help', a line, 'Log Out' (follows the case titled 'Log-out confirm'). Check whether `IconButton` or `Button` can show a `UserImage` as its icon; if not, add the smallest prop and say so |
| `overflow-menu` (More menu) | organism | `on-a-row`: actions for one item in a list. `in-a-header`: actions for the page | A 'More' IconButton naming its thing opens the menu; destructive items last and danger; a confirm follows the released rules |

### Task 9: Final checks

Two whole-branch reviews on the most capable model (parts, build and tests; the 19 cases read together with the 56 released), one fix wave, then the full checks: `npm test`, contrast, clean rebuild, interactions, visual.

### Task 10: Owner review, then release 2.18.0

Build the review page as in batch 3 (numbered calls with a pick each, the new parts in light and dark, every case). **Stop and wait for the owner's approval.** Then version `2.18.0`, `CHANGELOG.md`, README counts, merge, confirm npm and the docs bump, clean up, start the artifact re-sync.

---

## Part B: design-system-docs

### Task 11: Show batch 4 on the docs site

New pages: Switch, FormField, SegmentedControl, CopyField, SettingsSection (in a "Forms" or "Settings" nav group; choose by what exists); extend Navigation, MenuItem, Select, RadioGroup and Checkbox pages with the new props. Area order on Cases: agent, chat, settings, menu, auth, confirm, state. `npm run build`, a browser check (a settings page case at 375px, a menu by keyboard inside its frame, a switch failing and going back), then ship.

---

## After batch 4

Batch 5 (shells and navigation) gets its own plan: app shell, side pane, master-detail, site header, footer, mobile menu, on-this-page, with Drawer, header, footer and on-this-page nav. The side pane unblocks the document card's pane from batch 3.

Left for later: a date and date-range picker, a full emoji picker, a markdown renderer, a toast announcer for screen readers.
