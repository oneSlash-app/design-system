# Part Fixes (2.22.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix five gaps in released ODS parts and case examples, and ship them as `oneslash-design-system` 2.22.0 after the owner approves a review page.

**Architecture:** Each fix is one task: a change inside a released part (Tag on a selected MenuItem row, Button `fullWidth`, LightboxThumbnail failure tile, SiteHeader `sectionLinks`) or a case example change (top tabs wired to `TabPanel`). Every part change keeps 2.21.0 output byte-identical when the new prop is not used, proved by markup captured before the change, as earlier batches did (`before`, `before9`, `menuItem216` and the 2.20.0 `LinkCard` capture in `scripts/components.test.js`).

**Tech Stack:** Node 24 (`node --test`), TypeScript, React 18/19, Tailwind v3 and v4 consumers, Storybook 8.6 + Playwright (snapshot gate and interaction tests).

**Spec:** No spec document. The owner's brief for this branch is the spec, and its design calls are restated in each task below. They are decided and are not reopened here. The house format comes from `docs/superpowers/plans/2026-11-29-design-cases-batch-7.md`.

## Global Constraints

- Repo `/Users/jk/Desktop/oneSlash/design-system`, worktree `/Users/jk/Desktop/oneSlash/design-system-wt-fixes`, branch `fix/part-fixes` cut from `origin/main` at 2.21.0. Check `git log` before each commit: another session may commit to the same branch.
- Release version `2.22.0` (additive, minor). `dist/` and `native/` are committed.
- **The release does not wait.** The owner said (2026-11-29) to carry on as in batches 5 to 7 and not ask again: the review page is built for the record, the calls below are applied, and the release follows at once.
- **Published output never names a product and never carries `notBuiltYet`.** Case text never names a product (Scindo, Commentify, jinhwankim, oneSlash homepage). The build fails on a product name in a published field or example.
- Examples are 100% ODS (`scripts/cases/ods-only.js`): imports only from `react`, `lucide-react` and `../../components/<name>`, no `className` or `style`, and no `window`, `document` or `globalThis`. Server-rendered with no `console.error`. First line `'use client';`. No React import. Timers in refs, cleared on unmount. Unique ids `<case-id>-<thing>`.
- Standing decisions: Title Case on visible Button labels, tabs, menu items and Modal titles; sentence case for messages, headings on a page and icon-button names; no 'successfully'.
- New prop defaults keep 2.21.0 output byte-identical: capture today's output in a test **before** changing a component, and the capture must pass before and after. Class names mean the same in Tailwind v3 and v4 (only plain utilities such as `w-full`, `text-primary-contrast`, `bg-primary-contrast`, `border-primary-contrast`; no arbitrary variants that differ between versions).
- Keyboard and focus behaviour gets an interaction test in `tests/interactions.spec.ts` (probe stories tagged `test-only`, with `!dev` and `!autodocs`).
- **No new dependency.** ODS depends on `@popperjs/core`, `lucide-react` and `react-popper` only. Stories do not import `@storybook/test`.
- **A case's claims about tests are checked, not assumed.** Before a `do` line, a commit message or the review page says a behaviour is tested, find the test by name and run it.
- All visible text and case text: plain words, short sentences, no em dashes. `do` lines start with a verb; `dont` lines start with "Do not".
- After every task: `npm test` (runs `npm run build` first: validates cases and the ODS-only check), `npm run check:contrast`, `npm run build-storybook`, snapshots for new or changed stories only (`npx playwright test tests/stories.spec.ts -g '<story id>' --update-snapshots`, 375px too), `npm run test:interactions`, then the full `npm run test:visual` with 0 failures. Open every re-shot PNG and check the change is only the one the task meant. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A selected row whose tag is a status-coloured `textOnly` (it has a border) or a coloured `dot`. Expected: the text, the dot and the border all take `primary-contrast`; a `contained` tag on a selected row keeps its own fill; an unselected row is unchanged. Test in Task 1.
2. `fullWidth` on a disabled or loading link Button (the `<a role="link" aria-disabled>` path), on an external link, and with a `className`. Expected: `w-full` on every render path and the caller's classes kept. Test in Task 2.
3. A thumbnail whose image failed before the part mounted (server-rendered HTML, the `error` event fired before React attached its listener). Expected: the failure tile still shows after hydration. Test in Task 4 (hydration probe).
4. A failed thumbnail at 375px in a three-column grid. Expected: the tile is exactly the size of a good thumbnail, 'Image not loaded' wraps inside it, nothing scrolls sideways. Test in Task 4.
5. `sectionLinks` with `links` empty and no `actions` (a docs site whose sections are `nav` tabs). Expected: below md a Menu IconButton appears and the Drawer holds only the titled section nav, with no empty 'Main' nav; from md the bar is the same as without the prop. Test in Task 5.

