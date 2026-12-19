# Site sections, batch 5: inner pages. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the inner page layouts of the seven sites as seven new options on released cases and one new case, `support-page`.

**Architecture:** Four released parts gain one optional prop or value each. Every page is then an example built only from package parts. The month row reuses the scroll logic already in `OnThisPage`.

**Tech Stack:** React 18/19, TypeScript, Tailwind v3 preset and v4 theme, node:test on the compiled `dist/`, Playwright on Storybook.

**Spec:** `docs/superpowers/specs/2026-12-18-inner-pages-design.md`. It builds on `docs/superpowers/specs/2026-12-17-site-sections-design.md`.

**Worktree:** `/Users/jk/Desktop/oneSlash/design-system-site-sections-5`, branch `feat/site-sections-batch-5`, cut from `origin/main` at 2.42.1 (5bdd1325).

## Global Constraints

- No new dependency, token, part file or keyframe.
- Released `Card`, `PageShell`, `OnThisPage`, `TableCell` and `TableHeaderCell` markup stays byte-identical without the new props, against fixtures captured at 2.42.1.
- The same classes work in Tailwind v3 and v4.
- Every pointer action has a keyboard way. Motion is off for a reader who asks.
- Examples import only package parts and lucide-react. No `className`, `style` or raw HTML elements (`scripts/cases/ods-only.js`).
- A design case has at most four options. Released option ids, examples and looks do not change.
- Case text and comments in examples: plain words, short sentences, no em dashes. People and companies are made up: Acme, Dana Lee, Ben Carter, Plumvale, Tindrel Labs. Product names only in `seenIn` and `notBuiltYet`.
- Element ids in an example start with the case id, so examples can share a page.
- Delete every `.tsbuildinfo` outside `node_modules` before a build whose `dist/` is committed.
- The owner reviews the batch before it is merged or released. No version bump, merge or release before the owner's yes.

## Review Focus

1. **A link to a month.** Opening `#changelog-month-2026-10` directly, or clicking it, lands the heading below both the header and the sticky row. Task 3.
2. **The month row on a phone.** It scrolls inside itself, keeps the current month in view, and the page never scrolls sideways. Task 3.
3. **A highlighted column is readable and known.** Words pass 4.5:1 in light and dark, and the switch says which side is picked without color. Tasks 4 and 7.
4. **A filter with no match.** The post list says so in words, and the article stays. Task 6.
5. **The first and last post.** `newer-older` with only one neighbor shows one card and no empty link. Task 6.

---

### Task 0: Fixtures

**Files:** Create `scripts/fixtures/inner-pages-props.js`, `scripts/fixtures/capture-inner-pages.js`, `scripts/fixtures/inner-pages-2.42.1.json`, `scripts/inner-pages.test.js`.

- [ ] **Step 1:** `npm ci`, then `npm test`. Expected: 1355 pass, 0 fail. If not, stop and report.
- [ ] **Step 2:** On the unchanged build, capture markup, following `scripts/fixtures/capture-moving-parts.js`. Cases:
  - `card`: `plain`, `openPictureLink`, `pictureFoot`, `wordsFoot`, `accentChecks`, `locked`, `pictureRatio`
  - `pageShell`: `plain`, `wide`, `fluid`, `aside`, `asideWide`, `sections`
  - `onThisPage`: `twoLevels`, `named`, `oneItem`
  - `table`: `cell`, `cellWidth`, `rowHeader`, `header`, `headerSort`, `stacked`
- [ ] **Step 3:** In `scripts/inner-pages.test.js`, one test per group: `<part> renders as in 2.42.1 without the new props`, `assert.equal(html, fixture[name])` for each. Run `node --test scripts/inner-pages.test.js`. Expected: PASS.
- [ ] **Step 4:** Commit `test: capture card, page shell, contents list and table markup at 2.42.1`.

### Task 1: `Card picturePlacement="start"`

**Files:** Modify `components/card.tsx`, `stories/Card.stories.tsx`, `scripts/inner-pages.test.js`, `tests/interactions.spec.ts`.

**Interfaces:** Produces `picturePlacement?: 'top' | 'foot' | 'start'`.

- [ ] **Step 1:** Unit test `Card start sets the picture beside the words from md`: the article has `md:grid` and `md:grid-cols-2`; the title has the h4 size class and stays the `headingLevel` element; the body has `text-body1`; the picture comes before the title in the markup; exactly one `<a` with `href`.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement. Icon, number and words share the second column, so wrap them in one `div` for `start` only. `pictureRatio`, `look`, `accent` and the link cover work as for `top`. With `start` and no `picture`, render one column.
- [ ] **Step 4:** Story `LeadCard` (a link card, `pictureRatio={16 / 9}`). Interaction test `lead card: picture beside the words at 1024, above them at 375, and a click on the picture follows the link`.
- [ ] **Step 5:** Both suites pass. Commit `feat(card): picture beside the words`.

### Task 2: `PageShell asideSide`

**Files:** Modify `components/pageShell.tsx`, `stories/OnThisPage.stories.tsx`, `scripts/inner-pages.test.js`, `tests/interactions.spec.ts`.

