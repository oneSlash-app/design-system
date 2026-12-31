'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from '../../components/titleBar';
import SegmentedControl from '../../components/segmentedControl';
import SettingsSection from '../../components/settingsSection';
import BarChart from '../../components/barChart';
import { formatCount } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';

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
const month = [...Array.from({ length: 23 }, (_, i) => 28 + Math.round(i * 0.8) + ((i * 7) % 5) * 3), ...week];
// The quarter is counted by week: 13 weeks, the last from Nov 10 to Nov 16.
const quarter = [236, 251, 228, 262, 270, 249, 281, 290, 276, 302, 311, 334, 367];

const data: Record<Range, Point[]> = {
  week: week.map((value, i) => ({ label: day(6 - i), value })),
  month: month.map((value, i) => ({ label: day(29 - i), value })),
  quarter: quarter.map((value, i) => ({ label: day(6 + (12 - i) * 7), value })),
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
  const when = (p: Point) => (range === 'quarter' ? `in the week of ${p.label}` : `on ${p.label}`);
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
            title={range === 'quarter' ? 'Comments per week' : 'Comments per day'}
            summary={summary(points, range)}
            labels={points.map((p) => p.label)}
            series={split(points) as [Series, Series, Series, Series]}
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