---

### Task 1: The tag on a selected MenuItem row

The selected row is `bg-primary-dark text-primary-contrast` (`components/menuItem.tsx`). A `dot` Tag's text is `text-fg-primary` and a `textOnly` Tag's is `text-fg-secondary` or `<status>.text`, which fail on that fill (1.8 to 2.7 to 1 measured; status dots 1.9 to 3.1 to 1 in dark). Tag's own `state="selected"` does not fit: it draws an accent border and keeps `text-fg-primary`, and it is ignored when `color` is set. So Tag gains a prop for the selected row, and MenuItem sets it. `primary.contrast on primary.dark` is already a gated pair in `scripts/tokens/contrast-pairs.js` (15.1 to 1 light, 17.3 to 1 dark in every theme), so no pair is added; a test pins it.

**Files:**
- Modify: `components/tag.tsx`, `components/menuItem.tsx`
- Test: `scripts/components.test.js`, `scripts/check-contrast.test.js`
- Snapshots: `tests/__snapshots__/` for stories whose selected row has a dot or textOnly tag (expected: `cases--sidebar-nav-flat-*`, `cases--sidebar-nav-nested-*`, `cases--slash-command-list-in-composer-*`, `cases--message-reactions-quick-pick-*`, and any `components-menuitem--*` or `components-select--*` shot that has one)

**Interfaces:**
- Produces: `Tag` prop `onSelectedRow?: boolean` (default `false`). JSDoc: "Set by a row with the selected fill (`bg-primary-dark`), such as a selected `MenuItem`. A `dot` or `textOnly` tag then uses `primary-contrast` for its text, dot and border. A `contained` tag keeps its own fill."
- `MenuItem` passes `onSelectedRow={!!isSelected}` to its Tag. No new MenuItem prop.

- [ ] **Step 1: Capture today's markup.** Add `const tagRow221 = {...}` holding the current output of: `Tag` `dot` with `color: 'info'`, `textOnly` default, `textOnly` with `color: 'success'`, `contained` default (all `size: 'small'`, label 'New'); `MenuItem` unselected with `tag: { label: '3', variant: 'textOnly' }`; `MenuItem` selected with `tag: { label: 'Pro', color: 'info' }` (contained). Test `'Tag and a MenuItem tag render as on 2.21.0 off a selected row'` asserts each equals its capture. Run `npm test`: PASS.
- [ ] **Step 2: Write the failing test** `'a dot or textOnly tag on a selected MenuItem row uses primary-contrast'`: for a selected MenuItem with `tag: { label: '3', variant: 'textOnly' }`, the Tag's class list contains `text-primary-contrast` and not `text-fg-secondary`; with `{ variant: 'dot', color: 'info' }`, the Tag has `text-primary-contrast` and its dot span has `bg-primary-contrast`, not `bg-info-main`; with `{ variant: 'textOnly', color: 'success' }`, it has `border-primary-contrast` and `text-primary-contrast`, not `text-success-text`; the selected contained tag still equals its Step 1 capture. In `scripts/check-contrast.test.js` add `'the selected row pair is gated and passes in every theme and mode'`: every report row for `primary.contrast on primary.dark` has `gated: true` and `ratio >= min`.
- [ ] **Step 3: Run** `npm test`. Expected: the Step 2 Tag test FAILs; the contrast test passes.
- [ ] **Step 4: Implement** `onSelectedRow` in `components/tag.tsx`: when true and the variant is `dot` or `textOnly`, the font class is `text-primary-contrast`, the dot is `bg-primary-contrast`, and a `textOnly` border that would be drawn is `border-primary-contrast`. When false every branch is untouched. Pass it from `components/menuItem.tsx`.
- [ ] **Step 5: Run** `npm test` and `npm run check:contrast`. Expected: PASS, 0 failed pairs.
- [ ] **Step 6: Storybook and snapshots.** Add story `Components/MenuItem` `SelectedWithTags` (a selected and an unselected row, each with a textOnly count and a dot tag). Build Storybook, shoot the new story, re-shoot the case shots that change (list above), confirm in each PNG that only the tag on the selected row changed. Full checks.
- [ ] **Step 7: Commit** `fix: a tag on a selected menu row uses the row's contrast color`.

