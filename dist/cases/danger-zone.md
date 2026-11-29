# Danger zone

A settings page offers actions that cannot be undone, such as deleting an account or a workspace, or leaving one.

**Not built yet:** Scindo on the web hides its danger zone in a native `details` element, with a plain grey title instead of the danger color. Neither Scindo nor Commentify lets a person leave a workspace or a team: Leave Workspace has no product behind it yet.

## Do

- Put the actions in a `SettingsSection tone="danger"` titled 'Danger zone', or titled with the action, such as 'Delete workspace'. It is the last section on the page.
- Hide them behind a 'Show Danger Zone' Button when the page has more above it. Give the Button `aria-expanded`, and change its label to 'Hide Danger Zone' while they show.
- Say what is deleted and what is kept, above the action: 'Messages and tasks you shared stay with your team.'
- Delete an account or a workspace as the case 'Type to confirm' says: the field shows in place, 'Cancel' comes first, and the danger Button stays disabled until the text matches exactly.
- Type a fixed word such as DELETE for an account. Type the name for a workspace: 'Type Acme to confirm'.
- Leave a workspace with a plain confirm in a small Modal, as the case 'Delete confirm' says. Name the action with the title's verb: the title is 'Leave Workspace' and the Button is 'Leave'.
- Give 'Leave' the plain primary color. Leaving destroys nothing, and an owner can invite the person again.
- Show a page that says it is done when the account or workspace is gone. The page that showed it is gone too.
- Mark the section with the danger color on the title and the hairline. `SettingsSection` does both.

## Don't

- Do not put a danger zone above the settings that people use every day.
- Do not delete on the first click. Ask the person to type, or to confirm.
- Do not ask someone to type for leaving a workspace. A plain confirm is enough.
- Do not change the Button's label while it is loading, such as to 'Deleting…'.
- Do not hide what is kept. Say it before the person confirms.
- Do not use a native `details` element. Use a Button with `aria-expanded`.

## Option: Hidden until asked for

Use when: The page has more above it, and most visits have no use for these actions.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Paragraph`, `SettingsSection`, `Stack`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// An account has no name to type, so the person types a fixed word.
const word = 'DELETE';

export default function DangerZoneCollapsed() {
  const [shown, setShown] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // An exact match, with case. Pasting the word is fine.
  const matches = typed === word;

  function handleToggle() {
    if (deleting) return;
    setShown(!shown);
    setConfirming(false);
    setTyped('');
  }

  function handleCancel() {
    setConfirming(false);
    setTyped('');
  }

  function handleDelete() {
    if (deleting || !matches) return;
    setDeleting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setDeleted(true);
    }, 1200);
  }

  // The account is gone, so the page that showed it is gone too.
  if (deleted) {
    return (
      <Center fill>
        <Heading level={1} size="h5">Your account is deleted</Heading>
        <Paragraph tone="secondary" measure="none">We sent a note to dana@acme.example to say so.</Paragraph>
      </Center>
    );
  }

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Account</Heading>
        <SettingsSection title="Profile" description="Dana Lee, dana@acme.example.">
          <Paragraph size="body2" measure="none">Your name and picture are in Profile Settings.</Paragraph>
        </SettingsSection>
        <SettingsSection tone="danger" title="Danger zone" description="These actions cannot be undone.">
          <Cluster>
            <Button
              size="small"
              type="textOnly"
              state={deleting ? 'disabled' : 'enabled'}
              label={shown ? 'Hide Danger Zone' : 'Show Danger Zone'}
              aria-expanded={shown}
              onClickButton={handleToggle}
            />
          </Cluster>
          {shown && (
            <Stack gap="medium">
              <Paragraph size="body2" measure="none">This deletes your account and your private documents. Messages and tasks you shared stay with your team and show as &apos;Deleted user&apos;.</Paragraph>
              {confirming ? (
                <>
                  <TextField id="danger-zone-collapsed-word" label={`Type ${word} to confirm`} value={typed} disabled={deleting} onChange={(e) => setTyped(e.target.value)} />
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleCancel} />
                    <Button size="small" type="primary" color="danger" state={matches ? 'enabled' : 'disabled'} label="Delete Account" loading={deleting} onClickButton={handleDelete} />
                  </Cluster>
                </>
              ) : (
                <Cluster>
                  <Button size="small" type="secondary" color="danger" state="enabled" label="Delete Account" onClickButton={() => setConfirming(true)} />
                </Cluster>
              )}
            </Stack>
          )}
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Option: Shown on its own page

Use when: The page is about the one thing to delete or leave, such as a workspace.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Modal`, `Paragraph`, `SettingsSection`, `Stack`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A workspace has a name, so the person types it.
const workspaceName = 'Acme';

