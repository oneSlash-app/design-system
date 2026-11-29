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

// The summary says what changed, written from the same data the chart draws.
function summary(points: Point[], range: Range) {
  const first = points[0];
  const last = points[points.length - 1];
  const when = (p: Point) => (range === 'quarter' ? `in the week of ${p.label}` : `on ${p.label}`);
  const a = first.value ?? 0;
  const b = last.value ?? 0;
  const move = b > a ? 'rose' : b < a ? 'fell' : 'stayed';
  return move === 'stayed'
    ? `Comments stayed at ${formatCount(a)} from ${first.label} to ${last.label}.`
    : `Comments ${move} from ${formatCount(a)} ${when(first)} to ${formatCount(b)} ${when(last)}.`;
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
  const total = points.reduce((sum, p) => sum + (p.value ?? 0), 0);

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
          description={`${formatCount(total)} comments from ${points[0].label} to Nov 16, 2026`}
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
          />
        </SettingsSection>
      </Stack>
    </Center>
  );
}