### Task 2: Full-width Button

A Button with `href` is an `<a>` with `[:where(&)]:w-fit`, so `Stack align="stretch"` cannot stretch it. `fullWidth` adds `w-full`, which beats the zero-specificity fit width, on every render path.

**Files:**
- Modify: `components/button.tsx`, `cases/pricing-section/cards.tsx`, `stories/Button.stories.tsx`
- Test: `scripts/components.test.js`, `tests/interactions.spec.ts`

**Interfaces:**
- Produces: `Button` prop `fullWidth?: boolean` (default `false`). JSDoc: "Fills the width of its container, as a `<button>` and as a link. Without it a link Button is as wide as its label." In the class template the last line becomes `${className}${fullWidth ? ' w-full' : ''}`, so the default output does not change by a byte.

- [ ] **Step 1: Confirm the capture.** `before9` (button, loading, link, external, disabled link) already pins the default output. Run `npm test`: PASS.
- [ ] **Step 2: Write the failing test** `'Button fullWidth adds w-full to the button, the link, the external link and the disabled and loading link'`: for each of `{}`, `{ href: '/new' }`, `{ href: 'https://example.com', openInNewTab: true }`, `{ href: '/new', state: 'disabled' }`, `{ href: '/new', loading: true }`, `{ loading: true }`, with `fullWidth: true` and `className: 'mt-2'`, the root's class list contains `w-full` and `mt-2`; with `fullWidth: false` each equals its `before9` capture.
- [ ] **Step 3: Run** `npm test`. Expected: FAIL.
- [ ] **Step 4: Implement** `fullWidth` in `components/button.tsx`.
- [ ] **Step 5: Run** `npm test`. Expected: PASS.
- [ ] **Step 6: Story and interaction test.** Story `Components/Button` `FullWidth`: a 320px column with a `Stack` holding a full-width `<button>` Button, a full-width link Button and a link Button without the prop. Interaction test `'fullWidth stretches a button and a link to the column; without it a link keeps its label width'` compares each element's `boundingBox().width` with the column's.
- [ ] **Step 7: The case example.** Searched every `<Button … href>` in `cases/` (multi-line elements included). Only `cases/pricing-section/cards.tsx` puts a link Button in a stretching `Stack` (its plan card) and so lost the stretch: give it `fullWidth`. Do not change `landing-hero` (`centered`, `split`) or `page-end` `cta-band`: their two actions sit side by side in a `Cluster` on purpose from md, and `fullWidth` would stretch them at every width. No case text changes. Re-shoot `cases--pricing-section-cards-*` (and its 375 shots) and check the three Buttons now fill their cards.
- [ ] **Step 8: Full checks, then commit** `feat: Button fullWidth for buttons and links`.

### Task 3: Top tabs that control their panels

`settings-page/top-tabs.tsx` and `app-shell/top-tabs.tsx` render `Tab`s with no `id` or `controls`, and show the selected area by conditional rendering, so a tab controls nothing. Wire them as `cases/tabbed-panels/tabs.tsx` does. Example change only: `case.js` text, `href` and `router` stay as they are.

**Files:**
- Modify: `cases/settings-page/top-tabs.tsx`, `cases/app-shell/top-tabs.tsx`
- Test: `tests/interactions.spec.ts`

