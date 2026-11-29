'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Progress from '../../components/progress';
import List from '../../components/list';
import { formatCount, formatPercent } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';
// A real app counts these on the server.
var models = [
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
var sorted = __spreadArray([], models, true).sort(function (a, b) { return b.count - a.count; });
var total = sorted.reduce(function (sum, m) { return sum + m.count; }, 0);
var rest = sorted.slice(7).reduce(function (sum, m) { return sum + m.count; }, 0);
var parts = __spreadArray(__spreadArray([], sorted.slice(0, 7), true), (rest > 0 ? [{ name: 'Other', count: rest }] : []), true);
export default function BreakdownListBars() {
    return (<Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={2} size="h6">Responses by model</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">{formatCount(total)} responses this week.</Paragraph>
        </Stack>
        <List size="body2" items={parts.map(function (p) { return (
        // `max` is the total, so each bar is the part's share. A share is not a limit, so it never turns to a warning.
        <Progress key={p.name} label={p.name} value={p.count} max={total} warnAt={1.01} valueText={"".concat(formatPercent(p.count / total), ", ").concat(formatCount(p.count), " responses")}/>); })}/>
      </Stack>
    </Center>);
}
