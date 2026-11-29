# Breakdown of a total

A page shows how a total splits into parts, such as responses by model or comments by project.

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Say the total and its range above the list: '1,240 responses this week.'
- Sort by the main number, largest first, in both options.
- In the bars, use one `Progress` for each part, with `max` the total and the value text as the share and the exact count: '42%, 1,240 responses'. Put them in a `List`.
- Set `warnAt` above 1 on a bar that shows a share. A share is not a limit, so it never turns to a warning.
- Show the largest seven parts and fold the rest into 'Other', so the list is never longer than eight rows.
- In the table, give a `TableContainer` an `aria-label` and a `minWidth`, mark the sorted column with `sort`, and right-align the numbers.
- Show the exact number in a table, a share column from `formatPercent` and a cost from `formatMoney`. A cost under a cent reads '< $0.01'.
- End the table with a Total row.

## Don't

- Do not use a donut or a stacked bar. Color carries nothing here, so no legend is needed.
- Do not give each part its own color.
- Do not show a part with no name, or a share with no count.
- Do not list more than eight bars. Use the table.
- Do not show a share of 0 for a part that has data. A small share reads '< 1%'.

## Option: Ranked bars

Use when: There are up to about eight parts of one total, and the person reads them in order.

Uses: `Center`, `Heading`, `List`, `Paragraph`, `Progress`, `Stack`, `formatCount`, `formatPercent`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Progress from 'oneslash-design-system/components/progress';
import List from 'oneslash-design-system/components/list';
import { formatCount, formatPercent } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: Table with a share column

Use when: There are more parts, or the parts are compared on two numbers, such as responses and cost.

Uses: `Center`, `Heading`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `formatCount`, `formatMoney`, `formatPercent`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatCount, formatMoney, formatPercent } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A real app counts these on the server.
const models = [
  { name: 'Atlas Large', responses: 5120, cost: 61.4 },
  { name: 'Atlas Medium', responses: 3010, cost: 18.06 },
  { name: 'Birch 4', responses: 1680, cost: 12.3 },
  { name: 'Birch 4 Mini', responses: 960, cost: 1.92 },
  { name: 'Cedar Pro', responses: 620, cost: 4.65 },
  { name: 'Cedar Lite', responses: 410, cost: 0.41 },
  { name: 'Delta 2', responses: 280, cost: 0.84 },
  { name: 'Delta 1', responses: 170, cost: 0.17 },
  { name: 'Elm', responses: 90, cost: 0.004 },
  { name: 'Fern', responses: 60, cost: 0 },
];

// Largest first: the table is sorted by its main number.
const rows = [...models].sort((a, b) => b.responses - a.responses);
const total = rows.reduce((sum, m) => sum + m.responses, 0);
const totalCost = rows.reduce((sum, m) => sum + m.cost, 0);

export default function BreakdownListTable() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={2} size="h6">Responses and cost by model</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">This month, largest first.</Paragraph>
        </Stack>
        {/* A named table sits in a region that scrolls sideways by itself, so the page never does. */}
        <TableContainer aria-label="Responses and cost by model" minWidth="520px">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Model</TableHeaderCell>
              <TableHeaderCell align="right" width="120px" sort="descending">Responses</TableHeaderCell>
              <TableHeaderCell align="right" width="90px">Share</TableHeaderCell>
              <TableHeaderCell align="right" width="110px">Cost</TableHeaderCell>
            </TableRow>
          </TableHeader>
          {rows.map((m) => (
            <TableRow key={m.name}>
              <TableCell>{m.name}</TableCell>
              <TableCell align="right" width="120px">{formatCount(m.responses)}</TableCell>
              <TableCell align="right" width="90px">{formatPercent(m.responses / total)}</TableCell>
              <TableCell align="right" width="110px">{formatMoney(m.cost)}</TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell align="right" width="120px">{formatCount(total)}</TableCell>
            <TableCell align="right" width="90px">{formatPercent(1)}</TableCell>
            <TableCell align="right" width="110px">{formatMoney(totalCost)}</TableCell>
          </TableRow>
        </TableContainer>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `List` of rows with a `Gauge` or a `ProgressView(value:total:)`, or a `Table` for the table. On Android use a `LazyColumn` of rows with a `LinearProgressIndicator`.
