# Site sections, batch 3: middles. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the parts for the middle of a site page, so the sections between the hero and the closing can be built from ODS: `Card`, `CardGrid` (with a masonry arrangement), `MediaRow`, `LogoRow`, `PlanGrid`, and `Accordion` boxes with a plus that grows open. Then the case options that use them.

**Architecture:** Plain React parts in `components/`, one job each. `Card` is content; `CardGrid` is layout only. Masonry keeps list order and places cards with measured row spans (one `ResizeObserver`), and falls back to a plain grid with no script. `Accordion` gains props; its released markup stays byte-identical without them. Shared bits (a list with checks, the masonry span math) go in `internal/`.

**Tech Stack:** React 18/19, TypeScript, Tailwind v3 preset and v4 theme, node:test on the compiled `dist/`, Playwright on Storybook.

**Spec:** `docs/superpowers/specs/2026-12-17-site-sections-design.md` (batch 3, and the sections `Card`, `CardGrid`, `MediaRow`, `LogoRow`, `PlanGrid`, `Accordion`, project page, work list). Inventory: `docs/superpowers/specs/2026-12-17-site-sections-inventory.md` (cards, works with, pricing, FAQ, setup, product list, project grid and project page).

**Worktree:** `/Users/jk/Desktop/oneSlash/design-system-site-sections-3`, branch `feat/site-sections-batch-3`, cut from `origin/main` at 2.40.0.

## Changes to the design, made in this plan

Recorded in the design doc in Task 10, and listed for the owner on the review page.

1. **`LinkCard` has no picture grow today.** The design says the grow is "already in `LinkCard`". It is not: `LinkCard` changes its fill and nudges its arrow. `Card` adds the grow itself. `LinkCard` stays as released.
2. **`Accordion grow` uses the section duration, 600ms**, not 500ms. There is no 500ms token, and the constraint is no new token. The easing is `ease-section`.
3. **`MediaRow` ships as a part with no case option in this batch.** `feature-grid` has room for two more options, and the two card layouts need them. `MediaRow` appears in the batch 4 page recipes (`rails`, `docs`).
4. **`feature-grid` gets `points` and `pictures`.** `points` covers cards that make a point (a number or icon on top, words at the foot, one accent card). `pictures` covers cards with a picture and a 'Pro' tag in a ruled grid with no card color.
5. **`pricing-section columns` keeps the same three plans as `cards`.** The plans test is extended to read the new example too.

## Global Constraints

- No new dependency. Motion is CSS, plus `ResizeObserver` or `IntersectionObserver` where CSS cannot do it.
- No new color, type, spacing or duration token.
- Released markup stays byte-identical when the new props are not used.
- The same classes work in Tailwind v3 and v4.
- Every pointer action has a keyboard way.
- Every motion uses `useReducedMotion` or `motion-reduce:` and is off for a reader who asks.
- A row in `native/mapping.js` for each new file in `components/` (`card`, `cardGrid`, `mediaRow`, `logoRow`, `planGrid`). Files in `internal/` get none.
- Reading order is list order. No `grid-auto-flow: dense`, no CSS columns for cards.
- Case text: plain words, short sentences, no em dashes. Examples are for Acme and Dana Lee. No product names in published output.
- Released case option ids keep their look. New layouts come in as new options. A design case has at most four options.
- Run `npm test`, `npm run check:contrast`, `npm run build` (commit `dist/` and `native/`), then `npm run build-storybook`, `npm run test:interactions`, `npm run test:visual` (macOS).
- The owner reviews the batch before it is merged or released. No version bump, merge or release before the owner's yes.

## Review Focus

1. **Masonry with no script, and when cards change height.** With scripts off the cards sit in a plain grid with no overlap. After a picture loads late or the window narrows, spans are measured again and no card overlaps another. Test in Task 2.
2. **A card that is a link.** The whole card is one link, named by its title only, with one Tab stop. A tag or check list inside is not a second control. Test in Task 1.
3. **A closed answer in a growing accordion.** It is not read, not focusable and not found by Tab, with or without the script, and opening it by a deep link still works. Test in Task 6.
4. **Reduced motion.** The picture does not grow, the plus turns without a transition, the answer opens at once. Tests in Tasks 1 and 6.
5. **A long word or a long price on a phone.** Card titles, logo names and plan prices wrap, and nothing scrolls sideways at 375px. Tests in Tasks 1, 4 and 5.

