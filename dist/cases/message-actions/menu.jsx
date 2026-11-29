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
export default function MessageActionsMenu() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    var _b = useState(''), text = _b[0], setText = _b[1];
    // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
    var _c = useState(null), menuRow = _c[0], setMenuRow = _c[1];
    var _d = useState(null), menuAnchor = _d[0], setMenuAnchor = _d[1];
    var _e = useState(false), menuOpen = _e[0], setMenuOpen = _e[1];
    var _f = useState(null), editingId = _f[0], setEditingId = _f[1];
    var _g = useState(''), draft = _g[0], setDraft = _g[1];
    var _h = useState(false), saving = _h[0], setSaving = _h[1];
    // The row whose footer asks to confirm the delete. One row at a time.
    var _j = useState(null), confirmingId = _j[0], setConfirmingId = _j[1];
    var _k = useState(false), deleting = _k[0], setDeleting = _k[1];
    // One timer per request, so a save and a delete never clear each other's.
    var saveTimer = useRef();
    var deleteTimer = useRef();
    var toastIds = useRef([]);
    var field = useRef(null);
    var box = useRef(null);
    var cancelDelete = useRef(null);
    // Each row's More button by row id, so focus can move to one when the thing that had it is gone.
    var moreButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // The clipboard answers later; by then the example may be gone.
    var mounted = useRef(true);
    // On unmount it stops the timers and closes every toast it opened.
    useEffect(function () {
        mounted.current = true;
        return function () {
            mounted.current = false;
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
    function react(m) {
        setThread(function (rows) { return rows.map(function (r) { return (r.id === m.id ? __assign(__assign({}, r), { reacted: !r.reacted }) : r); }); });
    }
    // The menu closes when an item is chosen, so a copy shows a toast rather than a check.
    function copy(m) {
        var _a;
        (_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText(m.text).then(function () {
            if (!mounted.current)
                return;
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
    // Escape, a click outside and every item close the menu. Popover's returnFocus gives focus back to More.
    function closeMenu() {
        setMenuOpen(false);
    }
    function choose(action) {
        if (!menuRow)
            return;
        var m = menuRow;
        closeMenu();
        action(m);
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
    // The field that had focus is gone, so focus goes to the row's More button.
    function stopEditing(id) {
        setEditingId(null);
        focusNext.current = function () { var _a; return (_a = moreButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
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
    function askToDelete(m) {
        setConfirmingId(m.id);
        focusNext.current = function () { var _a; return (_a = cancelDelete.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's More button.
    function keepMessage() {
        if (deleting || !confirmingId)
            return;
        var id = confirmingId;
        setConfirmingId(null);
        focusNext.current = function () { var _a; return (_a = moreButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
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
            // The row is gone: focus goes to the next row's More button, or to the message box when none follows.
            // If the next row's button is not on screen, focus goes to the message box.
            focusNext.current = function () { var _a, _b; return (_b = ((_a = (next ? moreButtons.current[next.id] : null)) !== null && _a !== void 0 ? _a : box.current)) === null || _b === void 0 ? void 0 : _b.focus(); };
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
            // One More button. Shown while the pointer is on the row or focus is in it, and always on a touch screen.
            // It stays on screen while its menu is open, though the pointer and focus are in the menu.
            actionsVisible={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === m.id} actions={editing || confirming ? undefined : (<Tooltip title="More">
                      <IconButton ref={function (el) { moreButtons.current[m.id] = el; }} color="iconOnly" state={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === m.id ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for message from ".concat(m.from)} aria-haspopup="menu" aria-expanded={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === m.id} onClick={function (e) { return openMenu(m, e.currentTarget); }}/>
                    </Tooltip>)}>
                {editing ? (
                // Edit works as the case 'Message edit' says.
                <Composer ref={field} id="message-actions-menu-edit" aria-label="Edit message" value={draft} onChange={setDraft} onSubmit={save} canSubmit={canSave} disabled={saving} onKeyDown={function (e) {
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
        <Composer ref={box} id="message-actions-menu-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send}/>
      </Stack>
      {/* A navigable Menu focuses its first item and takes the arrow keys, Home, End and letters. */}
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={closeMenu} returnFocus>
        <Menu navigable aria-label="Message actions" width={200}>
          <MenuItem size="small" iconName="SmilePlus" label="Add Reaction" onClick={function () { return choose(react); }}/>
          <MenuItem size="small" iconName="Copy" label="Copy" onClick={function () { return choose(copy); }}/>
          {(menuRow === null || menuRow === void 0 ? void 0 : menuRow.from) === me && <MenuItem size="small" iconName="Pencil" label="Edit" onClick={function () { return choose(startEditing); }}/>}
          <MenuItem size="small" iconName="ClipboardPlus" label="Create Task" onClick={function () { return choose(createTask); }}/>
          {(menuRow === null || menuRow === void 0 ? void 0 : menuRow.from) !== me && <MenuItem size="small" iconName="Flag" label="Report" onClick={function () { return choose(report); }}/>}
          {(menuRow === null || menuRow === void 0 ? void 0 : menuRow.from) === me && <MenuItem size="small" color="danger" iconName="Trash2" label="Delete" onClick={function () { return choose(askToDelete); }}/>}
        </Menu>
      </Popover>
    </Center>);
}
