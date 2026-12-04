'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { useEffect, useRef, useState } from 'react';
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
// A real app reads these from the signed-in person and the plan.
var youId = 'dana';
var canManage = true;
var seatLimit = 14;
var roleOptions = [
    { value: 'Admin', label: 'Admin' },
    { value: 'Member', label: 'Member' },
    { value: 'Guest', label: 'Guest' },
];
var firstMembers = [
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
var firstInvites = [
    { id: 'i1', email: 'priya@acme.example', sent: 'Sent 2 days ago', link: 'https://acme.example/join/k7Qm2xLp' },
    { id: 'i2', email: 'sam@partner.example', sent: 'Sent 5 days ago', link: 'https://acme.example/join/b4Tn8zVw' },
];
// Stands in for a save that does not go through: Omar's role never saves.
var failsFor = 'omar';
var failedMessage = 'Could not save. Try again.';
// A small check: some text, an @, then some text.
function looksLikeEmail(value) {
    return /^[^@\s]+@[^@\s]+$/.test(value);
}
export default function MembersListTable() {
    var _a = useState(firstMembers), members = _a[0], setMembers = _a[1];
    var _b = useState(firstInvites), invites = _b[0], setInvites = _b[1];
    var _c = useState(function () { return Object.fromEntries(firstMembers.map(function (m) { return [m.id, m.role]; })); }), roles = _c[0], setRoles = _c[1];
    var _d = useState(null), savingRole = _d[0], setSavingRole = _d[1];
    var _e = useState({}), roleErrors = _e[0], setRoleErrors = _e[1];
    var _f = useState(null), confirmingMember = _f[0], setConfirmingMember = _f[1];
    // Opens sorted by name, A to Z.
    var _g = useState({ by: 'name', dir: 'ascending' }), sort = _g[0], setSort = _g[1];
    var _h = useState(null), confirmingInvite = _h[0], setConfirmingInvite = _h[1];
    var _j = useState(null), busyRow = _j[0], setBusyRow = _j[1];
    var _k = useState(null), copiedInvite = _k[0], setCopiedInvite = _k[1];
    var _l = useState(null), copyBlocked = _l[0], setCopyBlocked = _l[1];
    var _m = useState(false), inviteOpen = _m[0], setInviteOpen = _m[1];
    var _o = useState(''), email = _o[0], setEmail = _o[1];
    var _p = useState(''), emailError = _p[0], setEmailError = _p[1];
    var _q = useState(false), sending = _q[0], setSending = _q[1];
    var _r = useState(false), upgradeOpen = _r[0], setUpgradeOpen = _r[1];
    var timers = useRef([]);
    var copyTimer = useRef();
    var mounted = useRef(true);
    var toastIds = useRef([]);
    var inviteButton = useRef(null);
    var cancelConfirm = useRef(null);
    // Each row's Remove or Revoke Invite button by row id, so focus can move to one when the button that had it is gone.
    var rowButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Gives each new invite its own id, so no two rows share a key.
    var inviteCount = useRef(0);
    // On unmount it stops every request and closes every toast it opened.
    useEffect(function () {
        mounted.current = true;
        return function () {
            mounted.current = false;
            timers.current.forEach(clearTimeout);
            clearTimeout(copyTimer.current);
            toastIds.current.forEach(function (id) { return dismissToast(id); });
            toastIds.current = [];
        };
    }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Stands in for the request to the server.
    function later(callback, ms) {
        timers.current.push(setTimeout(callback, ms));
    }
    // A pending invite holds a seat until it is accepted or revoked.
    var seatsUsed = members.length + invites.length;
    var atSeatLimit = seatsUsed >= seatLimit;
    var address = email.trim();
    // The first press on a column sorts it A to Z, and the next one reverses it.
    function handleSort(by) {
        setSort(function (current) { return ({ by: by, dir: current.by === by && current.dir === 'ascending' ? 'descending' : 'ascending' }); });
    }
    var roleRank = function (role) { return roleOptions.findIndex(function (o) { return o.value === role; }); };
    var sorted = __spreadArray([], members, true).sort(function (a, b) {
        var byName = a.name.localeCompare(b.name);
        var order = sort.by === 'name' ? byName : roleRank(roles[a.id]) - roleRank(roles[b.id]) || byName;
        return sort.dir === 'ascending' ? order : -order;
    });
    // The sorted column's header cell has `sort`; the other cells leave it unset. The Button is named by its label alone.
    function sortButton(by, label) {
        var active = sort.by === by;
        return (<Button size="small" type="tertiary" state={active ? 'selected' : 'enabled'} label={label} decoIcon={active ? (sort.dir === 'ascending' ? 'ArrowUp' : 'ArrowDown') : undefined} onClickButton={function () { return handleSort(by); }}/>);
    }
    // The role is one control on its own, so it saves as soon as it changes. Nothing shows when it works.
    function handleRoleChange(member, next) {
        if (savingRole)
            return;
        var before = roles[member.id];
        setRoleErrors(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[member.id] = '', _a)));
        });
        setSavingRole(member.id);
        setRoles(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[member.id] = next, _a)));
        });
        later(function () {
            setSavingRole(null);
            if (member.id === failsFor) {
                setRoles(function (current) {
                    var _a;
                    return (__assign(__assign({}, current), (_a = {}, _a[member.id] = before, _a)));
                });
                setRoleErrors(function (current) {
                    var _a;
                    return (__assign(__assign({}, current), (_a = {}, _a[member.id] = failedMessage, _a)));
                });
            }
        }, 900);
    }
    // Starting a confirm on one row cancels the confirm on any other. It opens in the row, with focus on 'Cancel'.
    function startConfirm(kind, id) {
        setConfirmingMember(kind === 'member' ? id : null);
        setConfirmingInvite(kind === 'invite' ? id : null);
        focusNext.current = function () { var _a; return (_a = cancelConfirm.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's button.
    function cancelConfirmOn(id) {
        setConfirmingMember(null);
        setConfirmingInvite(null);
        focusNext.current = function () { var _a; return (_a = rowButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The row is gone: focus goes to the next row's button, or the one before it when it was the last.
    // With no such row left, it goes to 'Invite Member'.
    function focusAfterRemoving(ids, id) {
        var _a;
        var at = ids.indexOf(id);
        var neighbor = (_a = ids[at + 1]) !== null && _a !== void 0 ? _a : ids[at - 1];
        focusNext.current = function () { var _a; return (_a = (neighbor ? rowButtons.current[neighbor] : inviteButton.current)) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function handleRemove(member) {
        if (busyRow)
            return;
        // Only other people's rows have Remove, in the order they show
        var removable = sorted.filter(function (m) { return m.id !== youId; }).map(function (m) { return m.id; });
        setBusyRow(member.id);
        later(function () {
            setBusyRow(null);
            setConfirmingMember(null);
            setMembers(function (list) { return list.filter(function (m) { return m.id !== member.id; }); });
            focusAfterRemoving(removable, member.id);
            toastIds.current.push(toast({ type: 'success', message: "".concat(member.name, " removed from Acme.") }));
        }, 1200);
    }
    function handleRevokeInvite(invite) {
        if (busyRow)
            return;
        var shown = invites.map(function (i) { return i.id; });
        setBusyRow(invite.id);
        later(function () {
            setBusyRow(null);
            setConfirmingInvite(null);
            setInvites(function (list) { return list.filter(function (i) { return i.id !== invite.id; }); });
            focusAfterRemoving(shown, invite.id);
            toastIds.current.push(toast({ type: 'success', message: "Invite for ".concat(invite.email, " revoked.") }));
        }, 1200);
    }
    // Only reads 'Copied' when the link reached the clipboard. When the browser has no
    // clipboard or refuses the write, a line under the row says so.
    function handleCopy(invite) {
        clearTimeout(copyTimer.current);
        setCopiedInvite(null);
        var blocked = function () {
            if (mounted.current)
                setCopyBlocked(invite.id);
        };
        if (!navigator.clipboard) {
            blocked();
            return;
        }
        navigator.clipboard.writeText(invite.link).then(function () {
            if (!mounted.current)
                return;
            setCopyBlocked(null);
            setCopiedInvite(invite.id);
            copyTimer.current = setTimeout(function () { return setCopiedInvite(null); }, 2000);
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
        if (sending)
            return;
        setInviteOpen(false);
    }
    function handleSendInvite() {
        if (sending || address === '')
            return;
        setEmailError('');
        if (!looksLikeEmail(address)) {
            setEmailError('Enter an email address, like name@example.com.');
            return;
        }
        var member = members.find(function (m) { return m.email === address.toLowerCase(); });
        if (member) {
            setEmailError("".concat(member.name, " is already a member of Acme."));
            return;
        }
        setSending(true);
        later(function () {
            setSending(false);
            setInviteOpen(false);
            inviteCount.current += 1;
            var id = "new-".concat(inviteCount.current);
            setInvites(function (list) { return __spreadArray(__spreadArray([], list, true), [{ id: id, email: address, sent: 'Sent just now', link: 'https://acme.example/join/p9Rd3cYs' }], false); });
            toastIds.current.push(toast({ type: 'success', message: "Invite sent to ".concat(address, ".") }));
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Cluster justify="between">
            <Heading level={1} size="h5">Members</Heading>
            {canManage && <Button ref={inviteButton} size="small" type="primary" state="enabled" label="Invite Member" decoIcon="UserPlus" onClickButton={handleInviteMember}/>}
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
          {sorted.map(function (m) {
            var isYou = m.id === youId;
            return (<TableRow key={m.id}>
                <TableCell>
                  <Cluster gap="small" align="start">
                    {/* The avatar sits beside the same name, so it is hidden from a screen reader. */}
                    <UserImage userHandle={m.name} size={28} decorative/>
                    <Stack gap="small">
                      <Cluster gap="small">
                        {m.name}
                        {isYou && <Tag variant="textOnly" size="small" label="You"/>}
                      </Cluster>
                      <Paragraph tone="secondary" size="caption" measure="none">{m.email}</Paragraph>
                    </Stack>
                  </Cluster>
                </TableCell>
                <TableCell width="170px">
                  {/* Only an admin gets the Select, and nobody changes their own role. */}
                  {canManage && !isYou ? (<Stack gap="small">
                      <Select width={140} aria-label={"Role for ".concat(m.name)} aria-describedby={roleErrors[m.id] ? "members-list-table-".concat(m.id, "-role-error") : undefined} value={roles[m.id]} options={roleOptions} disabled={savingRole === m.id || busyRow === m.id} onChange={function (v) { return handleRoleChange(m, typeof v === 'string' ? v : v[0]); }}/>
                      {roleErrors[m.id] && <Alert id={"members-list-table-".concat(m.id, "-role-error")} type="error" variant="inline" autoDismiss={false} message={roleErrors[m.id]}/>}
                    </Stack>) : (roles[m.id])}
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="340px">
                  {canManage && !isYou && (confirmingMember === m.id ? (<Cluster gap="small">
                        <Paragraph size="body2" measure="none">Remove {m.name}?</Paragraph>
                        <Button ref={cancelConfirm} size="small" type="tertiary" state={busyRow === m.id ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel removing ".concat(m.name)} onClickButton={function () { return cancelConfirmOn(m.id); }}/>
                        <Button size="small" type="primary" color="danger" state="enabled" label="Remove" aria-label={"Remove ".concat(m.name)} loading={busyRow === m.id} onClickButton={function () { return handleRemove(m); }}/>
                      </Cluster>) : (<Button ref={function (el) { rowButtons.current[m.id] = el; }} size="small" type="tertiary" state={busyRow ? 'disabled' : 'enabled'} label="Remove" aria-label={"Remove ".concat(m.name)} onClickButton={function () { return startConfirm('member', m.id); }}/>))}
                </TableCell>
              </TableRow>);
        })}
        </TableContainer>

        {canManage && invites.length > 0 && (<Stack gap="small">
            <Heading level={2} size="subtitle1">Pending invites</Heading>
            <TableContainer aria-label="Pending invites" minWidth="720px">
              {invites.map(function (i) { return (<TableRow key={i.id}>
                  <TableCell>
                    <Cluster gap="small">
                      <UserImage userHandle={i.email} size={28} decorative/>
                      {i.email}
                    </Cluster>
                  </TableCell>
                  <TableCell width="170px">{i.sent}</TableCell>
                  <TableCell width="340px">
                    {confirmingInvite === i.id ? (<Cluster gap="small">
                        <Paragraph size="body2" measure="none">Revoke this invite?</Paragraph>
                        <Button ref={cancelConfirm} size="small" type="tertiary" state={busyRow === i.id ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel revoking the invite for ".concat(i.email)} onClickButton={function () { return cancelConfirmOn(i.id); }}/>
                        <Button size="small" type="primary" color="danger" state="enabled" label="Revoke" aria-label={"Revoke invite for ".concat(i.email)} loading={busyRow === i.id} onClickButton={function () { return handleRevokeInvite(i); }}/>
                      </Cluster>) : (<Stack gap="small">
                        <Cluster gap="small">
                          <Button size="small" type="tertiary" state={busyRow ? 'disabled' : 'enabled'} label={copiedInvite === i.id ? 'Copied' : 'Copy Link'} aria-label={"".concat(copiedInvite === i.id ? 'Copied' : 'Copy Link', " for ").concat(i.email)} onClickButton={function () { return handleCopy(i); }}/>
                          <Button ref={function (el) { rowButtons.current[i.id] = el; }} size="small" type="tertiary" state={busyRow ? 'disabled' : 'enabled'} label="Revoke Invite" aria-label={"Revoke invite for ".concat(i.email)} onClickButton={function () { return startConfirm('invite', i.id); }}/>
                        </Cluster>
                        {copyBlocked === i.id && <Paragraph tone="secondary" size="caption" measure="none">Copying is blocked here. Select the link and copy it: {i.link}</Paragraph>}
                      </Stack>)}
                  </TableCell>
                </TableRow>); })}
            </TableContainer>
          </Stack>)}
      </Stack>

      <Modal isOpen={inviteOpen} size="small" initialFocus="body" title="Invite Member" onClose={handleInviteClose} actions={<>
            <Button size="small" type="tertiary" state={sending ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleInviteClose}/>
            <Button size="small" type="primary" state={address === '' ? 'disabled' : 'enabled'} label="Invite" loading={sending} onClickButton={handleSendInvite}/>
          </>}>
        <Paragraph measure="none">We email them a link to join Acme as a member. The link works for 7 days.</Paragraph>
        <Form aria-label="Invite member" onSubmit={handleSendInvite}>
          <TextField id="members-list-invite-email" label="Email" type="email" value={email} disabled={sending} error={Boolean(emailError)} errorText={emailError} onChange={function (e) { setEmail(e.target.value); setEmailError(''); }}/>
        </Form>
      </Modal>

      <Modal isOpen={upgradeOpen} size="small" title="Upgrade to Pro" onClose={function () { return setUpgradeOpen(false); }} actions={<>
            <Button size="small" type="tertiary" state="enabled" label="Not Now" onClickButton={function () { return setUpgradeOpen(false); }}/>
            <Button size="small" type="primary" state="enabled" label="Upgrade to Pro" onClickButton={function () { return setUpgradeOpen(false); }}/>
          </>}>
        <Paragraph measure="none">All {seatLimit} seats on the Free plan are filled. Pro adds seats for {formatMoney(8)} per member each month.</Paragraph>
      </Modal>
    </Center>);
}
