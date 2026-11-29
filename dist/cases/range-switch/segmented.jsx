'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SegmentedControl from '../../components/segmentedControl';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app counts these on the server.
var ranges = [
    { value: 'week', label: 'Week', count: 18 },
    { value: 'month', label: 'Month', count: 64 },
    { value: 'quarter', label: 'Quarter', count: 171 },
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
        {/* The chart or list below changes with the range. This page stays the same. */}
        <Paragraph size="body2" measure="none">{current.count} comments this {current.label.toLowerCase()}.</Paragraph>
      </Stack>
    </Center>);
}
