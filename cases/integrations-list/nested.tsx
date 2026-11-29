'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Slack } from 'lucide-react';
import Modal from '../../components/modal';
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
