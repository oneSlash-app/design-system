# Stacked Bars Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "Stacked bars" option to the `chart` case, drawn by `BarChart` with two to four series.

**Architecture:** The sums and the readout text are pure helpers in `internal/chart.ts`. `BarChart` takes a second prop shape and keeps its single-series markup as it is. `ChartFrame` gets one `footer` slot for the list under the plot.

**Tech Stack:** React, TypeScript, Tailwind, `node:test`, Playwright, Storybook.

**Spec:** `docs/superpowers/specs/2026-12-31-stacked-bars-design.md`

## Global Constraints

- Two to four series. The type enforces it.
- Series fills, bottom first: solid, diagonal stripes, dots, outline. All `primary.main`. No new tokens.
- Forced colors: all four use `CanvasText`.
- A day with any series missing draws no bar.
- No numbers on bars. The list under the plot is the only legend.
- Existing single-series markup, tests and `bars` snapshots do not change.
- Version `2.48.0`. Case text uses plain words, short sentences and no em dashes.
- Do not edit `dist/` or `native/` by hand. Run `npm run build` and commit the result.
- Do not merge, publish or tag. The owner reviews light and dark first.
- Branch `feat/stacked-bars` from a freshly fetched `origin/main`. The spec and this plan go in the first commit.

## Review Focus

1. Every day is missing some series: not empty, no bars, list says "No data", table still gives the known values. (Task 1)
2. A `values` array shorter than `labels`: the rest reads as missing, never 0. (Task 1)
3. A series named "Total", or two with the same name: the table still shows every column. (Task 2)
4. A negative value, such as a cost credit: it draws no segment and stays in the totals. (Task 1)
5. Four long source names at 375px: the list wraps and the page does not scroll sideways. (Task 2)

---

### Task 1: Sums, readout and contrast

**Files:**
- Modify: `internal/chart.ts`, `scripts/tokens/contrast-pairs.js` (`checkOnlyPairs`)
- Test: `scripts/chart.test.js`, `scripts/check-contrast.test.js`

**Interfaces, produces:**

```ts
export interface StackDay {
  /** One per series; null when missing or not a finite number */
  values: (number | null)[];
  /** The true sum, or null when any series is missing */
  total: number | null;
  /** The sum of the positive values, or 0 when total is null. The bar's height. */
  height: number;
}
export interface Stack {
  days: StackDay[];          // length n
  totals: (number | null)[]; // per series, over complete days only
  total: number | null;      // over complete days only
  gaps: boolean;             // some day is not complete
}
export function stackDays(n: number, series: { values: (number | null)[] }[]): Stack;
export function stackReadout(label: string, parts: { name: string; value: number | null }[], format?: ChartFormat, unit?: string): string;
```

- [ ] **Step 1: Write the failing tests** in `scripts/chart.test.js`, adding `stackDays, stackReadout` to the require.

```js
test('stackDays sums complete days only', () => {
  const s = stackDays(3, [{ values: [30, 5, -2] }, { values: [18, null, 6] }]);
  assert.deepEqual(s.days.map((d) => d.total), [48, null, 4]);
  assert.deepEqual(s.days.map((d) => d.height), [48, 0, 6]);
  assert.deepEqual(s.totals, [28, 24]);
  assert.equal(s.total, 52);
  assert.equal(s.gaps, true);
});

test('stackDays reads a short array as missing, and no complete day as no total', () => {
  const s = stackDays(2, [{ values: [1] }, { values: [NaN, 2] }]);
  assert.deepEqual(s.days.map((d) => d.values), [[1, null], [null, 2]]);
  assert.deepEqual(s.totals, [null, null]);
  assert.equal(s.total, null);
});

test('stackReadout gives the total and then each source', () => {
  const parts = [{ name: 'Figma', value: 30 }, { name: 'Jira', value: 28 }];
  assert.equal(stackReadout('Nov 14', parts, 'count', 'comments'), 'Nov 14: 58 comments. Figma 30, Jira 28.');
  assert.equal(stackReadout('Nov 14', [parts[0], { name: 'Jira', value: null }], 'count', 'comments'), 'Nov 14: Figma 30, No data for Jira.');
  assert.equal(stackReadout('Nov 14', [{ name: 'Figma', value: null }, { name: 'Jira', value: null }]), 'Nov 14: No data');
  assert.equal(stackReadout('Nov 14', [{ name: 'OpenAI', value: 10 }, { name: 'Google', value: 8.4 }], 'money'), 'Nov 14: $18.40. OpenAI $10.00, Google $8.40.');
});
```

