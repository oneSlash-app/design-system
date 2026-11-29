# Design Cases, Batch 5 (Shells and Navigation) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship one rule and 10 design cases for app shells and site navigation, with the parts they need, as `oneslash-design-system` 2.19.0, then show them on the docs site. Close the batch 2 and 3 follow-ups that waited for a shell and a side pane.

**Architecture:** Same as batches 1 to 4: a case is `cases/<id>/case.js` plus one `.tsx` example per option; `npm run build` validates, checks 100% ODS and emits `dist/cases.json`, `dist/cases/<id>.md`, the Cases index in `dist/DESIGN.md` and the generated stories. This batch is heavy on parts: no product builds a shell, a pane, a site header or footer from ODS today, and every one of them hand-writes its own drawer.

**Tech Stack:** Node 24 (`node --test`), TypeScript, React 18/19, Tailwind v3 and v4 consumers, Storybook + Playwright (snapshot gate and interaction tests), Next.js 15 (docs site).

**Spec:** `docs/superpowers/specs/2026-11-27-design-cases-design.md` (batch table row 5: "App shell, side pane, master-detail, site header, footer, mobile menu, on-this-page | Drawer, header, footer, on-this-page nav"). Inventory: `docs/superpowers/specs/2026-11-27-design-cases-inventory.md` ("Needs a part ODS does not have": side panel / drawer + resize handle, site header and footer, on-this-page nav with scroll-spy; status dot and count badge for sidebars). Patterns to copy: `docs/superpowers/plans/2026-11-28-design-cases-batch-4.md` and the cases it shipped.

## Global Constraints

