'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Slack } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import BrandIcon from '../../components/brandIcon';
import Icon from '../../components/icon';
import Tag from '../../components/tag';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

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
