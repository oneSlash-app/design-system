# API keys

A person makes keys that let a script or a service use the product as them, and revokes keys they no longer use.

For: an app

## Do

- List each key with its name, the start of the key in the mono face, when it was created and when it was last used. Say 'Never used' when it was not.
- Show only a prefix of 14 characters in the list, with an ellipsis. Never show a whole key again once the Modal is closed.
- Open a Modal titled 'Create Key' from a 'Create Key' Button, with 'Name', and 'Expires on' when keys can expire, as the case 'Date field' says. Then 'Cancel' and 'Create'.
- Say under the name what to put in it: 'Say what will use it, such as CI pipeline.'
- Keep the Modal open when the key is made, change its title to 'Key Created' and show the key in a `CopyField` with `reveal="once"` and `mono`. The field says 'Copy it now. You will not see it again.'
- Give the Modal one Button, 'Done'. Ignore Escape and a click outside while the key shows, so a stray click cannot lose it.
- Confirm 'Revoke' in the row, as the case 'Delete confirm' does: the row asks 'Revoke CI pipeline?' and shows 'Cancel' and a danger 'Revoke'. Then show a toast: 'CI pipeline key revoked.'
- Give each row's 'Revoke', and the confirm's 'Cancel' and 'Revoke', an `aria-label` that names the key: 'Revoke CI pipeline' and 'Cancel revoking CI pipeline'.
- Move focus with the confirm, since the button that had it goes away: to 'Cancel' when the confirm opens, back to the row's 'Revoke' on Cancel, and after a revoke to the next row's 'Revoke', or the one before it on the last row. With no key left, focus goes to 'Create Key'.
- Show `EmptyBox` with 'No API keys' when the list is empty, as the rule 'An empty list says what will fill it' says.
- Disable the name field while the key is made, and show `loading` on the Button without changing its label.
- Give the list `TableContainer stackOnPhone`. On a phone each row stacks, with its Button last, so nothing scrolls sideways.
- Give each cell after the name a `label` that repeats its column's header, such as `label="Created"`. A stacked row shows it.

## Don't

- Do not show a whole key in the list, in a toast or in a URL.
- Do not revoke a key on the first click.
- Do not label the Button 'Create' on the page. Name the thing: 'Create Key'.
- Do not close the Modal when the key is made, because the person has not copied it yet.
- Do not put the key in a plain field the person has to select by hand. Use `CopyField`.
- Do not use an icon-only Button for Revoke. It names no key.

## Example: A list of keys with a create Modal

Uses: `Button`, `Center`, `Cluster`, `CopyField`, `EmptyBox`, `Form`, `Heading`, `Modal`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `TextField`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { KeyRound, Plus } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import CopyField from 'oneslash-design-system/components/copyField';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Key = { id: string; name: string; prefix: string; created: string; lastUsed: string };

const firstKeys: Key[] = [
  { id: 'k1', name: 'CI pipeline', prefix: 'acme_live_7Hd2', created: 'Oct 3, 2026', lastUsed: 'Today' },
  { id: 'k2', name: 'Reporting script', prefix: 'acme_live_Qm4x', created: 'Aug 19, 2026', lastUsed: 'Nov 20, 2026' },
];

// The key the server made. A real app gets it once, in the reply to the create request, and never again.
const madeKey = 'acme_live_4f9kQ27xLmT4vB8cRw1ZdN6yHs3P';
const prefixLength = 14;

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

