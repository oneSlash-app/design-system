# Stat row

A page opens with the few numbers that say how things are going, counted over one range.

For: an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'. Use `StatTile`, which does.
- Put the tiles in `<Grid compact columns={4}>`: two across on a phone, up to four from md up.
- Give the row `from="lg"` inside an `AppShell`. From md the sidebar takes the room four tiles need.
- Use four tiles at most. A fifth number goes in a table.
- Make each tile count one thing, with its unit in the label or the `unit` prop: 'New comments', 'Responses'.
- Count every tile over the same range, and say the range in the heading above the row: 'This week'.
- Pass `previous` and `period` to get the change line, such as 'Up 12% from last week'. Leave `previous` out when there is nothing to compare with.
- Give a percent tile `previous` as a fraction too. Its change reads in points.
- Pass `loading` while the numbers load, so a `Skeleton` holds each place. Pass `value={null}` when there is no data: the tile says 'No data yet'.
- Pass `format` for money, a percent, a size or a time, such as `format="money"`. Do not format a number by hand.
- Give the one number that matters most `size="large"` and a row of its own, with the others under it.

## Don't

- Do not show 0 while a number loads or when it is missing.
- Do not color a change green or red. More is not good or bad by itself.
- Do not put more than four tiles in a row, or two things in one tile.
- Do not draw a chart or a sparkline in a tile. A trend over the range goes in a chart under the row, as the case 'Chart' says.
- Do not box each tile in a card. The row sits on the page.

## Option: Tiles of equal weight

Use when: Two to four numbers matter about the same, over one range.

Uses: `Button`, `Center`, `Cluster`, `Grid`, `Heading`, `Stack`, `StatTile`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import StatTile from 'oneslash-design-system/components/statTile';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

export default function StatRowTiles() {
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  function reload() {
    if (loading) return;
    setLoading(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => setLoading(false), 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={2} size="h6">This week</Heading>
          <Button size="small" type="tertiary" state="enabled" label="Reload" decoIcon={RefreshCw} onClickButton={reload} />
        </Cluster>
        {/* Four tiles at most. Two across on a phone, four from md up. Each counts one thing over the same range. */}
        <Grid compact columns={4}>
          <StatTile label="New comments" value={1240} previous={1106} loading={loading} />
          {/* A percent is a fraction, and so is its previous value. The change reads in points: 'Up 3 pts'. */}
          <StatTile label="Share marked done" value={0.25} format="percent" previous={0.22} loading={loading} />
          <StatTile label="People engaged" value={18} previous={18} loading={loading} />
          <StatTile label="Average reply time" value={8_640_000} format="duration" previous={9_200_000} loading={loading} />
        </Grid>
      </Stack>
    </Center>
  );
}
```

## Option: One number first

Use when: One number matters most, with two others under it.

Uses: `Center`, `Grid`, `Heading`, `Stack`, `StatTile`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import StatTile from 'oneslash-design-system/components/statTile';
import { Center, Grid, Stack } from 'oneslash-design-system/components/layout';

export default function StatRowFeatured() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={2} size="h6">This month</Heading>
        {/* The number that matters most is one step larger and has the row to itself. */}
        <StatTile label="Responses" value={48210} previous={41980} period="month" size="large" />
        <Grid compact columns={2}>
          <StatTile label="Estimated cost" value={96.4} format="money" previous={88.2} period="month" />
          <StatTile label="Data stored" value={1_288_490_188} format="bytes" previous={1_073_741_824} period="month" />
        </Grid>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `LabeledContent` or a `Grid` of `VStack`s with the number in `.title2` and `monospacedDigit()`. On Android use a `Row` of `Column`s with `headlineMedium` text.
