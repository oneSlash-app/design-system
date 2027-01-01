# Stacked bars: a third option in the `chart` case

Status: waiting for approval. Nothing is built yet.

## Why

Two screens stack one count by source, and ODS can draw neither:

- Commentify's dashboard: comments per day by platform (Figma, Jira, Notion, GitHub).
- Scindo's admin page: cost per day by provider.

## Goals and limits

- Show the total and the mix in one chart.
- Readable on a phone, in light and dark, in all four brand themes, and without color.
- Existing `BarChart` use does not change.
- Not in scope: grouped bars, 100% bars, pie, donut, stacked areas, moving Commentify or Scindo over, the docs site, the claude.ai design system.

## Approaches

**Case**

- **Third option in `chart` (picked).** Both the total and the mix show over time. The case's ban on stacked bars has to change.
- **Keep the ban, use `breakdown-list`.** Nothing to build, but the change over days is lost.

**Part**

- **`BarChart` takes several series (picked).** One part, one set of axis and keyboard code. It gets two ways to pass data.
- **New `StackedBarChart`.** Simpler props each, but it copies the axis, label and keyboard code.

## The case

Option `stacked`, title "Stacked bars".

**Use when:** one count per day or week splits into two to four fixed sources, and both the total and the mix matter.

Rules to add:

- Keep the sources in the same order in every bar and in the list.
- With more than four sources, show the three largest and add the rest as "Other".
- Write the summary with the change in the total and the largest source.
- If only the totals by source matter, use the case "Breakdown of a total".

Rules to change:

- "Do not draw a pie, a donut, or a stacked or grouped bar" becomes "Do not draw a pie, a donut or a grouped bar. Stack bars only for the option 'Stacked bars'."
- "Do not add a third series. Split it into a second chart." applies to lines only.

The example `cases/chart/stacked.tsx` is comments per day by platform, with the same Week, Month and Quarter switch as `bars.tsx`. `notBuiltYet` and `seenIn` name the two screens above.

## The part

`BarChart` accepts either today's `data`, or `labels` with `series`, shaped as in `LineChart`:

```tsx
<BarChart
  title="Comments per day"
  summary="Comments rose from 40 on Nov 10 to 72 on Nov 16. Figma had the most."
  labels={['Nov 10', 'Nov 11']}
  series={[
    { name: 'Figma', values: [22, 25] },
    { name: 'Jira', values: [18, 21] },
  ]}
  unit="comments"
/>
```

`series` holds two to four entries. The type enforces it.

**Looks.** Shade and pattern, so no source depends on color. No new tokens. The first series sits at the bottom.

| Series | Fill |
|---|---|
| 1 | solid `primary.main` |
| 2 | diagonal stripes in `primary.main` |
| 3 | dots in `primary.main` |
| 4 | empty, with a 2px `primary.main` outline |

A thin gap in the surface color separates segments. Changed while planning: the approved table used solid `text.secondary` for series 2, but it is too close to `primary.main` (contrast on white 7.3 and 9.3 in the wine theme) and both become one color in forced colors.

**List under the chart.** Top to bottom in the order the bars stack. Each row has the fill's swatch, the source name and its total for the range. A last row gives the overall total. This is the only legend.

**Readout.** "Nov 14: 58 comments. Figma 30, Jira 18, Notion 6, GitHub 4." Left, Right, Home and End move between days, as today. No numbers on the bars.

**Table.** Date, one column per source, then Total.

**Missing data.** If any source has no value for a day, that day draws no bar, because a partial bar would read as a lower total. The readout and table give the known values and "No data" for the rest, with no total. Range totals then say "on the days with data".

**Small values.** Segments keep true proportions, so a very small one can be hard to see. The readout and table give it.

**Forced colors.** Fills, stripes and outline use `CanvasText`.

## Native

Text only, as for the other options. Apple: Swift Charts `BarMark`, one style per source, with the same list under it. Android: draw on a `Canvas` with `semantics` per day, or show the table. The `BarChart` note in `native/mapping.js` says so.

## Done when

- `npm test`, `npm run check:contrast` and `npm run build` pass, with `dist/` and `native/` committed.
- Tests cover the readout, the table, missing data and the range totals.
- A story and the case example exist, and `test:interactions` and `test:visual` pass.
- Each series fill is at least 3:1 against the surface in every theme, checked by the contrast script.
- Existing `bars` snapshots are unchanged.
- You have reviewed it in light and dark.

Version 2.48.0. Merging the version change publishes it, so it waits for your review.

## My calls, for you to check

- Four sources at most.
- The patterns, in place of each platform's own color.
- No bar for a day with missing data.
- The list sits under the chart, where `LineChart` puts its legend above.

## Left to the builder

The stripe spacing, the gap width and how the two prop shapes are typed.

## Change in 2.48.1: a month counts by week

A month of daily stacked bars draws about 7px per bar on a 375px phone, too thin to tell stripes from dots. Approaches considered:

1. Count the month by week (picked). Four wide bars on every screen. Only the case example and one rule change. The stacked Month loses daily detail; Week still shows days.
2. Keep days and scroll sideways. Bars stay readable, but only half the month shows at once.
3. Keep days and turn the chart on its side on phones. No day is lost, but the chart is about 600px tall and `BarChart` needs a second layout.

The rule: keep stacked bars to 14 or fewer, and count a month by week. A quarter's 13 weeks fit. The month is the last four weeks of the quarter. `BarChart` does not enforce the limit.