---

### Task 0: Fixtures

- [ ] **Step 1:** `npm test`. Expected: all pass. If not, stop and report.
- [ ] **Step 2:** Capture released `Accordion` markup at 2.40.0, before any change, as batch 2 did (`scripts/fixtures/capture-opener-parts.js` is the pattern): `scripts/fixtures/middle-parts-props.js` exporting `accordionCases`, `scripts/fixtures/capture-middle-parts.js`, output `scripts/fixtures/middle-parts-2.40.0.json`. Cases: `plain` (id 'faq', three items, none open), `defaultOpen` (['refunds']), `oneOpen` (multiple false, defaultOpen ['members','plans']), `headingLevel2`, `headingLevel4`, `controlled` (open ['members'], defaultOpen ['plans']), `secondTitle`, `linkable`, `sixItems`, `manyItems` (seven), `richContent` (content is an element), `single`. Commit: `test: capture accordion markup at 2.40.0`.

### Task 1: `Card` and the check list

**Files:** Create `components/card.tsx`, `internal/checkList.tsx`. Modify `index.ts`, `native/mapping.js`. Tests in `scripts/site-sections-3.test.js` (new, same setup as `scripts/site-sections-2.test.js`) and `tests/interactions.spec.ts`. Story `stories/Card.stories.tsx`.

**Interfaces:**
- Produces `CheckList({ items: ReactNode[]; size?: 'body1' | 'body2' })` in `internal/checkList.tsx`: a `ul`, each `li` a flex row with `Icon name="Check" size="small" color="success"` (aria-hidden) and the words.
- Produces `Card` (named and default export):
  - `look?: 'box' | 'open'` (default `box`): `box` is `rounded-container bg-background-panel` with `Surface`'s medium padding; `open` has no fill and no padding.
  - `wordsAt?: 'top' | 'foot'` (default `top`): with `foot` the card is a flex column and the words sit at the bottom of the card's height.
  - `picturePlacement?: 'top' | 'foot'` (default `top`).
  - Content: `icon?: IconName`, `number?: number` (shown two digits, '01'), `picture?: ReactNode`, `pictureRatio?: number`, `label?`, `title: ReactNode`, `meta?`, `body?`, `tag?: ReactNode`, `locked?: string`, `accent?: boolean`, `checks?: ReactNode[]`, `href?: string`, `external?: boolean`, `headingLevel?: 2 | 3 | 4` (default 3), `className?`.
  - Spacing from the inventory: 12px (`medium` + 4, use `gap-3`-equivalent existing token `large`? use the scale step nearest 12px that exists) from picture to words, 8px (`medium`) between lines. Pick from existing spacing tokens and say which in the report.
  - `accent`: the card uses the accent fill (`bg-background-accent200` or the accent token the theme pairs with `text-fg-primary`; confirm with the contrast check) instead of the panel.
  - `locked`: a static `Tag` with `iconName="Lock"` and the given words. `tag`: placed beside `label` or the title.
  - `picture`: in a frame with `overflow-hidden rounded-container`. With `pictureRatio` it is cropped as `Figure crop` does. The picture grows on hover and on focus within the card: `transition-transform duration-[var(--os-duration-section)] ease-section group-hover:scale-[1.04] group-focus-within:scale-[1.04] motion-reduce:transition-none motion-reduce:scale-100` (keep the scale on the picture only).
  - `href`: the title is the only link, `<a>` with an `after:absolute after:inset-0` cover so the whole card is clickable; the card root is `relative`. Focus ring on the card (`focus-within`) or on the link's cover, so it is visible around the card. `external` opens in a new tab and says so, as `LinkCard` does. Nothing else inside is focusable.
