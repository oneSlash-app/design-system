'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, UserPlus } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import Form from '../../components/form';
import TextField from '../../components/textField';
import Select from '../../components/select';
import Alert from '../../components/alert';
import Tag from '../../components/tag';
import Button from '../../components/button';
import UserImage from '../../components/userImage';
import { Center, Cluster, Stack } from '../../components/layout';
import { formatMoney } from '../../components/formatNumber';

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
