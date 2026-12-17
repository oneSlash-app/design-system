# Site sections, batch 2: openers. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `Hero`, the `SectionIntro` layouts and a numbered link list that fills on hover, so a site page can open the way the seven sites do: centered or left words, a window-height hero in a panel, a pill, a large mark, the product below the words, a title that rises in line by line, and a statement with its label beside it.

**Architecture:** Plain React parts in `components/`, built on batch 1's `SiteSection` (frame, tone, glow, reveal). Motion is CSS transitions plus one `IntersectionObserver`, with the same pending-marker pattern as `SiteSection reveal`, so nothing is hidden without a script. Released markup stays byte-identical when new props are left out.

**Tech Stack:** React 18/19, TypeScript, Tailwind v3 preset and v4 theme, node:test on the compiled `dist/`, Playwright on Storybook.

**Spec:** `docs/superpowers/specs/2026-12-17-site-sections-design.md` (batch 2, and the owner's calls at the batch 1 review). Inventory: `docs/superpowers/specs/2026-12-17-site-sections-inventory.md` (Hero, Statement).

**Worktree:** `/Users/jk/Desktop/oneSlash/design-system-site-sections-2`, branch `feat/site-sections-batch-2`, cut from `origin/main` at 2.39.0.

**Sources to match** (read-only): the oneSlash homepage at `/Users/jk/Desktop/oneSlash/oneslash-homepage` (`git show origin/main:src/app/page.tsx`, `src/app/useMotion.ts`, `src/app/globals.css`): hero lines 125-165, About lines 167-205, the directional fill in `useMotion.ts` near line 195, the line mask reveal near line 118. The ODS docs home page at `/Users/jk/Desktop/oneSlash/design-system-docs/src/app/page.tsx` (large mark over centered words).

## Changes to the design, made in this plan

Recorded in the design doc in Task 8, and listed for the owner on the review page.

1. **The numbered link rows are a new part, `LinkRows`, not a `NumberedRow` prop.** The oneSlash rows are one line each, '(01)' and a label with an arrow, in a ruled list. `NumberedRow` is a large article with a heading and body text. A prop would make one part do two jobs. `NumberedRow` stays as it is, so batch 3's `as="item"` is dropped too: `NumberedRow` is already a plain item.
2. **The overlay is `SiteSection underHeader`, not `Hero overlay`.** The section draws the color, glow and panel that should show behind the bar, so the section is what moves under it. The owner's call (a hero that runs under the header) is kept.
3. **`Hero` takes `lede`, not `lead`**, as `Closing` and `PageHeader` do (batch 1 ruling).
4. **`Hero` has a `foot` slot** for the row at the bottom of a window-height hero (oneSlash: an app count and 'Scroll down'). The inventory lists it and the design did not.
5. **`Hero titleSize`**: `page` (default, `text-h3 md:text-h2`, as `PageHeader level={1}`) or `display` (`text-h3 md:text-h1`, as oneSlash). Weight stays the theme's 400; the bold of oneSlash is not kept.

## Global Constraints

- No new dependency. Motion is CSS, plus `IntersectionObserver` where CSS cannot do it.
- No new color token or type token. Sizes come from the existing scale (`text-h1` 96px to `text-h6`).
- Released markup stays byte-identical when the new props are not used.
- The same classes work in Tailwind v3 and v4.
- Every pointer action has a keyboard way.
- Every motion uses `useReducedMotion` or `motion-reduce:` and is off for a reader who asks.
- A row in `native/mapping.js` for each new file in `components/`. Files in `internal/` get none.
- A page has one h1. `Hero` always renders an h1.
- Case text: plain words, short sentences, no em dashes. Examples are for Acme and Dana Lee. No product names in published output.
- Released case option ids keep their look. New layouts come in as new options. A design case has at most four options.
- Run `npm test`, `npm run check:contrast`, `npm run build` (commit `dist/` and `native/`), then `npm run build-storybook`, `npm run test:interactions`, `npm run test:visual` (macOS).
- The owner reviews the batch before it is merged or released. No version bump, merge or release before the owner's yes.

## Review Focus

1. **No script, or not yet.** A rising title and a section intro are fully shown in server markup and with scripts off. Only nodes the effect marks pending are hidden. Test in Task 2.
2. **A screen reader on a rising title.** The h1 reads as one heading with a space between lines, never as pieces or twice. Test in Task 2.
3. **Reduced motion.** The title does not rise and the row fill does not slide: both are in their final state. Tests in Tasks 2 and 6.
4. **The sticky label in `beside`.** It sticks below the header inside a `SiteSection` with a glow (`overflow-clip`), and does not stick on a phone. Test in Task 5.
5. **A window-height hero with a long title on a phone.** Nothing is cut off: the hero grows past the window instead. Test in Task 4.

---

### Task 0: Set up the worktree

- [ ] **Step 1:** `git fetch origin && git worktree add -b feat/site-sections-batch-2 /Users/jk/Desktop/oneSlash/design-system-site-sections-2 origin/main && cd /Users/jk/Desktop/oneSlash/design-system-site-sections-2 && npm ci`
- [ ] **Step 2:** `npm test`. Expected: all pass. If not, stop and report.
- [ ] **Step 3:** Copy this plan to `docs/superpowers/plans/2026-12-17-site-sections-batch-2.md`.
- [ ] **Step 4:** Capture released markup before any change into `scripts/fixtures/opener-parts-2.39.0.json`, with a capture script beside batch 1's (`scripts/capture-site-parts.js` is the pattern): `SectionIntro` with name only, with statement, with statement and children, with `id`; `Heading` at each released size; `SiteSection` with no props and with `frame="panel" glow="soft"`. Commit: `test: capture opener parts markup at 2.39.0`.

### Task 1: `Heading` sizes h1 to h3

**Files:** Modify `components/heading.tsx`. Test `scripts/site-sections-2.test.js` (new, same setup as `scripts/site-sections.test.js`).

**Interfaces:** Produces `Heading size` of `'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'subtitle1' | 'subtitle2'`.

- [ ] **Step 1: Failing tests**
  - `Heading size h1, h2, h3 set text-h1, text-h2, text-h3`: render each, assert the class.
  - `Heading released sizes are unchanged`: each released size matches the fixture byte for byte.
- [ ] **Step 2:** Run, expect the new size test to fail.
- [ ] **Step 3:** Add the three entries to `sizes`. Update the doc comment: the size does not change with the window; for a size that steps down on a phone, use the part that owns the heading (`Hero`, `PageHeader`).
- [ ] **Step 4:** Pass. Add `h1`, `h2`, `h3` to the Heading story's sizes. Commit `feat(heading): h1 to h3 sizes`.

### Task 2: Rising lines and the pill (internal)

**Files:** Create `internal/riseLines.tsx`, `internal/pill.tsx`. Tests in `scripts/site-sections-2.test.js` and `tests/interactions.spec.ts`. A probe story `stories/RiseLines.stories.tsx` hidden from docs and snapshots, as earlier probe stories are.

**Interfaces:**
- `RiseLines({ lines, motion }: { lines: string | string[]; motion: 'none' | 'rise' })` renders inline content for a heading. With `motion="none"` or a plain string it renders the text as given (an array joins with `<br />`, as oneSlash does). With `rise` and an array, each line is `<span class="block overflow-clip">` holding `<span class="block ...">line</span>`, and a space text node between lines, so the heading reads as one sentence.
- `Pill({ children, href }: { children: React.ReactNode; href?: string })`: `inline-flex items-center rounded-full border border-misc-divider px-3 py-1 text-caption text-fg-primary`, as oneSlash's Pill. With `href` it is a link with the focus ring of `Link` and an arrow `Icon` after the words.

- [ ] **Step 1: Failing unit tests**
  - `RiseLines joins lines with a space so the heading reads as one sentence`: text content of `<h1>` with `['Less noise.', 'More living.']` and `rise` is `Less noise. More living.`.
  - `RiseLines server markup hides nothing`: no `opacity-0`, no `translate-y-full`, no `data-rise-pending` in server markup.
  - `RiseLines with motion none keeps the author's line breaks`: one `<br>` between the two lines.
  - `Pill with href is a link with the focus ring`; `Pill without href is a span`.
- [ ] **Step 2:** Run, expect failure.
- [ ] **Step 3:** Implement. Motion: on mount, unless reduced motion, mark each inner line `data-rise-pending`, which applies `translate-y-full` under `[@media_screen]`. One `IntersectionObserver` (threshold 0.15) removes the marker when the heading enters view, line i with `transition-delay: min(i,5)*80ms`, `transition-transform duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none`. A heading already in view when the effect runs rises at once on the next frame; it never blinks hidden then shown with no motion. Disconnect on unmount.
- [ ] **Step 4: Interaction tests** on the probe story:
  - `rise: lines end in place and the heading is read once`: after the transition, each line's transform is none and the accessible name of the h1 is the joined sentence.
  - `rise: reduced motion shows the lines at once` (emulate `reducedMotion: 'reduce'`): no `data-rise-pending` ever set.
  - `rise: scripts off shows every line` (a page opened with `javaScriptEnabled: false` on the static story iframe, or the server markup check if the story runner cannot): every line visible.
- [ ] **Step 5:** All pass. Commit `feat: rising lines and pill helpers`.

### Task 3: `SiteSection underHeader` and the window height

**Files:** Modify `components/siteSection.tsx`, `stories/SiteSection.stories.tsx`. Tests in both test files.

**Interfaces:**
- `underHeader?: boolean`. The section starts under a sticky `SiteHeader`: `margin-top: calc(-1 * var(--os-header-offset, 0px))` and the same amount added to its top padding, so its background, glow and panel show behind the bar while its content starts below it. Read how `SiteHeader` publishes `--os-header-offset` first, and match it.
- With `underHeader`, the section also sets `--os-hero-offset` (an arbitrary-property class): `0px` for `open` and `rails`, `1rem` for `panel` (its 8px inset above and below). Without `underHeader` it sets nothing, so released markup does not change.
- `Hero height="window"` uses `min-h-[calc(100svh-var(--os-hero-offset,var(--os-header-offset,0px)))]`: under the header it fills the window less the panel inset; otherwise the window less the header.

- [ ] **Step 1: Failing tests**
  - `SiteSection without new props matches 2.39.0` (both fixtures).
  - `SiteSection underHeader pulls the section under the header and pads its content back`.
  - `SiteSection underHeader sets --os-hero-offset to 0px, or 1rem in a panel`.
- [ ] **Step 2:** Run, fail. **Step 3:** Implement. With no new prop the root keeps the fixture's classes and no `style` attribute.
- [ ] **Step 4: Interaction test** `underHeader: a clear bar shows the section's panel behind it at the top of the page`: with `SiteHeader surface="clear"` over `SiteSection frame="panel" underHeader`, the pixel under the bar's middle is the panel color, and the section's first child starts below the bar.
- [ ] **Step 5:** Pass. Story 'Under the header'. Commit `feat(site-section): underHeader and the hero height`.

### Task 4: `Hero` (new)

**Files:** Create `components/hero.tsx`, `stories/Hero.stories.tsx`. Modify `index.ts`, `native/mapping.js`. Tests in both test files.

**Interfaces:**
```ts
interface HeroProps {
  layout?: 'centered' | 'left' | 'split';        // default 'centered'
  title: string | string[];                       // an array is the author's lines
  titleSize?: 'page' | 'display';                 // default 'page'
  titleMotion?: 'none' | 'rise';                  // default 'none'; 'rise' needs an array
  pill?: { label: string; href?: string };
  mark?: React.ReactNode;                         // a large logo or app icon, above everything
  lede?: React.ReactNode;
  actions?: React.ReactNode;                      // Buttons, store badges
  note?: string;                                  // the line that removes a doubt
  media?: React.ReactNode;
  mediaPlacement?: 'below' | 'beside';            // default 'below'; 'beside' only with 'split'
  height?: 'content' | 'window';                  // default 'content'
  foot?: React.ReactNode;                         // a row at the bottom, only with height 'window'
  id?: string;
}
export default Hero; export { Hero };
```
- Order: `mark`, `pill`, h1 (always `h1`, `break-words text-fg-primary`, size by `titleSize`), `lede` (`Paragraph tone="secondary" measure="lede"`), `actions` in a `Cluster`, `note` (`text-body2 text-fg-secondary`), then `media`.
- `centered`: words and actions centered (`items-center text-center`, the lede centered with `mx-auto`). `left`: as `PageHeader`. `split`: from md, words left and `media` right in two columns (`Grid columns={2}` as the released `split` example); on a phone the words come first.
- `height="window"`: the min-height in Task 3, a flex column with the words centered in the free space and `foot` at the bottom. `min-h`, never `h`, so a long title grows the hero.
- Gaps from existing tokens, matching `PageHeader` for the words (`gap-large`), `gap-xxlarge` before media.

- [ ] **Step 1: Failing unit tests**
  - `Hero renders one h1 with the title`; with an array title and no motion, a `<br>` between lines.
  - `Hero centered centers the words`; `Hero left does not`; `Hero split puts media beside the words from md`.
  - `Hero titleSize display sets text-h3 md:text-h1`; `page` sets `text-h3 md:text-h2`.
  - `Hero pill with href is a link`; `Hero mark comes before the pill and the title`.
  - `Hero height window uses min-height, not height`; `Hero foot is ignored without height window`.
  - `Hero titleMotion rise uses RiseLines`.
- [ ] **Step 2:** Fail. **Step 3:** Implement. **Step 4:** Pass.
- [ ] **Step 5: Stories**, each light and dark: Centered, Left, Split, Window in a panel (with `SiteSection frame="panel" glow="soft"`, pill, foot), Large mark, Product below (with `glow="rings"`), Rising title, Long title on a phone (`viewport: 375`).
- [ ] **Step 6: Interaction test** `window height: a long title on a phone grows the hero and cuts nothing`: at 375px with a six-line title, the h1's bottom is above the hero's bottom and the hero is taller than the window.
- [ ] **Step 7:** `index.ts` export, `native/mapping.js` row (no native match, as `SiteHeader`). Build, snapshots for the new stories only. Commit `feat: Hero`.

### Task 5: `SectionIntro` layouts

**Files:** Modify `components/sectionIntro.tsx`, its story. Tests in both test files.

**Interfaces:**
```ts
layout?: 'stacked' | 'beside' | 'centered';   // default 'stacked' (today)
nameStyle?: 'plain' | 'pill';                  // default 'plain' (today)
statement?: string | string[];                 // an array is the author's lines
quiet?: string;                                // a second statement line in the quiet text color
titleMotion?: 'none' | 'rise';                 // rises the statement
```
- `stacked` with no new props is byte-identical to 2.39.0.
- `beside`: from md, a 12-column grid. The name sits in the first 3 columns and sticks (`md:sticky md:top-[calc(var(--os-header-offset,0px)+theme(spacing.xxlarge))]`, or the nearest token) and the statement and `children` sit in the other 9. On a phone it stacks.
- `centered`: the name, statement and `quiet` centered, `mx-auto`.
- `quiet` renders inside the statement element, on its own line, `text-fg-secondary`.
- The name stays the `h2` with its `headingId` in every layout.

- [ ] **Step 1: Failing tests**: the four released fixtures match; `beside` grid classes and sticky name; `centered` classes; `quiet` is in the statement element in the quiet color; `nameStyle pill` wraps the name's text in the pill look and keeps it the h2; `statement` array with rise uses `RiseLines`.
- [ ] **Step 2:** Fail. **Step 3:** Implement. **Step 4:** Pass.
- [ ] **Step 5: Interaction test** `beside: the name sticks below the header inside a glowing section, and not on a phone`: scroll the story 'Beside in a glowing section' past the name; its top stays at the header offset plus the gap at 1280px, and scrolls away at 375px.
- [ ] **Step 6:** Stories: Beside, Centered with a quiet line, Pill name, Rising statement. Snapshots. Commit `feat(section-intro): beside and centered layouts`.

### Task 6: `LinkRows` (new)

**Files:** Create `components/linkRows.tsx`, `stories/LinkRows.stories.tsx`. Modify `index.ts`, `native/mapping.js`.

**Interfaces:**
```ts
interface LinkRowsProps {
  items: { label: string; href: string; external?: boolean }[];
  numbered?: boolean;        // default true: '(01)' before each label
  'aria-label'?: string;     // names the list when it is a nav
}
export default LinkRows; export { LinkRows };
```
- A `ul` with a top hairline; each `li` holds one link: a full-width row with a bottom hairline, `px-small py-xlarge` or the nearest tokens to oneSlash's `px-2 py-5`, `(01)` in `text-caption text-fg-secondary`, the label `text-h5 md:text-h4`, an arrow at the end that fades and slides in on hover and focus.
- Fill: a `bg-background-panel` tile behind the row slides in from the edge the pointer entered (top or bottom) and out the edge it left, as oneSlash's `data-dh-tile`. Keyboard focus fills from the top. Reduced motion: the tile and the arrow appear and go with no slide.
- `external` opens in a new tab and says so, as `SiteFooter` links do.

- [ ] **Step 1: Failing unit tests**: one link per item in list order; `numbered` false drops the numbers; external links say '(opens in a new tab)'; the fill tile is `aria-hidden`.
- [ ] **Step 2:** Fail. **Step 3:** Implement with `pointerenter`/`pointerleave` and the pointer's position against the row's middle. No `mouseenter` only: pens and touch get the same.
- [ ] **Step 4: Interaction tests**: `fill enters from the edge the pointer came in by` (move in from above, the tile's transform starts at the top; from below, at the bottom); `focus fills from the top and shows the focus ring`; `reduced motion: no slide`.
- [ ] **Step 5:** Stories, `index.ts`, mapping row, snapshots. Commit `feat: LinkRows`.

### Task 7: Cases

**Files:** `cases/landing-hero/` (case.js, new examples), new `cases/section-statement/`.

- [ ] **Step 1: `landing-hero`**. Keep `centered` and `split` and their looks. Retitle `centered` to 'Words in one column, left'. Add two options, four in all:
  - `centered-words`: 'Centered words, the product below'. useWhen: 'The heading fits in two lines and the lede in three, and a picture of the product should follow the words.' Example: `SiteSection glow="rings"` holding `Hero layout="centered"` with a pill, actions, note and a `Figure` below.
  - `window`: 'A window-tall hero in a panel'. useWhen: 'The page opens on one short line, with the rest of the page below the fold.' Example: `SiteSection frame="panel" glow="soft" underHeader` holding `Hero height="window" titleSize="display" titleMotion="rise"` with a pill, one action and a `foot` row.
  - Rule changes: replace 'Keep the words left aligned, also in `centered`...' with 'Center the words only when the heading is two lines or less and the lede three lines or less. Keep longer words left aligned.' Replace the dont 'Do not move the title or swap its words with a timer.' with 'Do not swap the title's words with a timer. A title may rise in once, with `titleMotion`.' Add do lines for `mark` (one large mark, the brand's, above the words), `pill` (one short news line), and `foot` (only facts and a link down the page). Use `Hero` in the new options only; the released examples are not rewritten.
- [ ] **Step 2: `section-statement`** (new design case, surface site, area marketing). Situation: 'A section on a site opens by naming itself and making its point in one large line.' Options:
  - `stacked`: 'Name over the statement'. useWhen: 'Most sections: the statement reads best right under its name.'
  - `beside`: 'Name beside the statement'. useWhen: 'A long section, where the name should stay in view while the words beside it scroll.' Example with two columns of body text and `LinkRows` under it.
  - `centered`: 'Centered, with a quiet second line'. useWhen: 'A short section that opens a group of cards, and the statement fits in two lines.'
  - do and dont lines: one statement per section; the name is the section's h2; `LinkRows` for two to five links to other parts of the page or site; a rising statement only once per section and never in every section.
- [ ] **Step 3:** `npm run build` validates the cases. Snapshots for the new options only. Commit `feat(cases): hero and section statement options`.

### Task 8: Design doc, checks and screenshots

- [ ] **Step 1:** In `docs/superpowers/specs/2026-12-17-site-sections-design.md`: the five changes at the top of this plan, in the `Hero`, `Statement` and batch sections; remove `NumberedRow as="item"` from batch 3 and the case-study line.
- [ ] **Step 2:** Run every check in Global Constraints. Expected: all pass, released snapshots unchanged.
- [ ] **Step 3:** Commit. Write the ledger summary.

### Task 9: Draft PR and review page

- [ ] **Step 1:** Push and open a draft PR. Do not merge.
- [ ] **Step 2:** A private review page: each new part and option in light and dark at 1024 and 375, the "use when" lines, rule text before and after, the five design changes above, and numbered calls with my picks.
- [ ] **Step 3:** Wait for the owner.

### Task 10: Release, after the owner's yes only

- [ ] Apply the owner's answers, bump to 2.40.0, `CHANGELOG.md`, `README.md` version lines, build, merge. CI publishes. Docs site pages for `Hero`, `LinkRows` and the new `SectionIntro` props. Clean up.
