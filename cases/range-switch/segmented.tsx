'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SegmentedControl from '../../components/segmentedControl';
import { Center, Cluster, Stack } from '../../components/layout';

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
