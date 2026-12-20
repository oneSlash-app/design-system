'use client';
import { useEffect, useRef, useState } from 'react';
import { Plus, Server } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Alert from '../../components/alert';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Switch from '../../components/switch';
import SettingsSection from '../../components/settingsSection';
import EmptyBox from '../../components/emptyBox';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
type Status = 'Connected' | 'Needs reconnect';
type Tool = { id: string; name: string; does: string; on: boolean; fails?: boolean };

const server = { name: 'Plumvale CRM', short: 'Plumvale', connected: 'Connected by Ben Carter on Oct 3, 2026.' };
const failedMessage = 'Could not save. Try again.';

// A real app reads the tools from the server, and keeps each setting itself.
// A tool counts as risky unless the server says it only reads. A risky tool that is on still asks before each use.
const tools: Tool[] = [
  { id: 'search', name: 'Search contacts', does: 'Finds contacts by name, company or email.', on: true },
  { id: 'read', name: 'Read a deal', does: 'Reads the stage, the value and the notes of a deal.', on: true },
  { id: 'note', name: 'Add a note', does: 'Risky: it adds a note that the whole sales team sees. Acme Agent asks before each use.', on: true },
  { id: 'update', name: 'Update a deal', does: 'Risky: it changes the stage or the value of a deal. Acme Agent asks before each use.', on: true, fails: true },
  { id: 'delete', name: 'Delete a contact', does: 'Risky: it deletes a contact for good. Acme Agent asks before each use.', on: false },
];

// The server added these since the last visit. Nobody has seen them, so they start off.
const newTools: Tool[] = [
  { id: 'export', name: 'Export contacts', does: 'Reads every contact into one file. New on Nov 14, 2026.', on: false },
  { id: 'merge', name: 'Merge contacts', does: 'Risky: it joins two contacts into one. Acme Agent asks before each use. New on Nov 14, 2026.', on: false },
];

const everyTool = [...newTools, ...tools];

