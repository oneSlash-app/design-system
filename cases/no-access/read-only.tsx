'use client';
import Heading from '../../components/heading';
import Alert from '../../components/alert';
import SettingsSection from '../../components/settingsSection';
import TextField from '../../components/textField';
import { Center, Stack } from '../../components/layout';

// A real app reads these from the server. Ben Carter is a member, so he can read them and not change them.
const general = [
  { id: 'no-access-name', label: 'Workspace name', value: 'Acme' },
  { id: 'no-access-email', label: 'Billing email', value: 'billing@acme.example' },
  { id: 'no-access-time-zone', label: 'Time zone', value: 'Central Time (US and Canada)' },
];
const members = [
  { id: 'no-access-invite', label: 'Who can invite members', value: 'Admins only' },
  { id: 'no-access-domain', label: 'Email domain for new members', value: 'acme.example' },
];

// A read-only field changes nothing.
const unchanged = () => {};

export default function NoAccessReadOnly() {
  return (
    <Center>
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Workspace settings</Heading>
        {/* One line at the top says why nothing can be changed, and who can. No Save Button, no disabled Buttons. */}
        <Alert type="info" variant="inline" message="Only admins can change these settings. Your admin is Dana Lee." autoDismiss={false} />
        <SettingsSection title="General">
          {general.map((f) => (
            <TextField key={f.id} id={f.id} label={f.label} value={f.value} readOnly onChange={unchanged} />
          ))}
        </SettingsSection>
        <SettingsSection title="Members">
          {members.map((f) => (
            <TextField key={f.id} id={f.id} label={f.label} value={f.value} readOnly onChange={unchanged} />
          ))}
        </SettingsSection>
      </Stack>
    </Center>
  );
}
