# What an agent may do

A person or an admin sets how much the agent does without asking, and which tools it may use.

For: an app, an agent

## Do

- Follow the rule 'A setting saves in place, or with one Save Button': each choice saves as soon as it is made, and shows nothing when it works.
- Offer three levels in a `RadioGroup`, named in plain words for what changes: 'Only suggest changes', 'Ask before every change', 'Ask before risky changes'.
- Give each level a `secondLabel` with an example: 'It drafts and checks alone. Every change to shared work, such as a page edit, a pull request or a deploy, waits for a yes.'
- Make plain how 'Ask before every change' differs: it asks even before it changes its own drafts.
- Say what counts as risky, under the levels.
- Keep every risky action behind a yes at every level, as the rule 'An agent asks before a risky action' says.
- Disable the group while it saves. When the save fails, put the old level back and say why under it: 'Could not save. Try again.'
- List the tools in a `TableContainer`, one row per tool, each with a line on what it does and a `SegmentedControl` of 'Allow', 'Ask' and 'Never'.
- Name each `SegmentedControl` for its row: 'Edit pages'.
- Offer only 'Ask' and 'Never' on a risky tool, and say why on its row: 'Risky: it changes what customers see, so it cannot be set to Allow.'
- List the apps that use these tools under the table, in a section titled 'Connected apps', each with who connected it and when, and 'Revoke'.
- Confirm 'Revoke' in the row, as the case 'API keys' does. Focus moves to 'Cancel' when the confirm opens, back to 'Revoke' on 'Cancel', and to the next row's 'Revoke' after the app is gone.
- Show everything read-only to a person who cannot change it, as the case 'No access' says.
- Give each table in 'Per tool' `TableContainer stackOnPhone`. On a phone each row stacks, with its setting under the text, so the text keeps the full width.

## Don't

- Do not ask for blocked tools in a free-text list. List every tool with its own control.
- Do not offer four or more levels whose names do not say what the agent does at each one.
- Do not let a risky tool be set to 'Allow'.
- Do not offer a level that lets the agent do a risky action alone.
- Do not revoke an app on the first press.

## Option: One level

Use when: One setting for how much the agent does without asking is enough.

Uses: `Alert`, `Center`, `FormField`, `Heading`, `Paragraph`, `RadioGroup`, `SettingsSection`, `Stack`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Alert from 'oneslash-design-system/components/alert';
import Paragraph from 'oneslash-design-system/components/paragraph';
import FormField from 'oneslash-design-system/components/formField';
import RadioGroup from 'oneslash-design-system/components/radioGroup';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// Three levels, each named for what the agent does at it, with an example. No level lets it do a risky action alone.
const levels = [
  { value: 'suggest', label: 'Only suggest changes', secondLabel: 'It drafts a fix and proposes it in the thread. It changes nothing itself.' },
  { value: 'ask-every', label: 'Ask before every change', secondLabel: 'It asks before every change, even to its own drafts.' },
  { value: 'ask-risky', label: 'Ask before risky changes', secondLabel: 'It drafts and checks alone. Every change to shared work, such as a page edit, a pull request or a deploy, waits for a yes.' },
];

