# Members

An admin sees who is in the workspace, changes their roles, removes people and invites more.

For: an app

## Do

- Show each member in a row: `UserImage` with `decorative`, the name, the email and the role. The avatar sits beside the same name, so it is hidden from a screen reader.
- Give an admin a `Select` for the role in each row. It saves as soon as it changes, as the rule 'A setting saves in place, or with one Save Button' says. Show no toast. When the save fails, put the old role back and show an inline `Alert` with `type="error"` under the Select, which a screen reader announces. Point the Select's `aria-describedby` at the Alert's `id`.
- Give each role `Select` an `aria-label` that names the person: 'Role for Ben Carter'.
- Show a person who is not an admin the role as plain text, with one line at the top: 'Only admins can change this.' They get no Select, Remove or invites.
- Show your own role as text with a 'You' Tag, and give your row no Remove.
- Confirm 'Remove' in the row, as the case 'Delete confirm' does: the row asks 'Remove Ben Carter?' and shows 'Cancel' and a danger 'Remove'. Then show a toast: 'Ben Carter removed from Acme.'
- Give each row's 'Remove', and the confirm's 'Cancel' and 'Remove', an `aria-label` that names the person: 'Remove Ben Carter' and 'Cancel removing Ben Carter'.
- Move focus with the confirm, since the button that had it goes away: to 'Cancel' when the confirm opens, back to the row's button on Cancel, and after a remove or revoke to the next row's button, or the one before it on the last row. With no such row left, focus goes to 'Invite Member'.
- List pending invites under the members. Each has 'Copy Link', which reads 'Copied' for 2 seconds, and 'Revoke Invite'.
- Confirm 'Revoke Invite' in the row before it ends the link: the row shows 'Cancel' and a danger 'Revoke'. Then show a toast: 'Invite for sam@partner.example revoked.'
- Name the invite in each `aria-label`: 'Revoke invite for sam@partner.example' and 'Cancel revoking the invite for sam@partner.example'.
- Open the Modal of the case 'Member invite' from an 'Invite Member' Button. Count a pending invite as a seat, because it holds one until it is accepted or revoked.
- Keep 'Invite Member' pressable at the seat limit. Open the Modal of the case 'Upgrade prompt', titled 'Upgrade to Pro', that says all the seats are filled.
- Say how many seats are used under the title: '7 of 8 seats used on the Free plan.'
- Sort a table by a Button in the header cell. Set `sort` on the `TableHeaderCell` of the sorted column only, and leave it unset on the others. The Button is named by its label alone: 'Name'.
- Use `state="selected"` and an arrow on the Button of the column that is sorted. The first press sorts A to Z and the next one reverses it.
- Give the list of rows `TableContainer stackOnPhone`. On a phone each row stacks, with its Button last, so nothing scrolls sideways.

## Don't

- Do not show a role Select in a row of a person who cannot change roles, or in your own row.
- Do not remove a member on the first click of 'Remove'.
- Do not ask 'Are you sure?'. Name the person in the question.
- Do not disable 'Invite Member' at the seat limit. Let the person press it and learn why.
- Do not leave a Select without a name that says whose role it sets.
- Do not show a failed role save as red text written by hand. Use an inline `Alert`, or the error line of `FormField` when the control has a visible label.
- Do not label a running Button 'Removing…'. It keeps its label and shows `loading`.

## Option: A list of rows

Use when: A workspace of a few dozen people, so the whole list fits and a person finds someone by looking.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Form`, `Heading`, `Modal`, `Paragraph`, `Select`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Tag`, `TextField`, `Toaster`, `UserImage`, `dismissToast`, `formatMoney`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { UserPlus } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import Select from 'oneslash-design-system/components/select';
import Alert from 'oneslash-design-system/components/alert';
import Tag from 'oneslash-design-system/components/tag';
import Button from 'oneslash-design-system/components/button';
import UserImage from 'oneslash-design-system/components/userImage';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';

type Member = { id: string; name: string; email: string; role: string };
type Invite = { id: string; email: string; sent: string; link: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the signed-in person and the plan.
const youId = 'dana';
const canManage = true;
const seatLimit = 8;

const roleOptions = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Member', label: 'Member' },
  { value: 'Guest', label: 'Guest' },
];