- [ ] **Step 1: Failing tests** (node):
  - `Card box look has the panel fill and open look has none`.
  - `Card with href renders one link, named by the title only` (the `a`'s text is the title; no other `a` or `button`).
  - `Card number shows two digits`, `Card checks render a list with one check icon per item`, `Card locked shows a lock tag with the words`, `Card wordsAt foot pushes the words to the bottom` (class check).
  - `Card picture grows only without reduced motion` (classes include `motion-reduce:`).
- [ ] **Step 2:** Run, expect fail. **Step 3:** Implement. **Step 4:** Pass.
- [ ] **Step 5:** Stories: Box with an icon, Number with words at the foot, Accent, Picture on top (a project card: open look, picture in its own shape, title, meta, locked), Picture at the foot with a 'Pro' tag, Checks (a compare card), A demo card (a `Surface` panel of UI as the picture, mono label, h6 title, body), A link card, A long title on a phone (tag `phone`).
- [ ] **Step 6:** Interaction tests: one Tab stop for a link card, Enter follows it, the focus ring is visible around the card; the picture's transform changes on hover and not under reduced motion; no sideways scroll at 375px for the long title.
- [ ] **Step 7:** `npm run build`, run all node tests, commit `feat: Card`.

### Task 2: `CardGrid`

**Files:** Create `components/cardGrid.tsx`, `internal/masonry.ts`. Modify `index.ts`, `native/mapping.js`. Tests as Task 1. Story `stories/CardGrid.stories.tsx`.

**Interfaces:**
- Produces `spanFor(height: number, rowUnit: number, rowGap: number): number` in `internal/masonry.ts`: `Math.max(1, Math.ceil((height + rowGap) / (rowUnit + rowGap)))`.
- Produces `CardGrid` (named and default): `columns?: 2 | 3 | 4` (default 3), `ruled?: boolean`, `arrangement?: 'grid' | 'masonry'` (default `grid`), `children`, `as?: 'div' | 'ul'` (default `ul`, each child wrapped in `li`), `className?`.
  - Columns: one on a phone, two from `sm`, `columns` from `lg`. With `masonry`: two on a phone, `columns` from `lg`.
  - Gaps: `grid` uses the large gap. `masonry` uses the inventory's 16px between columns and 24px between cards in a column (`gap-x-large gap-y-xlarge` if those are 16px and 24px; confirm against the tokens).
  - `ruled`: hairlines between cards (`divide`-style borders in `border-misc-divider`, works across rows and columns), no gap fill. Meant for `Card look="open"`.
  - `masonry`: before measuring, a plain grid (no `grid-auto-rows`), so with no script nothing overlaps. After a layout effect, set `grid-auto-rows` to a small unit (e.g. 8px) and each item's `grid-row-end: span N` from `spanFor`, using the item's content height. Measure again on `ResizeObserver` (each item) and on `document.fonts.ready`. Guard `typeof ResizeObserver === 'undefined'`. Cleanup removes the spans. No `dense`.
- [ ] **Step 1: Failing tests:** `spanFor` values (height 100, unit 8, gap 24 gives 4; height 0 gives 1); `CardGrid` server markup is a plain grid with no row spans; columns classes for 2, 3, 4 and masonry; `ruled` classes; children are `li`s in list order.
- [ ] **Steps 2-4:** fail, implement, pass.
- [ ] **Step 5:** Stories: Three across, Four across ruled with open cards, Masonry of twelve project cards with pictures of different shapes (data-URI svgs of set sizes), Masonry on a phone (tag `phone`).
- [ ] **Step 6:** Interaction tests: masonry cards do not overlap (compare bounding boxes) at 1024 and 375; Tab order follows list order across the rows; with JavaScript off the grid shows every card with no overlap; after resizing the window from 1024 to 600 there is still no overlap.
- [ ] **Step 7:** Build, tests, commit `feat: CardGrid`.

### Task 3: `MediaRow`

**Files:** Create `components/mediaRow.tsx`. Modify `index.ts`, `native/mapping.js`. Tests, story `stories/MediaRow.stories.tsx`.

**Interfaces:** `MediaRow` (named and default): `title`, `body?`, `items?: { icon: IconName; title: ReactNode; body?: ReactNode }[]` (icon rows), `proof?: ReactNode` (one check line, `CheckList` of one), `media: ReactNode`, `side?: 'start' | 'end'` (media side, default `end`), `headingLevel?: 2 | 3` (default 3), `className?`. Plus `MediaRows({ alternate?: boolean; children })`: a stack where, with `alternate`, every second row's media switches side. Words first and media under them on a phone. Two columns from `lg`.
- [ ] Tests: side classes; `alternate` swaps every second row; phone order is words then media; one check line renders with a check. Stories: One row, Icon rows, Three rows alternating. Commit `feat: MediaRow`.

### Task 4: `LogoRow`

**Files:** Create `components/logoRow.tsx`. Modify `index.ts`, `native/mapping.js`. Tests, story.

**Interfaces:** `LogoRow` (named and default): `items: { logo: ReactNode; name: string; href?: string }[]`, `layout?: 'wrap' | 'boxed' | 'ruled'` (default `wrap`), `className?`. A `ul` in all layouts. `wrap`: logo and name in rows that wrap, no boxes. `boxed`: square boxes (`aspect-square`, panel fill, logo over name). `ruled`: one row with hairlines between items, three across on a phone. Logos are decorative (`aria-hidden` wrapper): the name is the text. With `href` the item is a link named by the name.
- [ ] Tests: each layout's classes; names present as text; logos hidden from screen readers; no sideways scroll at 375 with long names (interaction). Stories: Wrap (thirteen), Boxed (four), Ruled (six). Commit `feat: LogoRow`.

### Task 5: `PlanGrid`

**Files:** Create `components/planGrid.tsx`. Modify `index.ts`, `native/mapping.js`. Tests, story.

**Interfaces:** `PlanGrid` (named and default): `plans: { id: string; name: string; price: ReactNode; period?: ReactNode; tag?: ReactNode; features: ReactNode[]; action?: ReactNode; highlight?: boolean }[]`, `layout?: 'boxes' | 'columns'` (default `boxes`), `highlight?: 'border' | 'raised'` (default `border`, how the highlighted plan stands out), `headingLevel?: 2 | 3 | 4` (default 3), `className?`. Each plan: name as a heading, price (in `columns` very large, `text-h3`), period, tag, features as a `CheckList` in `boxes` and between hairlines in `columns`, action last. One column on a phone, `plans.length` across from `md` (2 to 4). At most one plan has `highlight`.
- [ ] Tests: headings per plan; `columns` has hairlines and the large price; `border` and `raised` classes on the highlighted plan only; no action renders no empty wrapper; a long price wraps at 375 (interaction). Stories: Boxes with a raised plan and 'Save 33%', Boxes with a border plan, Columns, No actions. Commit `feat: PlanGrid`.

### Task 6: `Accordion` look, icon and grow

**Files:** Modify `components/accordion.tsx`. Tests in `scripts/site-sections-3.test.js`, `tests/interactions.spec.ts`. Stories in `stories/Accordion.stories.tsx`.

**Interfaces:** `Accordion` gains `look?: 'ruled' | 'boxed'` (default `ruled`), `icon?: 'chevron' | 'plus'` (default `chevron`), `grow?: boolean`.
- `boxed`: no `border-y divide-y`; each item its own box (`rounded-container bg-background-panel`, inner padding), with a gap between boxes.
- `plus`: `Icon Plus` that turns 45 degrees to a cross when open, with the same transition and `motion-reduce:` as the chevron.
- `grow`: the panel stays in the page inside a wrapper with `grid` and `grid-rows-[0fr]` closed, `grid-rows-[1fr]` open, `transition-[grid-template-rows] duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none`, inner `overflow-hidden`. A closed answer is `inert` and `aria-hidden` once the script runs. In server markup and with no script, a closed answer keeps `hidden`, as today. Set `inert` so it works in React 18 and 19 (a ref and `setAttribute` in an effect is fine). Keys, `role="region"` rules, `linkable` and deep links behave as today.
- [ ] **Step 1: Failing tests:** every fixture case from Task 0 still matches byte for byte; `boxed` classes; `plus` icon and its open rotation; `grow` server markup keeps closed answers `hidden`.
- [ ] **Steps 2-4:** fail, implement, pass.
- [ ] **Step 5:** Stories: Boxes with a plus that grows (one open at a time), Boxes in `SectionIntro layout="beside"`.
- [ ] **Step 6:** Interaction tests: a closed growing answer is not focusable by Tab and not in the accessibility tree; opening animates its height (sample mid-way) and ends at full height; reduced motion opens at once; a deep link opens a growing item; arrow keys still move between questions.
- [ ] **Step 7:** Build, tests, commit `feat(accordion): boxes, plus and grow`.

### Task 7: Cases, part 1: `feature-grid`, `product-cards`, `works-with`

- `feature-grid`: new options `points` ('Cards that make a point': four `Card`s with a `number`, `wordsAt="foot"`, one `accent` card with a link, in `CardGrid columns={4}`) and `pictures` ('Cards with a picture': six `Card look="open"` with a picture, two with a 'Pro' tag, in `CardGrid columns={3} ruled`). Each with a use-when line that says when to pick it over `cards` and `rows`. Rules: add do lines for `Card` and `CardGrid`, one accent card at most, keep six cards or fewer. Change the logo dont to point to the case 'Works with'.
- `product-cards`: new option `staggered` ('Tiles at two heights': two columns, tall and wide tiles take turns, built from `Grid` and `LinkCard` as the design says).
- `works-with` (new case, area marketing, surface site): options `wrap`, `boxed`, `ruled` with `LogoRow`. Use-when lines: many tools with names; a few tools that each deserve a box; a short row on one line. Do and dont lines (no paid placement look, names as text, at most one row for `ruled`). Logos are made-up marks (simple svg shapes), not real products.
- Each new option renders on the server (case test), imports only from the package, and gets light, dark and 375 snapshots. Commit `feat(cases): feature points and pictures, staggered products, works with`.

### Task 8: Cases, part 2: `faq`, `pricing-section`, `own-agent-setup`

- `faq`: new option `boxed` ('Questions in boxes, beside their name'): `SectionIntro layout="beside"` with `Accordion look="boxed" icon="plus" grow multiple={false} headingLevel={3} linkable`. Use when: a short list on a page that has room for the name beside it. The `<details>` dont stays.
- `pricing-section`: new option `columns` ('Open columns with a large price') with `PlanGrid layout="columns"`, the same `plans` array as `cards.tsx` (same names, prices and limits), Buttons as the case says. Extend `scripts/cases/pricing-plans.test.js` to read `columns.tsx` too.
- `own-agent-setup`: new options `step-cards` ('Numbered cards side by side': `Card`s with a `number` and a `CopyField` with the code to copy) and `flow` ('Boxes with arrows': four `Card`s with arrows between them, a column on a phone). This fills the case to four options.
- Commit `feat(cases): boxed questions, pricing columns, setup cards and flow`.

### Task 9: Cases, part 3: `work-index`, `long-form-page case-study`

- `work-index` (new case, area content, surface site): options `grid` (`CardGrid columns={3}` of `Card look="open"` with picture, title, meta, some `locked`) and `masonry` (`CardGrid arrangement="masonry"`, pictures of different shapes). Under `category-filter` tabs (`many` option's parts). Use-when lines: pictures of one shape; pictures that keep their own shape.
- `long-form-page`: new option `case-study` ('A project page'): a label, a large title and a lede (`PageHeader level={1}` or `Hero layout="left"`, pick the one that gives the label; say which), `FactsRow` of five, one wide `Figure` with a caption, sections that open with `SectionIntro` and hold one wide `Figure`, two `Figure`s side by side, or two demo `Card`s in `CardGrid columns={2}`, decisions as `NumberedRow`s, outside links, then a `LinkCard` to the next project.
- README case count: two new cases (178 cases, 161 design cases), version words unchanged.
- Commit `feat(cases): work index and case study`.

### Task 10: Design doc and checks

- [ ] **Step 1:** In the design doc: the five changes at the top of this plan, under `Card`, `MediaRow`, `Accordion`, the cases, and the batch 3 line.
- [ ] **Step 2:** Run every check in Global Constraints. Expected: all pass, released snapshots unchanged.
- [ ] **Step 3:** Commit.

### Task 11: Draft PR and review page

- [ ] Push and open a draft PR. A private review page: each new part and option in light and dark at 1024 and 375, the use-when lines, rule text before and after, the changes above, numbered calls with my picks. Wait for the owner.

### Task 12: Release, after the owner's yes only

- [ ] Apply the owner's answers, bump to 2.41.0, `CHANGELOG.md`, `README.md` version lines, build, merge. CI publishes. Clean up.
