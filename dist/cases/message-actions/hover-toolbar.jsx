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
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Modal from '../../components/modal';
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
    var _b = useState(null), copiedId = _b[0], setCopiedId = _b[1];
    var _c = useState(null), editingId = _c[0], setEditingId = _c[1];
    var _d = useState(''), draft = _d[0], setDraft = _d[1];
    var _e = useState(false), saving = _e[0], setSaving = _e[1];
    // The row a confirm asks about. It stays set while the Modal fades out, so the body keeps its text.
    var _f = useState(null), deleteTarget = _f[0], setDeleteTarget = _f[1];
    var _g = useState(false), deleteOpen = _g[0], setDeleteOpen = _g[1];
    var _h = useState(false), deleting = _h[0], setDeleting = _h[1];
    var copyTimer = useRef();
    var timer = useRef();
    var toastIds = useRef([]);
    var field = useRef(null);
    // The clipboard answers later; by then the example may be gone.
    var mounted = useRef(true);
    // On unmount it stops the timers and closes every toast it opened.
    useEffect(function () { return function () {
        mounted.current = false;
        clearTimeout(copyTimer.current);
        clearTimeout(timer.current);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    // When the edit field opens, focus it with the caret after the text.
    useEffect(function () {
        if (!editingId || !field.current)
            return;
        var end = field.current.value.length;
        field.current.focus();
        field.current.setSelectionRange(end, end);
    }, [editingId]);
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
    function startEditing(m) {
        setDraft(m.text);
        setEditingId(m.id);
    }
    function cancelEditing() {
        if (saving)
            return;
        setEditingId(null);
    }
    function save() {
        if (saving || !canSave || !editingId)
            return;
        var id = editingId;
        var text = draft.trim();
        setSaving(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setSaving(false);
            setThread(function (rows) { return rows.map(function (m) { return (m.id === id ? __assign(__assign({}, m), { text: text, edited: true }) : m); }); });
            setEditingId(null);
        }, 1200);
    }
    function openDelete(m) {
        setDeleteTarget(m);
        setDeleteOpen(true);
    }
    // Escape, a click outside and Cancel all close it, except while the request runs.
    function closeDelete() {
        if (deleting)
            return;
        setDeleteOpen(false);
    }
    function confirmDelete() {
        if (deleting || !deleteTarget)
            return;
        var id = deleteTarget.id;
        setDeleting(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setDeleting(false);
            setDeleteOpen(false);
            setThread(function (rows) { return rows.filter(function (m) { return m.id !== id; }); });
            toastIds.current.push(toast({ type: 'success', message: 'Message deleted.' }));
        }, 1200);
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
            return (<Message key={m.id} aria-label={m.agent ? "".concat(m.from, ", agent") : m.from} avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot}/> : <UserImage userHandle={m.from}/>} name={m.from} meta={<>
                    {m.agent && <Tag variant="contained" size="small" label="Agent"/>}
                    <TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>
                    {m.agent && <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>}
                    {m.edited && <Paragraph size="caption" tone="secondary" measure="none">(edited)</Paragraph>}
                  </>} footer={m.reacted ? <Tag variant="contained" size="small" state="selected" label="👍 1" aria-label="Thumbs up, 1 reaction, you reacted"/> : undefined} 
            // Shown while the pointer is on the row or focus is in it, and always on a touch screen.
            actions={editing ? undefined : (<>
                      <Tooltip title="React">
                        <IconButton color="iconOnly" state="enabled" size="small" iconName="SmilePlus" ariaLabel={"React to message from ".concat(m.from)} onClick={function () { return react(m.id); }}/>
                      </Tooltip>
                      <Tooltip title={copiedId === m.id ? 'Copied' : 'Copy'}>
                        <IconButton color="iconOnly" state="enabled" size="small" iconName={copiedId === m.id ? 'Check' : 'Copy'} ariaLabel={copiedId === m.id ? 'Copied' : "Copy message from ".concat(m.from)} onClick={function () { return copy(m); }}/>
                      </Tooltip>
                      {own && (<Tooltip title="Edit">
                          <IconButton color="iconOnly" state="enabled" size="small" iconName="Pencil" ariaLabel="Edit your message" onClick={function () { return startEditing(m); }}/>
                        </Tooltip>)}
                      {own && (<Tooltip title="Delete">
                          <IconButton color="iconOnly" state="enabled" size="small" iconName="Trash2" ariaLabel="Delete your message" onClick={function () { return openDelete(m); }}/>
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
      </Stack>
      <Modal isOpen={deleteOpen} size="small" title="Delete Message" onClose={closeDelete} actions={<>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeDelete}/>
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete}/>
          </>}>
        <Paragraph measure="none">This deletes your message &apos;{deleteTarget === null || deleteTarget === void 0 ? void 0 : deleteTarget.text}&apos; for everyone in Launch plan.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">The rest of the thread stays as it is.</Paragraph>
      </Modal>
    </Center>);
}
