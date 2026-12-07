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
import Form from '../../components/form';
import PeoplePicker from '../../components/peoplePicker';
import Select from '../../components/select';
import CopyField from '../../components/copyField';
import List from '../../components/list';
import Tag from '../../components/tag';
import Button from '../../components/button';
import UserImage from '../../components/userImage';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server and the signed-in person.
var youId = 'dana';
var reportName = 'Q3 report';
var reportLink = 'https://acme.example/reports/q3';
var levelOptions = [
    { value: 'view', label: 'Can view' },
    { value: 'edit', label: 'Can edit' },
];
var linkOptions = [
    { value: 'added', label: 'Only people added' },
    { value: 'anyone', label: 'Anyone with the link' },
];
var firstPeople = [
    { id: 'dana', name: 'Dana Lee', email: 'dana@acme.example', level: 'owner' },
    { id: 'ben', name: 'Ben Carter', email: 'ben@acme.example', level: 'edit' },
    { id: 'omar', name: 'Omar Reyes', email: 'omar@acme.example', level: 'view' },
];
// The other people in the workspace. The picker finds them by the start of a name or of an email.
var workspace = [
    { id: 'mia', name: 'Mia Park', email: 'mia@acme.example' },
    { id: 'leo', name: 'Leo Grant', email: 'leo@acme.example' },
    { id: 'ana', name: 'Ana Silva', email: 'ana@acme.example' },
];
export default function ShareDialogPeopleAndLink() {
    // Opens on the Modal, as if the person just chose Share.
    var _a = useState(true), open = _a[0], setOpen = _a[1];
    var _b = useState(firstPeople), people = _b[0], setPeople = _b[1];
    // The people picked and not added yet, and the text being typed.
    var _c = useState([]), picked = _c[0], setPicked = _c[1];
    var _d = useState(''), who = _d[0], setWho = _d[1];
    var _e = useState(''), whoError = _e[0], setWhoError = _e[1];
    var _f = useState('view'), newLevel = _f[0], setNewLevel = _f[1];
    var _g = useState(false), adding = _g[0], setAdding = _g[1];
    var _h = useState(null), savingLevel = _h[0], setSavingLevel = _h[1];
    var _j = useState(null), confirming = _j[0], setConfirming = _j[1];
    var _k = useState(false), removing = _k[0], setRemoving = _k[1];
    var _l = useState('added'), linkAccess = _l[0], setLinkAccess = _l[1];
    var _m = useState(false), savingLink = _m[0], setSavingLink = _m[1];
    var timers = useRef([]);
    var toastIds = useRef([]);
    var whoField = useRef(null);
    var cancelRemove = useRef(null);
    // Each row's Remove button by person id, so focus can move to one when the button that had it is gone.
    var removeButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops every request and closes every toast it opened.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Stands in for the request to the server.
    function later(callback, ms) {
        timers.current.push(setTimeout(callback, ms));
    }
    var typed = who.trim();
    // Done, Escape and a click outside all close it, except while a remove runs.
    // Closing drops a row's open confirm, so the Modal never reopens on it.
    function handleClose() {
        if (removing)
            return;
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
    var candidates = __spreadArray(__spreadArray([], people.map(function (p) { return ({ id: p.id, name: p.name, email: p.email || p.name, unavailable: 'Has access' }); }), true), workspace.filter(function (m) { return !people.some(function (p) { return p.id === m.id; }); }), true);
    // Adds everyone picked, at the level in the Select. The new people show in the list, so there is no toast.
    function handleAdd() {
        if (adding)
            return;
        setWhoError('');
        // Text left in the field is not a person yet: say so, and add no one.
        if (typed !== '') {
            setWhoError('Enter the name of a person in Acme, or an email address.');
            return;
        }
        if (picked.length === 0)
            return;
        // An address that is not a member has no name yet, so the row shows the address.
        var added = picked.map(function (p) { var _a; return ({ id: p.id, name: p.name, email: p.isAddress ? '' : (_a = p.email) !== null && _a !== void 0 ? _a : '', level: newLevel }); });
        setAdding(true);
        later(function () {
            setAdding(false);
            setPeople(function (list) { return __spreadArray(__spreadArray([], list, true), added, true); });
            setPicked([]);
            // 'Add' is disabled again now no one is picked, so focus goes to the field, ready for the next person.
            focusNext.current = function () { var _a; return (_a = whoField.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 900);
    }
    // The level is one control on its own, so it saves as soon as it changes. Nothing shows when it works.
    function handleLevelChange(person, next) {
        if (savingLevel)
            return;
        setSavingLevel(person.id);
        setPeople(function (list) { return list.map(function (p) { return (p.id === person.id ? __assign(__assign({}, p), { level: next }) : p); }); });
        later(function () { return setSavingLevel(null); }, 900);
    }
    function handleLinkChange(next) {
        if (savingLink)
            return;
        setSavingLink(true);
        setLinkAccess(next);
        later(function () { return setSavingLink(false); }, 900);
    }
    // The confirm opens in the row, with focus on 'Cancel'. Starting one on another row cancels the first.
    function askToRemove(id) {
        setConfirming(id);
        focusNext.current = function () { var _a; return (_a = cancelRemove.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's 'Remove'.
    function keepPerson(id) {
        if (removing)
            return;
        setConfirming(null);
        focusNext.current = function () { var _a; return (_a = removeButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function handleRemove(person) {
        var _a;
        if (removing)
            return;
        // Only other people's rows have Remove, in the order they show
        var removable = people.filter(function (p) { return p.id !== youId; }).map(function (p) { return p.id; });
        var at = removable.indexOf(person.id);
        var neighbor = (_a = removable[at + 1]) !== null && _a !== void 0 ? _a : removable[at - 1];
        setRemoving(true);
        later(function () {
            setRemoving(false);
            setConfirming(null);
            setPeople(function (list) { return list.filter(function (p) { return p.id !== person.id; }); });
            toastIds.current.push(toast({ type: 'success', message: "".concat(person.name, " removed from ").concat(reportName, ".") }));
            // The row is gone: focus goes to the next row's 'Remove', or the one before it. With none left, to the field.
            focusNext.current = function () { var _a; return (_a = (neighbor ? removeButtons.current[neighbor] : whoField.current)) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Q3 report</Heading>
          <Button size="small" type="secondary" state="enabled" label="Share" decoIcon="Share2" onClickButton={handleOpen}/>
        </Cluster>
        <Paragraph measure="none">Revenue, new accounts and churn for July to September.</Paragraph>
      </Stack>
      <Modal isOpen={open} size="medium" initialFocus="body" title="Share Report" secondTitle={reportName} onClose={handleClose} actions={<Button size="small" type="primary" state={removing ? 'disabled' : 'enabled'} label="Done" onClickButton={handleClose}/>}>
        {/* The Form lets Enter in the field add too, once the list of names is closed. */}
        <Form aria-label="Add a person" onSubmit={handleAdd}>
          <Stack gap="medium">
            {/* Read-only while it adds, not disabled: the field has focus and must keep it. */}
            <PeoplePicker ref={whoField} id="share-dialog-who" label="Name or email" people={candidates} value={picked} onChange={function (next) { setPicked(next); setWhoError(''); }} query={who} onQueryChange={function (text) { setWho(text); setWhoError(''); }} allowEmail emailNote="Not in Acme. They get an invite." readOnly={adding} error={Boolean(whoError)} errorText={whoError} helperText="They get an email with a link to this report."/>
            <Cluster gap="small">
              <Select width={140} aria-label="Access for the new person" value={newLevel} options={levelOptions} disabled={adding} onChange={function (v) { return setNewLevel(typeof v === 'string' ? v : v[0]); }}/>
              <Button size="medium" type="secondary" state={picked.length === 0 ? 'disabled' : 'enabled'} label="Add" htmlType="submit" loading={adding}/>
            </Cluster>
          </Stack>
        </Form>

        <Stack gap="medium">
          <Stack gap="small">
            <Heading level={3} size="subtitle1">People with access</Heading>
            {/* The count is a status line, so a screen reader hears each person added or removed. */}
            <Paragraph role="status" size="body2" tone="secondary" measure="none">{people.length === 1 ? '1 person has access.' : "".concat(people.length, " people have access.")}</Paragraph>
          </Stack>
          <List items={people.map(function (p) { return (<Cluster key={p.id} justify="between" gap="small">
                <Cluster gap="small">
                  {/* The avatar sits beside the same name, so it is hidden from a screen reader. */}
                  <UserImage userHandle={p.name} size={28} decorative/>
                  <Stack gap="small">
                    <Cluster gap="small">
                      {p.name}
                      {p.id === youId && <Tag variant="textOnly" size="small" label="You"/>}
                    </Cluster>
                    {/* The question takes the place of the email, so the row keeps its height and the two Buttons stay together. */}
                    {confirming === p.id ? (<Paragraph size="caption" measure="none">Remove {p.name}?</Paragraph>) : (p.email && <Paragraph tone="secondary" size="caption" measure="none">{p.email}</Paragraph>)}
                  </Stack>
                </Cluster>
                {p.level === 'owner' ? ('Owner') : confirming === p.id ? (<Cluster gap="small">
                    <Button ref={cancelRemove} size="small" type="tertiary" state={removing ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel removing ".concat(p.name)} onClickButton={function () { return keepPerson(p.id); }}/>
                    <Button size="small" type="primary" color="danger" state="enabled" label="Remove" aria-label={"Remove ".concat(p.name)} loading={removing} onClickButton={function () { return handleRemove(p); }}/>
                  </Cluster>) : (<Cluster gap="small">
                    <Select width={120} aria-label={"Access for ".concat(p.name)} value={p.level} options={levelOptions} disabled={savingLevel === p.id} onChange={function (v) { return handleLevelChange(p, typeof v === 'string' ? v : v[0]); }}/>
                    <Button ref={function (el) { removeButtons.current[p.id] = el; }} size="small" type="tertiary" state="enabled" label="Remove" aria-label={"Remove ".concat(p.name)} onClickButton={function () { return askToRemove(p.id); }}/>
                  </Cluster>)}
              </Cluster>); })}/>
        </Stack>

        <Stack gap="medium">
          <Heading level={3} size="subtitle1">Link</Heading>
          <Stack gap="small">
            <Select width={220} aria-label="Who can open the link" value={linkAccess} options={linkOptions} disabled={savingLink} onChange={function (v) { return handleLinkChange(typeof v === 'string' ? v : v[0]); }}/>
            <Paragraph size="body2" tone="secondary" measure="none">
              {linkAccess === 'anyone' ? 'Anyone who has the link can view this report. They do not need to log in.' : 'The link opens the report only for the people above.'}
            </Paragraph>
          </Stack>
          <CopyField id="share-dialog-link" label="Link to this report" value={reportLink}/>
        </Stack>
      </Modal>
    </Center>);
}
