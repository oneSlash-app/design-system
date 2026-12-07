# Integrations

A person connects the product to other tools, sees which ones are connected and disconnects them.

For: an app

## Do

- Show each provider in a row: its logo, its name and one line on what connecting does: 'Link pull requests to tasks and close tasks when they merge.'
- Use `BrandIcon` for a logo it has, and a Lucide icon in `Icon` for the others. Both are decorative, because the name sits beside them.
- Show 'Connect' on a provider that is not connected, and its account beside 'Disconnect' once it is. Name the provider in each `aria-label`: 'Connect Slack'.
- Show a dot `Tag` with `color="warning"` that reads 'Needs reconnect', and a primary 'Reconnect', on a connection whose access ran out. Draw it as the case 'Status in a row' says. Say in the line what is wrong.
- Confirm 'Disconnect' in the row, as the case 'Tools of a connected server' confirms disconnecting a server. The row's line asks 'Disconnect Slack?', or 'Disconnect acme-labs?' for one account, says what stops and that the person can connect again. Its Buttons become 'Cancel' and a danger 'Disconnect'.
- Name the provider or account in the confirm's `aria-label`s: 'Cancel disconnecting Slack' and 'Disconnect Slack'.
- Move focus with the confirm: to 'Cancel' when it opens, back to 'Disconnect' on 'Cancel', and to the row's 'Connect' once it is done. When an account's row goes away, focus goes to its provider's Button and a toast names the account: 'acme-labs disconnected.'
- Show `loading` on 'Connect' and 'Reconnect' while the sign-in runs, and keep the label. Disable the other Buttons until it ends.
- Group the accounts under their provider, with 'Add Account' on the provider's row, for a provider that holds several. Each account has its own 'Reconnect' and 'Disconnect'.
- Name the account in each account's `aria-label`: 'Disconnect acme-labs'. Disconnecting one account leaves the others connected.
- Show a connection the person cannot change as read-only, with one line that says who can: 'Only admins can change this.'
- Give the list `TableContainer stackOnPhone`. On a phone each row stacks, with its Button last, so nothing scrolls sideways.
- Follow the case 'Option that is not ready yet' for a source that cannot be connected yet.

## Don't

- Do not use an icon-only Button for Disconnect. It names no provider.
- Do not label a running Button 'Connecting…'. It keeps its label and shows `loading`.
- Do not disconnect on the first click.
- Do not show red text as the only sign that access ran out. Add the 'Needs reconnect' Tag and a 'Reconnect' Button.
- Do not give each provider its own page section with a heading and no logo. Put them in one list.

## Option: One row per provider

Use when: A few providers, and each one holds a single account.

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
  /** One line on what connecting does. */
  does: string;
  /** What stops when it is disconnected, for the confirm. */
  stops: string;
  /** The account a person connects as, once connected. */
  account: string;
  brand?: 'google' | 'github';
};

const providers: Provider[] = [
  { id: 'slack', name: 'Slack', does: 'Post the weekly digest and link previews in your channels.', stops: 'The weekly digest and link previews stop.', account: 'Acme workspace' },
  { id: 'github', name: 'GitHub', does: 'Link pull requests to tasks and close tasks when they merge.', stops: 'Pull requests stop linking to tasks.', account: 'acme', brand: 'github' },
  { id: 'google', name: 'Google Calendar', does: 'Show your calendar events beside your tasks.', stops: 'Calendar events stop showing beside tasks.', account: 'dana@acme.example', brand: 'google' },
  { id: 'figma', name: 'Figma', does: 'Show a preview when someone pastes a Figma link.', stops: 'Figma links stop showing a preview.', account: 'Acme team' },
];

function renderLogo(p: Provider) {
  if (p.brand) return <BrandIcon name={p.brand} size={24} />;
  return <Icon icon={p.id === 'slack' ? Slack : Figma} size="medium" color="secondary" />;
}

