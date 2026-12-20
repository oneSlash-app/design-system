'use client';
import { useEffect, useRef, useState } from 'react';
import { Plug } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SettingsSection from '../../components/settingsSection';
import CopyField from '../../components/copyField';
import Accordion from '../../components/accordion';
import List from '../../components/list';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import EmptyBox from '../../components/emptyBox';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// The address is not a secret, so it is never shortened by hand. The agent asks the person to log in to Acme when it connects.
const address = 'https://acme.example/mcp';

// One set of steps per kind of client. Each set was run on that client before it was listed here.
const guides = [
  {
    id: 'desktop',
    title: 'A desktop assistant',
    steps: ['Open the settings of the assistant and choose Tool servers.', 'Choose Add server and paste the address.', 'Log in to Acme when the assistant asks, and choose Allow.'],
  },
  {
    id: 'editor',
    title: 'A code editor',
    steps: ['Open the settings of the editor and search for tool servers.', 'Add a server named Acme and paste the address.', 'Log in to Acme in the browser tab that opens, and choose Allow.'],
  },
];

type Client = { id: string; name: string; connected: string };

const firstClients: Client[] = [
  { id: 'desktop', name: 'Desktop assistant', connected: 'Connected by Dana Lee on Oct 3, 2026' },
  { id: 'editor', name: 'Code editor', connected: 'Connected by Dana Lee on Nov 2, 2026' },
  { id: 'script', name: 'Reporting script', connected: 'Connected by Dana Lee on Nov 9, 2026' },
];

export default function OwnAgentSetupInSettings() {
  const [clients, setClients] = useState(firstClients);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastIds = useRef<string[]>([]);
  const cancelRevoke = useRef<Focusable>(null);
  const guideButton = useRef<Focusable>(null);
  // Each row's Revoke button by client id, so focus can move to one when the button that had it is gone.
  const revokeButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops every request and closes every toast it opened.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // The confirm opens in the row, with focus on 'Cancel', as the case 'What an agent may do' says.
  function askToRevoke(c: Client) {
    setConfirming(c.id);
    focusNext.current = () => cancelRevoke.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's Revoke button.
  function keepClient(c: Client) {
    if (revoking) return;
    setConfirming(null);
    focusNext.current = () => revokeButtons.current[c.id]?.focus();
  }

  function revoke(c: Client) {
    if (revoking) return;
    const at = clients.findIndex((x) => x.id === c.id);
    const neighbor = clients[at + 1] ?? clients[at - 1];
    setRevoking(c.id);
    // Stands in for the request to the server.
    timers.current.push(setTimeout(() => {
      setRevoking(null);
      setConfirming(null);
      setClients((list) => list.filter((x) => x.id !== c.id));
      // The row is gone: focus goes to the next row's Revoke, or the one before it when it was the last.
      // With no app left, it goes to 'Setup Guide' in the empty list.
      focusNext.current = () => (neighbor ? revokeButtons.current[neighbor.id] : guideButton.current)?.focus();
      toastIds.current.push(toast({ type: 'success', message: `${c.name} revoked.` }));
    }, 1200));
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Agents</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Use Acme from an agent you already have.</Paragraph>
        </Stack>

        <SettingsSection id="own-agent-setup-in-settings-address" title="Your own agent" description="Your agent can search and read this workspace as you. Add this address to it.">
          {/* Copied whole with one Button, even where a narrow phone cuts its end in the field. The Button reads 'Copied' for 2 seconds. No password or key is asked for. */}
          <CopyField id="own-agent-setup-in-settings-field" label="Server address" value={address} mono />
          <Paragraph tone="secondary" size="body2" measure="none">The address is not a secret. Your agent asks you to log in to Acme when it connects.</Paragraph>
          {/* The first client's steps are open, so one set of steps shows without a press. */}
          <Accordion
            id="own-agent-setup-in-settings-steps"
            headingLevel={3}
            defaultOpen={[guides[0].id]}
            items={guides.map((g) => ({ id: g.id, title: g.title, content: <List marker="number" size="body2" tone="secondary" items={g.steps} /> }))}
          />
        </SettingsSection>

        <SettingsSection id="own-agent-setup-in-settings-apps" title="Connected apps" description="Agents that use Acme as you. Revoke one to end its access.">
          {clients.length > 0 ? (
            <TableContainer stackOnPhone>
              {clients.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Stack gap="small">
                      {c.name}
                      <Paragraph size="body2" tone="secondary" measure="none">{confirming === c.id ? `Revoke ${c.name}? It stops working until you connect it again.` : c.connected}</Paragraph>
                    </Stack>
                  </TableCell>
                  {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                  <TableCell width="168px" align="right">
                    {confirming === c.id ? (
                      <Cluster gap="small" justify="end">
                        <Button ref={cancelRevoke} size="small" type="tertiary" state={revoking ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel revoking ${c.name}`} onClickButton={() => keepClient(c)} />
                        <Button size="small" type="primary" color="danger" state="enabled" label="Revoke" aria-label={`Revoke ${c.name}`} loading={revoking === c.id} onClickButton={() => revoke(c)} />
                      </Cluster>
                    ) : (
                      <Cluster justify="end">
                        <Button ref={(el) => { revokeButtons.current[c.id] = el; }} size="small" type="tertiary" state={revoking ? 'disabled' : 'enabled'} label="Revoke" aria-label={`Revoke ${c.name}`} onClickButton={() => askToRevoke(c)} />
                      </Cluster>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableContainer>
          ) : (
            <EmptyBox
              size="small"
              icon={Plug}
              text="No connected apps"
              secondText="An agent you connect with the address above appears here."
              action={<Button ref={guideButton} size="small" type="secondary" state="enabled" label="Setup Guide" href="/docs/agents" />}
            />
          )}
        </SettingsSection>
      </Stack>
    </Center>
  );
}