**Interfaces:** Produces `asideSide?: 'end' | 'start'`. Does nothing without `aside`, or with `sections`.

- [ ] **Step 1:** Unit test `PageShell asideSide start puts the aside before the page in the markup`, so Tab order matches what is seen. Also: `asideSide="end"` equals the `aside` fixture.
- [ ] **Step 2:** Run it, expect FAIL, implement, expect PASS. The left aside takes `ml-xxlarge` in place of `mr-xxlarge`; every other aside class is the same.
- [ ] **Step 3:** Story `AsideStartProbe`. Interaction test `aside at the start: left of the page at 1440, hidden at 1024`.
- [ ] **Step 4:** Commit `feat(page-shell): aside on the left`.

### Task 3: `OnThisPage layout="row"`

**Files:** Modify `components/onThisPage.tsx`, `stories/OnThisPage.stories.tsx`, `scripts/inner-pages.test.js`, `tests/interactions.spec.ts`.

**Interfaces:** Produces `layout?: 'column' | 'row'`. Anchors, `aria-current="location"` and `history` are as in `column`.

- [ ] **Step 1:** Unit test `OnThisPage row is a sticky nav of links`: `<nav` with the given name; classes `sticky`, `top-[var(--os-header-offset,0px)]`, `overflow-x-auto`; one `href="#id"` per item; no `role="tab"`.
- [ ] **Step 2:** Interaction tests on a new story `RowProbe` (a `SiteHeader`, the row and four tall sections):
  - `row: a click puts the heading below the header and the row`
  - `row: opening with a #hash does the same`
  - `row: scrolling moves aria-current and keeps that link inside the row at 375`
  - `row: the page does not scroll sideways at 375`
  - `row: with reduced motion a click jumps`
  - `row: Tab reaches each link and Enter follows it`
- [ ] **Step 3:** Run them. Expected: FAIL.
- [ ] **Step 4:** Implement:
  - In `row`, an effect sets each target heading's inline `scrollMarginTop` to header offset + the nav's height + 16px, updates it when the nav or window resizes, and restores the old inline value on unmount. `landing()` already reads `scroll-margin-top`, so the click and the current item follow from it.
  - The browser has already jumped when the page opens on a `#hash`. After setting the margins, call `scrollIntoView({ behavior: 'instant', block: 'start' })` on that heading once.
  - The row has the page's background and a hairline below, and sits under the header in the stack. The marker is a 2px line under the current link, placed with the indicator's `x` and `width`. `useSlidingIndicator` already scrolls the row sideways to the selected link.
  - `level: 3` items are not drawn in a row. Say so in the prop's comment. `root` works as in `column`.
- [ ] **Step 5:** All pass, and every released OnThisPage interaction test passes unchanged. Commit `feat(on-this-page): a row that sticks under the header`.

### Task 4: `highlighted` table cells

**Files:** Modify `components/tableCell.tsx`, `components/tableHeaderCell.tsx`, `stories/Table.stories.tsx`, `scripts/inner-pages.test.js`.

**Interfaces:** Produces `highlighted?: boolean` on both.

- [ ] **Step 1:** Unit test `highlighted fills the cell, and the header turns primary`: both have `bg-background-accent200`; the header has `text-fg-primary` and not `text-fg-secondary`; a stacked cell keeps its stack classes and gains the fill.
- [ ] **Step 2:** Run it, expect FAIL, implement, expect PASS. Color changes use `transition-colors motion-reduce:transition-none`, only while `highlighted` is passed (true or false), so released markup is the same.
- [ ] **Step 3:** Story `HighlightedColumn`. `npm run check:contrast` already covers primary text on `accent200`: confirm the row is there and passes.
- [ ] **Step 4:** Commit `feat(table): highlight a column`.

### Task 5: `blog-index` `lead`, `section-index` `pictures`, `legal-page` `plain`

**Files:** Create `cases/blog-index/lead.tsx`, `cases/section-index/pictures.tsx`, `cases/legal-page/plain.tsx`. Modify the three `case.js` files, `scripts/inner-pages.test.js`.

**Interfaces:** Consumes `Card picturePlacement="start"` (Task 1).

- [ ] **Step 1:** Unit tests on server markup:
  - `blog-index lead`: 10 posts on page one, the first an h2 and nine h3s; no text `Latest`, `posts` count or `Try`; a `Pagination` with 2 pages.
  - `section-index pictures`: six links, each named by its title only; every picture has `alt=""`.
  - `legal-page plain`: five h2s, no `<nav`, and the sample text Alert first.
  - Each case passes `validateCases`, with the new option last.
- [ ] **Step 2:** Write the examples. `lead` uses the 14 posts and covers of `cards.tsx`, `Card` in `CardGrid columns={3}` for the rest, `label` for the date, `href` on each, and no lead on page two. `pictures` uses the six guides of `cards.tsx` with `Card look="open"` and `pictureRatio={16 / 10}`. `plain` is a privacy policy: what we keep, why, who sees it, how long, contact.
- [ ] **Step 3:** `case.js`: options with the spec's "Use when" lines word for word, the spec's rule text changes, and `seenIn` rows from the spec. Commit `feat(cases): lead post, picture index and plain legal page`.

