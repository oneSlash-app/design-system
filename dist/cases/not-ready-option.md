# Option that is not ready yet

A set of options shows one that the product does not offer yet. Nobody can get it today, on any plan.

For: an app

## Do

- Mark the option with a `Tag` that reads 'Coming Soon'. Use these words everywhere, with `variant="contained"`, `size="small"` and `color="info"`. It is a label on the option, not a status of a connection, so the case 'Status in a row' does not apply.
- Draw a thing to connect as the case 'Integrations' draws a provider: its logo, its name and one line. Put the `Tag` beside the name and show no Button on the row.
- Let the one line say what the option will do: 'Will show a preview when someone pastes a Figma link.'
- Give a choice in a list `disabled` in the `RadioGroup`, with `badge` set to 'Coming Soon'. Use `variant="card"`, which shows the badge beside the label.
- Let the disabled choice stay out of the way of the keyboard. The arrow keys skip it, and a press on it does nothing.
- Save the other choices as the rule 'A setting saves in place, or with one Save Button' says. A choice that is not ready is never sent, and the server refuses it too.
- Keep the choice that is in effect selected. A choice that is not ready is never the selected one.
- Leave out a date unless it is certain. Then write it as the page writes its dates.
- Tell this case from the case 'Upgrade prompt' by who can have the thing. Something a plan has stays enabled, and a press says which plan unlocks it. Something no plan has is disabled and reads 'Coming Soon'.
- Show fewer options that are not ready than options that are. Leave the rest off the page until they work.
- Take the `Tag` away and add the Button, or enable the choice, on the day the option works.

## Don't

- Do not save a choice the product does not act on.
- Do not use the words of the case 'Upgrade prompt' for something no plan has, such as 'Upgrade' or the name of a plan.
- Do not list more options that are not ready than options that are.
- Do not show a Button on a tile that is not ready, such as a disabled 'Connect'.
- Do not write other words for it, such as 'Soon', 'Beta' or 'In progress'.
- Do not promise a date that is not certain.

## Option: Tile with no Button

Use when: The option is one of a set of things to connect or turn on.

