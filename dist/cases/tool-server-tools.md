# Tools of a connected server

A tool server is connected. An admin sees its tools, sets what the agent may do with each one, checks that the server still works, and disconnects it.

For: an app, an agent

## Do

- Show each connected server with its name, its status and its tools under it. 'Manage Tools' in the case 'Connect a tool server' leads here.
- Show the status as the case 'Status of a connected source' says: a dot `Tag` that reads 'Connected', 'Needs reconnect' or 'Not responding', with a `TimeStamp` for when the server last answered.
- Say under the status who connected the server and when: 'Connected by Ben Carter on Oct 3, 2026.' When something is wrong, say there what it is and that the agent cannot use the tools until it is fixed.
- Give a login that ran out a primary 'Reconnect', and a server that does not answer a secondary 'Try Again'. Name both for the server. Move focus to 'Disconnect' when either works.
- Keep the tools and their settings on screen while the server is down. The settings are yours, not the server's.
- List every tool with the server's line on what it does. Use the same three words as the case 'What an agent may do': 'Allow', 'Ask' and 'Never', in a `SegmentedControl` named for its tool.
- Count a tool as risky unless the server says it only reads. Offer a risky tool only 'Ask' and 'Never', and say why on its row: 'Risky: it deletes a contact for good, so it cannot be set to Allow.'
- Use a `Switch` for each tool when a tool is only on or off, as the case 'On and off settings' says. A risky tool that is on still asks before each use, as the rule 'An agent asks before a risky action' says. Say so in its `description`.
- Save each choice as soon as it is made, as the rule 'A setting saves in place, or with one Save Button' says. When a save fails, put the old value back and say why beside it.
- Put the tools the server added since the last visit in their own section, 'New tools', above the others. Say when they appeared. They start on 'Never', or off.
- Keep a new tool in 'New tools' until the next visit, so its row does not jump when it is set.
- Confirm 'Disconnect' in the server's row, as the case 'API keys' confirms 'Revoke': the row asks 'Disconnect Plumvale CRM?', says how many tools the agent loses, and shows 'Cancel' and a danger 'Disconnect'.
- Move focus with the confirm: to 'Cancel' when it opens, back to 'Disconnect' on 'Cancel', and to 'Connect Tool Server' once the server is gone. Then show a toast that names the server.
- Offer 'Connect Tool Server' at the top of the page. It opens the case 'Connect a tool server'.
- Show everything read-only to a person who cannot change it, as the case 'No access' says: one line at the top says who can, the controls are disabled, and 'Reconnect' and 'Disconnect' are left out.
- Give each table of tools `TableContainer stackOnPhone`. On a phone each row stacks, with its setting under the text, so the text keeps the full width.

## Don't

- Do not show the tools as a list nobody can change.
- Do not ask for blocked tools in a free-text list. Give every tool its own control.
- Do not let a risky tool be set to 'Allow'.
- Do not turn on a tool the server added later. Nobody has seen it yet.
- Do not hide the tools while the server does not answer.
- Do not show a dot with no word for the status, and do not blink it.
- Do not disconnect a server on the first press.
- Do not name a tool only by its code name, such as 'crm_contacts_delete', when the server gives a title.

## Option: Allow, Ask or Never for each tool

Use when: An admin decides tool by tool whether the agent asks first.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `Paragraph`, `SegmentedControl`, `SettingsSection`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `TimeStamp`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Plus, Server } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Alert from 'oneslash-design-system/components/alert';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
type Setting = 'allow' | 'ask' | 'never';
type Status = 'Connected' | 'Not responding';
type Tool = { id: string; name: string; does: string; risky?: boolean };

const server = { name: 'Plumvale CRM', connected: 'Connected by Ben Carter on Oct 3, 2026.' };

// A real app reads the tools from the server, and keeps each setting itself.
// A tool counts as risky unless the server says it only reads.
const tools: Tool[] = [
  { id: 'search', name: 'Search contacts', does: 'Finds contacts by name, company or email.' },
  { id: 'read', name: 'Read a deal', does: 'Reads the stage, the value and the notes of a deal.' },
  { id: 'note', name: 'Add a note', does: 'Risky: it adds a note that the whole sales team sees, so it cannot be set to Allow.', risky: true },
  { id: 'update', name: 'Update a deal', does: 'Risky: it changes the stage or the value of a deal, so it cannot be set to Allow.', risky: true },
  { id: 'delete', name: 'Delete a contact', does: 'Risky: it deletes a contact for good, so it cannot be set to Allow.', risky: true },
];

// The server added these since the last visit. Nobody has seen them, so they start on Never.
const newTools: Tool[] = [
  { id: 'export', name: 'Export contacts', does: 'Reads every contact into one file. New on Nov 14, 2026.' },
  { id: 'merge', name: 'Merge contacts', does: 'Risky: it joins two contacts into one, so it cannot be set to Allow. New on Nov 14, 2026.', risky: true },
];