// The example shows an admin's view. A real app passes `canChange` from the person's role.
export default function ToolServerToolsOnOff({ canChange = true }: { canChange?: boolean } = {}) {
  const [values, setValues] = useState<Record<string, boolean>>(() => Object.fromEntries(everyTool.map((t) => [t.id, t.on])));
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Opens on a login that ran out, as if the person came to see why a run failed.
  const [status, setStatus] = useState<Status>('Needs reconnect');
  const [gone, setGone] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  // The minutes below count back from when the page opened.
  const [openedAt] = useState(() => Date.now());
  const [checkedMinutesAgo, setCheckedMinutesAgo] = useState(2 * 24 * 60);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastIds = useRef<string[]>([]);
  const connectButton = useRef<Focusable>(null);
  const disconnectButton = useRef<Focusable>(null);
  const cancelDisconnect = useRef<Focusable>(null);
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

  // Stands in for the request to the server.
  function later(callback: () => void, ms: number) {
    timers.current.push(setTimeout(callback, ms));
  }

  // Saves as soon as it changes. Nothing shows when it works. When it fails, the switch goes back and says why.
  // 'Update a deal' stands in for a save that fails.
  function handleChange(tool: Tool, next: boolean) {
    setErrors((current) => ({ ...current, [tool.id]: '' }));
    setBusy((current) => ({ ...current, [tool.id]: true }));
    setValues((current) => ({ ...current, [tool.id]: next }));
    later(() => {
      setBusy((current) => ({ ...current, [tool.id]: false }));
      if (tool.fails) {
        setValues((current) => ({ ...current, [tool.id]: !next }));
        setErrors((current) => ({ ...current, [tool.id]: failedMessage }));
      }
    }, 900);
  }

  // 'Reconnect' stands in for the server's own login page. A real app sends the browser there and back.
  function reconnect() {
    if (reconnecting) return;
    setReconnecting(true);
    later(() => {
      setReconnecting(false);
      setStatus('Connected');
      setCheckedMinutesAgo(0);
      // The new status says it works again, so no toast. 'Reconnect' is gone, so focus goes to 'Disconnect'.
      focusNext.current = () => disconnectButton.current?.focus();
    }, 1200);
  }

  // The confirm opens in the server's row, with focus on 'Cancel'.
  function askToDisconnect() {
    setConfirming(true);
    focusNext.current = () => cancelDisconnect.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to 'Disconnect'.
  function keepServer() {
    if (disconnecting) return;
    setConfirming(false);
    focusNext.current = () => disconnectButton.current?.focus();
  }

  function disconnect() {
    if (disconnecting) return;
    setDisconnecting(true);
    later(() => {
      setDisconnecting(false);
      setConfirming(false);
      setGone(true);
      // The server and its tools are gone, so a toast names it. Focus goes to 'Connect Tool Server'.
      focusNext.current = () => connectButton.current?.focus();
      toastIds.current.push(toast({ type: 'success', message: `${server.name} disconnected.` }));
    }, 1200);
  }

  function renderSwitch(t: Tool) {
    return (
      <Switch
        key={t.id}
        id={`tool-server-tools-${t.id}`}
        label={t.name}
        description={t.does}
        checked={values[t.id]}
        disabled={!canChange}
        busy={Boolean(busy[t.id])}
        error={errors[t.id] || undefined}
        onChange={(next) => handleChange(t, next)}
      />
    );
  }

  const line = confirming
    ? `Disconnect ${server.name}? Acme Agent loses its ${everyTool.length} tools at once. You can connect it again.`
    : status === 'Needs reconnect'
      ? `Ben Carter's ${server.short} login ran out on Nov 14, 2026. Acme Agent cannot use these tools until someone reconnects with their own login.`
      : server.connected;

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Cluster justify="between">
            <Heading level={1} size="h5">Tool servers</Heading>
            {/* It opens the case 'Connect a tool server'. */}
            {canChange && <Button ref={connectButton} size="small" type="primary" state="enabled" label="Connect Tool Server" decoIcon={Plus} onClickButton={() => console.info('Open Connect Tool Server')} />}
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">Tools that Acme Agent gets from other servers, for everyone in Acme.</Paragraph>
        </Stack>
        {/* One line at the top says why nothing can be changed, and who can. */}
        {!canChange && <Alert type="info" variant="inline" message="Only admins can change these settings. Your admin is Dana Lee." autoDismiss={false} />}

        {gone ? (
          <EmptyBox size="small" icon={Server} text="No tool servers" secondText="Servers you connect appear here with their tools." />
        ) : (
          <Stack gap="xlarge">
            {/* The server's row: its name, its status as the case 'Status of a connected source' says, and its Buttons. */}
            <Stack gap="medium">
              <Stack gap="small">
                <Heading level={2} size="h6">{server.name}</Heading>
                <Cluster gap="small">
                  <Tag variant="dot" size="small" color={status === 'Needs reconnect' ? 'warning' : 'default'} label={status} />
                  <Cluster gap="small">
                    <Paragraph size="caption" tone="secondary" measure="none">Answered</Paragraph>
                    <TimeStamp createdAt={openedAt - checkedMinutesAgo * 60 * 1000} dateFormat="relative" data={checkedMinutesAgo < 24 * 60 ? 'time' : 'date'} />
                  </Cluster>
                </Cluster>
                <Paragraph size="body2" tone={confirming ? 'primary' : 'secondary'} measure="none">{line}</Paragraph>
              </Stack>
              {canChange && (
                confirming ? (
                  <Cluster gap="small">
                    <Button ref={cancelDisconnect} size="small" type="tertiary" state={disconnecting ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel disconnecting ${server.name}`} onClickButton={keepServer} />
                    <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" aria-label={`Disconnect ${server.name}`} loading={disconnecting} onClickButton={disconnect} />
                  </Cluster>
                ) : (
                  <Cluster gap="small">
                    {status === 'Needs reconnect' && (
                      <Button size="small" type="primary" state="enabled" label="Reconnect" aria-label={`Reconnect ${server.name}`} loading={reconnecting} onClickButton={reconnect} />
                    )}
                    <Button ref={disconnectButton} size="small" type="tertiary" state={reconnecting ? 'disabled' : 'enabled'} label="Disconnect" aria-label={`Disconnect ${server.name}`} onClickButton={askToDisconnect} />
                  </Cluster>
                )
              )}
            </Stack>

            <SettingsSection level={3} title="New tools" description={`${server.name} added these on Nov 14, 2026. They stay off until you turn them on.`}>
              {newTools.map(renderSwitch)}
            </SettingsSection>

            <SettingsSection level={3} title="Tools" description="Each switch saves as soon as you change it.">
              {tools.map(renderSwitch)}
            </SettingsSection>
          </Stack>
        )}
      </Stack>
    </Center>
  );
}
