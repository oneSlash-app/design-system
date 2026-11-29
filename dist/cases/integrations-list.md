# Integrations

A person connects the product to other tools, sees which ones are connected and disconnects them.

**Not built yet:** Scindo on the web gives each provider its own section with a heading and no logo, and the Disconnect Button is an icon-only `IconButton` with a tooltip. It labels the Button 'Connecting...' while it runs. A GitHub repository whose token ran out shows red text 'Token expired', with no 'Reconnect' Button. Its disconnect confirm already says what stops.

## Do

- Show each provider in a row: its logo, its name and one line on what connecting does: 'Link pull requests to tasks and close tasks when they merge.'
- Use `BrandIcon` for a logo it has, and a Lucide icon in `Icon` for the others. Both are decorative, because the name sits beside them.
- Show 'Connect' on a provider that is not connected, and its account beside 'Disconnect' once it is. Name the provider in each `aria-label`: 'Connect Slack'.
- Show a `Tag` with `color="warning"` that reads 'Needs attention', and a primary 'Reconnect', on a connection whose access ran out. Say in the line what is wrong.
- Confirm 'Disconnect' in a small Modal titled with the provider, as the rule 'A confirm says exactly what will happen' says: 'Disconnect Slack'. Say what stops and that the person can connect again.
- Show `loading` on 'Connect' and 'Reconnect' while the sign-in runs, and keep the label. Disable the other Buttons until it ends.
- Group the accounts under their provider, with 'Add Account' on the provider's row, for a provider that holds several. Each account has its own 'Reconnect' and 'Disconnect'.
- Name the account in each account's `aria-label`: 'Disconnect acme-labs'. Disconnecting one account leaves the others connected.
- Show a connection the person cannot change as read-only, with one line that says who can: 'Only admins can change this.'

## Don't

- Do not use an icon-only Button for Disconnect. It names no provider.
- Do not label a running Button 'Connecting...'. It keeps its label and shows `loading`.
- Do not disconnect on the first click.
- Do not show red text as the only sign that access ran out. Add the 'Needs attention' Tag and a 'Reconnect' Button.
- Do not give each provider its own page section with a heading and no logo. Put them in one list.

## Option: One row per provider

Use when: A few providers, and each one holds a single account.

Uses: `BrandIcon`, `Button`, `Center`, `Cluster`, `Heading`, `Icon`, `Modal`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Tag`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Figma, Slack } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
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
  const [confirming, setConfirming] = useState<Provider | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Stops every request if the example goes away before they end.
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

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

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleClose() {
    if (working) return;
    setConfirming(null);
  }

  function handleDisconnect(p: Provider) {
    if (working) return;
    setWorking(p.id);
    later(() => {
      setWorking(null);
      setConfirming(null);
      setConnected((current) => ({ ...current, [p.id]: false }));
      setNeedsAttention((current) => ({ ...current, [p.id]: false }));
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Connect the tools your team already uses.</Paragraph>
        </Stack>
        <TableContainer>
          {providers.map((p) => {
            const isConnected = Boolean(connected[p.id]);
            const attention = isConnected && Boolean(needsAttention[p.id]);
            const busy = working === p.id;
            return (
              <TableRow key={p.id}>
                <TableCell width="56px">{renderLogo(p)}</TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Cluster gap="small">
                      <Heading level={2} size="subtitle1">{p.name}</Heading>
                      {attention && <Tag variant="contained" size="small" color="warning" label="Needs attention" />}
                    </Cluster>
                    <Paragraph tone="secondary" size="body2" measure="none">
                      {attention ? 'Access ran out. Reconnect to keep it working.' : p.does}
                    </Paragraph>
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="340px">
                  {isConnected ? (
                    <Cluster gap="small" justify="end">
                      <Paragraph size="body2" measure="none">{p.account}</Paragraph>
                      {attention && <Button size="small" type="primary" state={working && !busy ? 'disabled' : 'enabled'} label="Reconnect" aria-label={`Reconnect ${p.name}`} loading={busy} onClickButton={() => handleConnect(p)} />}
                      <Button size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Disconnect" aria-label={`Disconnect ${p.name}`} onClickButton={() => setConfirming(p)} />
                    </Cluster>
                  ) : (
                    <Cluster gap="small" justify="end">
                      <Button size="small" type="secondary" state={working && !busy ? 'disabled' : 'enabled'} label="Connect" aria-label={`Connect ${p.name}`} loading={busy} onClickButton={() => handleConnect(p)} />
                    </Cluster>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableContainer>
      </Stack>
      <Modal
        isOpen={confirming !== null}
        size="small"
        title={confirming ? `Disconnect ${confirming.name}` : 'Disconnect'}
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" loading={Boolean(working)} onClickButton={() => confirming && handleDisconnect(confirming)} />
          </>
        }
      >
        {confirming && (
          <Paragraph measure="none">{confirming.stops} You can connect {confirming.name} again any time.</Paragraph>
        )}
      </Modal>
    </Center>
  );
}
```