- Two repos. Part A: `/Users/jk/Desktop/oneSlash/design-system`, branch `feat/design-cases-batch-5` cut from `origin/main` (2.18.0 released), in its own worktree. Part B: `/Users/jk/Desktop/oneSlash/design-system-docs`, branch `feat/cases-batch-5` cut from `origin/main` after 2.19.0 is on npm, the bump PR has merged and batch 4's docs task (Task 11 of the batch 4 plan) has merged.
- Release version `2.19.0` (additive, minor). `dist/` and `native/` are committed.
- **No owner review before release (owner, 2026-11-28, for batches 5 to 7).** The controller applies its own recommended pick for every open call, records each call on a review page (Task 10), and releases without stopping.
- **Published output never names a product and never carries `notBuiltYet` (owner, 2026-11-28).** Both stay in `cases/<id>/case.js`; the generator strips them, and the build fails on a product name in any published field or example. Every case still needs `seenIn` and a `notBuiltYet` that is verified on `origin/main`.
- Read product code only at `origin/main`: `git -C <repo> fetch -q && git -C <repo> show origin/main:<path>` and `git -C <repo> ls-tree -r --name-only origin/main`. Never trust a local checkout. Commentify's app is in `commentify/commen`. jinhwankim.com is not checked out: do not cite it in `seenIn` this batch.
- Binding cases: the eleven rules (`cases/agent-*`, `confirm-dialogs`, `empty-lists`, `form-errors`, `success-feedback`, `settings-save`) and the released cases a shell touches: `settings-page`, `account-menu`, `quick-switcher`, `overflow-menu`, `scope-picker`, `log-out-confirm`, `error-page`, `not-found-page`, `route-loading`, `artifact-card`, `empty-search`. Read them before writing a case; a new case must not contradict one.
- Standing decisions (owner, 2026-11-27 and 28): "Log In / Log Out / Sign Up"; Title Case on visible Button labels, tabs, menu items and Modal titles, with short prepositions lowercase ('Go to', 'Back to Settings'); sentence case for messages, headings on a page, toasts and icon-button names (which name the row's thing when repeated); values inside sentence-case text are sentence case; a loading Button keeps its label; only success changes a label ('Saved', 'Copied', 'Sent' for 2 seconds); no 'successfully'; a toast that names a gone thing reads '<name> <thing> <past verb>.'; a confirm is a small Modal with 'Cancel' first and the action named with the title's verb, or confirmed in the row when the thing is a row in a dense list; an avatar beside the same name is `UserImage decorative`; a setting saved in place follows the rule `settings-save`; tabs only when four areas or fewer, one short word each; `SegmentedControl` holds two to four choices.
- Menus: `<Popover returnFocus>` around `<Menu navigable aria-label="…">` with `onClick` items, opened from a Button or IconButton; a menu of choices uses `MenuItem role="menuitemradio"`; the trigger stays visible while its menu is open; a destructive item is `MenuItem color="danger"` and last.
- Examples are 100% ODS (`scripts/cases/ods-only.js`), server-rendered with no `console.error`. First line `'use client';`. No React import. Timers in refs, cleared on unmount; toasts dismissed on unmount; one `<Toaster />` per example that toasts. Unique ids `<case-id>-<thing>`. "Acme", made-up people (Dana Lee is the person using the product; Ben Carter and Omar Reyes are others), never a oneSlash product name. A shell example sets no `<html>` class and adds no listener on `document` outside an ODS part.
- New prop defaults keep 2.18.0 output byte-identical (capture today's output in a test before changing a component). Class names mean the same in Tailwind v3 and v4. Every new file in `components/` needs a row in `native/mapping.js`, a story `Components/<Name>`, a render test, `'use client'` when it uses hooks, and pure helpers in `internal/`. Keyboard and focus behaviour of a new part gets an interaction test in `tests/interactions.spec.ts` (probe stories tagged `test-only`).
- All case text: plain words, sentences under about 30 words, no em dashes. `do` lines start with a verb; `dont` lines start with "Do not". Titles are short noun phrases (rules are sentences).
- After every task: `npm test`, `npm run check:contrast`, `npm run build-storybook`, snapshots for new or changed stories only (add a 375px snapshot for every shell story), `npm run test:interactions`, then the full `npm run test:visual` with 0 failures.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A Modal opened from inside a Drawer: 'Log Out' from the account menu in the phone sidebar. Expected: Escape closes only the Modal; 'Cancel' gives focus back to the account Button inside the Drawer; a second Escape closes the Drawer and focus returns to the 'Menu' IconButton. Today Modal and the new Drawer would both hear the same Escape on `window`. Test in Task 1.
2. Body scroll with stacked overlays and a resize. Expected: a Drawer plus a Modal restore `body` overflow exactly once, in order; widening past `md` with the phone sidebar open closes it and never leaves the page locked. Test in Task 1 and Task 2.
3. `SidePane` focus and keyboard resize. Expected: opening moves focus to the pane's title; Close and Escape (focus inside the pane, no overlay above) return focus to the opener; pressing the opener again brings the open pane forward, not a second one; the separator moves 16px per arrow key, Home and End go to the limits, and the width stays inside them. Test in Task 2.
4. A site header at 375px with five links and two actions. Expected: no sideways scroll; the brand, the 'Menu' IconButton and one action stay in the bar; the links and the other action move into the menu; at 768px long labels still fit. Test in Task 3 (snapshots at 375 and 768 plus an overflow assertion).
5. Scroll-spy on a page whose last section is shorter than the window, opened with a `#hash`. Expected: the hashed item is current on load; the last item is current at the bottom; a clicked item stays current while the smooth scroll runs; with reduced motion the jump is instant. Test in Task 3.

---

## Part A: design-system

### Task 1: Drawer and a shared overlay stack

**Files:** create `components/drawer.tsx`, `internal/overlayStack.ts`, stories; modify `components/modal.tsx` (use the stack and the shared trap, no markup change), `components/popover.tsx` (Escape check only), `native/mapping.js`, `scripts/components.test.js`, `tests/interactions.spec.ts`.

**Interfaces:**
- `internal/overlayStack.ts`: `pushOverlay(id)`, `popOverlay(id)`, `isTopOverlay(id)`, `lockScroll()` and `unlockScroll()` (counted, so the first lock saves `body` overflow and the last unlock restores it), and the focus trap Modal has today moved here as `trapTab(panel, event)`. Modal handles Escape only when it is on top. Modal's rendered markup and its behaviour when alone are unchanged.
- `Drawer({ isOpen, onClose, title, 'aria-label', side, size, actions, children, initialFocus, closeLabel })`: a panel that slides in from `side` (`'start'` default, or `'end'`) over a scrim, `role="dialog"` with `aria-modal`, named by `title` (or `aria-label` when there is no visible title). The header holds the title, `actions` and a Close IconButton named `closeLabel` (default 'Close'). Focus goes in on open (`initialFocus` as in Modal), Tab is trapped, Escape and a scrim click close it when it is on top, focus returns to the opener. `size`: `small` 20rem, `medium` 24rem (default), `large` 32rem, never wider than 85vw. On a phone (below `md`) a `side="end"` Drawer becomes a bottom sheet up to 90dvh with a rounded top; a `side="start"` Drawer stays a start panel for navigation. Motion uses the overlay transition tokens and stops under reduced motion. Native: SwiftUI `.sheet` with `.presentationDetents` on iPhone and `.inspector` on iPad and Mac; Compose `ModalNavigationDrawer` (start) or `ModalBottomSheet` (end).
- [ ] Tests first: Modal markup byte-identical to 2.18.0; the stack orders Escape; scroll lock is counted; Drawer named by its title; Close named. Interaction tests: Review Focus 1 and 2 (a probe story with a Drawer, an account menu and a log-out Modal).
- [ ] Stories `Drawer/Start`, `Drawer/End`, `Drawer/WithActions`, `Drawer/PhoneSheet` (375px). Commit `feat: Drawer and one overlay stack for Escape and scroll`.

### Task 2: AppShell, SidePane, TitleBar and a wider SettingsLayout

**Files:** create `components/appShell.tsx`, `components/sidePane.tsx`, `components/titleBar.tsx`, `internal/resize.ts` (clamp and key steps), stories; modify `components/settingsSection.tsx` (SettingsLayout only), `components/navigation.tsx` (only the item count below), `native/mapping.js`, tests.

**Interfaces:**
- `TitleBar({ title, level, back, actions, phoneActions, id })`: one row with an optional `back` Button, a `Heading` (level 1 by default, size `h5`) and `actions` at the end, which never shrink; a long title wraps. Below `md`, `phoneActions` (when given) replaces `actions`, so a page keeps its main action and moves the rest into a More menu. Native: `.navigationTitle` with `.toolbar`; Compose `TopAppBar` with `actions`.
- `AppShell({ sidebar, children, pane, title, navOpen, onNavOpenChange, menuLabel, sidebarHidden, skipLabel })`: a 'Skip to content' link first (`skipLabel`), then from `md` up the `sidebar` (a `Navigation`) in a 16rem column beside `<main id>`; `sidebarHidden` hides the column from `md` up for a person who wants room. Below `md` there is a top bar (a `TitleBar` with `title` and a 'Menu' IconButton with `aria-expanded` and `aria-controls`) and the same `sidebar` opens in a `Drawer side="start"` while `navOpen`; widening past `md` calls `onNavOpenChange(false)`. `pane` (a `SidePane`) sits beside `main` from `lg` up; below `lg` it takes the place of `main`, which hides. Native: `NavigationSplitView` (sidebar, content, inspector) and on iPhone a `NavigationStack` or a `TabView` of five or fewer; Compose `NavigationSuiteScaffold`, or `ModalNavigationDrawer` with a `Scaffold` on a phone.
- `SidePane({ title, onClose, children, actions, width, onWidthChange, minWidth, maxWidth, closeLabel })`: a non-modal `<aside>` named by its title, with a `TitleBar` (level 2), `actions` and a Close IconButton (`closeLabel`, default 'Close <title>'). On mount focus goes to the title (`tabIndex={-1}`); on unmount focus returns to what had it before, when focus was inside the pane. Escape closes it while focus is inside and no overlay is on top. With `onWidthChange`, its start edge is a `role="separator"` with `aria-orientation="vertical"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-label="Resize <title>"`: drag with pointer events, or arrow keys by 16px and Home and End. The handle shows from `lg` up only. Defaults: 24rem wide, `minWidth` 320, `maxWidth` 60% of the window. Native: `.inspector(isPresented:)`; Compose `SupportingPaneScaffold`.
- `SettingsLayout` gains `navWidth?: 'narrow' | 'wide'` (16rem default, 22rem for a list of rows), so a list and its detail reuse its phone drill-in and focus moves instead of a new part.
- `Navigation` adds nothing; a count on an item is `MenuItem tag={{ label, variant: 'textOnly' }}`. Check that the item's name reads the count ('Inbox, 3 unread'); if it does not, add `MenuItem` `'aria-label'?` and say so. Without new props, output is byte-identical.
- [ ] Tests first; interaction tests: Review Focus 2 (widen with the phone sidebar open) and 3. Stories `AppShell/Default`, `AppShell/WithPane`, `AppShell/Phone` (375px, menu open), `SidePane/Resizable`, `TitleBar/Actions`, `SettingsSection/ListDetail`. Commit `feat: AppShell, SidePane and TitleBar`.

### Task 3: SiteHeader, SiteFooter and OnThisPage

**Files:** create `components/siteHeader.tsx`, `components/siteFooter.tsx`, `components/onThisPage.tsx`, `internal/scrollSpy.ts`, stories; modify `components/pageShell.tsx`, `components/link.tsx`, `native/mapping.js`, tests.

**Interfaces:**
- `SiteHeader({ brand, links, actions, phoneAction, menuLabel, skipLabel })`: a sticky `<header>` with a 'Skip to content' link, `brand` (an `Image` in a link home, named by the site), a `<nav aria-label="Main">` of `links: { label, href, current? }[]` (the current one has `aria-current="page"`), then `actions` (one or two Buttons). Below `md` the links and `actions` move into a `Drawer side="start"` opened by a 'Menu' IconButton at the start of the bar; `phoneAction` stays in the bar at the end. The menu closes on a choice, Escape, the scrim and on widening. Native: none (a site is web only); note it in the row.
- `SiteFooter({ brand, columns, links, legal })`: a `<footer>` with a `<nav aria-label="Footer">`. `columns: { title, links }[]` sit two across on a phone and up to four from `md`; `links` alone make one row that wraps. `legal` is a caption line ('© 2026 Acme'). A link with `external` uses `Link announceNewTab`. Native: none.
- `Link` gains `announceNewTab?: boolean`: when it opens a new tab it adds a small external icon and the hidden words '(opens in a new tab)'. Default false keeps 2.18.0 output.
- `OnThisPage({ items, 'aria-label', root, offset })`: a `<nav>` (default name 'On this page') of links to `#id` for `items: { id, label, level?: 2 | 3 }[]`; level 3 indented. The current link has `aria-current="location"` and the marker (reuse `slidingIndicator` if it takes a vertical axis, else a dot as the ODS docs site has). The current item is the last heading above `offset` (40px), the last item at the bottom of the scroll, the hashed item on load; a click keeps its item current until the scroll ends (`scrollend`, or 1 second). `root` names the scroll container (the window by default). Fewer than two items render nothing. Pure picking in `internal/scrollSpy.ts`. Native: none.
- `PageShell` gains `aside?: React.ReactNode`: from `xl` up a 220px sticky column beside the page column, hidden below `xl`. Default output unchanged.
- [ ] Tests first: scroll-spy picks (short last section, hash, bottom); Link and PageShell byte-identical by default. Interaction tests: Review Focus 4 and 5. Stories `SiteHeader/Links`, `SiteHeader/Phone` (375px, menu open), `SiteFooter/Columns`, `SiteFooter/Simple`, `OnThisPage/LongPage`. Commit `feat: SiteHeader, SiteFooter and OnThisPage`.

### Task 4: The rule

`cases/phone-navigation` (kind `rule`, area `shell`), title 'On a phone, a sidebar opens as a drawer and a list opens its detail'. Situation: a layout that has a sidebar, a list beside a detail, or a side pane meets a phone screen. Answer, decided:
- An app's sidebar opens in a `Drawer` from the start side, from a 'Menu' IconButton at the start of a top bar that also names the page (`AppShell` does this). It closes on a choice, Close, Escape, the scrim and on widening.
- A list beside its detail becomes two screens: the list, then the detail with a Back Button named for the list (`SettingsLayout`).
- A side pane takes the whole content area, with Close. It is never squeezed beside the content.
- A site's links go into the same kind of menu. One main action may stay in the bar.
- Nothing is hidden on a phone with no way to reach it. No bottom tab bar on the web.
- Why the drawer over the full-screen sidebar: two of three apps already use it, and the page stays under it.
- [ ] Verify `notBuiltYet`: oneSlash homepage hides its section links below `sm` with no menu; Commentify's drawer (check Escape, focus trap and focus return); Commentify admin's sidebar has no phone layout; Scindo web swaps the sidebar for the page instead of a drawer. Commit `feat: rule for navigation on a phone`.

### Tasks 5 and 6: the cases

Every case: read the product files named for it from `origin/main`; write `case.js`; one example per option; checks; commit. In the tables "1" under Options means one example. Area `shell` for all (already in the validator's `AREAS`).

### Task 5: App shell cases

Commit `feat: shell cases for the app frame, sidebar, pane, list and detail, and page header`.

| id (title) | level | Options (id: use when) | Notes |
|---|---|---|---|
| `app-shell` (App shell) | page | `sidebar`: more than five places, or places the person makes (projects, channels). `top-tabs`: five places or fewer, all fixed | `AppShell` with a `Navigation`; the account menu last in the sidebar, as the case 'Account menu' says; 'Hide Sidebar' with Cmd or Ctrl+B through `useHotkey` and a visible IconButton. Top tabs: `TabsContainer` with `href` tabs in a `TitleBar`, and the phone rule's menu below `md`. Seen: Scindo `WorkspaceShell.tsx`, `MobileLayoutShell.tsx`; Commentify `(main)/layout.tsx`, `Navbar.tsx`; Commentify admin `NavBar.tsx` |
| `sidebar-nav` (Sidebar with sections and counts) | organism | `flat`: one list of places in a few `NavigationGroup`s. `nested`: places hold places (a workspace and its tasks), shown and hidden per group | Counts are unread, not totals, as a `textOnly` tag, and the item's name reads the count; nothing at zero. 'New Task' at the top of its group. A group hidden by the person stays hidden on return. Seen: Scindo `WorkspaceSidebar.tsx`; Commentify `Navbar.tsx`, `ProjectsNav.tsx` |
| `side-pane` (Side pane) | organism | `beside`: the person reads the pane and the page together (members, history, a document). `over`: a short task that hides the page for a moment | Beside: `SidePane` in `AppShell pane`, one pane at a time, its opener an IconButton with `state="selected"` while open; resizable only when it holds a document. Over: `Drawer side="end"` (a sheet on a phone). Seen: Scindo `ChannelView.tsx`, `MembersPane.tsx`, `CanvasPane.tsx`, `ResizeHandle.tsx` |
| `master-detail` (List and detail) | page | `split`: the person works down a list, one item after another (an inbox). `list-then-page`: each item is long and has its own address | Split: `SettingsLayout navWidth="wide"`, one item always selected, up and down keys move it, the detail's address follows. Phone: the rule. Page: rows are links; Back on the detail goes to the list with its scroll kept. Seen: Commentify `comments/CommentSection.tsx`, `CommentPanel.tsx`, `ThreadPanel.tsx` |
| `page-header` (Page header with actions) | organism | `actions`: the page's own actions. `sub-page`: a page one step down, with Back | `TitleBar`: title as level 1 heading, one primary Button, then icon buttons with Tooltips, a More menu last as the case 'More menu' says; on a phone `phoneActions` keeps the primary and folds the rest into More. No breadcrumb: no product has one. Seen: Scindo `ChannelHeader.tsx`, `TaskHeader.tsx`; Commentify `ProjectHeader.tsx` |

### Task 6: Site cases

Commit `feat: shell cases for the site header, footer, phone menu, on this page and theme`.

| id (title) | level | Options (id: use when) | Notes |
|---|---|---|---|
| `site-header` (Site header) | organism | `links`: a product site with a few pages and one main action. `sections`: a docs site whose sections each hold many pages | Links: `SiteHeader` with at most five links and 'Open App' or 'Sign Up' as `phoneAction`. Sections: section `Tab`s with `href`, then search and the theme menu at the end. Seen: Scindo marketing `site-header.tsx`, `nav-links.tsx`; oneSlash homepage `page.tsx`; ODS docs `header.tsx` |
| `site-footer` (Site footer) | organism | `simple`: a few links. `columns`: many links in groups (product, company, legal) | `SiteFooter`; legal line last; external links say they open a tab; no closing sales pitch inside the footer (that is a CTA band, batch 7). Seen: Scindo marketing `site-footer.tsx`; oneSlash homepage `page.tsx`; ODS docs `footer.tsx` |
| `mobile-menu` (Menu on a phone) | organism | `links`: a site's few links and its actions. `sections`: sections, each with its pages | `SiteHeader` menu, or a `Drawer` with section `Tab`s at the top and the section's pages under them, the current page marked; closes on a choice. Follows the rule. Seen: ODS docs `mobileMenu.tsx`; Commentify `Navbar.tsx` |
| `on-this-page` (On this page) | organism | 1 | `OnThisPage` in `PageShell aside`, items from the page's level 2 and 3 headings, two items or more. Do not take the arrow keys to jump between sections. Seen: ODS docs `ui/docs/pageNav.tsx`; Scindo marketing `section-nav.tsx` |
| `theme-switcher` (Theme switcher) | organism | `menu`: in a site or app header. `segmented`: on a settings page | Light, Dark and System, System the default. Menu: an IconButton showing the current mode, named 'Theme: dark', opening `menuitemradio` items. Segmented: a `SegmentedControl` that saves in place per `settings-save`. The example keeps the choice in state and says a real app sets the class on `<html>`. Seen: ODS docs `themeControl.tsx`, `themeContext.tsx` |

### Task 7: Follow-ups from batches 2 and 3

Commit `fix: show the shell and the side pane where cases waited for them`.
- `artifact-card/card.tsx`: the card opens the document in a `SidePane` beside the thread inside `AppShell pane`; drop the comment that ODS has no side pane. Its `do` lines already say what the pane does; check each against `SidePane`.
- `error-page/in-shell.tsx`, `not-found-page/in-shell.tsx`, `route-loading/region.tsx`: replace the stand-in shell (mark plus tabs in a `Cluster`) with `AppShell` and a small `Navigation`. Keep the ids, titles and `useWhen` lines.
- [ ] Snapshots for the four changed examples only.

### Task 8: Final checks

Two whole-branch reviews on the most capable model (parts, build and tests; the 11 new cases read together with the 73 released), one fix wave, then the full checks: `npm test`, contrast, clean rebuild, interactions, visual.

### Task 9: Native rows

Confirm every new file has its `native/mapping.js` row and the Settings Layout note names `navWidth`. No Swift or Compose code in this batch.

### Task 10: Record the calls on a review page, then release 2.19.0

Build the review page as in batch 4 (numbered calls, each with the pick applied, the new parts in light and dark at 375px and desktop, every case). Calls to record at least: drawer over a full-screen sidebar on a phone; `SidePane` apart from `Drawer`; resize only on `SidePane`; `SettingsLayout navWidth` for list and detail; `PageShell aside` for On this page; the site menu button at the start; no breadcrumb case; one overlay stack for Escape. **Do not stop for approval.** Then version `2.19.0`, `CHANGELOG.md`, README counts, merge, confirm npm and the docs bump, clean up, start the artifact re-sync. Send the owner the review page link with the release note.

---

## Part B: design-system-docs

### Task 11: Show batch 5 on the docs site

New pages: Drawer, App Shell, Side Pane, Title Bar (in the "Navigation" group), Site Header, Site Footer, On This Page (in the "Page" group); extend Modal (stacking), Settings Section (`navWidth`), Page Shell (`aside`) and Link (`announceNewTab`) with the new props. Cases area order in `src/app/navData.ts` `caseAreaOrder`: agent, chat, settings, menu, shell, auth, confirm, state; label `shell` 'Shells and navigation'. No validator change: `shell` is already in `AREAS`. `npm run build`, a browser check (the app shell at 375px with the menu open and a log-out Modal over it, a side pane resized by keyboard, On this page on a long page), then ship. Moving the docs site's own header, footer, mobile menu and On this page onto the new parts is a separate follow-up.

---

## After batch 5

Batch 6 (dashboards and billing) gets its own plan: dashboard, stat row, data table page, billing, plan picker, usage, with Stat tile, Progress, Pagination and Badge. A status dot and an avatar stack for sidebars stay open; batch 6's Badge may cover the dot.

Left for later: a date and date-range picker, a full emoji picker, a markdown renderer, a toast announcer for screen readers, a breadcrumb (when a product needs one), product adoption of AppShell and SiteHeader.
