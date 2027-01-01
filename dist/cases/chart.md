# Chart

A dashboard shows how a count moved over its range, day by day or week by week.

For: an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'. The axis shows a number from 10,000 up in its short form, and the readout and the table show it exact.
- Put the chart in a `SettingsSection` under the stat row, and count it over the dashboard's one range, as the case 'Range switch' says. Name the range in the section's title: 'Comments this week'.
- Use `BarChart` for one count per day or week, and `LineChart` for one or two trends. Give `BarChart` `series` for stacked bars.
- Write the `summary` as one sentence that says what changed, from the same data: 'Comments rose from 40 on Nov 10 to 72 on Nov 16.'
- Pass the `unit` the chart counts, such as 'comments', so the readout says '58 comments'.
- Count by week when the range is long, and pass `labelHeader` 'Week of' for the table.
- Keep one unit per chart. Two series share it, such as 'opened' and 'done' threads.
- Pass `loading` while the range changes, so the plot holds its place. Pass `null` for a day with no data: it draws nothing and reads 'No data'.
- Keep 'Show Table' under every chart, so the exact values are one press away.
- Pass `emptyText` in the person's words when the range has no data at all, such as 'No comments this week'. Keep the section.
- Show a chart that could not load as the case 'Load failure' says: an inline error `Alert` 'Could not load comments' with 'Try Again' in its place. Keep the rest of the dashboard.
- Write the summary from the days with data. Leave out a day with no data, and never read it as 0.
- Keep the sources in the same order in every bar and in the list.
- Keep stacked bars to 14 or fewer. Count a month by week, not by day.
- With more than four sources, show the three largest and add the rest as 'Other'.
- For stacked bars, write the summary with the change in the total and the largest source.
- If only the totals by source matter, use the case 'Breakdown of a total'.

## Don't

- Do not draw a pie, a donut or a grouped bar. Stack bars only for the option 'Stacked bars'.
- Do not put two units or two y scales in one chart.
- Do not add a third line. Split it into a second chart.
- Do not print a value on every bar. The readout and the table give each one.
- Do not use color to mean good or bad. More is not good or bad by itself.
- Do not draw a chart for one number. Use a `StatTile`, as the case 'Stat row' says.

## Option: Bars

Use when: One count per day or week over the range, such as comments per day.

Uses: `BarChart`, `Center`, `SegmentedControl`, `SettingsSection`, `Stack`, `TitleBar`, `formatCount`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from 'oneslash-design-system/components/titleBar';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import BarChart from 'oneslash-design-system/components/barChart';
import { formatCount } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

type Range = 'week' | 'month' | 'quarter';
type Point = { label: string; value: number | null };

