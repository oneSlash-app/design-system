'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import StatTile from '../../components/statTile';
import SegmentedControl from '../../components/segmentedControl';
import { Center, Cluster, Grid, Stack } from '../../components/layout';
// A real app counts these on the server.
var ranges = [
    { value: 'week', label: 'Week', period: 'week', comments: [18, 15], done: [11, 12], people: [7, 7] },
    { value: 'month', label: 'Month', period: 'month', comments: [64, 52], done: [40, 41], people: [12, 10] },
    { value: 'quarter', label: 'Quarter', period: 'quarter', comments: [171, 160], done: [118, 109], people: [19, 21] },
];
export default function RangeSwitchSegmented() {
    var _a;
    var _b = useState('week'), range = _b[0], setRange = _b[1];
    var current = (_a = ranges.find(function (r) { return r.value === range; })) !== null && _a !== void 0 ? _a : ranges[0];
    return (<Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Overview</Heading>
          <SegmentedControl size="small" width="fit" aria-label="Range" options={ranges.map(function (_a) {
        var value = _a.value, label = _a.label;
        return ({ value: value, label: label });
    })} value={range} onChange={setRange}/>
        </Cluster>
        {/* The numbers change with the range. This page stays the same. */}
        <Grid compact columns={3}>
          <StatTile label="New comments" value={current.comments[0]} previous={current.comments[1]} period={current.period}/>
          <StatTile label="Marked done" value={current.done[0]} previous={current.done[1]} period={current.period}/>
          <StatTile label="People engaged" value={current.people[0]} previous={current.people[1]} period={current.period}/>
        </Grid>
      </Stack>
    </Center>);
}