const allOptions = [
  { value: 'allow', label: 'Allow' },
  { value: 'ask', label: 'Ask' },
  { value: 'never', label: 'Never' },
];
// A risky tool offers no 'Allow'.
const riskyOptions = allOptions.filter((o) => o.value !== 'allow');

// The example shows an admin's view. A real app passes `canChange` from the person's role.
export default function ToolServerToolsPerTool({ canChange = true }: { canChange?: boolean } = {}) {
  const [settings, setSettings] = useState<Record<string, Setting>>({ search: 'allow', read: 'allow', note: 'ask', update: 'ask', delete: 'never', export: 'never', merge: 'never' });
  const [savingTool, setSavingTool] = useState<string | null>(null);
  // Opens on a server that stopped answering, as if the person came to see why a run failed.
  const [status, setStatus] = useState<Status>('Not responding');
  const [gone, setGone] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  // The minutes below count back from when the page opened.
  const [openedAt] = useState(() => Date.now());
  const [checkedMinutesAgo, setCheckedMinutesAgo] = useState(35);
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

  // Each row's choice stands alone, so it saves as soon as it is made, and shows nothing when it works.
  // A press on a row that is still saving does nothing. The row stays enabled, so focus stays on it.
  function choose(tool: Tool, next: string) {
    if (!canChange || savingTool === tool.id || next === settings[tool.id]) return;
    setSettings((current) => ({ ...current, [tool.id]: next as Setting }));
    setSavingTool(tool.id);
    later(() => setSavingTool((id) => (id === tool.id ? null : id)), 900);
  }

  // 'Try Again' asks the server at once. It answers here.
  function tryAgain() {
    if (retrying) return;
    setRetrying(true);
    later(() => {
      setRetrying(false);
      setStatus('Connected');
      setCheckedMinutesAgo(0);
      // The new status says it works again, so no toast. 'Try Again' is gone, so focus goes to 'Disconnect'.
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

  function renderRows(list: Tool[]) {
    return list.map((t) => (
      <TableRow key={t.id}>
        <TableCell>
          <Stack gap="small">
            {t.name}
            <Paragraph size="body2" tone="secondary" measure="none">{t.does}</Paragraph>
          </Stack>
        </TableCell>
        <TableCell width="184px">
          <SegmentedControl
            size="small"
            aria-label={t.name}
            options={t.risky ? riskyOptions : allOptions}
            value={settings[t.id]}
            disabled={!canChange}
            onChange={(next) => choose(t, next)}
          />
        </TableCell>
      </TableRow>
    ));
  }

  const toolCount = tools.length + newTools.length;
  const line = confirming
    ? `Disconnect ${server.name}? Acme Agent loses its ${toolCount} tools at once. You can connect it again.`
    : status === 'Not responding'
      ? `${server.name} has not answered since 2:05 PM. Acme Agent cannot use its tools until it does. Acme tries again every 10 minutes.`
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
                  <Tag variant="dot" size="small" color={status === 'Not responding' ? 'error' : 'default'} label={status} />
                  <Cluster gap="small">
                    <Paragraph size="caption" tone="secondary" measure="none">Answered</Paragraph>
                    <TimeStamp createdAt={openedAt - checkedMinutesAgo * 60 * 1000} dateFormat="relative" data="time" />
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
                    {status === 'Not responding' && (
                      <Button size="small" type="secondary" state="enabled" label="Try Again" aria-label={`Try again to reach ${server.name}`} loading={retrying} onClickButton={tryAgain} />
                    )}
                    <Button ref={disconnectButton} size="small" type="tertiary" state={retrying ? 'disabled' : 'enabled'} label="Disconnect" aria-label={`Disconnect ${server.name}`} onClickButton={askToDisconnect} />
                  </Cluster>
                )
              )}
            </Stack>

            <SettingsSection level={3} title="New tools" description={`${server.name} added these on Nov 14, 2026. They stay on Never until you set them.`}>
              <TableContainer stackOnPhone>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Tool</TableHeaderCell>
                    <TableHeaderCell width="184px">Setting</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                {renderRows(newTools)}
              </TableContainer>
            </SettingsSection>

            <SettingsSection level={3} title="Tools" description="Each choice saves as soon as you make it. Ask means Acme Agent asks before each use.">
              <TableContainer stackOnPhone>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Tool</TableHeaderCell>
                    <TableHeaderCell width="184px">Setting</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                {renderRows(tools)}
              </TableContainer>
            </SettingsSection>
          </Stack>
        )}
      </Stack>
    </Center>
  );
}
```

## Option: Each tool on or off

Use when: The agent already asks before every risky use, so a tool only needs to be on or off.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `Paragraph`, `SettingsSection`, `Stack`, `Switch`, `Tag`, `TimeStamp`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Plus, Server } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Alert from 'oneslash-design-system/components/alert';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Switch from 'oneslash-design-system/components/switch';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a grouped `Form` with one `Section` for the server and one for its tools. Use a `Picker` with the three choices in each tool's row, or a `Toggle`. Put 'Disconnect' in the `.destructive` role in a `confirmationDialog`. On Android use a list with a `Switch` in each row.