**Interfaces:**
- Consumes: `Tab` `id`, `controls`; `TabPanel({ id, labelledBy, selected, children })` from `components/tabPanel`; `TabsContainer` `aria-label` / `aria-labelledby` (all 2.21.0).
- Ids: settings `settings-page-tabs-tab-<area>` and `settings-page-tabs-panel-<area>`, the h1 gets `id="settings-page-tabs-title"` and the `TabsContainer` `aria-labelledby="settings-page-tabs-title"`. App shell `app-shell-tab-<place>` and `app-shell-panel-<place>`, `TabsContainer fill aria-label="Main"`.

- [ ] **Step 1: Write the failing interaction tests** in `'Shell cases'` and `'Settings cases'`: `'settings top tabs: each tab controls a panel named by it, and only the selected panel shows'` and the same for `app-shell top tabs`. Each asserts: every `role="tab"` has `aria-controls` naming an element with `role="tabpanel"` and `aria-labelledby` back to the tab; all panels are in the DOM, only the selected one visible; clicking 'Billing' (or 'Tasks') shows that panel and hides the first; Tab from the selected tab focuses its panel.
- [ ] **Step 2: Run** `npm run build-storybook && npm run test:interactions -- -g 'top tabs'`. Expected: FAIL.
- [ ] **Step 3: Implement.** Settings: one `TabPanel` per area, holding `profile`, `notifications` or `billing`. App shell: one `TabPanel` per place, holding that place's `TitleBar` and `Paragraph` in a `Stack gap="large"` so the spacing stays the same.
- [ ] **Step 4: Run** the tests again. Expected: PASS. Run the full `npm run test:visual`: the shots of both examples should not change (hidden panels take no space). If one does, look at why before re-shooting.
- [ ] **Step 5: Commit** `fix: the settings and app shell top tabs control their panels`.

### Task 4: LightboxThumbnail failure tile

When its image fails, the thumbnail shows a tile in the same 4 by 3 box: an image-off icon and 'Image not loaded'. It stays a `<button>` named 'Open image: <alt>' that opens the Lightbox, which already shows 'This image could not be loaded.'

**Files:**
- Modify: `components/lightbox.tsx`, `stories/Lightbox.stories.tsx`
- Test: `scripts/components.test.js`, `tests/interactions.spec.ts`
- Snapshots: new story; `components-lightbox--broken-*` (its thumbnail is the broken image too)

**Interfaces:**
- No new prop. `LightboxThumbnail` keeps `{ image: LightboxImage; onOpen: () => void }`.
- Detection: a ref on the `<button>`; in `useIsomorphicLayoutEffect` (as `Frame` does) find the `img`, listen for `error`, and if `img.complete` is already true call `img.decode()` and mark it broken on rejection (an image that failed before the listener existed). State `broken: boolean`, reset when `image.src` changes.
- Tile, in place of the `Image` inside the same `Figure crop={4 / 3}`: `<div className="absolute inset-0 flex flex-col items-center justify-center gap-small bg-background-panel p-small text-center">` with `<Icon icon={ImageOff} size="small" color="disabled" />` and `<span className="text-caption text-fg-secondary">Image not loaded</span>`. (`text.secondary` on `background.panel` is 4.9 to 7.0 to 1 in every theme.)

- [ ] **Step 1: Capture today's markup.** `const thumb221` holds the current `htmlWhenReady` output for `viewerImages[0]`; test `'LightboxThumbnail renders as on 2.21.0'` asserts equality. Run `npm test`: PASS.
- [ ] **Step 2: Stories.** `BrokenThumbnail` (tags `['shell']`, so it is shot at 1024 and 375): the gallery closed, first image `data:image/png;base64,bm90IGFuIGltYWdl` with alt 'The launch checklist pinned to a board', then two good images. `ThumbnailHydrateProbe` (test-only): renders the thumbnail's server markup with `renderToString` into a container, waits for that `img`'s `error`, then calls `hydrateRoot` on it with the same `LightboxThumbnail`.
- [ ] **Step 3: Write the failing interaction tests** in `'Lightbox'`: `'a thumbnail whose image fails shows Image not loaded at the same size and still opens the viewer'`: the first button keeps the name 'Open image: The launch checklist pinned to a board' and shows 'Image not loaded'; its bounding box equals the second thumbnail's; Enter opens the dialog with 'This image could not be loaded.'; Escape gives focus back to it. At 375px: the tile's text is inside its box and the page does not scroll sideways. `'a thumbnail whose image failed before hydration shows the tile'` on the probe.
- [ ] **Step 4: Run** `npm run build-storybook && npm run test:interactions -- -g 'Lightbox'`. Expected: the new tests FAIL.
- [ ] **Step 5: Implement** the detection and the tile in `components/lightbox.tsx`.
- [ ] **Step 6: Run** `npm test` (the Step 1 capture still passes) and the interaction tests. Expected: PASS. Shoot `components-lightbox--broken-thumbnail-*`, re-shoot `components-lightbox--broken-*`.
- [ ] **Step 7: Case text.** `cases/message-attachments/case.js` says the Lightbox shows 'This image could not be loaded.' when an image fails; that is still true, so it does not change. Same for `cases/image-viewer/case.js`. Full checks.
- [ ] **Step 8: Commit** `feat: a thumbnail whose image fails shows a tile and still opens the viewer`.