In `scripts/check-contrast.test.js`, add a test that `checkContrast(require('../designTokens.js')).report` holds a gated row with minimum 3 for `primary.main on background.accent200 (chart fill)` and the same for `accent300`, in every theme and in `light` and `dark`, and that `failures` is empty.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL, `stackDays is not a function`.
- [ ] **Step 3: Implement** the two helpers, and add the two pairs to `checkOnlyPairs` so they never move an increased-contrast token.
- [ ] **Step 4: Run** `npm test && npm run check:contrast`. Expected: all pass, 0 failed.
- [ ] **Step 5: Commit** `feat: sums and readout for stacked bars`.

### Task 2: `BarChart` with series

**Files:**
- Modify: `components/barChart.tsx`, `internal/chartFrame.tsx`, `stories/BarChart.stories.tsx`
- Test: `scripts/components.test.js`, `tests/interactions.spec.ts`

**Interfaces:**
- Consumes: `stackDays`, `stackReadout` from Task 1.
- Produces:

```ts
export interface BarSeries { name: string; values: (number | null)[] }
type Series = [BarSeries, BarSeries] | [BarSeries, BarSeries, BarSeries] | [BarSeries, BarSeries, BarSeries, BarSeries];
export type BarChartProps = BarChartBase & (
  | { data: BarChartPoint[]; labels?: never; series?: never }
  | { data?: never; labels: string[]; series: Series }
);
// ChartFrameProps gains:  footer?: React.ReactNode   // after the plot, before 'Show Table'
```

Markup the tests rely on: each segment has `data-series="<index>"`. The list is a `<ul aria-label="Sources">` with one `<li>` per series (swatch, name, total) and a last `<li>` for the overall total.

- Table columns: `[labelHeader, ...names, 'Total']`. Cells carry no unit. Key header cells by index, not by text.
- List: the last row reads "Total", or "Total on the days with data" when `gaps`. The overall total carries the unit; a null total reads "No data".
- List while loading shows names only. With `empty`, no list.
- Ticks come from the largest `height`.
- The active bar keeps its fills and gets `outline outline-2 outline-offset-1 outline-fg-primary` around the stack.
- Segments stack with `gap-0.5`; only the top one is `rounded-t`.
- Fills: solid is `bg-primary-main`. Stripes and dots are a `backgroundImage` in `currentColor` with `text-primary-main`. Outline is `border-2 border-primary-main`. Under `forced-colors`, set the color to `CanvasText` and keep the pattern (the solid needs `forced-color-adjust: none`).

- [ ] **Step 1: Write the failing tests** in `scripts/components.test.js`.

```js
const stackProps = {
  id: 'sources', title: 'Comments per day', summary: 'Figma had the most.', unit: 'comments',
  labels: ['Nov 10', 'Nov 11'],
  series: [{ name: 'Figma', values: [30, 20] }, { name: 'Jira', values: [10, null] }],
};

test('BarChart stacks two series and draws no bar for a day with one missing', () => {
  const out = html(h(load('barChart'), stackProps));
  assert.equal((out.match(/data-series="0"/g) || []).length, 1);
  assert.equal((out.match(/data-series="1"/g) || []).length, 1);
  assert.match(out, /aria-label="Sources"/);
  assert.match(out, /Total on the days with data/);
  assert.match(out, />40 comments</);
});
```

Add a second test in the same style as "BarChart table header names the labels" (swap `frame.default` to capture `table`): with names `['Total', 'Total']`, `columns` is `['Date', 'Total', 'Total', 'Total']` and row 2 is `['Nov 11', '20', 'No data', 'No data']`.

