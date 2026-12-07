'use client';
import { useEffect, useRef, useState } from 'react';
import { Figma, Slack } from 'lucide-react';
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