Uses: `BrandIcon`, `Button`, `Center`, `Cluster`, `Heading`, `Icon`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Tag`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Figma, Slack } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import BrandIcon from 'oneslash-design-system/components/brandIcon';
import Icon from 'oneslash-design-system/components/icon';
import Tag from 'oneslash-design-system/components/tag';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Provider = {
  id: string;
  name: string;
  /** One line on what connecting does, or will do. */
  does: string;
  /** What stops when it is disconnected, for the confirm. */
  stops: string;
  /** The account a person connects as, once connected. */
  account: string;
  brand?: 'google' | 'github';
  /** The product does not offer it yet, on any plan. */
  notReady?: boolean;
};

// Three providers work today and one does not, so fewer are not ready than are.
const providers: Provider[] = [
  { id: 'slack', name: 'Slack', does: 'Post the weekly digest and link previews in your channels.', stops: 'The weekly digest and link previews stop.', account: 'Acme workspace' },
  { id: 'github', name: 'GitHub', does: 'Link pull requests to tasks and close tasks when they merge.', stops: 'Pull requests stop linking to tasks.', account: 'acme', brand: 'github' },
  { id: 'google', name: 'Google Calendar', does: 'Show your calendar events beside your tasks.', stops: 'Calendar events stop showing beside tasks.', account: 'dana@acme.example', brand: 'google' },
  { id: 'figma', name: 'Figma', does: 'Will show a preview when someone pastes a Figma link.', stops: '', account: '', notReady: true },
];

function renderLogo(p: Provider) {
  if (p.brand) return <BrandIcon name={p.brand} size={24} />;
  return <Icon icon={p.id === 'slack' ? Slack : Figma} size="medium" color="secondary" />;
}

export default function NotReadyOptionTile() {
  const [connected, setConnected] = useState<Record<string, boolean>>({ github: true });
  const [working, setWorking] = useState<string | null>(null);
  // The provider whose row asks to confirm 'Disconnect'.
  const [confirming, setConfirming] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Each row's Buttons by name, such as 'disconnect-slack', so focus can move when a Button goes away.
  const buttons = useRef<Record<string, HTMLButtonElement | HTMLAnchorElement | null>>({});
  // Where focus goes after the next render, once the Button it goes to is on screen.
  const focusNext = useRef<string | null>(null);

  // Stops every request if the example goes away before they end.
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    const key = focusNext.current;
    focusNext.current = null;
    if (key) buttons.current[key]?.focus();
  });

  function keep(key: string) {
    return (el: HTMLButtonElement | HTMLAnchorElement | null) => {
      buttons.current[key] = el;
    };
  }

  // Stands in for the sign-in a provider asks for, and the request that follows.
  function later(callback: () => void, ms: number) {
    timers.current.push(setTimeout(callback, ms));
  }

  // The rows that work follow the case 'Integrations'. 'Connect' goes away, so focus goes to the row's 'Disconnect'.
  function handleConnect(p: Provider) {
    if (working) return;
    setWorking(p.id);
    later(() => {
      setWorking(null);
      setConnected((current) => ({ ...current, [p.id]: true }));
      focusNext.current = `disconnect-${p.id}`;
    }, 1200);
  }

  // The confirm opens in the provider's row, with focus on 'Cancel'.
  function askToDisconnect(p: Provider) {
    if (working) return;
    setConfirming(p.id);
    focusNext.current = `cancel-${p.id}`;
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's 'Disconnect'.
  function handleCancel(p: Provider) {
    if (working) return;
    setConfirming(null);
    focusNext.current = `disconnect-${p.id}`;
  }

  // The row stays and now shows 'Connect', so focus goes there.
  function handleDisconnect(p: Provider) {
    if (working) return;
    setWorking(p.id);
    later(() => {
      setWorking(null);
      setConfirming(null);
      setConnected((current) => ({ ...current, [p.id]: false }));
      focusNext.current = `connect-${p.id}`;
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Connect the tools your team already uses.</Paragraph>
        </Stack>
        <TableContainer stackOnPhone>
          {providers.map((p) => {
            const isConnected = Boolean(connected[p.id]);
            const busy = working === p.id;
            const asking = confirming === p.id;
            const line = asking ? `Disconnect ${p.name}? ${p.stops} You can connect it again any time.` : p.does;
            return (
              <TableRow key={p.id}>
                <TableCell width="56px" lead>{renderLogo(p)}</TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Cluster gap="small">
                      <Heading level={2} size="subtitle1">{p.name}</Heading>
                      {/* The same words everywhere, beside the name. The row has no Button, not even a disabled one. */}
                      {p.notReady && <Tag variant="contained" size="small" color="info" label="Coming Soon" />}
                    </Cluster>
                    <Paragraph tone={asking ? 'primary' : 'secondary'} size="body2" measure="none">{line}</Paragraph>
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="280px">
                  {p.notReady ? null : isConnected && asking ? (
                    <Cluster gap="small" justify="end">
                      <Button ref={keep(`cancel-${p.id}`)} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel disconnecting ${p.name}`} onClickButton={() => handleCancel(p)} />
                      <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" aria-label={`Disconnect ${p.name}`} loading={busy} onClickButton={() => handleDisconnect(p)} />
                    </Cluster>
                  ) : isConnected ? (
                    <Cluster gap="small" justify="end">
                      <Paragraph size="body2" measure="none">{p.account}</Paragraph>
                      <Button ref={keep(`disconnect-${p.id}`)} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Disconnect" aria-label={`Disconnect ${p.name}`} onClickButton={() => askToDisconnect(p)} />
                    </Cluster>
                  ) : (
                    <Cluster gap="small" justify="end">
                      <Button ref={keep(`connect-${p.id}`)} size="small" type="secondary" state={working && !busy ? 'disabled' : 'enabled'} label="Connect" aria-label={`Connect ${p.name}`} loading={busy} onClickButton={() => handleConnect(p)} />
                    </Cluster>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableContainer>
      </Stack>
    </Center>
  );
}
```

## Option: Choice that cannot be picked

Use when: The option is one choice in a list of settings.

Uses: `Center`, `FormField`, `Heading`, `Paragraph`, `RadioGroup`, `SettingsSection`, `Stack`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import FormField from 'oneslash-design-system/components/formField';
import RadioGroup from 'oneslash-design-system/components/radioGroup';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// Three choices work today and one does not. The one that is not ready is `disabled`, with the badge 'Coming Soon'
// and one line on what it will do. It has no date, because none is certain.
const choices = [
  { value: 'forever', label: 'Forever', secondLabel: 'Conversations stay until someone deletes them.' },
  { value: '1y', label: '1 year', secondLabel: 'A conversation is deleted 1 year after its task closes.' },
  { value: '90d', label: '90 days', secondLabel: 'A conversation is deleted 90 days after its task closes.' },
  { value: 'on-close', label: 'Until the task closes', secondLabel: 'Will delete a conversation when its task closes.', badge: 'Coming Soon', disabled: true },
];

export default function NotReadyOptionChoice() {
  const [kept, setKept] = useState('forever');
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // The choice stands alone, so it saves as soon as it is made. Nothing shows when it works.
  // A choice that is not ready is never sent. A real app's server refuses it too.
  function choose(next: string) {
    if (saving || next === kept || choices.find((c) => c.value === next)?.disabled) return;
    setKept(next);
    setSaving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => setSaving(false), 900);
  }

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Data</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">How long Acme keeps the conversations of this workspace.</Paragraph>
        </Stack>
        <SettingsSection title="Conversations" description="Your choice saves as soon as you make it.">
          <FormField id="not-ready-option-choice-keep" label="Keep conversations">
            {(f) => (
              <RadioGroup
                id={f.id}
                aria-describedby={f['aria-describedby']}
                aria-label="Keep conversations"
                variant="card"
                options={choices}
                selectedValue={kept}
                disabled={saving}
                onChange={choose}
              />
            )}
          </FormField>
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple show the row with `.disabled(true)` and the words 'Coming Soon' as its trailing `Text`, in a `Picker` or a `Form`. On Android show a disabled row with the same words as its supporting text.