const ranges = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// 'Nov 14' for the day `back` days before Nov 16, 2026. Written from UTC, so the server and the browser agree.
function day(back: number) {
  const d = new Date(Date.UTC(2026, 10, 16 - back));
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

// A real app counts these on the server. The last seven days are the week.
const week = [40, 46, 38, 52, 58, 61, 72];
const month = [...Array.from({ length: 23 }, (_, i) => 28 + Math.round(i * 0.8) + ((i * 7) % 5) * 3), ...week];
// The quarter is counted by week: 13 weeks, the last from Nov 10 to Nov 16.
const quarter = [236, 251, 228, 262, 270, 249, 281, 290, 276, 302, 311, 334, 367];

const data: Record<Range, Point[]> = {
  week: week.map((value, i) => ({ label: day(6 - i), value })),
  month: month.map((value, i) => ({ label: day(29 - i), value })),
  quarter: quarter.map((value, i) => ({ label: day(6 + (12 - i) * 7), value })),
};

const noun: Record<Range, string> = { week: 'this week', month: 'this month', quarter: 'this quarter' };

// The summary says what changed, written from the same data the chart draws. A day with no data (null)
// is left out, never read as 0: the summary runs from the first day with data to the last.
function summary(points: Point[], range: Range) {
  const known = points.filter((p): p is { label: string; value: number } => p.value !== null);
  if (known.length === 0) return `No comments were counted ${noun[range]}.`;
  const first = known[0];
  const last = known[known.length - 1];
  const when = (p: Point) => (range === 'quarter' ? `in the week of ${p.label}` : `on ${p.label}`);
  if (known.length === 1) return `Comments were counted only ${when(first)}: ${formatCount(first.value)}.`;
  const move = last.value > first.value ? 'rose' : last.value < first.value ? 'fell' : 'stayed';
  return move === 'stayed'
    ? `Comments stayed at ${formatCount(first.value)} from ${first.label} to ${last.label}.`
    : `Comments ${move} from ${formatCount(first.value)} ${when(first)} to ${formatCount(last.value)} ${when(last)}.`;
}

export default function ChartBars() {
  const [range, setRange] = useState<Range>('week');
  // The numbers load again when the range changes.
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  function changeRange(next: string) {
    clearTimeout(timer.current);
    setRange(next as Range);
    setLoading(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => setLoading(false), 600);
  }

  const points = data[range];
  // The total adds the days with data, and says so when a day has none.
  const total = points.reduce((sum, p) => sum + (p.value ?? 0), 0);
  const gap = points.some((p) => p.value === null);

  return (
    <Center width="page">
      <Stack gap="xlarge">
        {/* The dashboard's one range drives the chart too. Below md the switch takes its own line under the title. */}
        <TitleBar
          title="Dashboard"
          actionsBelow
          actions={<SegmentedControl size="small" width="fit" aria-label="Range" options={ranges} value={range} onChange={changeRange} />}
        />
        <SettingsSection
          title={`Comments ${noun[range]}`}
          description={`${formatCount(total)} comments ${gap ? 'on the days with data ' : ''}from ${points[0].label} to Nov 16, 2026`}
          id="chart-bars-comments"
        >
          <BarChart
            id="chart-bars-per-day"
            title={range === 'quarter' ? 'Comments per week' : 'Comments per day'}
            summary={summary(points, range)}
            data={points}
            unit="comments"
            labelHeader={range === 'quarter' ? 'Week of' : 'Date'}
            loading={loading}
            emptyText={`No comments ${noun[range]}`}
          />
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Option: Lines

Use when: A trend over the range, one or two series in the same unit, such as threads opened and done.

Uses: `Center`, `LineChart`, `SegmentedControl`, `SettingsSection`, `Stack`, `TitleBar`, `formatCount`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from 'oneslash-design-system/components/titleBar';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import LineChart from 'oneslash-design-system/components/lineChart';
import { formatCount } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

type Range = 'week' | 'month' | 'quarter';
type Counts = { labels: string[]; opened: number[]; done: number[] };

const ranges = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// 'Nov 14' for the day `back` days before Nov 16, 2026. Written from UTC, so the server and the browser agree.
function day(back: number) {
  const d = new Date(Date.UTC(2026, 10, 16 - back));
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

// A real app counts these on the server. Both lines count threads, so they share one unit and one scale.
const openedMonth = Array.from({ length: 30 }, (_, i) => 18 + Math.round(i * 0.9) + ((i * 5) % 7));
const doneMonth = Array.from({ length: 30 }, (_, i) => 12 + Math.round(i * 0.8) + ((i * 3) % 5));

const data: Record<Range, Counts> = {
  week: { labels: Array.from({ length: 7 }, (_, i) => day(6 - i)), opened: openedMonth.slice(23), done: doneMonth.slice(23) },
  month: { labels: Array.from({ length: 30 }, (_, i) => day(29 - i)), opened: openedMonth, done: doneMonth },
  // The quarter is counted by week: 13 weeks, the last from Nov 10 to Nov 16.
  quarter: {
    labels: Array.from({ length: 13 }, (_, i) => day(6 + (12 - i) * 7)),
    opened: [150, 162, 158, 171, 166, 180, 177, 189, 196, 204, 199, 221, 238],
    done: [131, 140, 149, 152, 160, 158, 169, 171, 180, 186, 192, 201, 214],
  },
};

const noun: Record<Range, string> = { week: 'this week', month: 'this month', quarter: 'this quarter' };

// The summary says what changed, written from the same data the chart draws.
function summary({ labels, opened, done }: Counts, range: Range) {
  const when = (i: number) => (range === 'quarter' ? `in the week of ${labels[i]}` : `on ${labels[i]}`);
  const last = labels.length - 1;
  const move = (list: number[]) => (list[last] > list[0] ? 'rose' : list[last] < list[0] ? 'fell' : 'stayed');
  return `Threads opened ${move(opened)} from ${formatCount(opened[0])} ${when(0)} to ${formatCount(opened[last])} ${when(last)}, and threads done ${move(done)} from ${formatCount(done[0])} to ${formatCount(done[last])}.`;
}

export default function ChartLines() {
  // A trend needs more than a few points, so this chart opens on the month.
  const [range, setRange] = useState<Range>('month');
  // The numbers load again when the range changes.
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  function changeRange(next: string) {
    clearTimeout(timer.current);
    setRange(next as Range);
    setLoading(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => setLoading(false), 600);
  }

  const counts = data[range];

  return (
    <Center width="page">
      <Stack gap="xlarge">
        {/* The dashboard's one range drives the chart too. Below md the switch takes its own line under the title. */}
        <TitleBar
          title="Dashboard"
          actionsBelow
          actions={<SegmentedControl size="small" width="fit" aria-label="Range" options={ranges} value={range} onChange={changeRange} />}
        />
        <SettingsSection
          title={`Threads ${noun[range]}`}
          description={`Opened and marked done, ${range === 'quarter' ? 'per week' : 'per day'}, from ${counts.labels[0]} to Nov 16, 2026`}
          id="chart-lines-threads"
        >
          {/* Two series in one unit. A third would go in a chart of its own. */}
          <LineChart
            id="chart-lines-opened-done"
            title={`Opened and done ${noun[range]}`}
            summary={summary(counts, range)}
            labels={counts.labels}
            series={[
              { name: 'opened', values: counts.opened },
              { name: 'done', values: counts.done },
            ]}
            unit="threads"
            labelHeader={range === 'quarter' ? 'Week of' : 'Date'}
            loading={loading}
            emptyText={`No threads opened or done ${noun[range]}`}
          />
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Option: Stacked bars

Use when: One count per day or week splits into two to four fixed sources, and both the total and the mix matter.

Uses: `BarChart`, `Center`, `SegmentedControl`, `SettingsSection`, `Stack`, `TitleBar`, `formatCount`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from 'oneslash-design-system/components/titleBar';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import BarChart from 'oneslash-design-system/components/barChart';
import { formatCount } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

type Range = 'week' | 'month' | 'quarter';
type Point = { label: string; value: number | null };
type Series = { name: string; values: (number | null)[] };

const ranges = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// 'Nov 14' for the day `back` days before Nov 16, 2026. Written from UTC, so the server and the browser agree.
function day(back: number) {
  const d = new Date(Date.UTC(2026, 10, 16 - back));
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

// A real app counts these on the server. The last seven days are the week.
const week = [40, 46, 38, 52, 58, 61, 72];
// Past a week the bars count by week: 30 daily bars are too thin on a phone to tell the sources apart.
// The quarter is 13 weeks, the last from Nov 10 to Nov 16, and the month is its last four.
const quarter = [236, 251, 228, 262, 270, 249, 281, 290, 276, 302, 311, 334, 367];

const weeks: Point[] = quarter.map((value, i) => ({ label: day(6 + (12 - i) * 7), value }));

const data: Record<Range, Point[]> = {
  week: week.map((value, i) => ({ label: day(6 - i), value })),
  month: weeks.slice(-4),
  quarter: weeks,
};

// A real app counts each platform on the server. Here each day's count is split four ways, and GitHub
// takes what is left, so the four add up to the day.
const platforms = [
  { name: 'Figma', share: 0.45 },
  { name: 'Jira', share: 0.28 },
  { name: 'Notion', share: 0.17 },
  { name: 'GitHub', share: 0 },
];

function split(points: Point[]) {
  const rows = points.map((p) => {
    if (p.value === null) return platforms.map(() => null);
    const counts = platforms.slice(0, -1).map((s) => Math.round(p.value! * s.share));
    return [...counts, p.value - counts.reduce((sum, n) => sum + n, 0)];
  });
  return platforms.map((s, k) => ({ name: s.name, values: rows.map((r) => r[k]) }));
}

const noun: Record<Range, string> = { week: 'this week', month: 'this month', quarter: 'this quarter' };

// The summary says what changed, written from the same data the chart draws. A day with no data (null)
// is left out, never read as 0: the summary runs from the first day with data to the last.
function summary(points: Point[], range: Range) {
  const sources = split(points).map((s) => ({ name: s.name, total: s.values.reduce<number>((sum, v) => sum + (v ?? 0), 0) }));
  const largest = sources.reduce((a, b) => (b.total > a.total ? b : a));
  const known = points.filter((p): p is { label: string; value: number } => p.value !== null);
  if (known.length === 0) return `No comments were counted ${noun[range]}.`;
  const first = known[0];
  const last = known[known.length - 1];
  const when = (p: Point) => (range !== 'week' ? `in the week of ${p.label}` : `on ${p.label}`);
  const most = `${largest.name} had the most.`;
  if (known.length === 1) return `Comments were counted only ${when(first)}: ${formatCount(first.value)}. ${most}`;
  const move = last.value > first.value ? 'rose' : last.value < first.value ? 'fell' : 'stayed';
  return move === 'stayed'
    ? `Comments stayed at ${formatCount(first.value)} from ${first.label} to ${last.label}. ${most}`
    : `Comments ${move} from ${formatCount(first.value)} ${when(first)} to ${formatCount(last.value)} ${when(last)}. ${most}`;
}

export default function ChartStacked() {
  const [range, setRange] = useState<Range>('week');
  // The numbers load again when the range changes.
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  function changeRange(next: string) {
    clearTimeout(timer.current);
    setRange(next as Range);
    setLoading(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => setLoading(false), 600);
  }

  const points = data[range];
  // The total adds the days with data, and says so when a day has none.
  const total = points.reduce((sum, p) => sum + (p.value ?? 0), 0);
  const gap = points.some((p) => p.value === null);

  return (
    <Center width="page">
      <Stack gap="xlarge">
        {/* The dashboard's one range drives the chart too. Below md the switch takes its own line under the title. */}
        <TitleBar
          title="Dashboard"
          actionsBelow
          actions={<SegmentedControl size="small" width="fit" aria-label="Range" options={ranges} value={range} onChange={changeRange} />}
        />
        <SettingsSection
          title={`Comments ${noun[range]}`}
          description={`${formatCount(total)} comments ${gap ? 'on the days with data ' : ''}from ${points[0].label} to Nov 16, 2026`}
          id="chart-stacked-comments"
        >
          <BarChart
            id="chart-stacked-per-day"
            title={range !== 'week' ? 'Comments per week' : 'Comments per day'}
            summary={summary(points, range)}
            labels={points.map((p) => p.label)}
            series={split(points) as [Series, Series, Series, Series]}
            unit="comments"
            labelHeader={range !== 'week' ? 'Week of' : 'Date'}
            loading={loading}
            emptyText={`No comments ${noun[range]}`}
          />
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use Swift Charts: `BarMark` or `LineMark`, a dashed `lineStyle` for the second series, an `accessibilityLabel` and `accessibilityValue` per mark, and an audio graph through `AXChartDescriptor`. On Android, which has no system chart, draw on a `Canvas` with `semantics` per point, or show the table.