## Option: Accounts under each provider

Use when: A provider can hold several accounts or teams, such as the organizations of one GitHub login.

Uses: `BrandIcon`, `Button`, `Center`, `Cluster`, `Heading`, `Icon`, `Modal`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Tag`

```tsx
'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Slack } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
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
  const [confirming, setConfirming] = useState<{ provider: Provider; account: Account } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Stops every request if the example goes away before they end.
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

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

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleClose() {
    if (working) return;
    setConfirming(null);
  }

  function handleDisconnect(p: Provider, a: Account) {
    if (working) return;
    setWorking(`remove-${a.id}`);
    later(() => {
      setWorking(null);
      setConfirming(null);
      update(p.id, (accounts) => accounts.filter((x) => x.id !== a.id));
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">A tool can hold several accounts. Each one connects and disconnects on its own.</Paragraph>
        </Stack>
        <TableContainer>
          {providers.map((p) => (
            <Fragment key={p.id}>
              <TableRow>
                <TableCell width="56px">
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
              {p.accounts.map((a) => (
                <TableRow key={a.id}>
                  <TableCell width="56px">{''}</TableCell>
                  <TableCell>
                    <Stack gap="small">
                      <Cluster gap="small">
                        <Heading level={3} size="subtitle1">{a.name}</Heading>
                        {a.attention && <Tag variant="contained" size="small" color="warning" label="Needs attention" />}
                      </Cluster>
                      <Paragraph tone="secondary" size="body2" measure="none">{a.detail}</Paragraph>
                    </Stack>
                  </TableCell>
                  <TableCell width="240px">
                    <Cluster gap="small" justify="end">
                      {a.attention && (
                        <Button size="small" type="primary" state={working && working !== `reconnect-${a.id}` ? 'disabled' : 'enabled'} label="Reconnect" aria-label={`Reconnect ${a.name}`} loading={working === `reconnect-${a.id}`} onClickButton={() => handleReconnect(p, a)} />
                      )}
                      <Button size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Disconnect" aria-label={`Disconnect ${a.name}`} onClickButton={() => setConfirming({ provider: p, account: a })} />
                    </Cluster>
                  </TableCell>
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableContainer>
      </Stack>
      <Modal
        isOpen={confirming !== null}
        size="small"
        title={confirming ? `Disconnect ${confirming.account.name}` : 'Disconnect'}
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" loading={Boolean(working)} onClickButton={() => confirming && handleDisconnect(confirming.provider, confirming.account)} />
          </>
        }
      >
        {confirming && (
          <Paragraph measure="none">
            {confirming.provider.stops} You can connect {confirming.account.name} again any time.
          </Paragraph>
        )}
      </Modal>
    </Center>
  );
}
```

## Native

On Apple use a grouped `Form` with one `Section` per provider, 'Connect' as a Button, and 'Disconnect' in the `.destructive` role in a `confirmationDialog`. On Android use a list of rows that opens a confirm.

Seen in: Scindo.
