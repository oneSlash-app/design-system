# Share dialog

A person shares one thing, such as a report or a project, with people by name and by a link.

For: an app

## Do

- Open a Modal from a 'Share' Button. Title it 'Share Report', with the name of the thing as `secondTitle`. Its one action is 'Done'.
- Save each change as soon as it is made, as the rule 'A setting saves in place, or with one Save Button' says. The Modal has no Save Button.
- Put a `PeoplePicker` labelled 'Name or email' first, with `allowEmail`, then a `Select` for the access level and an 'Add' Button. Put them in a `Form`, so Enter adds too.
- Pass the people in the workspace as `people`. Give a person who already has access `unavailable="Has access"`, so the list shows them and they cannot be picked twice.
- Add everyone picked with one press of 'Add', at the level in the Select. Clear the picker and put focus back in it.
- Focus the field when the Modal opens, with `initialFocus="body"`. Put focus back in the field after people are added.
- Say under the field what the person gets: 'They get an email with a link to this report.'
- Show a problem under the field, such as text left in it that is not a name or an address: 'Enter the name of a person in Acme, or an email address.'
- Keep the picker `readOnly` and show `loading` on 'Add' while people are added. Do not disable it, because it has focus.
- List everyone with access under the field: `UserImage` with `decorative`, the name, the email and the access level. Show the owner's level as text, and a 'You' Tag on the person's own row.
- Say how many people have access in a line with `role="status"`, so a screen reader hears each change: '3 people have access.'
- Give each row a `Select` for the level, named for the person: 'Access for Ben Carter'. A save that fails follows the case 'Members'.
- Confirm 'Remove' in the row, as the case 'Delete confirm' does: the row asks 'Remove Ben Carter?' and shows 'Cancel' and a danger 'Remove'. Then show a toast: 'Ben Carter removed from Q3 report.'
- Give each row's 'Remove', and the confirm's 'Cancel' and 'Remove', an `aria-label` that names the person: 'Remove Ben Carter' and 'Cancel removing Ben Carter'.
- Move focus with the confirm: to 'Cancel' when it opens, back to the row's 'Remove' on Cancel, and after a remove to the next row's 'Remove', or the one before it on the last row. With no such row left, focus goes to the field.
- Offer two choices for the link in a `Select` named 'Who can open the link': 'Only people added' and 'Anyone with the link'. Say under it what the choice lets a person do.
- Show the link in a `CopyField`. Its Button reads 'Copied' for 2 seconds, and only when the link reached the clipboard.
- Keep 'Share' on the page for a person who cannot share. Their Modal lists who has access as text and still shows the link.
- Say who can change it in one info `Alert` at the top of that Modal: 'Only the owner can change who has access. The owner is Ben Carter.'
- Disable 'Done', and ignore Escape and a click outside, while a remove runs.

## Don't

- Do not hold the changes for a Save Button at the end. Each change saves when it is made.
- Do not remove a person's access on the first press.
- Do not add a person the moment they are picked. They get an email, and a wrong pick cannot be taken back.
- Do not show a toast when a person is added or a level changes. The list shows it.
- Do not offer 'Anyone with the link' without saying what a person with the link can do.
- Do not hide who has access from a person who cannot share.
- Do not show disabled Selects to a person who cannot share. Show each level as text.
- Do not label the way out 'Close' or 'Cancel'. Nothing is left to cancel.
- Do not write 'Copied!' or 'Link copied successfully'.

## Option: People and a link

Use when: The person owns the thing, or may change who has access to it.