export default function ApiKeysList() {
  // Opens on the new key, as if the person just chose Create. The list already holds it, without the key.
  const [keys, setKeys] = useState<Key[]>(() => [
    { id: 'k3', name: 'Deploy bot', prefix: madeKey.slice(0, prefixLength), created: 'Today', lastUsed: 'Never used' },
    ...firstKeys,
  ]);
  const [open, setOpen] = useState(true);
  const [shownKey, setShownKey] = useState<string | null>(madeKey);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Gives each new key its own id, so no two rows share a key.
  const keyCount = useRef(0);
  const toastIds = useRef<string[]>([]);
  const createButton = useRef<Focusable>(null);
  const cancelRevoke = useRef<Focusable>(null);
  // Each row's Revoke button by key id, so focus can move to one when the button that had it is gone.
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

  function handleOpen() {
    setName('');
    setNameError('');
    setShownKey(null);
    setOpen(true);
  }

  // Escape, a click outside and Cancel close the first step, except while the request runs.
  // Once the key shows, only 'Done' closes it, so a stray click cannot throw the key away.
  function handleClose() {
    if (creating || shownKey) return;
    setOpen(false);
  }

  // 'Done' drops the key from the page. It is not kept anywhere else.
  function handleDone() {
    setOpen(false);
    setShownKey(null);
  }

  function handleCreate() {
    if (creating) return;
    if (!name.trim()) {
      setNameError('Enter a name for the key.');
      return;
    }
    setNameError('');
    setCreating(true);
    later(() => {
      setCreating(false);
      keyCount.current += 1;
      const id = `new-${keyCount.current}`;
      setKeys((list) => [{ id, name: name.trim(), prefix: madeKey.slice(0, prefixLength), created: 'Today', lastUsed: 'Never used' }, ...list]);
      setShownKey(madeKey);
    }, 1200);
  }

  // The confirm opens in the row, with focus on 'Cancel'.
  function askToRevoke(key: Key) {
    setConfirming(key.id);
    focusNext.current = () => cancelRevoke.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's Revoke button.
  function keepKey(key: Key) {
    setConfirming(null);
    focusNext.current = () => revokeButtons.current[key.id]?.focus();
  }

  function handleRevoke(key: Key) {
    if (revoking) return;
    const at = keys.findIndex((k) => k.id === key.id);
    const neighbor = keys[at + 1] ?? keys[at - 1];
    setRevoking(key.id);
    later(() => {
      setRevoking(null);
      setConfirming(null);
      setKeys((list) => list.filter((k) => k.id !== key.id));
      // The row is gone: focus goes to the next row's Revoke, or the one before it when it was the last.
      // With no key left, it goes to 'Create Key'.
      focusNext.current = () => (neighbor ? revokeButtons.current[neighbor.id] : createButton.current)?.focus();
      toastIds.current.push(toast({ type: 'success', message: `${key.name} key revoked.` }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <Cluster justify="between">
            <Heading level={1} size="h5">API keys</Heading>
            <Button ref={createButton} size="small" type="primary" state="enabled" label="Create Key" decoIcon={Plus} onClickButton={handleOpen} />
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">Keys let a script or a service use Acme as you. The list shows the start of each key, never the whole key.</Paragraph>
        </Stack>

        {keys.length > 0 ? (
          <TableContainer stackOnPhone>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell width="150px">Key</TableHeaderCell>
                <TableHeaderCell width="100px">Created</TableHeaderCell>
                <TableHeaderCell width="100px">Last used</TableHeaderCell>
                <TableHeaderCell width="200px">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {keys.map((k) => (
              <TableRow key={k.id}>
                <TableCell>{k.name}</TableCell>
                <TableCell width="150px" label="Key">
                  <Paragraph mono size="body2" measure="none">{k.prefix}…</Paragraph>
                </TableCell>
                <TableCell width="100px" label="Created">{k.created}</TableCell>
                <TableCell width="100px" label="Last used">{k.lastUsed}</TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="200px">
                  {confirming === k.id ? (
                    <Stack gap="small">
                      <Paragraph size="body2" measure="none">Revoke {k.name}?</Paragraph>
                      <Cluster gap="small">
                        <Button ref={cancelRevoke} size="small" type="tertiary" state={revoking === k.id ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel revoking ${k.name}`} onClickButton={() => keepKey(k)} />
                        <Button size="small" type="primary" color="danger" state="enabled" label="Revoke" aria-label={`Revoke ${k.name}`} loading={revoking === k.id} onClickButton={() => handleRevoke(k)} />
                      </Cluster>
                    </Stack>
                  ) : (
                    <Button ref={(el) => { revokeButtons.current[k.id] = el; }} size="small" type="tertiary" state={revoking ? 'disabled' : 'enabled'} label="Revoke" aria-label={`Revoke ${k.name}`} onClickButton={() => askToRevoke(k)} />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableContainer>
        ) : (
          <EmptyBox size="small" icon={KeyRound} text="No API keys" secondText="Keys you create appear here." />
        )}
      </Stack>

      <Modal
        isOpen={open}
        size="medium"
        initialFocus="body"
        title={shownKey ? 'Key Created' : 'Create Key'}
        onClose={handleClose}
        actions={
          shownKey ? (
            <Button size="small" type="primary" state="enabled" label="Done" onClickButton={handleDone} />
          ) : (
            <>
              <Button size="small" type="tertiary" state={creating ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
              <Button size="small" type="primary" state="enabled" label="Create" loading={creating} onClickButton={handleCreate} />
            </>
          )
        }
      >
        {shownKey ? (
          <Stack gap="medium">
            <Paragraph measure="none">Use this key where the service asks for one. Anyone who has it can use Acme as you.</Paragraph>
            {/* `reveal="once"` adds the line that says the key will not show again. */}
            <CopyField id="api-keys-key" label="API key" value={shownKey} mono reveal="once" />
          </Stack>
        ) : (
          <Form aria-label="Create key" onSubmit={handleCreate}>
            <TextField id="api-keys-name" label="Name" value={name} disabled={creating} error={Boolean(nameError)} errorText={nameError} helperText="Say what will use it, such as CI pipeline." onChange={(e) => { setName(e.target.value); setNameError(''); }} />
          </Form>
        )}
      </Modal>
    </Center>
  );
}
```

## Native

On Apple use a `Table` with a monospaced prefix, a `.destructive` Button that asks in a `confirmationDialog`, and a sheet that shows the new key once with a Copy Button.
