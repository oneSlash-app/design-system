'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import SettingsSection from '../../components/settingsSection';
import SegmentedControl from '../../components/segmentedControl';
import { Center, Cluster, Stack } from '../../components/layout';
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
        <SettingsSection title="Appearance" description="System follows your device.">
          {/* Kept on the device, so it saves in place and shows nothing: the page changes at once. */}
          <Cluster>
            <SegmentedControl size="small" width="fit" aria-label="Theme" options={options} value={mode} onChange={setMode}/>
          </Cluster>
        </SettingsSection>
      </Stack>
    </Center>);
}
