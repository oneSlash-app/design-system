'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SegmentedControl from '../../components/segmentedControl';
import { Center, Stack } from '../../components/layout';
var options = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' },
];
export default function ThemeSwitcherSegmented() {
    // The example keeps the choice in state. A real app keeps it for the person and sets the `dark` class on <html>.
    var _a = useState('system'), mode = _a[0], setMode = _a[1];
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Settings</Heading>
        <Stack gap="medium" align="start">
          <Heading level={2} size="h6">Appearance</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">System follows your device.</Paragraph>
          {/* Saves in place and shows nothing: the page changes at once. */}
          <SegmentedControl size="small" width="fit" aria-label="Theme" options={options} value={mode} onChange={setMode}/>
        </Stack>
      </Stack>
    </Center>);
}