export default function DangerZoneShown() {
  const [leaving, setLeaving] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [left, setLeft] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // An exact match, with case. Pasting the name is fine.
  const matches = typed === workspaceName;

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleLeaveClose() {
    if (leaving) return;
    setLeaveOpen(false);
  }

  function handleLeave() {
    if (leaving) return;
    setLeaving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setLeaving(false);
      setLeaveOpen(false);
      setLeft(true);
    }, 1200);
  }

  function handleCancelDelete() {
    setConfirming(false);
    setTyped('');
  }

  function handleDelete() {
    if (deleting || !matches) return;
    setDeleting(true);
    timer.current = setTimeout(() => {
      setDeleting(false);
      setDeleted(true);
    }, 1200);
  }

  // The workspace is gone, or the person is out of it, so the page that showed it is gone too.
  if (left || deleted) {
    return (
      <Center fill>
        <Heading level={1} size="h5">{deleted ? `${workspaceName} is deleted` : `You left ${workspaceName}`}</Heading>
        <Paragraph tone="secondary" measure="none">{deleted ? 'Everyone in it was told.' : 'An owner can invite you again.'}</Paragraph>
      </Center>
    );
  }

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Danger zone</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Leave or delete the Acme workspace.</Paragraph>
        </Stack>
        <SettingsSection tone="danger" title="Leave workspace" description="You lose access to Acme.">
          <Paragraph size="body2" measure="none">Your messages and tasks stay in Acme. An owner can invite you again.</Paragraph>
          <Cluster>
            <Button size="small" type="secondary" state="enabled" label="Leave Workspace" onClickButton={() => setLeaveOpen(true)} />
          </Cluster>
        </SettingsSection>
        <SettingsSection tone="danger" title="Delete workspace" description="This cannot be undone.">
          <Paragraph size="body2" measure="none">This deletes Acme, its 128 messages, 42 tasks and 9 documents. Every member keeps their own account, and files exported earlier stay where they are.</Paragraph>
          {confirming ? (
            <>
              <TextField id="danger-zone-shown-name" label={`Type ${workspaceName} to confirm`} value={typed} disabled={deleting} onChange={(e) => setTyped(e.target.value)} />
              <Cluster gap="small">
                <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleCancelDelete} />
                <Button size="small" type="primary" color="danger" state={matches ? 'enabled' : 'disabled'} label="Delete Workspace" loading={deleting} onClickButton={handleDelete} />
              </Cluster>
            </>
          ) : (
            <Cluster>
              <Button size="small" type="secondary" color="danger" state="enabled" label="Delete Workspace" onClickButton={() => setConfirming(true)} />
            </Cluster>
          )}
        </SettingsSection>
      </Stack>
      <Modal
        isOpen={leaveOpen}
        size="small"
        title="Leave Workspace"
        onClose={handleLeaveClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={leaving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleLeaveClose} />
            <Button size="small" type="primary" state="enabled" label="Leave" loading={leaving} onClickButton={handleLeave} />
          </>
        }
      >
        <Paragraph measure="none">You will lose access to Acme.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Your messages and tasks stay in Acme. An owner can invite you again.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple put the actions in their own `Section` of the settings `Form`, with the Delete Button in the `.destructive` role. Delete asks in an `.alert` with a `TextField`, as the case 'Type to confirm' says.

Seen in: Commentify, Scindo.
