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
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import TextField from '../../components/textField';
import EmptyBox from '../../components/emptyBox';
import SettingsSection from '../../components/settingsSection';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server.
var firstMemories = [
    { id: 'lead', text: 'Dana Lee leads the pricing work for the launch.', from: 'From a chat on Nov 12, 2026', href: '/chat/launch/m-2210', seenBy: 'everyone' },
    { id: 'short', text: 'Dana prefers short answers with a link to the task.', from: 'From a chat on Nov 10, 2026', href: '/chat/dm/m-1984', seenBy: 'you' },
    { id: 'cents', text: 'Prices are written with cents, such as $8.00.', from: 'From a chat on Nov 3, 2026', href: '/chat/launch/m-1820', seenBy: 'everyone' },
    { id: 'hours', text: 'Dana works from 9:00 AM to 5:00 PM Central time.', from: 'From a chat on Oct 28, 2026', href: '/chat/dm/m-1702', seenBy: 'you' },
];
var seenByLine = { you: 'Only you can see this.', everyone: 'Everyone in Acme can see this.' };
export default function AgentMemoryList() {
    var _a = useState(firstMemories), memories = _a[0], setMemories = _a[1];
    var _b = useState(''), query = _b[0], setQuery = _b[1];
    // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
    var _c = useState(null), menuRow = _c[0], setMenuRow = _c[1];
    var _d = useState(null), menuAnchor = _d[0], setMenuAnchor = _d[1];
    var _e = useState(false), menuOpen = _e[0], setMenuOpen = _e[1];
    // One row at a time asks to confirm 'Forget', or is being edited.
    var _f = useState(null), confirmingId = _f[0], setConfirmingId = _f[1];
    var _g = useState(null), editingId = _g[0], setEditingId = _g[1];
    var _h = useState(''), draft = _h[0], setDraft = _h[1];
    var _j = useState(null), pending = _j[0], setPending = _j[1];
    var _k = useState(false), confirmingAll = _k[0], setConfirmingAll = _k[1];
    var timer = useRef();
    var toastIds = useRef([]);
    var searchField = useRef(null);
    var cancelForget = useRef(null);
    var editField = useRef(null);
    var forgetAllButton = useRef(null);
    var cancelForgetAll = useRef(null);
    // Each row's More button by memory id, so focus can move to one when the thing that had it is gone.
    var moreButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops the request and closes every toast it opened.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var words = query.trim().toLowerCase();
    var shown = words === '' ? memories : memories.filter(function (m) { return m.text.toLowerCase().includes(words); });
    function openMenu(m, anchor) {
        if (menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === m.id) {
            setMenuOpen(false);
            return;
        }
        setMenuRow(m);
        setMenuAnchor(anchor);
        setMenuOpen(true);
    }
    // Every item closes the menu, and Escape and a click outside do too. The Popover gives focus back to More.
    function choose(action) {
        if (!menuRow)
            return;
        var m = menuRow;
        setMenuOpen(false);
        action(m);
    }
    // The row turns into a field, with focus in it.
    function startEdit(m) {
        setConfirmingId(null);
        setDraft(m.text);
        setEditingId(m.id);
        focusNext.current = function () { var _a; return (_a = editField.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' and 'Save' go away with the field, so focus goes back to the row's More button.
    function cancelEdit() {
        if (pending || !editingId)
            return;
        var id = editingId;
        setEditingId(null);
        focusNext.current = function () { var _a; return (_a = moreButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function saveEdit() {
        if (pending || !editingId || draft.trim() === '')
            return;
        var id = editingId;
        var text = draft.trim();
        setPending('save');
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            setMemories(function (list) { return list.map(function (m) { return (m.id === id ? __assign(__assign({}, m), { text: text }) : m); }); });
            setEditingId(null);
            // The row's More button, or the search field when the saved memory no longer matches the search.
            focusNext.current = function () { var _a, _b; return (_b = ((_a = moreButtons.current[id]) !== null && _a !== void 0 ? _a : searchField.current)) === null || _b === void 0 ? void 0 : _b.focus(); };
        }, 1200);
    }
    // The confirm opens in the row, with focus on 'Cancel'.
    function askToForget(m) {
        setEditingId(null);
        setConfirmingId(m.id);
        focusNext.current = function () { var _a; return (_a = cancelForget.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's More button.
    function keepMemory() {
        if (pending || !confirmingId)
            return;
        var id = confirmingId;
        setConfirmingId(null);
        focusNext.current = function () { var _a; return (_a = moreButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function confirmForget() {
        var _a;
        if (pending || !confirmingId)
            return;
        var id = confirmingId;
        var at = shown.findIndex(function (m) { return m.id === id; });
        var neighbor = (_a = shown[at + 1]) !== null && _a !== void 0 ? _a : shown[at - 1];
        setPending('forget');
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            setConfirmingId(null);
            setMemories(function (list) { return list.filter(function (m) { return m.id !== id; }); });
            toastIds.current.push(toast({ type: 'success', message: 'Memory forgotten.' }));
            // The row is gone: focus goes to the next row's More button, or the one before it when it was the last.
            // With no row left, it goes to the search field.
            focusNext.current = function () { var _a; return (_a = (neighbor ? moreButtons.current[neighbor.id] : searchField.current)) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    // The danger zone's confirm opens in place, with focus on 'Cancel'.
    function askToForgetAll() {
        setConfirmingAll(true);
        focusNext.current = function () { var _a; return (_a = cancelForgetAll.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function keepAll() {
        if (pending)
            return;
        setConfirmingAll(false);
        focusNext.current = function () { var _a; return (_a = forgetAllButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // Every row and the danger zone go away, so focus goes to the search field.
    function forgetAll() {
        if (pending)
            return;
        setPending('forget-all');
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            setConfirmingAll(false);
            setConfirmingId(null);
            setEditingId(null);
            setMemories([]);
            setQuery('');
            toastIds.current.push(toast({ type: 'success', message: 'Acme Agent forgot every memory.' }));
            focusNext.current = function () { var _a; return (_a = searchField.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    function clearSearch() {
        var _a;
        setQuery('');
        (_a = searchField.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Memory</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">What Acme Agent has learned from your chats. It uses this to answer you.</Paragraph>
        </Stack>

        <SettingsSection title="What Acme Agent remembers" description="Each memory says where it came from and who else can see it.">
          <TextField ref={searchField} id="agent-memory-list-search" type="search" label="Search memories" value={query} autoComplete="off" onChange={function (e) { return setQuery(e.target.value); }}/>
          {shown.length > 0 ? (<TableContainer stackOnPhone>
              {shown.map(function (m) {
                var confirming = m.id === confirmingId;
                var editing = m.id === editingId;
                return (<TableRow key={m.id}>
                    <TableCell>
                      {editing ? (<TextField ref={editField} id={"agent-memory-list-edit-".concat(m.id)} label="Memory" value={draft} disabled={pending === 'save'} error={draft.trim() === ''} errorText={draft.trim() === '' ? 'Write the memory, or use Forget to remove it.' : undefined} onChange={function (e) { return setDraft(e.target.value); }}/>) : (<Stack gap="small">
                          {m.text}
                          {confirming ? (<Paragraph size="body2" tone="secondary" measure="none">Forget this memory? Acme Agent stops using it.</Paragraph>) : (<Cluster gap="small">
                              <Link href={m.href} size="caption">{m.from}</Link>
                              <Paragraph size="caption" tone="secondary" measure="none">{seenByLine[m.seenBy]}</Paragraph>
                            </Cluster>)}
                        </Stack>)}
                    </TableCell>
                    {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                    <TableCell width="168px" align="right">
                      {confirming ? (<Cluster gap="small" justify="end">
                          <Button ref={cancelForget} size="small" type="tertiary" state={pending === 'forget' ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel forgetting ".concat(m.text)} onClickButton={keepMemory}/>
                          <Button size="small" type="primary" color="danger" state="enabled" label="Forget" aria-label={"Forget ".concat(m.text)} loading={pending === 'forget'} onClickButton={confirmForget}/>
                        </Cluster>) : editing ? (<Cluster gap="small" justify="end">
                          <Button size="small" type="tertiary" state={pending === 'save' ? 'disabled' : 'enabled'} label="Cancel" aria-label="Cancel editing the memory" onClickButton={cancelEdit}/>
                          <Button size="small" type="primary" state={draft.trim() === '' ? 'disabled' : 'enabled'} label="Save" aria-label="Save the memory" loading={pending === 'save'} onClickButton={saveEdit}/>
                        </Cluster>) : (<Cluster justify="end">
                          <Tooltip title="More">
                            <IconButton ref={function (el) { moreButtons.current[m.id] = el; }} color="iconOnly" state={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === m.id ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for ".concat(m.text)} aria-haspopup="menu" aria-expanded={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === m.id} onClick={function (e) { return openMenu(m, e.currentTarget); }}/>
                          </Tooltip>
                        </Cluster>)}
                    </TableCell>
                  </TableRow>);
            })}
            </TableContainer>) : memories.length > 0 ? (<EmptyBox size="small" icon="Search" text={"No memories match \"".concat(query.trim(), "\"")} secondText="Try other words, or clear the search." action={<Button size="small" type="secondary" state="enabled" label="Clear Search" onClickButton={clearSearch}/>}/>) : (<EmptyBox size="small" icon="Brain" text="No memories" secondText="What Acme Agent learns in your chats appears here."/>)}
        </SettingsSection>

        {memories.length > 0 && (<SettingsSection tone="danger" title="Forget everything" description="This cannot be undone.">
            <Paragraph size="body2" measure="none">Acme Agent forgets every memory listed here. Your chats and files stay.</Paragraph>
            {confirmingAll ? (<>
                <Paragraph size="body2" measure="none">Forget all {memories.length} memories?</Paragraph>
                <Cluster gap="small">
                  <Button ref={cancelForgetAll} size="small" type="tertiary" state={pending === 'forget-all' ? 'disabled' : 'enabled'} label="Cancel" aria-label="Cancel forgetting everything" onClickButton={keepAll}/>
                  <Button size="small" type="primary" color="danger" state="enabled" label="Forget Everything" loading={pending === 'forget-all'} onClickButton={forgetAll}/>
                </Cluster>
              </>) : (<Cluster>
                <Button ref={forgetAllButton} size="small" type="secondary" color="danger" state="enabled" label="Forget Everything" onClickButton={askToForgetAll}/>
              </Cluster>)}
          </SettingsSection>)}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label={menuRow ? "Actions for ".concat(menuRow.text) : 'Memory actions'} width={200}>
          <MenuItem size="small" iconName="Pencil" label="Edit" onClick={function () { return choose(startEdit); }}/>
          <Line />
          {/* Forget is last, and danger. */}
          <MenuItem size="small" color="danger" iconName="Trash2" label="Forget" onClick={function () { return choose(askToForget); }}/>
        </Menu>
      </Popover>
    </Center>);
}
