'use client';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Progress from '../../components/progress';
import List from '../../components/list';
import { formatCount, formatPercent } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';

// A real app counts these on the server.
const models = [
  { name: 'Atlas Large', count: 512 },
  { name: 'Atlas Medium', count: 301 },
  { name: 'Birch 4', count: 168 },
  { name: 'Birch 4 Mini', count: 96 },
  { name: 'Cedar Pro', count: 62 },
  { name: 'Cedar Lite', count: 41 },
  { name: 'Delta 2', count: 28 },
  { name: 'Delta 1', count: 17 },
  { name: 'Elm', count: 9 },
  { name: 'Fern', count: 6 },
];

// The largest seven are listed and the rest fold into 'Other', so the list is never longer than eight rows.
const sorted = [...models].sort((a, b) => b.count - a.count);
const total = sorted.reduce((sum, m) => sum + m.count, 0);
const rest = sorted.slice(7).reduce((sum, m) => sum + m.count, 0);
const parts = [...sorted.slice(0, 7), ...(rest > 0 ? [{ name: 'Other', count: rest }] : [])];

export default function BreakdownListBars() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={2} size="h6">Responses by model</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">{formatCount(total)} responses this week.</Paragraph>
        </Stack>
        <List
          size="body2"
          items={parts.map((p) => (
            // `max` is the total, so each bar is the part's share. A share is not a limit, so it never turns to a warning.
            <Progress
              key={p.name}
              label={p.name}
              value={p.count}
              max={total}
              warnAt={1.01}
              valueText={`${formatPercent(p.count / total)}, ${formatCount(p.count)} responses`}
            />
          ))}
        />
      </Stack>
    </Center>
  );
}
