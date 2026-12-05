# A number shows its unit and never shows 0 for unknown

A page shows counts, money, sizes, shares or changes.

For: a marketing site, an app

## Answer

Use the helpers in `formatNumber` (`formatCount`, `formatMoney`, `formatPercent`, `formatBytes`, `formatDuration`), `StatTile` and `Progress`. A count is whole and grouped: '1,240'. In a tile, a count or an amount from 10,000 up shows its short form: '12.4K', '$12.4K'. A table shows the exact number, right-aligned. On a chart's axis, a number from 10,000 up shows its short form too: '12.4K'. The chart's readout and its table show the exact number. Money has its symbol and its currency's decimals: '$1,240.00', '¥1,240', 'KWD 1,240.000'. A cost under the smallest unit reads '< $0.01'. A share is a whole percent, and a small one reads '< 1%'. A size is base 1024: '52 MB', '1.2 GB'. A time reads '340 ms', '1.2 s', '2 h 24 min'. The unit is in the label or after the number in words: 'Responses', '7 of 8 seats', '340 responses, no limit'. A bare number is never shown, and a unit is never only in a tooltip. A change says its direction, its size and what it compares with: 'Up 12% from last week'. It reads 'New this week' when there was nothing before. A change in a percent is in points: 'Up 3 pts from last week'. A refund in a list of charges has a minus: '-$12.00'. In a sentence, say the word: 'Refunded $12.00'. A change has no color, because more is not good or bad by itself. Unknown is never 0. `formatNumber` shows '–' for a value it cannot read. `StatTile` shows 'No data yet'. While a number loads, a `Skeleton` holds its place. On a failure, show the case 'Load failure'. A limit is a `Progress`, which says 'Limit reached' in words.

## Why

One page that rounds a cost to four decimals and another that rounds it to two make the same bill look like two different amounts. A 0 shown while a number loads reads as a real answer, so the person believes something that is not true.

## Do

- Show a count whole and grouped: '1,240'. In a tile, show a count or an amount from 10,000 up in its short form: '12.4K', '$12.4K'.
- Show the exact number in a table, right-aligned.
- Show a number from 10,000 up on a chart's axis in its short form too: '12.4K'. Show the exact number in the chart's readout and its table.
- Show money with its symbol and its currency's decimals: '$1,240.00', '¥1,240', 'KWD 1,240.000'. Show a cost under the smallest unit as '< $0.01'.
- Show a time as '340 ms', '1.2 s' or '2 h 24 min'. Show a share as a whole percent, and a small one as '< 1%'. Show a size in base 1024: '52 MB', '1.2 GB'.
- Put the unit in the label or after the number in words: 'Responses', '7 of 8 seats', '340 responses, no limit'.
- Match the noun to the count: '1 invoice', '290 invoices'.
- Say a change's direction, size and comparison: 'Up 12% from last week'. Say 'New this week' when there was nothing before.
- Say a change in a percent in points: 'Up 3 pts from last week'. A screen reader hears 'percentage points'.
- Show a refund in a list of charges with a minus: '-$12.00'. In a sentence, say the word: 'Refunded $12.00'.
- Show a `Skeleton` while a number loads, 'No data yet' when there is none, and the case 'Load failure' when it could not load.
- Use the helpers in `formatNumber` (`formatCount`, `formatMoney`, `formatPercent`, `formatBytes`, `formatDuration`), `StatTile` and `Progress`. Do not format a number by hand.

## Don't

- Do not show 0 for a number that is loading, missing or failed.
- Do not show a bare number, or a unit only in a tooltip.
- Do not round a cost to four decimals in one place and two in another.
- Do not give every currency two decimals. Yen has none: '¥1,240', not '¥1,240.00'.
- Do not say a change in a percent as a percent ('Up 25%' for 12% against 9.6%).
- Do not color a change green or red. More is not good or bad by itself.
- Do not show the compact form ('12.4K') in a table, or give a screen reader only the compact form.
- Do not show only the short form in a chart. Its readout and table are exact.
- Do not show 100% for a share that is not the whole.

## Native

On Apple use `FormatStyle` for numbers, money and percents, and `ByteCountFormatStyle` with the `.memory` style for sizes, which is base 1024. On Android use `NumberFormat`. On a chart's axis use `.notation(.compactName)` on Apple and `CompactDecimalFormat` on Android.