### Task 5: SiteHeader section pages on a phone

From md a docs page lists its section's pages beside the content; below md the header menu has no way to reach them. A titled group of section links joins the phone menu under the main nav.

**Files:**
- Modify: `components/siteHeader.tsx`, `stories/SiteHeader.stories.tsx`
- Test: `scripts/components.test.js`, `tests/interactions.spec.ts`

**Interfaces:**
- Produces: exported type `SiteHeaderSection { title: string; links: SiteHeaderLink[] }` and `SiteHeader` prop `sectionLinks?: SiteHeaderSection`. JSDoc: "The pages of the open section, such as a docs section's page list. Below md they show in the menu under the main links, titled, with the `current` page marked. From md they are not shown: the page lists them itself."
- `hasMenu` becomes `links.length > 0 || !!actions || !!sectionLinks?.links.length`.
- Drawer content order: the 'Main' nav (left out only when `links` is empty and `sectionLinks` is set), then `<nav aria-labelledby={titleId}>` holding `<h2 id={titleId} className="px-3 pb-1 text-caption text-fg-secondary">{title}</h2>` and the same vertical `<ul>` and link classes as the main list, then `actions`. Extract the list markup so both navs share it; the main nav's output must not change.
- The bar is never touched: `sectionLinks` render only inside the Drawer.

- [ ] **Step 1: Capture today's markup.** `const siteHeader221` holds the server output of the `Links` story's props and of `links: []` with `nav` and a `phoneAction`; test `'SiteHeader renders as on 2.21.0 without sectionLinks'`. Run `npm test`: PASS.
- [ ] **Step 2: Write the failing unit test** `'SiteHeader with only sectionLinks has a Menu IconButton below md'`: with `links: []`, no `actions` and `sectionLinks: { title: 'Components', links: [...] }`, the markup has the `md:hidden` wrapper and a button named 'Menu', and no section link in the bar.
- [ ] **Step 3: Stories.** `SectionLinks` (tags `['shell']`): brand, three links, 'Log In' as `actions`, 'Sign Up' as `phoneAction`, `sectionLinks` titled 'Components' with 'Button', 'Tag' (current) and 'Tooltip'. `SectionLinksOpen` (tags `['phone', '!autodocs']`): the same, with a `play` that clicks `canvasElement.querySelector('button[aria-label="Menu"]')` with plain DOM, so its 375px shot shows the open menu. `SectionsOnlyProbe` (test-only): `links: []`, `nav` tabs, `sectionLinks`.
- [ ] **Step 4: Write the failing interaction tests** in `'SiteHeader'`: `'below md the menu holds the section pages under the main links, titled, with the current page marked'`: at 375 open the menu; the navs in order are 'Main', then 'Components'; 'Tag' has `aria-current="page"`; choosing 'Tooltip' closes the menu. `'from md the section links are not in the bar and the bar matches the one without them'`: at 1024 no Menu button is visible and no 'Components' nav exists. `'with only section links the menu holds one titled nav'` on the probe: no 'Main' nav in the Drawer. No sideways scroll at 375 in all three.
- [ ] **Step 5: Run** `npm test`, `npm run build-storybook && npm run test:interactions -- -g 'SiteHeader'`. Expected: the new tests FAIL.
- [ ] **Step 6: Implement** `sectionLinks` in `components/siteHeader.tsx`.
- [ ] **Step 7: Run** the tests again. Expected: PASS. Shoot the two new stories and open `components-siteheader--section-links-open-*.png` to check the Drawer is open in it. The `SiteHeader`, `site-header` and `mobile-menu` shots must not change.
- [ ] **Step 8: Case examples.** `docs-component-page/reference.tsx` and both `long-form-page` examples have no section list and no `SiteHeader`, so they do not change. The `site-header` `sections` and `mobile-menu` `sections` examples build the section pages menu by hand in a Drawer of their own: move them to `sectionLinks` where the result keeps their behaviour (same links, same current page, the menu closes on a choice), and update their `case.js` text only where it names the hand-built Drawer. If one of them shows something `sectionLinks` cannot (say why in the report), leave it. Re-shoot what changes and check each PNG. Full checks.
- [ ] **Step 9: Commit** `feat: SiteHeader sectionLinks for a section's pages on a phone`.

