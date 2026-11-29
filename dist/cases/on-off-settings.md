# On and off settings

A person turns things on and off, such as which notifications they get.

**Not built yet:** Scindo on the web shows its on/off setting 'Let the agent learn how I work' as a Checkbox, with no Switch, and shows a failed save in a red caption written by hand.

## Do

- Follow the rule 'A setting saves in place, or with one Save Button'. Every `Switch` saves as soon as it changes, and the page has no Save Button.
- Give each `Switch` a visible `label` and a `description` that says what happens when it is on.
- Group the switches in `SettingsSection`s with a title and one line under it.
- Set `busy` on the switch while its request runs. It keeps its position and ignores presses. Show nothing when the save works.
- Put the switch back to its old value when the save fails, and set `error` to a short line: 'Could not save. Try again.'
- Clear the `error` when the person presses the switch again.
- Use a `Checkbox` for an on/off choice only inside a form that has a Save Button, such as a consent line above a Submit Button.
- Give each switch an id that starts with the page, such as `on-off-settings-mentions`.

## Don't

- Do not use a `Checkbox` for an on/off setting that saves on change. Use a `Switch`.
- Do not add a Save Button to a list of switches.
- Do not show a toast when a switch saves.
- Do not leave a switch in its new position when the save failed.
- Do not put 'On' or 'Off' in the label. The switch shows it.

## Example: A list of switches

Uses: `Center`, `Heading`, `Paragraph`, `SettingsSection`, `Stack`, `Switch`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Switch from 'oneslash-design-system/components/switch';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { Center, Stack } from 'oneslash-design-system/components/layout';

type Setting = { id: string; label: string; description: string; on: boolean; fails?: boolean };

const failedMessage = 'Could not save. Try again.';

const emailSettings: Setting[] = [
  { id: 'mentions', label: 'Mentions', description: 'An email when someone mentions you.', on: true },
  { id: 'replies', label: 'Replies', description: 'An email when someone replies to your message.', on: true },
  { id: 'digest', label: 'Weekly digest', description: 'A summary of last week, every Monday.', on: false },
];

// Stands in for a connection that is down: this one never saves.
const appSettings: Setting[] = [
  { id: 'slack', label: 'Slack digest', description: 'Post the weekly digest in #general.', on: false, fails: true },
  { id: 'push', label: 'Push on your phone', description: 'Mentions and replies, while the app is closed.', on: true },
];

const everySetting = [...emailSettings, ...appSettings];

export default function OnOffSettingsList() {
  const [values, setValues] = useState<Record<string, boolean>>(() => Object.fromEntries(everySetting.map((s) => [s.id, s.on])));
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  // Opens on a failed save, as if the person just turned Slack digest on.
  const [errors, setErrors] = useState<Record<string, string>>({ slack: failedMessage });
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Stops every request if the example goes away before they end.
  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  // Saves as soon as it changes. Nothing shows when it works. When it fails, the switch goes back and says why.
  function handleChange(setting: Setting, next: boolean) {
    setErrors((current) => ({ ...current, [setting.id]: '' }));
    setBusy((current) => ({ ...current, [setting.id]: true }));
    setValues((current) => ({ ...current, [setting.id]: next }));
    // Stands in for the request to the server.
    timers.current[setting.id] = setTimeout(() => {
      setBusy((current) => ({ ...current, [setting.id]: false }));
      if (setting.fails) {
        setValues((current) => ({ ...current, [setting.id]: !next }));
        setErrors((current) => ({ ...current, [setting.id]: failedMessage }));
      }
    }, 900);
  }

  function renderSwitch(setting: Setting) {
    return (
      <Switch
        key={setting.id}
        id={`on-off-settings-${setting.id}`}
        label={setting.label}
        description={setting.description}
        checked={values[setting.id]}
        busy={Boolean(busy[setting.id])}
        error={errors[setting.id] || undefined}
        onChange={(next) => handleChange(setting, next)}
      />
    );
  }

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Notifications</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Each switch saves as soon as you change it.</Paragraph>
        </Stack>
        <SettingsSection title="Email" description="Sent to dana@acme.example.">
          {emailSettings.map(renderSwitch)}
        </SettingsSection>
        <SettingsSection title="Apps" description="Where else Acme tells you.">
          {appSettings.map(renderSwitch)}
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `Toggle` in a grouped `Form`, and on Android a `Switch`. Both save as they change.

Seen in: Scindo.