// A real app reads `canChange` from the person's role. Only an admin can change how the agent works.
// The example shows an admin's view. A real app passes `canChange` from the person's role.
export default function AgentPermissionsLevels({ canChange = true }: { canChange?: boolean } = {}) {
  const [level, setLevel] = useState('ask-every');
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // The choice stands alone, so it saves as soon as it is made. Nothing shows when it works.
  // While the request runs the group is disabled. A real app puts the old level back if the save fails,
  // and says why in the FormField's error line: 'Could not save. Try again.'
  function choose(next: string) {
    if (saving || next === level) return;
    setLevel(next);
    setSaving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => setSaving(false), 900);
  }

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Agent</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">How Acme Agent works for everyone in this workspace.</Paragraph>
        </Stack>
        {/* One line at the top says why nothing can be changed, and who can. */}
        {!canChange && <Alert type="info" variant="inline" message="Only admins can change these settings. Your admin is Dana Lee." autoDismiss={false} />}
        <SettingsSection title="What Acme Agent does alone" description="Your choice saves as soon as you make it.">
          <FormField id="agent-permissions-levels-level" label="Level" help="Risky changes are any change to shared work, such as a page edit or a pull request, and messages to people outside Acme, deploys and deletes. They wait for a yes at every level.">
            {(f) => (
              <RadioGroup
                id={f.id}
                aria-describedby={f['aria-describedby']}
                aria-label="Level"
                options={levels}
                selectedValue={level}
                disabled={!canChange || saving}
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

## Option: Each tool

Use when: An admin sets each tool or action on its own.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `Paragraph`, `SegmentedControl`, `SettingsSection`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Plug } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Alert from 'oneslash-design-system/components/alert';
import Paragraph from 'oneslash-design-system/components/paragraph';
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

type Tool = { id: string; name: string; does: string; risky?: string };

const tools: Tool[] = [
  { id: 'read', name: 'Read pages and files', does: 'Reads the workspace to answer and to plan.' },
  { id: 'post', name: 'Post in threads', does: 'Posts replies and updates in Acme threads.' },
  { id: 'edit', name: 'Edit pages', does: 'Changes the text of a page.', risky: 'Risky: it changes shared work, so it cannot be set to Allow.' },
  { id: 'pull', name: 'Open pull requests', does: 'Proposes code changes for review.', risky: 'Risky: it changes shared work, so it cannot be set to Allow.' },
  { id: 'deploy', name: 'Deploy to production', does: 'Puts a change live.', risky: 'Risky: it changes what customers see, so it cannot be set to Allow.' },
  { id: 'delete', name: 'Delete files', does: 'Removes files from the workspace.', risky: 'Risky: a deleted file cannot be brought back, so it cannot be set to Allow.' },
];

const allOptions = [
  { value: 'allow', label: 'Allow' },
  { value: 'ask', label: 'Ask' },
  { value: 'never', label: 'Never' },
];
// A risky tool offers no 'Allow'.
const riskyOptions = allOptions.filter((o) => o.value !== 'allow');

type Client = { id: string; name: string; connected: string };

const firstClients: Client[] = [
  { id: 'cli', name: 'Acme CLI', connected: 'Connected by Ben Carter on Oct 3, 2026' },
  { id: 'slack', name: 'Acme for Slack', connected: 'Connected by Dana Lee on Aug 19, 2026' },
  { id: 'reports', name: 'Reporting script', connected: 'Connected by Omar Reyes on Nov 2, 2026' },
];

// A real app reads `canChange` from the person's role. Only an admin can change the tools.
// The example shows an admin's view. A real app passes `canChange` from the person's role.
export default function AgentPermissionsPerTool({ canChange = true }: { canChange?: boolean } = {}) {
  const [settings, setSettings] = useState<Record<string, Setting>>({ read: 'allow', post: 'allow', edit: 'ask', pull: 'ask', deploy: 'ask', delete: 'never' });
  const [savingTool, setSavingTool] = useState<string | null>(null);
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

  // The confirm opens in the row, with focus on 'Cancel'.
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
    later(() => {
      setRevoking(null);
      setConfirming(null);
      setClients((list) => list.filter((x) => x.id !== c.id));
      // The row is gone: focus goes to the next row's Revoke, or the one before it when it was the last.
      // With no client left, it goes to the guide Button in the empty list.
      focusNext.current = () => (neighbor ? revokeButtons.current[neighbor.id] : guideButton.current)?.focus();
      toastIds.current.push(toast({ type: 'success', message: `${c.name} revoked.` }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Agent tools</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">What Acme Agent may do in this workspace, for everyone.</Paragraph>
        </Stack>
        {/* One line at the top says why nothing can be changed, and who can. */}
        {!canChange && <Alert type="info" variant="inline" message="Only admins can change these settings. Your admin is Dana Lee." autoDismiss={false} />}

        <SettingsSection title="Tools" description="Each choice saves as soon as you make it. Ask means Acme Agent asks before each use.">
          <TableContainer stackOnPhone>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Tool</TableHeaderCell>
                <TableHeaderCell width="184px">Setting</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {tools.map((t) => (
              <TableRow key={t.id}>
                <TableCell>
                  <Stack gap="small">
                    {t.name}
                    <Paragraph size="body2" tone="secondary" measure="none">{t.risky ?? t.does}</Paragraph>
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
            ))}
          </TableContainer>
        </SettingsSection>

        <SettingsSection title="Connected apps" description="Apps that use Acme Agent from outside Acme. They can use the tools above.">
          {clients.length > 0 ? (
            <TableContainer stackOnPhone>
              {clients.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Stack gap="small">
                      {c.name}
                      <Paragraph size="body2" tone="secondary" measure="none">{confirming === c.id ? `Revoke ${c.name}? It stops working until someone connects it again.` : c.connected}</Paragraph>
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
                      canChange && (
                        <Cluster justify="end">
                          <Button ref={(el) => { revokeButtons.current[c.id] = el; }} size="small" type="tertiary" state={revoking ? 'disabled' : 'enabled'} label="Revoke" aria-label={`Revoke ${c.name}`} onClickButton={() => askToRevoke(c)} />
                        </Cluster>
                      )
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
              secondText="Apps you connect to Acme Agent appear here."
              action={<Button ref={guideButton} size="small" type="secondary" state="enabled" label="Read the Setup Guide" href="/docs/agent/clients" />}
            />
          )}
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```