Uses: `Button`, `Center`, `Cluster`, `CopyField`, `Form`, `Heading`, `List`, `Modal`, `Paragraph`, `PeoplePicker`, `Select`, `Stack`, `Tag`, `Toaster`, `UserImage`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Share2 } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Form from 'oneslash-design-system/components/form';
import PeoplePicker, { type PickerPerson } from 'oneslash-design-system/components/peoplePicker';
import Select from 'oneslash-design-system/components/select';
import CopyField from 'oneslash-design-system/components/copyField';
import List from 'oneslash-design-system/components/list';
import Tag from 'oneslash-design-system/components/tag';
import Button from 'oneslash-design-system/components/button';
import UserImage from 'oneslash-design-system/components/userImage';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Person = { id: string; name: string; email: string; level: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server and the signed-in person.
const youId = 'dana';
const reportName = 'Q3 report';
const reportLink = 'https://acme.example/reports/q3';

const levelOptions = [
  { value: 'view', label: 'Can view' },
  { value: 'edit', label: 'Can edit' },
];

const linkOptions = [
  { value: 'added', label: 'Only people added' },
  { value: 'anyone', label: 'Anyone with the link' },
];

const firstPeople: Person[] = [
  { id: 'dana', name: 'Dana Lee', email: 'dana@acme.example', level: 'owner' },
  { id: 'ben', name: 'Ben Carter', email: 'ben@acme.example', level: 'edit' },
  { id: 'omar', name: 'Omar Reyes', email: 'omar@acme.example', level: 'view' },
];

// The other people in the workspace. The picker finds them by the start of a name or of an email.
const workspace = [
  { id: 'mia', name: 'Mia Park', email: 'mia@acme.example' },
  { id: 'leo', name: 'Leo Grant', email: 'leo@acme.example' },
  { id: 'ana', name: 'Ana Silva', email: 'ana@acme.example' },
];

export default function ShareDialogPeopleAndLink() {
  // Opens on the Modal, as if the person just chose Share.
  const [open, setOpen] = useState(true);
  const [people, setPeople] = useState(firstPeople);
  // The people picked and not added yet, and the text being typed.
  const [picked, setPicked] = useState<PickerPerson[]>([]);
  const [who, setWho] = useState('');
  const [whoError, setWhoError] = useState('');
  const [newLevel, setNewLevel] = useState('view');
  const [adding, setAdding] = useState(false);
  const [savingLevel, setSavingLevel] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const [linkAccess, setLinkAccess] = useState('added');
  const [savingLink, setSavingLink] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastIds = useRef<string[]>([]);
  const whoField = useRef<HTMLInputElement>(null);
  const cancelRemove = useRef<Focusable>(null);
  // Each row's Remove button by person id, so focus can move to one when the button that had it is gone.
  const removeButtons = useRef<Record<string, Focusable>>({});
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

  const typed = who.trim();

  // Done, Escape and a click outside all close it, except while a remove runs.
  // Closing drops a row's open confirm, so the Modal never reopens on it.
  function handleClose() {
    if (removing) return;
    setConfirming(null);
    setOpen(false);
  }

  function handleOpen() {
    setPicked([]);
    setWho('');
    setWhoError('');
    setOpen(true);
  }

  // Everyone the picker can find. A person who already has access shows in the list, with the reason, and cannot be picked twice.
  const candidates: PickerPerson[] = [
    ...people.map((p) => ({ id: p.id, name: p.name, email: p.email || p.name, unavailable: 'Has access' })),
    ...workspace.filter((m) => !people.some((p) => p.id === m.id)),
  ];

  // Adds everyone picked, at the level in the Select. The new people show in the list, so there is no toast.
  function handleAdd() {
    if (adding) return;
    setWhoError('');
    // Text left in the field is not a person yet: say so, and add no one.
    if (typed !== '') {
      setWhoError('Enter the name of a person in Acme, or an email address.');
      return;
    }
    if (picked.length === 0) return;
    // An address that is not a member has no name yet, so the row shows the address.
    const added: Person[] = picked.map((p) => ({ id: p.id, name: p.name, email: p.isAddress ? '' : p.email ?? '', level: newLevel }));
    setAdding(true);
    later(() => {
      setAdding(false);
      setPeople((list) => [...list, ...added]);
      setPicked([]);
      // 'Add' is disabled again now no one is picked, so focus goes to the field, ready for the next person.
      focusNext.current = () => whoField.current?.focus();
    }, 900);
  }

  // The level is one control on its own, so it saves as soon as it changes. Nothing shows when it works.
  function handleLevelChange(person: Person, next: string) {
    if (savingLevel) return;
    setSavingLevel(person.id);
    setPeople((list) => list.map((p) => (p.id === person.id ? { ...p, level: next } : p)));
    later(() => setSavingLevel(null), 900);
  }

  function handleLinkChange(next: string) {
    if (savingLink) return;
    setSavingLink(true);
    setLinkAccess(next);
    later(() => setSavingLink(false), 900);
  }

  // The confirm opens in the row, with focus on 'Cancel'. Starting one on another row cancels the first.
  function askToRemove(id: string) {
    setConfirming(id);
    focusNext.current = () => cancelRemove.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's 'Remove'.
  function keepPerson(id: string) {
    if (removing) return;
    setConfirming(null);
    focusNext.current = () => removeButtons.current[id]?.focus();
  }

  function handleRemove(person: Person) {
    if (removing) return;
    // Only other people's rows have Remove, in the order they show
    const removable = people.filter((p) => p.id !== youId).map((p) => p.id);
    const at = removable.indexOf(person.id);
    const neighbor = removable[at + 1] ?? removable[at - 1];
    setRemoving(true);
    later(() => {
      setRemoving(false);
      setConfirming(null);
      setPeople((list) => list.filter((p) => p.id !== person.id));
      toastIds.current.push(toast({ type: 'success', message: `${person.name} removed from ${reportName}.` }));
      // The row is gone: focus goes to the next row's 'Remove', or the one before it. With none left, to the field.
      focusNext.current = () => (neighbor ? removeButtons.current[neighbor] : whoField.current)?.focus();
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Q3 report</Heading>
          <Button size="small" type="secondary" state="enabled" label="Share" decoIcon={Share2} onClickButton={handleOpen} />
        </Cluster>
        <Paragraph measure="none">Revenue, new accounts and churn for July to September.</Paragraph>
      </Stack>
      <Modal
        isOpen={open}
        size="medium"
        initialFocus="body"
        title="Share Report"
        secondTitle={reportName}
        onClose={handleClose}
        actions={<Button size="small" type="primary" state={removing ? 'disabled' : 'enabled'} label="Done" onClickButton={handleClose} />}
      >
        {/* The Form lets Enter in the field add too, once the list of names is closed. */}
        <Form aria-label="Add a person" onSubmit={handleAdd}>
          <Stack gap="medium">
            {/* Read-only while it adds, not disabled: the field has focus and must keep it. */}
            <PeoplePicker
              ref={whoField}
              id="share-dialog-who"
              label="Name or email"
              people={candidates}
              value={picked}
              onChange={(next) => { setPicked(next); setWhoError(''); }}
              query={who}
              onQueryChange={(text) => { setWho(text); setWhoError(''); }}
              allowEmail
              emailNote="Not in Acme. They get an invite."
              readOnly={adding}
              error={Boolean(whoError)}
              errorText={whoError}
              helperText="They get an email with a link to this report."
            />
            <Cluster gap="small">
              <Select width={140} aria-label="Access for the new person" value={newLevel} options={levelOptions} disabled={adding} onChange={(v) => setNewLevel(typeof v === 'string' ? v : v[0])} />
              <Button size="medium" type="secondary" state={picked.length === 0 ? 'disabled' : 'enabled'} label="Add" htmlType="submit" loading={adding} />
            </Cluster>
          </Stack>
        </Form>

        <Stack gap="medium">
          <Stack gap="small">
            <Heading level={3} size="subtitle1">People with access</Heading>
            {/* The count is a status line, so a screen reader hears each person added or removed. */}
            <Paragraph role="status" size="body2" tone="secondary" measure="none">{people.length === 1 ? '1 person has access.' : `${people.length} people have access.`}</Paragraph>
          </Stack>
          <List
            items={people.map((p) => (
              <Cluster key={p.id} justify="between" gap="small">
                <Cluster gap="small">
                  {/* The avatar sits beside the same name, so it is hidden from a screen reader. */}
                  <UserImage userHandle={p.name} size={28} decorative />
                  <Stack gap="small">
                    <Cluster gap="small">
                      {p.name}
                      {p.id === youId && <Tag variant="textOnly" size="small" label="You" />}
                    </Cluster>
                    {/* The question takes the place of the email, so the row keeps its height and the two Buttons stay together. */}
                    {confirming === p.id ? (
                      <Paragraph size="caption" measure="none">Remove {p.name}?</Paragraph>
                    ) : (
                      p.email && <Paragraph tone="secondary" size="caption" measure="none">{p.email}</Paragraph>
                    )}
                  </Stack>
                </Cluster>
                {p.level === 'owner' ? (
                  'Owner'
                ) : confirming === p.id ? (
                  <Cluster gap="small">
                    <Button ref={cancelRemove} size="small" type="tertiary" state={removing ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel removing ${p.name}`} onClickButton={() => keepPerson(p.id)} />
                    <Button size="small" type="primary" color="danger" state="enabled" label="Remove" aria-label={`Remove ${p.name}`} loading={removing} onClickButton={() => handleRemove(p)} />
                  </Cluster>
                ) : (
                  <Cluster gap="small">
                    <Select width={120} aria-label={`Access for ${p.name}`} value={p.level} options={levelOptions} disabled={savingLevel === p.id} onChange={(v) => handleLevelChange(p, typeof v === 'string' ? v : v[0])} />
                    <Button ref={(el) => { removeButtons.current[p.id] = el; }} size="small" type="tertiary" state="enabled" label="Remove" aria-label={`Remove ${p.name}`} onClickButton={() => askToRemove(p.id)} />
                  </Cluster>
                )}
              </Cluster>
            ))}
          />
        </Stack>

        <Stack gap="medium">
          <Heading level={3} size="subtitle1">Link</Heading>
          <Stack gap="small">
            <Select width={220} aria-label="Who can open the link" value={linkAccess} options={linkOptions} disabled={savingLink} onChange={(v) => handleLinkChange(typeof v === 'string' ? v : v[0])} />
            <Paragraph size="body2" tone="secondary" measure="none">
              {linkAccess === 'anyone' ? 'Anyone who has the link can view this report. They do not need to log in.' : 'The link opens the report only for the people above.'}
            </Paragraph>
          </Stack>
          <CopyField id="share-dialog-link" label="Link to this report" value={reportLink} />
        </Stack>
      </Modal>
    </Center>
  );
}
```

## Option: For a person who cannot share

Use when: The person can open the thing but may not change who has access to it.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `CopyField`, `Heading`, `List`, `Modal`, `Paragraph`, `Stack`, `Tag`, `UserImage`

```tsx
'use client';
import { useState } from 'react';
import { Share2 } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Alert from 'oneslash-design-system/components/alert';
import CopyField from 'oneslash-design-system/components/copyField';
import List from 'oneslash-design-system/components/list';
import Tag from 'oneslash-design-system/components/tag';
import Button from 'oneslash-design-system/components/button';
import UserImage from 'oneslash-design-system/components/userImage';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the server and the signed-in person. Here Dana Lee can only view the report.
const youId = 'dana';
const reportName = 'Q3 report';
const reportLink = 'https://acme.example/reports/q3';

const people = [
  { id: 'ben', name: 'Ben Carter', email: 'ben@acme.example', level: 'Owner' },
  { id: 'omar', name: 'Omar Reyes', email: 'omar@acme.example', level: 'Can edit' },
  { id: 'dana', name: 'Dana Lee', email: 'dana@acme.example', level: 'Can view' },
];

export default function ShareDialogViewOnly() {
  // Opens on the Modal, as if the person just chose Share.
  const [open, setOpen] = useState(true);

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Q3 report</Heading>
          {/* 'Share' stays for a person who cannot share: they can still see who has access and copy the link. */}
          <Button size="small" type="secondary" state="enabled" label="Share" decoIcon={Share2} onClickButton={() => setOpen(true)} />
        </Cluster>
        <Paragraph measure="none">Revenue, new accounts and churn for July to September.</Paragraph>
      </Stack>
      <Modal
        isOpen={open}
        size="medium"
        title="Share Report"
        secondTitle={reportName}
        onClose={() => setOpen(false)}
        actions={<Button size="small" type="primary" state="enabled" label="Done" onClickButton={() => setOpen(false)} />}
      >
        {/* One line says who can change it. There is no field, no Select and no Remove. */}
        <Alert type="info" variant="inline" autoDismiss={false} message="Only the owner can change who has access. The owner is Ben Carter." />
        <Stack gap="medium">
          <Stack gap="small">
            <Heading level={3} size="subtitle1">People with access</Heading>
            <Paragraph size="body2" tone="secondary" measure="none">{people.length} people have access.</Paragraph>
          </Stack>
          <List
            items={people.map((p) => (
              <Cluster key={p.id} justify="between" gap="small">
                <Cluster gap="small">
                  <UserImage userHandle={p.name} size={28} decorative />
                  <Stack gap="small">
                    <Cluster gap="small">
                      {p.name}
                      {p.id === youId && <Tag variant="textOnly" size="small" label="You" />}
                    </Cluster>
                    <Paragraph tone="secondary" size="caption" measure="none">{p.email}</Paragraph>
                  </Stack>
                </Cluster>
                {p.level}
              </Cluster>
            ))}
          />
        </Stack>
        <Stack gap="medium">
          <Heading level={3} size="subtitle1">Link</Heading>
          <Paragraph size="body2" tone="secondary" measure="none">The link opens the report only for the people above.</Paragraph>
          <CopyField id="share-dialog-view-only-link" label="Link to this report" value={reportLink} />
        </Stack>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple share the link with `ShareLink`, and show who has access in a sheet with a `Form`, a `Picker` for each level and a `.destructive` Button that asks in a `confirmationDialog`. On Android use the system share sheet for the link and a bottom sheet for the people.
