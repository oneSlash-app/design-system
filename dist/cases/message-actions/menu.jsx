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
import { useCallback, useEffect, useRef, useState } from 'react';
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
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
var firstThread = [
    { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The press kit is in the shared folder.' },
    { id: 'm2', from: 'Acme Agent', agent: true, at: new Date('2025-01-15T11:41:00Z'), text: 'I checked the press kit. Two images have no alt text.' },
    { id: 'm3', from: me, at: new Date('2025-01-15T11:44:00Z'), text: 'Thanks. I will add the alt text today.' },
];
// The time as TimeStamp shows it, for the row's aria-label.
function clock(at) {
    return "".concat(String(at.getHours()).padStart(2, '0'), ":").concat(String(at.getMinutes()).padStart(2, '0'));
}
export default function MessageActionsMenu() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
    var _b = useState(null), menuRow = _b[0], setMenuRow = _b[1];
    var _c = useState(null), menuAnchor = _c[0], setMenuAnchor = _c[1];
    var _d = useState(false), menuOpen = _d[0], setMenuOpen = _d[1];
    var _e = useState(null), editingId = _e[0], setEditingId = _e[1];
    var _f = useState(''), draft = _f[0], setDraft = _f[1];
    var _g = useState(false), saving = _g[0], setSaving = _g[1];
    // The row a confirm asks about. It stays set while the Modal fades out, so the body keeps its text.
    var _h = useState(null), deleteTarget = _h[0], setDeleteTarget = _h[1];
    var _j = useState(false), deleteOpen = _j[0], setDeleteOpen = _j[1];
    var _k = useState(false), deleting = _k[0], setDeleting = _k[1];
    var timer = useRef();
    var toastIds = useRef([]);
    var field = useRef(null);
    // On unmount it stops the timers and closes every toast it opened.
    useEffect(function () { return function () {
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
    // The menu closes when an item is chosen, so a copy shows a toast rather than a check.
    function copy(m) {
        var _a;
        (_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText(m.text).then(function () {
            toastIds.current.push(toast({ type: 'success', message: 'Message copied.' }));
        }, function () { });
    }
    // A real app sends the task to the server here.
    function createTask(m) {
        toastIds.current.push(toast({ type: 'success', message: "Task created from ".concat(m.from, "'s message.") }));
    }
    // A real app asks for a reason in a Modal, then sends the report.
    function report(m) {
        toastIds.current.push(toast({ type: 'success', message: "".concat(m.from, "'s message reported to the workspace admins.") }));
    }
    function openMenu(m, anchor) {
        if (menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === m.id) {
            closeMenu();
            return;
        }
        setMenuRow(m);
        setMenuAnchor(anchor);
        setMenuOpen(true);
    }
    // Escape, a click outside and every item close the menu. Focus goes back to More.
    function closeMenu() {
        setMenuOpen(false);
        menuAnchor === null || menuAnchor === void 0 ? void 0 : menuAnchor.focus();
    }
    function choose(action) {
        if (!menuRow)
            return;
        var m = menuRow;
        closeMenu();
        action(m);
    }
    // When the menu opens, focus its first item, so a keyboard can reach it.
    var focusFirstItem = useCallback(function (menu) {
        var _a;
        (_a = menu === null || menu === void 0 ? void 0 : menu.querySelector('[role="menuitem"]')) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
    }, []);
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
            var editing = m.id === editingId;
            return (<Message key={m.id} aria-label={"".concat(m.from).concat(m.agent ? ', agent' : '', ", ").concat(clock(m.at)).concat(m.edited ? ', edited' : '')} avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot}/> : <UserImage userHandle={m.from}/>} name={m.from} meta={<>
                    {m.agent && <Tag variant="contained" size="small" label="Agent"/>}
                    <TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>
                    {m.agent && <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>}
                    {m.edited && <Paragraph size="caption" tone="secondary" measure="none">(edited)</Paragraph>}
                  </>} footer={m.reacted ? <Tag variant="contained" size="small" state="selected" label="👍 1"/> : undefined} 
            // One More button. Shown while the pointer is on the row or focus is in it, and always on a touch screen.
            actions={editing ? undefined : (<Tooltip title="More">
                      <IconButton color="iconOnly" state={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === m.id ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel="More" aria-haspopup="menu" aria-expanded={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === m.id} onClick={function (e) { return openMenu(m, e.currentTarget); }}/>
                    </Tooltip>)}>
                {editing ? (
                // Edit works as the case 'Message edit' says.
                <Composer ref={field} id="message-actions-edit" aria-label="Edit message" value={draft} onChange={setDraft} onSubmit={save} canSubmit={canSave} disabled={saving} onKeyDown={function (e) {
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
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={closeMenu}>
        <Menu ref={focusFirstItem} width={200}>
          <MenuItem size="small" iconName="SmilePlus" label="React" onClick={function () { return choose(function (m) { return react(m.id); }); }}/>
          <MenuItem size="small" iconName="Copy" label="Copy" onClick={function () { return choose(copy); }}/>
          {(menuRow === null || menuRow === void 0 ? void 0 : menuRow.from) === me && <MenuItem size="small" iconName="Pencil" label="Edit" onClick={function () { return choose(startEditing); }}/>}
          <MenuItem size="small" iconName="ClipboardPlus" label="Create Task" onClick={function () { return choose(createTask); }}/>
          {(menuRow === null || menuRow === void 0 ? void 0 : menuRow.from) !== me && <MenuItem size="small" iconName="Flag" label="Report" onClick={function () { return choose(report); }}/>}
          {(menuRow === null || menuRow === void 0 ? void 0 : menuRow.from) === me && <MenuItem size="small" iconName="Trash2" label="Delete" onClick={function () { return choose(openDelete); }}/>}
        </Menu>
      </Popover>
      <Modal isOpen={deleteOpen} size="small" title="Delete Message" onClose={closeDelete} actions={<>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeDelete}/>
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete}/>
          </>}>
        <Paragraph measure="none">This deletes your message &apos;{deleteTarget === null || deleteTarget === void 0 ? void 0 : deleteTarget.text}&apos; for everyone in Launch plan.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">The rest of the thread stays as it is.</Paragraph>
      </Modal>
    </Center>);
}