### Task 6: Whole-branch review

- [ ] One whole-branch review on the most capable model, given the diff from `origin/main` and this plan: byte-identity captures, Tailwind v3 and v4 meaning of each new class, the five Review Focus lines, the re-shot PNGs, and case text style. One fix wave, then the full checks from a clean `npm run build`. Commit fixes as `fix: …` with the trailer.

### Task 7: Review page, then the 2.22.0 release

- [ ] **Step 1: Review page.** Build it as in batches 5 and 6: each fix before and after in light and dark, at 1024 and 375 (the selected rows in the four cases, the pricing cards, the broken thumbnail tile, the open phone menu with section pages), and the calls below, numbered. Publish it for the record and go on.
- [ ] **Step 2: Version and notes.** Version `2.22.0` in `package.json` and `package-lock.json`, `npm run build` to refresh `dist/`. `CHANGELOG.md` entry `## [2.22.0] - <date>`:
  - Added: `Button` `fullWidth`; `SiteHeader` `sectionLinks` with the `SiteHeaderSection` type; `Tag` `onSelectedRow`; a failure tile for `LightboxThumbnail`.
  - Changed: the pricing section's plan Buttons fill their cards; the settings page and app shell tabs control their panels with `TabPanel`.
  - Fixed: a `dot` or `textOnly` tag on a selected `MenuItem` row now reads, using the row's contrast color.
  - Notes: without the new props `Button`, `Tag`, `SiteHeader` and `LightboxThumbnail` (whose image loads) render as before. No new dependency.
  - README: the count line stays as it is; no case or rule was added or removed.
- [ ] **Step 3: Ship.** Commit `chore: release 2.22.0`, push, open the PR, merge, confirm the version on npm, bump the docs site, clean up branches and the worktree, and start the artifact re-sync, as in batch 7 Task 12.

Calls to record on the review page:
1. Tag gains `onSelectedRow` instead of reusing `state="selected"`, which draws an accent border, keeps the primary text color and is ignored when a color is set.
2. On a selected row the dot takes `primary-contrast` too, so it loses its status color there. Status dots reach only 1.9 to 3.1 to 1 on the selected fill in dark mode; the label still says the status.
3. Only the pricing section switches to `fullWidth`. The hero and the closing band keep their actions side by side in a `Cluster`: `fullWidth` would stretch them at every width.
4. The tile says 'Image not loaded' and the button keeps its name, so a screen reader hears the same name as before; the failure is said in the viewer.
5. `sectionLinks` is not used in `docs-component-page` or `long-form-page`: neither has a section list. The `site-header` and `mobile-menu` `sections` examples move to it in this change.

---

## Notes

- **Out of scope, decided: prefetch 404s on the docs site.** `next/link` prefetches the made-up example paths (such as `/settings/billing`) on the docs site and gets 404s. It is not fixed in the parts: Next has no global switch to turn prefetch off; turning prefetch off inside the parts would slow real apps; and swapping the example paths for `#` links would make the examples worse to copy.
- No native code changes. `native/mapping.js` rows for `button`, `tag`, `lightbox` and `siteHeader` stay true.