const firstMembers: Member[] = [
  { id: 'dana', name: 'Dana Lee', email: 'dana@acme.example', role: 'Admin' },
  { id: 'ben', name: 'Ben Carter', email: 'ben@acme.example', role: 'Member' },
  { id: 'omar', name: 'Omar Reyes', email: 'omar@acme.example', role: 'Member' },
  { id: 'mei', name: 'Mei Tanaka', email: 'mei@acme.example', role: 'Member' },
  { id: 'luis', name: 'Luis Ortega', email: 'luis@acme.example', role: 'Guest' },
];

const firstInvites: Invite[] = [
  { id: 'i1', email: 'priya@acme.example', sent: 'Sent 2 days ago', link: 'https://acme.example/join/k7Qm2xLp' },
  { id: 'i2', email: 'sam@partner.example', sent: 'Sent 5 days ago', link: 'https://acme.example/join/b4Tn8zVw' },
];

// Stands in for a save that does not go through: Omar's role never saves.
const failsFor = 'omar';
const failedMessage = 'Could not save. Try again.';

// A small check: some text, an @, then some text.
function looksLikeEmail(value: string) {
  return /^[^@\s]+@[^@\s]+$/.test(value);
}

export default function MembersListRows() {
  const [members, setMembers] = useState(firstMembers);
  const [invites, setInvites] = useState(firstInvites);
  const [roles, setRoles] = useState<Record<string, string>>(() => Object.fromEntries(firstMembers.map((m) => [m.id, m.role])));
  const [savingRole, setSavingRole] = useState<string | null>(null);
  // Opens on a failed save, as if the person just changed Omar Reyes's role.
  const [roleErrors, setRoleErrors] = useState<Record<string, string>>({ omar: failedMessage });
  // Opens with one row confirming, as if the person just chose Remove on it.
  const [confirmingMember, setConfirmingMember] = useState<string | null>('ben');
  const [confirmingInvite, setConfirmingInvite] = useState<string | null>(null);
  const [busyRow, setBusyRow] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState<string | null>(null);
  const [copyBlocked, setCopyBlocked] = useState<string | null>(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [sending, setSending] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  const mounted = useRef(true);
  const toastIds = useRef<string[]>([]);
  const inviteButton = useRef<Focusable>(null);
  const cancelConfirm = useRef<Focusable>(null);
  // Each row's Remove or Revoke Invite button by row id, so focus can move to one when the button that had it is gone.
  const rowButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // Gives each new invite its own id, so no two rows share a key.
  const inviteCount = useRef(0);

  // On unmount it stops every request and closes every toast it opened.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      timers.current.forEach(clearTimeout);
      clearTimeout(copyTimer.current);
      toastIds.current.forEach((id) => dismissToast(id));
      toastIds.current = [];
    };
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

  // A pending invite holds a seat until it is accepted or revoked.
  const seatsUsed = members.length + invites.length;
  const atSeatLimit = seatsUsed >= seatLimit;
  const address = email.trim();

  // The role is one control on its own, so it saves as soon as it changes. Nothing shows when it works.
  function handleRoleChange(member: Member, next: string) {
    if (savingRole) return;
    const before = roles[member.id];
    setRoleErrors((current) => ({ ...current, [member.id]: '' }));
    setSavingRole(member.id);
    setRoles((current) => ({ ...current, [member.id]: next }));
    later(() => {
      setSavingRole(null);
      if (member.id === failsFor) {
        setRoles((current) => ({ ...current, [member.id]: before }));
        setRoleErrors((current) => ({ ...current, [member.id]: failedMessage }));
      }
    }, 900);
  }

  // Starting a confirm on one row cancels the confirm on any other. It opens in the row, with focus on 'Cancel'.
  function startConfirm(kind: 'member' | 'invite', id: string) {
    setConfirmingMember(kind === 'member' ? id : null);
    setConfirmingInvite(kind === 'invite' ? id : null);
    focusNext.current = () => cancelConfirm.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's button.
  function cancelConfirmOn(id: string) {
    setConfirmingMember(null);
    setConfirmingInvite(null);
    focusNext.current = () => rowButtons.current[id]?.focus();
  }

  // The row is gone: focus goes to the next row's button, or the one before it when it was the last.
  // With no such row left, it goes to 'Invite Member'.
  function focusAfterRemoving(ids: string[], id: string) {
    const at = ids.indexOf(id);
    const neighbor = ids[at + 1] ?? ids[at - 1];
    focusNext.current = () => (neighbor ? rowButtons.current[neighbor] : inviteButton.current)?.focus();
  }

  function handleRemove(member: Member) {
    if (busyRow) return;
    // Only other people's rows have Remove, in the order they show
    const removable = members.filter((m) => m.id !== youId).map((m) => m.id);
    setBusyRow(member.id);
    later(() => {
      setBusyRow(null);
      setConfirmingMember(null);
      setMembers((list) => list.filter((m) => m.id !== member.id));
      focusAfterRemoving(removable, member.id);
      toastIds.current.push(toast({ type: 'success', message: `${member.name} removed from Acme.` }));
    }, 1200);
  }

  function handleRevokeInvite(invite: Invite) {
    if (busyRow) return;
    const shown = invites.map((i) => i.id);
    setBusyRow(invite.id);
    later(() => {
      setBusyRow(null);
      setConfirmingInvite(null);
      setInvites((list) => list.filter((i) => i.id !== invite.id));
      focusAfterRemoving(shown, invite.id);
      toastIds.current.push(toast({ type: 'success', message: `Invite for ${invite.email} revoked.` }));
    }, 1200);
  }

  // Only reads 'Copied' when the link reached the clipboard. When the browser has no
  // clipboard or refuses the write, a line under the row says so.
  function handleCopy(invite: Invite) {
    clearTimeout(copyTimer.current);
    setCopiedInvite(null);
    const blocked = () => {
      if (mounted.current) setCopyBlocked(invite.id);
    };
    if (!navigator.clipboard) {
      blocked();
      return;
    }
    navigator.clipboard.writeText(invite.link).then(() => {
      if (!mounted.current) return;
      setCopyBlocked(null);
      setCopiedInvite(invite.id);
      copyTimer.current = setTimeout(() => setCopiedInvite(null), 2000);
    }, blocked);
  }

  // At the seat limit the Button still works: it tells the person why they cannot invite.
  function handleInviteMember() {
    if (atSeatLimit) {
      setUpgradeOpen(true);
      return;
    }
    setEmail('');
    setEmailError('');
    setInviteOpen(true);
  }

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleInviteClose() {
    if (sending) return;
    setInviteOpen(false);
  }

  function handleSendInvite() {
    if (sending || address === '') return;
    setEmailError('');
    if (!looksLikeEmail(address)) {
      setEmailError('Enter an email address, like name@example.com.');
      return;
    }
    const member = members.find((m) => m.email === address.toLowerCase());
    if (member) {
      setEmailError(`${member.name} is already a member of Acme.`);
      return;
    }
    setSending(true);
    later(() => {
      setSending(false);
      setInviteOpen(false);
      inviteCount.current += 1;
      const id = `new-${inviteCount.current}`;
      setInvites((list) => [...list, { id, email: address, sent: 'Sent just now', link: 'https://acme.example/join/p9Rd3cYs' }]);
      toastIds.current.push(toast({ type: 'success', message: `Invite sent to ${address}.` }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Cluster justify="between">
            <Heading level={1} size="h5">Members</Heading>
            {canManage && <Button ref={inviteButton} size="small" type="primary" state="enabled" label="Invite Member" decoIcon={UserPlus} onClickButton={handleInviteMember} />}
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">{seatsUsed} of {seatLimit} seats used on the Free plan.</Paragraph>
          {!canManage && <Paragraph tone="secondary" size="body2" measure="none">Only admins can change this.</Paragraph>}
        </Stack>

        <TableContainer stackOnPhone>
          {members.map((m) => {
            const isYou = m.id === youId;
            return (
              <TableRow key={m.id}>
                <TableCell>
                  <Cluster gap="small" align="start">
                    {/* The avatar sits beside the same name, so it is hidden from a screen reader. */}
                    <UserImage userHandle={m.name} size={28} decorative />
                    <Stack gap="small">
                      <Cluster gap="small">
                        {m.name}
                        {isYou && <Tag variant="textOnly" size="small" label="You" />}
                      </Cluster>
                      <Paragraph tone="secondary" size="caption" measure="none">{m.email}</Paragraph>
                    </Stack>
                  </Cluster>
                </TableCell>
                <TableCell width="170px">
                  {/* Only an admin gets the Select, and nobody changes their own role. */}
                  {canManage && !isYou ? (
                    <Stack gap="small">
                      <Select
                        width={140}
                        aria-label={`Role for ${m.name}`}
                        aria-describedby={roleErrors[m.id] ? `members-list-rows-${m.id}-role-error` : undefined}
                        value={roles[m.id]}
                        options={roleOptions}
                        disabled={savingRole === m.id || busyRow === m.id}
                        onChange={(v) => handleRoleChange(m, typeof v === 'string' ? v : v[0])}
                      />
                      {roleErrors[m.id] && <Alert id={`members-list-rows-${m.id}-role-error`} type="error" variant="inline" autoDismiss={false} message={roleErrors[m.id]} />}
                    </Stack>
                  ) : (
                    roles[m.id]
                  )}
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="340px">
                  {canManage && !isYou && (
                    confirmingMember === m.id ? (
                      <Cluster gap="small">
                        <Paragraph size="body2" measure="none">Remove {m.name}?</Paragraph>
                        <Button ref={cancelConfirm} size="small" type="tertiary" state={busyRow === m.id ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel removing ${m.name}`} onClickButton={() => cancelConfirmOn(m.id)} />
                        <Button size="small" type="primary" color="danger" state="enabled" label="Remove" aria-label={`Remove ${m.name}`} loading={busyRow === m.id} onClickButton={() => handleRemove(m)} />
                      </Cluster>
                    ) : (
                      <Button ref={(el) => { rowButtons.current[m.id] = el; }} size="small" type="tertiary" state={busyRow ? 'disabled' : 'enabled'} label="Remove" aria-label={`Remove ${m.name}`} onClickButton={() => startConfirm('member', m.id)} />
                    )
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableContainer>

        {canManage && invites.length > 0 && (
          <Stack gap="small">
            <Heading level={2} size="subtitle1">Pending invites</Heading>
            <TableContainer stackOnPhone>
              {invites.map((i) => (
                <TableRow key={i.id}>
                  <TableCell>
                    <Cluster gap="small">
                      <UserImage userHandle={i.email} size={28} decorative />
                      {i.email}
                    </Cluster>
                  </TableCell>
                  <TableCell width="170px">{i.sent}</TableCell>
                  <TableCell width="340px">
                    {confirmingInvite === i.id ? (
                      <Cluster gap="small">
                        <Paragraph size="body2" measure="none">Revoke this invite?</Paragraph>
                        <Button ref={cancelConfirm} size="small" type="tertiary" state={busyRow === i.id ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel revoking the invite for ${i.email}`} onClickButton={() => cancelConfirmOn(i.id)} />
                        <Button size="small" type="primary" color="danger" state="enabled" label="Revoke" aria-label={`Revoke invite for ${i.email}`} loading={busyRow === i.id} onClickButton={() => handleRevokeInvite(i)} />
                      </Cluster>
                    ) : (
                      <Stack gap="small">
                        <Cluster gap="small">
                          <Button size="small" type="tertiary" state={busyRow ? 'disabled' : 'enabled'} label={copiedInvite === i.id ? 'Copied' : 'Copy Link'} aria-label={`${copiedInvite === i.id ? 'Copied' : 'Copy Link'} for ${i.email}`} onClickButton={() => handleCopy(i)} />
                          <Button ref={(el) => { rowButtons.current[i.id] = el; }} size="small" type="tertiary" state={busyRow ? 'disabled' : 'enabled'} label="Revoke Invite" aria-label={`Revoke invite for ${i.email}`} onClickButton={() => startConfirm('invite', i.id)} />
                        </Cluster>
                        {copyBlocked === i.id && <Paragraph tone="secondary" size="caption" measure="none">Copying is blocked here. Select the link and copy it: {i.link}</Paragraph>}
                      </Stack>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableContainer>
          </Stack>
        )}
      </Stack>

      <Modal
        isOpen={inviteOpen}
        size="small"
        initialFocus="body"
        title="Invite Member"
        onClose={handleInviteClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={sending ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleInviteClose} />
            <Button size="small" type="primary" state={address === '' ? 'disabled' : 'enabled'} label="Invite" loading={sending} onClickButton={handleSendInvite} />
          </>
        }
      >
        <Paragraph measure="none">We email them a link to join Acme as a member. The link works for 7 days.</Paragraph>
        <Form aria-label="Invite member" onSubmit={handleSendInvite}>
          <TextField id="members-list-invite-email" label="Email" type="email" value={email} disabled={sending} error={Boolean(emailError)} errorText={emailError} onChange={(e) => { setEmail(e.target.value); setEmailError(''); }} />
        </Form>
      </Modal>

      <Modal
        isOpen={upgradeOpen}
        size="small"
        title="Upgrade to Pro"
        onClose={() => setUpgradeOpen(false)}
        actions={
          <>
            <Button size="small" type="tertiary" state="enabled" label="Not Now" onClickButton={() => setUpgradeOpen(false)} />
            <Button size="small" type="primary" state="enabled" label="Upgrade to Pro" onClickButton={() => setUpgradeOpen(false)} />
          </>
        }
      >
        <Paragraph measure="none">All {seatLimit} seats on the Free plan are filled. Pro adds seats for {formatMoney(8)} per member each month.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Option: A table with sorting

Use when: More people than a person can scan. The columns Name and Role sort.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Form`, `Heading`, `Modal`, `Paragraph`, `Select`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `TextField`, `Toaster`, `UserImage`, `dismissToast`, `formatMoney`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, UserPlus } from 'lucide-react';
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
import Select from 'oneslash-design-system/components/select';
import Alert from 'oneslash-design-system/components/alert';
import Tag from 'oneslash-design-system/components/tag';
import Button from 'oneslash-design-system/components/button';
import UserImage from 'oneslash-design-system/components/userImage';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';

type Member = { id: string; name: string; email: string; role: string };
type Invite = { id: string; email: string; sent: string; link: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the signed-in person and the plan.
const youId = 'dana';
const canManage = true;
const seatLimit = 14;

const roleOptions = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Member', label: 'Member' },
  { value: 'Guest', label: 'Guest' },
];

const firstMembers: Member[] = [
  { id: 'dana', name: 'Dana Lee', email: 'dana@acme.example', role: 'Admin' },
  { id: 'ben', name: 'Ben Carter', email: 'ben@acme.example', role: 'Member' },
  { id: 'omar', name: 'Omar Reyes', email: 'omar@acme.example', role: 'Member' },
  { id: 'mei', name: 'Mei Tanaka', email: 'mei@acme.example', role: 'Member' },
  { id: 'luis', name: 'Luis Ortega', email: 'luis@acme.example', role: 'Guest' },
  { id: 'ana', name: 'Ana Silva', email: 'ana@acme.example', role: 'Member' },
  { id: 'kofi', name: 'Kofi Mensah', email: 'kofi@acme.example', role: 'Admin' },
  { id: 'hana', name: 'Hana Sato', email: 'hana@acme.example', role: 'Member' },
  { id: 'jonas', name: 'Jonas Weber', email: 'jonas@acme.example', role: 'Guest' },
  { id: 'nia', name: 'Nia Brown', email: 'nia@acme.example', role: 'Member' },
  { id: 'tomas', name: 'Tomas Novak', email: 'tomas@acme.example', role: 'Member' },
  { id: 'rhea', name: 'Rhea Kapoor', email: 'rhea@acme.example', role: 'Member' },
];

const firstInvites: Invite[] = [
  { id: 'i1', email: 'priya@acme.example', sent: 'Sent 2 days ago', link: 'https://acme.example/join/k7Qm2xLp' },
  { id: 'i2', email: 'sam@partner.example', sent: 'Sent 5 days ago', link: 'https://acme.example/join/b4Tn8zVw' },
];

// Stands in for a save that does not go through: Omar's role never saves.
const failsFor = 'omar';
const failedMessage = 'Could not save. Try again.';

// A small check: some text, an @, then some text.
function looksLikeEmail(value: string) {
  return /^[^@\s]+@[^@\s]+$/.test(value);
}

export default function MembersListTable() {
  const [members, setMembers] = useState(firstMembers);
  const [invites, setInvites] = useState(firstInvites);
  const [roles, setRoles] = useState<Record<string, string>>(() => Object.fromEntries(firstMembers.map((m) => [m.id, m.role])));
  const [savingRole, setSavingRole] = useState<string | null>(null);
  const [roleErrors, setRoleErrors] = useState<Record<string, string>>({});
  const [confirmingMember, setConfirmingMember] = useState<string | null>(null);
  // Opens sorted by name, A to Z.
  const [sort, setSort] = useState<{ by: 'name' | 'role'; dir: 'ascending' | 'descending' }>({ by: 'name', dir: 'ascending' });
  const [confirmingInvite, setConfirmingInvite] = useState<string | null>(null);
  const [busyRow, setBusyRow] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState<string | null>(null);
  const [copyBlocked, setCopyBlocked] = useState<string | null>(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [sending, setSending] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  const mounted = useRef(true);
  const toastIds = useRef<string[]>([]);
  const inviteButton = useRef<Focusable>(null);
  const cancelConfirm = useRef<Focusable>(null);
  // Each row's Remove or Revoke Invite button by row id, so focus can move to one when the button that had it is gone.
  const rowButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // Gives each new invite its own id, so no two rows share a key.
  const inviteCount = useRef(0);

  // On unmount it stops every request and closes every toast it opened.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      timers.current.forEach(clearTimeout);
      clearTimeout(copyTimer.current);
      toastIds.current.forEach((id) => dismissToast(id));
      toastIds.current = [];
    };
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

  // A pending invite holds a seat until it is accepted or revoked.
  const seatsUsed = members.length + invites.length;
  const atSeatLimit = seatsUsed >= seatLimit;
  const address = email.trim();

  // The first press on a column sorts it A to Z, and the next one reverses it.
  function handleSort(by: 'name' | 'role') {
    setSort((current) => ({ by, dir: current.by === by && current.dir === 'ascending' ? 'descending' : 'ascending' }));
  }

  const roleRank = (role: string) => roleOptions.findIndex((o) => o.value === role);
  const sorted = [...members].sort((a, b) => {
    const byName = a.name.localeCompare(b.name);
    const order = sort.by === 'name' ? byName : roleRank(roles[a.id]) - roleRank(roles[b.id]) || byName;
    return sort.dir === 'ascending' ? order : -order;
  });

  // The sorted column's header cell has `sort`; the other cells leave it unset. The Button is named by its label alone.
  function sortButton(by: 'name' | 'role', label: string) {
    const active = sort.by === by;
    return (
      <Button
        size="small"
        type="tertiary"
        state={active ? 'selected' : 'enabled'}
        label={label}
        decoIcon={active ? (sort.dir === 'ascending' ? ArrowUp : ArrowDown) : undefined}
        onClickButton={() => handleSort(by)}
      />
    );
  }

  // The role is one control on its own, so it saves as soon as it changes. Nothing shows when it works.
  function handleRoleChange(member: Member, next: string) {
    if (savingRole) return;
    const before = roles[member.id];
    setRoleErrors((current) => ({ ...current, [member.id]: '' }));
    setSavingRole(member.id);
    setRoles((current) => ({ ...current, [member.id]: next }));
    later(() => {
      setSavingRole(null);
      if (member.id === failsFor) {
        setRoles((current) => ({ ...current, [member.id]: before }));
        setRoleErrors((current) => ({ ...current, [member.id]: failedMessage }));
      }
    }, 900);
  }

  // Starting a confirm on one row cancels the confirm on any other. It opens in the row, with focus on 'Cancel'.
  function startConfirm(kind: 'member' | 'invite', id: string) {
    setConfirmingMember(kind === 'member' ? id : null);
    setConfirmingInvite(kind === 'invite' ? id : null);
    focusNext.current = () => cancelConfirm.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's button.
  function cancelConfirmOn(id: string) {
    setConfirmingMember(null);
    setConfirmingInvite(null);
    focusNext.current = () => rowButtons.current[id]?.focus();
  }

  // The row is gone: focus goes to the next row's button, or the one before it when it was the last.
  // With no such row left, it goes to 'Invite Member'.
  function focusAfterRemoving(ids: string[], id: string) {
    const at = ids.indexOf(id);
    const neighbor = ids[at + 1] ?? ids[at - 1];
    focusNext.current = () => (neighbor ? rowButtons.current[neighbor] : inviteButton.current)?.focus();
  }

  function handleRemove(member: Member) {
    if (busyRow) return;
    // Only other people's rows have Remove, in the order they show
    const removable = sorted.filter((m) => m.id !== youId).map((m) => m.id);
    setBusyRow(member.id);
    later(() => {
      setBusyRow(null);
      setConfirmingMember(null);
      setMembers((list) => list.filter((m) => m.id !== member.id));
      focusAfterRemoving(removable, member.id);
      toastIds.current.push(toast({ type: 'success', message: `${member.name} removed from Acme.` }));
    }, 1200);
  }

  function handleRevokeInvite(invite: Invite) {
    if (busyRow) return;
    const shown = invites.map((i) => i.id);
    setBusyRow(invite.id);
    later(() => {
      setBusyRow(null);
      setConfirmingInvite(null);
      setInvites((list) => list.filter((i) => i.id !== invite.id));
      focusAfterRemoving(shown, invite.id);
      toastIds.current.push(toast({ type: 'success', message: `Invite for ${invite.email} revoked.` }));
    }, 1200);
  }

  // Only reads 'Copied' when the link reached the clipboard. When the browser has no
  // clipboard or refuses the write, a line under the row says so.
  function handleCopy(invite: Invite) {
    clearTimeout(copyTimer.current);
    setCopiedInvite(null);
    const blocked = () => {
      if (mounted.current) setCopyBlocked(invite.id);
    };
    if (!navigator.clipboard) {
      blocked();
      return;
    }
    navigator.clipboard.writeText(invite.link).then(() => {
      if (!mounted.current) return;
      setCopyBlocked(null);
      setCopiedInvite(invite.id);
      copyTimer.current = setTimeout(() => setCopiedInvite(null), 2000);
    }, blocked);
  }

  // At the seat limit the Button still works: it tells the person why they cannot invite.
  function handleInviteMember() {
    if (atSeatLimit) {
      setUpgradeOpen(true);
      return;
    }
    setEmail('');
    setEmailError('');
    setInviteOpen(true);
  }

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleInviteClose() {
    if (sending) return;
    setInviteOpen(false);
  }

  function handleSendInvite() {
    if (sending || address === '') return;
    setEmailError('');
    if (!looksLikeEmail(address)) {
      setEmailError('Enter an email address, like name@example.com.');
      return;
    }
    const member = members.find((m) => m.email === address.toLowerCase());
    if (member) {
      setEmailError(`${member.name} is already a member of Acme.`);
      return;
    }
    setSending(true);
    later(() => {
      setSending(false);
      setInviteOpen(false);
      inviteCount.current += 1;
      const id = `new-${inviteCount.current}`;
      setInvites((list) => [...list, { id, email: address, sent: 'Sent just now', link: 'https://acme.example/join/p9Rd3cYs' }]);
      toastIds.current.push(toast({ type: 'success', message: `Invite sent to ${address}.` }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Cluster justify="between">
            <Heading level={1} size="h5">Members</Heading>
            {canManage && <Button ref={inviteButton} size="small" type="primary" state="enabled" label="Invite Member" decoIcon={UserPlus} onClickButton={handleInviteMember} />}
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">{seatsUsed} of {seatLimit} seats used on the Free plan.</Paragraph>
          {!canManage && <Paragraph tone="secondary" size="body2" measure="none">Only admins can change this.</Paragraph>}
        </Stack>

        <TableContainer aria-label="Members" minWidth="720px">
          <TableHeader>
            <TableRow>
              <TableHeaderCell sort={sort.by === 'name' ? sort.dir : undefined}>{sortButton('name', 'Name')}</TableHeaderCell>
              <TableHeaderCell width="170px" sort={sort.by === 'role' ? sort.dir : undefined}>{sortButton('role', 'Role')}</TableHeaderCell>
              <TableHeaderCell width="340px">Actions</TableHeaderCell>
            </TableRow>
          </TableHeader>
          {sorted.map((m) => {
            const isYou = m.id === youId;
            return (
              <TableRow key={m.id}>
                <TableCell>
                  <Cluster gap="small" align="start">
                    {/* The avatar sits beside the same name, so it is hidden from a screen reader. */}
                    <UserImage userHandle={m.name} size={28} decorative />
                    <Stack gap="small">
                      <Cluster gap="small">
                        {m.name}
                        {isYou && <Tag variant="textOnly" size="small" label="You" />}
                      </Cluster>
                      <Paragraph tone="secondary" size="caption" measure="none">{m.email}</Paragraph>
                    </Stack>
                  </Cluster>
                </TableCell>
                <TableCell width="170px">
                  {/* Only an admin gets the Select, and nobody changes their own role. */}
                  {canManage && !isYou ? (
                    <Stack gap="small">
                      <Select
                        width={140}
                        aria-label={`Role for ${m.name}`}
                        aria-describedby={roleErrors[m.id] ? `members-list-table-${m.id}-role-error` : undefined}
                        value={roles[m.id]}
                        options={roleOptions}
                        disabled={savingRole === m.id || busyRow === m.id}
                        onChange={(v) => handleRoleChange(m, typeof v === 'string' ? v : v[0])}
                      />
                      {roleErrors[m.id] && <Alert id={`members-list-table-${m.id}-role-error`} type="error" variant="inline" autoDismiss={false} message={roleErrors[m.id]} />}
                    </Stack>
                  ) : (
                    roles[m.id]
                  )}
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="340px">
                  {canManage && !isYou && (
                    confirmingMember === m.id ? (
                      <Cluster gap="small">
                        <Paragraph size="body2" measure="none">Remove {m.name}?</Paragraph>
                        <Button ref={cancelConfirm} size="small" type="tertiary" state={busyRow === m.id ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel removing ${m.name}`} onClickButton={() => cancelConfirmOn(m.id)} />
                        <Button size="small" type="primary" color="danger" state="enabled" label="Remove" aria-label={`Remove ${m.name}`} loading={busyRow === m.id} onClickButton={() => handleRemove(m)} />
                      </Cluster>
                    ) : (
                      <Button ref={(el) => { rowButtons.current[m.id] = el; }} size="small" type="tertiary" state={busyRow ? 'disabled' : 'enabled'} label="Remove" aria-label={`Remove ${m.name}`} onClickButton={() => startConfirm('member', m.id)} />
                    )
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableContainer>

        {canManage && invites.length > 0 && (
          <Stack gap="small">
            <Heading level={2} size="subtitle1">Pending invites</Heading>
            <TableContainer aria-label="Pending invites" minWidth="720px">
              {invites.map((i) => (
                <TableRow key={i.id}>
                  <TableCell>
                    <Cluster gap="small">
                      <UserImage userHandle={i.email} size={28} decorative />
                      {i.email}
                    </Cluster>
                  </TableCell>
                  <TableCell width="170px">{i.sent}</TableCell>
                  <TableCell width="340px">
                    {confirmingInvite === i.id ? (
                      <Cluster gap="small">
                        <Paragraph size="body2" measure="none">Revoke this invite?</Paragraph>
                        <Button ref={cancelConfirm} size="small" type="tertiary" state={busyRow === i.id ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel revoking the invite for ${i.email}`} onClickButton={() => cancelConfirmOn(i.id)} />
                        <Button size="small" type="primary" color="danger" state="enabled" label="Revoke" aria-label={`Revoke invite for ${i.email}`} loading={busyRow === i.id} onClickButton={() => handleRevokeInvite(i)} />
                      </Cluster>
                    ) : (
                      <Stack gap="small">
                        <Cluster gap="small">
                          <Button size="small" type="tertiary" state={busyRow ? 'disabled' : 'enabled'} label={copiedInvite === i.id ? 'Copied' : 'Copy Link'} aria-label={`${copiedInvite === i.id ? 'Copied' : 'Copy Link'} for ${i.email}`} onClickButton={() => handleCopy(i)} />
                          <Button ref={(el) => { rowButtons.current[i.id] = el; }} size="small" type="tertiary" state={busyRow ? 'disabled' : 'enabled'} label="Revoke Invite" aria-label={`Revoke invite for ${i.email}`} onClickButton={() => startConfirm('invite', i.id)} />
                        </Cluster>
                        {copyBlocked === i.id && <Paragraph tone="secondary" size="caption" measure="none">Copying is blocked here. Select the link and copy it: {i.link}</Paragraph>}
                      </Stack>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableContainer>
          </Stack>
        )}
      </Stack>

      <Modal
        isOpen={inviteOpen}
        size="small"
        initialFocus="body"
        title="Invite Member"
        onClose={handleInviteClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={sending ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleInviteClose} />
            <Button size="small" type="primary" state={address === '' ? 'disabled' : 'enabled'} label="Invite" loading={sending} onClickButton={handleSendInvite} />
          </>
        }
      >
        <Paragraph measure="none">We email them a link to join Acme as a member. The link works for 7 days.</Paragraph>
        <Form aria-label="Invite member" onSubmit={handleSendInvite}>
          <TextField id="members-list-invite-email" label="Email" type="email" value={email} disabled={sending} error={Boolean(emailError)} errorText={emailError} onChange={(e) => { setEmail(e.target.value); setEmailError(''); }} />
        </Form>
      </Modal>

      <Modal
        isOpen={upgradeOpen}
        size="small"
        title="Upgrade to Pro"
        onClose={() => setUpgradeOpen(false)}
        actions={
          <>
            <Button size="small" type="tertiary" state="enabled" label="Not Now" onClickButton={() => setUpgradeOpen(false)} />
            <Button size="small" type="primary" state="enabled" label="Upgrade to Pro" onClickButton={() => setUpgradeOpen(false)} />
          </>
        }
      >
        <Paragraph measure="none">All {seatLimit} seats on the Free plan are filled. Pro adds seats for {formatMoney(8)} per member each month.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple use a `Table` with a `Picker` for the role, and a `.destructive` Button that asks in a `confirmationDialog`. On Android use a list with a menu for the role and a confirm for Remove.