### Task 6: `page-end` `newer-older` and `long-form-page` `with-posts`

**Files:** Create `cases/page-end/newer-older.tsx`, `cases/long-form-page/with-posts.tsx`. Modify the two `case.js` files, `scripts/inner-pages.test.js`, `tests/interactions.spec.ts`.

**Interfaces:** Consumes `PageShell asideSide` (Task 2).

- [ ] **Step 1:** Unit tests: `newer-older` has two `LinkCard`s, newer first, captions 'Newer' and 'Older', titles that are post names; `with-posts` has the list before the article in the markup, one `aria-current="page"`, and a last link 'Back to top' to `#top`.
- [ ] **Step 2:** Interaction tests on `with-posts` at 1440: `typing narrows the list`; `no match shows "No posts match" in a status and the article stays`; `Cmd+K does not move focus to the filter`; at 375 the list is hidden and the page does not scroll sideways.
- [ ] **Step 3:** Write the examples. The list is a `TextField type="search"` with `aria-label="Filter posts"` over `Navigation aria-label="Posts"` of `MenuItem`s with `href`. The example ends on the two `LinkCard`s in `Grid columns={2}`, then the link. Rule line: the first post has only an older card and the last only a newer one, so leave the missing card out.
- [ ] **Step 4:** `case.js` changes from the spec. In `page-end`, "Do not use both blocks on one page" becomes "Do not use two of these on one page". Commit `feat(cases): posts beside a post, newer and older`.

### Task 7: `changelog` `month-row` and `comparison-page` `highlight`

**Files:** Create `cases/changelog/month-row.tsx`, `cases/comparison-page/highlight.tsx`. Modify the two `case.js` files, `scripts/inner-pages.test.js`, `tests/interactions.spec.ts`.

**Interfaces:** Consumes `OnThisPage layout="row"` (Task 3) and `highlighted` (Task 4).

- [ ] **Step 1:** Unit tests:
  - `month-row`: three months as h2s with ids `changelog-month-2026-11`, `-10` and `-09`, entries as h3s, newest first; the nav is named 'Months'.
  - `highlight`: starts on 'Both' with no filled cell; the same rows, sources and 'Checked on' line as `table.tsx`, held in step by a test that compares the two exported row lists; three cards, the middle one `accent`.
- [ ] **Step 2:** Interaction tests: `highlight: Arrow Right picks Acme and fills its header and every cell in the column, and no cell is faded or hidden`; `month-row: a month link changes the address and lands its heading below the row`.
- [ ] **Step 3:** Write the examples. The switch is `SegmentedControl` with `aria-label="Highlight"` and `width="fit"`, above the table. Cards: 'Pick Acme when', 'Pick both when', 'Pick Plumvale when', with `checks`. `table.tsx` may gain `export` on its row and source lists and nothing else.
- [ ] **Step 4:** `case.js` changes from the spec. Commit `feat(cases): months in a row, highlighted comparison`.

### Task 8: `support-page`

**Files:** Create `cases/support-page/case.js`, `cases/support-page/questions.tsx`. Modify `scripts/inner-pages.test.js`, `tests/interactions.spec.ts`.

- [ ] **Step 1:** Unit tests: passes `validateCases`; one option, `questions`; one h1 'Support'; the `mailto:help@acme.example` link comes before the first question; no `<details`.
- [ ] **Step 2:** Interaction test: opening `#support-page-list-cancel` opens that answer.
- [ ] **Step 3:** Case: title 'Support page', kind design, level page, area content, surface site. Situation: 'Someone who already has the product is stuck, and looks for an answer or a person to ask.' The example: `PageHeader`, a `Surface` with the address and what to include (the app version and the system version), a `SectionIntro` 'Common questions' over `Accordion look="boxed" icon="plus" grow linkable` with six questions written as the problem people see, then a line with a link to the privacy policy.
- [ ] **Step 4:** Rules to write. Do: put the address first; say what to include; say how long a reply takes; name a question by what the person sees; link each answer. Do not: ask for a login to get help; put the address only at the end; repeat the sales FAQ; use `<details>`. Commit `feat(cases): support page`.

### Task 9: README, snapshots and checks

- [ ] **Step 1:** `README.md:73`: "182: seventeen rules and 165 design cases". Leave the version words.
- [ ] **Step 2:** Clean build, then `npm test`, `npm run check:contrast`, `npm run build`, `npm run build-storybook`, `npm run test:interactions`, `npm run test:visual`. Add snapshots for new stories only. Expected: no released snapshot changes.
- [ ] **Step 3:** Record anything that changed from the spec in the spec. Commit `docs(site-sections): batch 5 changes`.

### Task 10: Draft PR and review page

- [ ] Push and open a draft PR. Publish a private review page: each part change and option in light and dark at 1440 and 375, the "use when" lines, rule text before and after, and numbered calls with my picks. Wait for the owner.

### Task 11: Release, after the owner's yes only

- [ ] Apply the owner's answers, bump to 2.43.0, `CHANGELOG.md`, README version lines, clean build, merge. CI publishes. Clean up.