export default function IntegrationsListRows() {
  // Opens with GitHub needing attention, as if its access ran out.
  const [connected, setConnected] = useState<Record<string, boolean>>({ github: true, google: true });
  const [needsAttention, setNeedsAttention] = useState<Record<string, boolean>>({ github: true });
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

  function handleConnect(p: Provider) {
    if (working) return;
    setWorking(p.id);
    later(() => {
      setWorking(null);
      setConnected((current) => ({ ...current, [p.id]: true }));
      setNeedsAttention((current) => ({ ...current, [p.id]: false }));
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

  // The row stays and now shows 'Connect', so focus goes there. The row itself says it worked.
  function handleDisconnect(p: Provider) {
    if (working) return;
    setWorking(p.id);
    later(() => {
      setWorking(null);
      setConfirming(null);
      setConnected((current) => ({ ...current, [p.id]: false }));
      setNeedsAttention((current) => ({ ...current, [p.id]: false }));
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
            const attention = isConnected && Boolean(needsAttention[p.id]);
            const busy = working === p.id;
            const asking = confirming === p.id;
            const line = asking
              ? `Disconnect ${p.name}? ${p.stops} You can connect it again any time.`
              : attention ? 'Access ran out. Reconnect to keep it working.' : p.does;
            return (
              <TableRow key={p.id}>
                <TableCell width="56px" lead>{renderLogo(p)}</TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Cluster gap="small">
                      <Heading level={2} size="subtitle1">{p.name}</Heading>
                      {attention && <Tag variant="dot" size="small" color="warning" label="Needs reconnect" />}
                    </Cluster>
                    <Paragraph tone={asking ? 'primary' : 'secondary'} size="body2" measure="none">{line}</Paragraph>
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="340px">
                  {isConnected && asking ? (
                    <Cluster gap="small" justify="end">
                      <Button ref={keep(`cancel-${p.id}`)} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel disconnecting ${p.name}`} onClickButton={() => handleCancel(p)} />
                      <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" aria-label={`Disconnect ${p.name}`} loading={busy} onClickButton={() => handleDisconnect(p)} />
                    </Cluster>
                  ) : isConnected ? (
                    <Cluster gap="small" justify="end">
                      <Paragraph size="body2" measure="none">{p.account}</Paragraph>
                      {attention && <Button size="small" type="primary" state={working && !busy ? 'disabled' : 'enabled'} label="Reconnect" aria-label={`Reconnect ${p.name}`} loading={busy} onClickButton={() => handleConnect(p)} />}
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

## Option: Accounts under each provider

Use when: A provider can hold several accounts or teams, such as the organizations of one GitHub login.

Uses: `BrandIcon`, `Button`, `Center`, `Cluster`, `Heading`, `Icon`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Tag`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Slack } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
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

type Account = { id: string; name: string; detail: string; attention?: boolean };
type Provider = {
  id: string;
  name: string;
  /** One line on what connecting does. */
  does: string;
  /** What stops when one account is disconnected, for the confirm. */
  stops: string;
  brand?: 'github';
  accounts: Account[];
};

const firstProviders: Provider[] = [
  {
    id: 'github',
    name: 'GitHub',
    does: 'Link pull requests to tasks and close tasks when they merge.',
    stops: 'Pull requests from it stop linking to tasks.',
    brand: 'github',
    accounts: [
      { id: 'acme', name: 'acme', detail: 'Connected Oct 3 · 14 repositories' },
      { id: 'acme-labs', name: 'acme-labs', detail: 'Access ran out. Reconnect to keep it working.', attention: true },
    ],
  },
  {
    id: 'slack',
    name: 'Slack',
    does: 'Post the weekly digest and link previews in your channels.',
    stops: 'The digest and link previews stop in its channels.',
    accounts: [],
  },
];

export default function IntegrationsListNested() {
  const [providers, setProviders] = useState(firstProviders);
  // Which Button is working: it shows `loading`, and every other Button waits.
  const [working, setWorking] = useState<string | null>(null);
  // The account whose row asks to confirm 'Disconnect'.
  const [confirming, setConfirming] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastIds = useRef<string[]>([]);
  // Each Button that focus can move to, by name, such as 'disconnect-acme'.
  const buttons = useRef<Record<string, HTMLButtonElement | HTMLAnchorElement | null>>({});
  // Where focus goes after the next render, once the Button it goes to is on screen.
  const focusNext = useRef<string | null>(null);

  // On unmount it stops every request and closes every toast it opened.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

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

  function update(providerId: string, change: (accounts: Account[]) => Account[]) {
    setProviders((list) => list.map((p) => (p.id === providerId ? { ...p, accounts: change(p.accounts) } : p)));
  }

  // 'Connect' and 'Add Account' both start a sign-in, and the account that comes back joins its provider.
  function handleAdd(p: Provider) {
    if (working) return;
    setWorking(`add-${p.id}`);
    later(() => {
      setWorking(null);
      const next: Account = p.id === 'github'
        ? { id: 'acme-design', name: 'acme-design', detail: 'Connected today · 3 repositories' }
        : { id: 'acme-slack', name: 'Acme', detail: 'Connected today · 6 channels' };
      update(p.id, (accounts) => [...accounts, next]);
    }, 1200);
  }

  function handleReconnect(p: Provider, a: Account) {
    if (working) return;
    setWorking(`reconnect-${a.id}`);
    later(() => {
      setWorking(null);
      update(p.id, (accounts) => accounts.map((x) => (x.id === a.id ? { ...x, detail: 'Connected today · 5 repositories', attention: false } : x)));
    }, 1200);
  }

  // The confirm opens in the account's row, with focus on 'Cancel'.
  function askToDisconnect(a: Account) {
    if (working) return;
    setConfirming(a.id);
    focusNext.current = `cancel-${a.id}`;
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's 'Disconnect'.
  function handleCancel(a: Account) {
    if (working) return;
    setConfirming(null);
    focusNext.current = `disconnect-${a.id}`;
  }

  // The account's row goes away, so focus goes to its provider's Button and a toast names the account.
  function handleDisconnect(p: Provider, a: Account) {
    if (working) return;
    setWorking(`remove-${a.id}`);
    later(() => {
      setWorking(null);
      setConfirming(null);
      update(p.id, (accounts) => accounts.filter((x) => x.id !== a.id));
      focusNext.current = `add-${p.id}`;
      toastIds.current.push(toast({ type: 'success', message: `${a.name} disconnected.` }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">A tool can hold several accounts. Each one connects and disconnects on its own.</Paragraph>
        </Stack>
        <TableContainer stackOnPhone>
          {providers.map((p) => (
            <Fragment key={p.id}>
              <TableRow>
                <TableCell width="56px" lead>
                  {p.brand ? <BrandIcon name={p.brand} size={24} /> : <Icon icon={Slack} size="medium" color="secondary" />}
                </TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Heading level={2} size="subtitle1">{p.name}</Heading>
                    <Paragraph tone="secondary" size="body2" measure="none">{p.does}</Paragraph>
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="240px">
                  <Cluster justify="end">
                    <Button
                      ref={keep(`add-${p.id}`)}
                      size="small"
                      type="secondary"
                      state={working && working !== `add-${p.id}` ? 'disabled' : 'enabled'}
                      label={p.accounts.length === 0 ? 'Connect' : 'Add Account'}
                      aria-label={p.accounts.length === 0 ? `Connect ${p.name}` : `Add Account to ${p.name}`}
                      loading={working === `add-${p.id}`}
                      onClickButton={() => handleAdd(p)}
                    />
                  </Cluster>
                </TableCell>
              </TableRow>
              {/* The accounts sit under their provider, indented by an empty first cell. */}
              {p.accounts.map((a) => {
                const asking = confirming === a.id;
                const removing = working === `remove-${a.id}`;
                return (
                <TableRow key={a.id}>
                  <TableCell width="56px" lead>{''}</TableCell>
                  <TableCell>
                    <Stack gap="small">
                      <Cluster gap="small">
                        <Heading level={3} size="subtitle1">{a.name}</Heading>
                        {a.attention && <Tag variant="dot" size="small" color="warning" label="Needs reconnect" />}
                      </Cluster>
                      <Paragraph tone={asking ? 'primary' : 'secondary'} size="body2" measure="none">
                        {asking ? `Disconnect ${a.name}? ${p.stops} You can connect it again any time.` : a.detail}
                      </Paragraph>
                    </Stack>
                  </TableCell>
                  <TableCell width="240px">
                    {asking ? (
                    <Cluster gap="small" justify="end">
                      <Button ref={keep(`cancel-${a.id}`)} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel disconnecting ${a.name}`} onClickButton={() => handleCancel(a)} />
                      <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" aria-label={`Disconnect ${a.name}`} loading={removing} onClickButton={() => handleDisconnect(p, a)} />
                    </Cluster>
                    ) : (
                    <Cluster gap="small" justify="end">
                      {a.attention && (
                        <Button size="small" type="primary" state={working && working !== `reconnect-${a.id}` ? 'disabled' : 'enabled'} label="Reconnect" aria-label={`Reconnect ${a.name}`} loading={working === `reconnect-${a.id}`} onClickButton={() => handleReconnect(p, a)} />
                      )}
                      <Button ref={keep(`disconnect-${a.id}`)} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Disconnect" aria-label={`Disconnect ${a.name}`} onClickButton={() => askToDisconnect(a)} />
                    </Cluster>
                    )}
                  </TableCell>
                </TableRow>
                );
              })}
            </Fragment>
          ))}
        </TableContainer>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a grouped `Form` with one `Section` per provider, 'Connect' as a Button, and 'Disconnect' in the `.destructive` role in a `confirmationDialog`. On Android use a list of rows that opens a confirm.
