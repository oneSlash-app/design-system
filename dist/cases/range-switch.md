# Range switch

A person changes the time range of a chart or a list on the same page, such as Week, Month or Quarter.

**Not built yet:** Commentify and Scindo on the web both build this as tabs: `TabsContainer` with a `Tab` for each range. They look the same, but a screen reader hears tabs with no panels.

## Do

- Use `SegmentedControl` with `size="small"` and `aria-label="Range"`: 'Week', 'Month', 'Quarter'.
- Put it beside the heading of the chart or list it changes, with `width="fit"` so it is as wide as its options.
- Keep one option on at all times. Start on the shortest range.
- Change the numbers in place and keep the page, the heading and the scroll position.
- Move between options with the arrow keys. They select as they move.

## Don't

- Do not use tabs. Tabs switch panels, and this changes one value on the same page.
- Do not use more than four options. Use a `Select` instead.
- Do not let the person turn every option off.
- Do not hide a range of three choices behind a menu.

## Example: Segmented control

Uses: `Center`, `Cluster`, `Heading`, `Paragraph`, `SegmentedControl`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app counts these on the server.
const ranges = [
  { value: 'week', label: 'Week', count: 18 },
  { value: 'month', label: 'Month', count: 64 },
  { value: 'quarter', label: 'Quarter', count: 171 },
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
        {/* The chart or list below changes with the range. This page stays the same. */}
        <Paragraph size="body2" measure="none">{current.count} comments this {current.label.toLowerCase()}.</Paragraph>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `Picker` with the `.segmented` style, and on Android a `SingleChoiceSegmentedButtonRow`.

Seen in: Commentify, Scindo.
