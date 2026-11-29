'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from '../../components/titleBar';
import SegmentedControl from '../../components/segmentedControl';
import SettingsSection from '../../components/settingsSection';
import LineChart from '../../components/lineChart';
import { formatCount } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';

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
