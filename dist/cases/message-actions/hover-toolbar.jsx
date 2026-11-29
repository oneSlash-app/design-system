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
import { Bot } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
var firstThread = [
    { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The press kit is in the shared folder.' },
    { id: 'm2', from: 'Acme Agent', agent: true, at: new Date('2025-01-15T11:41:00Z'), text: 'I checked the press kit. Two images have no alt text.' },
    { id: 'm3', from: me, at: new Date('2025-01-15T11:44:00Z'), text: 'Thanks. I will add the alt text today.' },
];
export default function MessageActionsHoverToolbar() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    var _b = useState(''), text = _b[0], setText = _b[1];
    var _c = useState(null), copiedId = _c[0], setCopiedId = _c[1];
    var _d = useState(null), editingId = _d[0], setEditingId = _d[1];
    var _e = useState(''), draft = _e[0], setDraft = _e[1];
    var _f = useState(false), saving = _f[0], setSaving = _f[1];
    // The row whose footer asks to confirm the delete. One row at a time.
    var _g = useState(null), confirmingId = _g[0], setConfirmingId = _g[1];
    var _h = useState(false), deleting = _h[0], setDeleting = _h[1];
    var copyTimer = useRef();
    // One timer per request, so a save and a delete never clear each other's.
    var saveTimer = useRef();
    var deleteTimer = useRef();
    var toastIds = useRef([]);
    var field = useRef(null);
    var box = useRef(null);
    var cancelDelete = useRef(null);
    // Each row's buttons by row id, so focus can move to one when the thing that had it is gone.
    var reactButtons = useRef({});
    var editButtons = useRef({});
    var deleteButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // The clipboard answers later; by then the example may be gone.
    var mounted = useRef(true);
    // On unmount it stops the timers and closes every toast it opened.
    useEffect(function () {
        mounted.current = true;
        return function () {
            mounted.current = false;
            clearTimeout(copyTimer.current);
            clearTimeout(saveTimer.current);
            clearTimeout(deleteTimer.current);
            toastIds.current.forEach(function (id) { return dismissToast(id); });
            toastIds.current = [];
        };
    }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var editingRow = thread.find(function (m) { return m.id === editingId; });
    var canSave = !!editingRow && draft.trim() !== '' && draft.trim() !== editingRow.text;
    // A real app opens its reaction picker here; this one adds or removes a thumbs-up.
    function react(id) {
        setThread(function (rows) { return rows.map(function (m) { return (m.id === id ? __assign(__assign({}, m), { reacted: !m.reacted }) : m); }); });
    }
    function copy(m) {
        var _a;
        (_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText(m.text).then(function () {
            if (!mounted.current)
                return;
            setCopiedId(m.id);
            clearTimeout(copyTimer.current);
            copyTimer.current = setTimeout(function () { return setCopiedId(null); }, 2000);
        }, function () { });
    }
    // The field takes focus, with the caret after the text.
    function startEditing(m) {
        setDraft(m.text);
        setEditingId(m.id);
        focusNext.current = function () {
            var _a, _b, _c, _d;
            var end = (_b = (_a = field.current) === null || _a === void 0 ? void 0 : _a.value.length) !== null && _b !== void 0 ? _b : 0;
            (_c = field.current) === null || _c === void 0 ? void 0 : _c.focus();
            (_d = field.current) === null || _d === void 0 ? void 0 : _d.setSelectionRange(end, end);
        };
    }
    // The field that had focus is gone, so focus goes to the row's Edit button.
    function stopEditing(id) {
        setEditingId(null);
        focusNext.current = function () { var _a; return (_a = editButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function cancelEditing() {
        if (saving || !editingId)
            return;
        stopEditing(editingId);
    }
    function save() {
        if (saving || !canSave || !editingId)
            return;
        var id = editingId;
        var value = draft.trim();
        setSaving(true);
        // Stands in for the request to the server.
        saveTimer.current = setTimeout(function () {
            setSaving(false);
            setThread(function (rows) { return rows.map(function (m) { return (m.id === id ? __assign(__assign({}, m), { text: value, edited: true }) : m); }); });
            stopEditing(id);
        }, 1200);
    }
    // The confirm opens in the row's footer, with focus on 'Cancel'.
    function askToDelete(id) {
        setConfirmingId(id);
        focusNext.current = function () { var _a; return (_a = cancelDelete.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's Delete button.
    function keepMessage() {
        if (deleting || !confirmingId)
            return;
        var id = confirmingId;
        setConfirmingId(null);
        focusNext.current = function () { var _a; return (_a = deleteButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function confirmDelete() {
        if (deleting || !confirmingId)
            return;
        var id = confirmingId;
        var next = thread[thread.findIndex(function (m) { return m.id === id; }) + 1];
        setDeleting(true);
        // Stands in for the request to the server.
        deleteTimer.current = setTimeout(function () {
            setDeleting(false);
            setConfirmingId(null);
            setThread(function (rows) { return rows.filter(function (m) { return m.id !== id; }); });
            toastIds.current.push(toast({ type: 'success', message: 'Message deleted.' }));
            // The row is gone: focus goes to the next row's first action, or to the message box when none follows.
            // If the next row's button is not on screen, focus goes to the message box.
            focusNext.current = function () { var _a, _b; return (_b = ((_a = (next ? reactButtons.current[next.id] : null)) !== null && _a !== void 0 ? _a : box.current)) === null || _b === void 0 ? void 0 : _b.focus(); };
        }, 1200);
    }
    function send() {
        // A real app sends the message to the server here and shows it at once.
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: new Date(), text: text.trim() }], false); });
        setText('');
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m) {
            var own = m.from === me;
            var editing = m.id === editingId;
            var confirming = m.id === confirmingId;
            return (<Message key={m.id} aria-label={m.agent ? "".concat(m.from, ", agent") : m.from} avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} decorative/> : <UserImage userHandle={m.from} decorative/>} name={m.from} meta={<>
                    {m.agent && <Tag variant="contained" size="small" label="Agent"/>}
                    <TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>
                    {m.agent && <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>}
                    {m.edited && <Paragraph size="caption" tone="secondary" measure="none">(edited)</Paragraph>}
                  </>} footer={m.reacted || confirming ? (<Stack gap="small">
                      {m.reacted && <Tag variant="contained" size="small" state="selected" label="👍 1" aria-label="Thumbs up, 1 reaction"/>}
                      {confirming && (
                    // The confirm is in the row, as the case 'Delete confirm' says for a row in a dense list.
                    <Stack gap="small">
                          <Paragraph size="body2" measure="none">Delete this message?</Paragraph>
                          <Cluster gap="small">
                            <Button ref={cancelDelete} size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" aria-label="Cancel deleting your message" onClickButton={keepMessage}/>
                            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" aria-label="Delete this message" loading={deleting} onClickButton={confirmDelete}/>
                          </Cluster>
                        </Stack>)}
                    </Stack>) : undefined} 
            // Shown while the pointer is on the row or focus is in it, and always on a touch screen.
            actions={editing || confirming ? undefined : (<>
                      <Tooltip title="Add reaction">
                        <IconButton ref={function (el) { reactButtons.current[m.id] = el; }} color="iconOnly" state="enabled" size="small" iconName="SmilePlus" ariaLabel={"Add reaction to message from ".concat(m.from)} onClick={function () { return react(m.id); }}/>
                      </Tooltip>
                      <Tooltip title={copiedId === m.id ? 'Copied' : 'Copy'}>
                        <IconButton color="iconOnly" state="enabled" size="small" iconName={copiedId === m.id ? 'Check' : 'Copy'} ariaLabel={copiedId === m.id ? 'Copied' : "Copy message from ".concat(m.from)} onClick={function () { return copy(m); }}/>
                      </Tooltip>
                      {own && (<Tooltip title="Edit">
                          <IconButton ref={function (el) { editButtons.current[m.id] = el; }} color="iconOnly" state="enabled" size="small" iconName="Pencil" ariaLabel="Edit your message" onClick={function () { return startEditing(m); }}/>
                        </Tooltip>)}
                      {own && (<Tooltip title="Delete">
                          <IconButton ref={function (el) { deleteButtons.current[m.id] = el; }} color="iconOnly" state="enabled" size="small" iconName="Trash2" ariaLabel="Delete your message" onClick={function () { return askToDelete(m.id); }}/>
                        </Tooltip>)}
                    </>)}>
                {editing ? (
                // Edit works as the case 'Message edit' says.
                <Composer ref={field} id="message-actions-hover-edit" aria-label="Edit message" value={draft} onChange={setDraft} onSubmit={save} canSubmit={canSave} disabled={saving} onKeyDown={function (e) {
                        if (e.key === 'Escape') {
                            e.preventDefault();
                            e.stopPropagation();
                            cancelEditing();
                        }
                    }} actions={<Cluster gap="small">
                        <Button size="small" type="tertiary" state={saving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={cancelEditing}/>
                        <Button size="small" type="primary" state={canSave ? 'enabled' : 'disabled'} label="Save" loading={saving} onClickButton={save}/>
                      </Cluster>}/>) : (<Paragraph measure="none">{m.text}</Paragraph>)}
              </Message>);
        })}
        </Stack>
        <Composer ref={box} id="message-actions-hover-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send}/>
      </Stack>
    </Center>);
}