- [ ] **Step 2: Run** `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement** the props above.
- [ ] **Step 4: Run** `npm test`. Expected: PASS, including every existing BarChart test unchanged.
- [ ] **Step 5: Add stories** `Stacked` (four sources, one week), `StackedMissing` (one `null` day) and `StackedHighlighted` (ArrowLeft, as `Highlighted` does).
- [ ] **Step 6: Add browser tests** under `test.describe('BarChart')`: arrows on `components-barchart--stacked` read `stackReadout` text; "Show Table" column headers are Date, four names, Total; at 375px with four 30-character names, `scrollWidth <= 375`; with `forcedColors: 'active'`, the four fills are all visible and differ.
- [ ] **Step 7: Run** `npm run build-storybook && npm run test:interactions && npm run test:visual`. Update snapshots only for the three new stories (`npm run test:visual -- --update-snapshots -g Stacked`). Expected: no existing snapshot changes.
- [ ] **Step 8: Commit** `feat: BarChart stacks two to four series`.

### Task 3: The case option

**Files:**
- Create: `cases/chart/stacked.tsx`
- Modify: `cases/chart/case.js`, `native/mapping.js` (the `BarChart` notes), `tests/interactions.spec.ts` (add `chart-stacked` to the no-sideways-scroll list)

**Interfaces:**
- Consumes: `BarChart` with `labels` and `series`.

- [ ] **Step 1:** Add the option to `case.js`:

```js
{
  id: 'stacked',
  title: 'Stacked bars',
  useWhen: 'One count per day or week splits into two to four fixed sources, and both the total and the mix matter.',
  example: 'stacked.tsx',
},
```

- [ ] **Step 2:** Edit `do` and `dont`:
  - Add to `do`: "Keep the sources in the same order in every bar and in the list."
  - Add: "With more than four sources, show the three largest and add the rest as 'Other'."
  - Add: "For stacked bars, write the summary with the change in the total and the largest source."
  - Add: "If only the totals by source matter, use the case 'Breakdown of a total'."
  - Change "Use `BarChart` for one count per day or week, and `LineChart` for one or two trends." to add "Give `BarChart` `series` for stacked bars."
  - Replace the pie line with: "Do not draw a pie, a donut or a grouped bar. Stack bars only for the option 'Stacked bars'."
  - Replace the third series line with: "Do not add a third line. Split it into a second chart."
  - Add to `notBuiltYet`: Commentify stacks comments by platform and Scindo's admin stacks cost by provider, both with recharts and color alone.
- [ ] **Step 3:** Write `stacked.tsx` from `bars.tsx`: the same range switch, four series (Figma, Jira, Notion, GitHub) that sum to the `bars.tsx` numbers, and a summary that names the change in the total and the largest source.
- [ ] **Step 4:** Update the `BarChart` notes in `native/mapping.js`: Apple `BarMark` with one style per source and the same list under it; Android as today, with `semantics` per day.
- [ ] **Step 5: Run** `npm run build && npm test && npm run build-storybook && npm run test:interactions && npm run test:visual`. Expected: PASS; only `cases--chart-stacked` snapshots are new.
- [ ] **Step 6: Commit** `feat: chart case gets stacked bars`, with `dist/` and `native/`.

### Task 4: Release files and review

**Files:**
- Modify: `package.json`, `package-lock.json`, `CHANGELOG.md`, `README.md` (the "2.47.2 has" sentence)

- [ ] **Step 1:** Set the version to `2.48.0` with `npm version 2.48.0 --no-git-tag-version`. Add the changelog entry under Added.
- [ ] **Step 2: Run** `npm test && npm run check:contrast && npm run build && git status --short`. Expected: pass; commit any generated change.
- [ ] **Step 3: Commit** `chore: 2.48.0`, push, open the PR.
- [ ] **Step 4:** Give the owner the rule text, the option's "use when" line, and light and dark pictures of the new option. Stop here. Do not merge.
