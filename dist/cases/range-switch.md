# Range switch

A person changes the time range of the numbers or a list on the same page, such as Week, Month or Quarter.

For: a marketing site, an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Use `SegmentedControl` with `size="small"` and `aria-label="Range"`: 'Week', 'Month', 'Quarter'.
- Put it beside the heading of the numbers or list it changes, with `width="fit"` so it is as wide as its options.
- Keep one option on at all times. Start on 'Week', the newest numbers, unless the page is about a longer period.
- Change the numbers in place and keep the page, the heading and the scroll position.
- Move between options with the arrow keys. They select as they move.

## Don't

- Do not use tabs. Tabs switch panels, and this changes one value on the same page.
- Do not use more than four options. Use a menu, as the case 'Filter menu' says.
- Do not let the person turn every option off.
- Do not hide a range of three choices behind a menu.

## Example: Segmented control

Uses: `Center`, `Cluster`, `Grid`, `Heading`, `SegmentedControl`, `Stack`, `StatTile`

```tsx
'use client';
import { useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import StatTile from 'oneslash-design-system/components/statTile';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import { Center, Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

// A real app counts these on the server.
const ranges: { value: string; label: string; period: 'week' | 'month' | 'quarter'; comments: number[]; done: number[]; people: number[] }[] = [
  { value: 'week', label: 'Week', period: 'week', comments: [18, 15], done: [11, 12], people: [7, 7] },
  { value: 'month', label: 'Month', period: 'month', comments: [64, 52], done: [40, 41], people: [12, 10] },
  { value: 'quarter', label: 'Quarter', period: 'quarter', comments: [171, 160], done: [118, 109], people: [19, 21] },
];

export default function RangeSwitchSegmented() {
  const [range, setRange] = useState('week');
  const current = ranges.find((r) => r.value === range) ?? ranges[0];

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Overview</Heading>
          <SegmentedControl
            size="small"
            width="fit"
            aria-label="Range"
            options={ranges.map(({ value, label }) => ({ value, label }))}
            value={range}
            onChange={setRange}
          />
        </Cluster>
        {/* The numbers change with the range. This page stays the same. */}
        <Grid compact columns={3}>
          <StatTile label="New comments" value={current.comments[0]} previous={current.comments[1]} period={current.period} />
          <StatTile label="Marked done" value={current.done[0]} previous={current.done[1]} period={current.period} />
          <StatTile label="People engaged" value={current.people[0]} previous={current.people[1]} period={current.period} />
        </Grid>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `Picker` with the `.segmented` style, and on Android a `SingleChoiceSegmentedButtonRow`.
