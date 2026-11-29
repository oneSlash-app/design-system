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
import TextField from '../../components/textField';
import Tag from '../../components/tag';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import EmptyBox from '../../components/emptyBox';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
var firstTags = [
    { id: 'design', name: 'Design' },
    { id: 'research', name: 'Research' },
    { id: 'ideas', name: 'Ideas' },
];
var firstItems = [
    { id: 'i1', title: 'Pricing page teardown', tagId: 'research' },
    { id: 'i2', title: 'Color tokens for dark mode', tagId: 'design' },
    { id: 'i3', title: 'Onboarding checklist patterns', tagId: 'design' },
    { id: 'i4', title: 'Interview notes, March', tagId: 'research' },
    { id: 'i5', title: 'A weekly digest email', tagId: 'ideas' },
    { id: 'i6', title: 'Keyboard shortcut cheat sheet', tagId: null },
];
export default function TagFilterTags() {
    var _a = useState(firstTags), tags = _a[0], setTags = _a[1];
    var _b = useState(firstItems), items = _b[0], setItems = _b[1];
    // null is 'All'.
    var _c = useState('design'), selected = _c[0], setSelected = _c[1];
    var _d = useState(null), editing = _d[0], setEditing = _d[1];
    var _e = useState(''), draft = _e[0], setDraft = _e[1];
    var _f = useState(false), taken = _f[0], setTaken = _f[1];
    var _g = useState(null), menuAnchor = _g[0], setMenuAnchor = _g[1];
    var _h = useState(false), menuOpen = _h[0], setMenuOpen = _h[1];
    var _j = useState(false), confirming = _j[0], setConfirming = _j[1];
    var _k = useState(false), deleting = _k[0], setDeleting = _k[1];
    // The tag the confirm is about, kept until the Modal is closed, so its text stays while it fades out.
    var _l = useState({ name: '', count: 0 }), doomed = _l[0], setDoomed = _l[1];
    var timer = useRef();
    var toastIds = useRef([]);
    var moreButton = useRef(null);
    var addButton = useRef(null);
    // Enter and Escape end the edit before the field goes away, so its blur must not save again.
    var ended = useRef(false);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    var tag = tags.find(function (t) { return t.id === selected; });
    var shown = selected === null ? items : items.filter(function (i) { return i.tagId === selected; });
    var nameOf = function (tagId) { var _a, _b; return (_b = (_a = tags.find(function (t) { return t.id === tagId; })) === null || _a === void 0 ? void 0 : _a.name) !== null && _b !== void 0 ? _b : 'No tag'; };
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
    function startEditing(kind) {
        ended.current = false;
        setDraft(kind === 'rename' && tag ? tag.name : '');
        setTaken(false);
        setEditing(kind);
    }
    // Enter and a click away save. An empty or unchanged name cancels. A name that is taken stays in the field with
    // the error, so what the person typed is not lost. `byKey` is true for Enter, where focus goes back to where it was.
    function finish(byKey) {
        if (ended.current || !editing)
            return;
        var name = draft.trim();
        var unchanged = editing === 'rename' && name === (tag === null || tag === void 0 ? void 0 : tag.name);
        if (!name || unchanged)
            return cancel(byKey);
        if (tags.some(function (t) { return !(editing === 'rename' && t.id === selected) && t.name.toLowerCase() === name.toLowerCase(); })) {
            setTaken(true);
            return;
        }
        ended.current = true;
        // A real app sends the name to the server here and shows it at once.
        if (editing === 'rename') {
            setTags(function (list) { return list.map(function (t) { return (t.id === selected ? __assign(__assign({}, t), { name: name }) : t); }); });
        }
        else {
            var id_1 = "tag-".concat(name.toLowerCase().replace(/\s+/g, '-'));
            setTags(function (list) { return __spreadArray(__spreadArray([], list, true), [{ id: id_1, name: name }], false); });
            setSelected(id_1);
        }
        leave(byKey);
    }
    function cancel(byKey) {
        if (ended.current)
            return;
        ended.current = true;
        leave(byKey);
    }
    function leave(byKey) {
        var kind = editing;
        setEditing(null);
        setTaken(false);
        if (byKey)
            focusNext.current = function () { var _a; return (_a = (kind === 'rename' ? moreButton.current : addButton.current)) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function openMenu(anchorEl) {
        setMenuAnchor(anchorEl);
        setMenuOpen(function (o) { return !o; });
    }
    // The menu closes on any choice. Its Popover gives focus back to the More button.
    function rename() {
        setMenuOpen(false);
        startEditing('rename');
    }
    function askToDelete() {
        setMenuOpen(false);
        if (tag)
            setDoomed({ name: tag.name, count: items.filter(function (i) { return i.tagId === tag.id; }).length });
        setConfirming(true);
    }
    // 'Cancel' ends the confirm; the More button is still there, so focus goes back to it.
    function keepTag() {
        if (deleting)
            return;
        setConfirming(false);
        focusNext.current = function () { var _a; return (_a = moreButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The items keep their place in 'All' and lose the tag. The tag and its More button are gone, so focus goes to 'Add Tag'.
    function confirmDelete() {
        if (deleting || !tag)
            return;
        var gone = tag;
        setDeleting(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setDeleting(false);
            setConfirming(false);
            setTags(function (list) { return list.filter(function (t) { return t.id !== gone.id; }); });
            setItems(function (list) { return list.map(function (i) { return (i.tagId === gone.id ? __assign(__assign({}, i), { tagId: null }) : i); }); });
            setSelected(null);
            toastIds.current.push(toast({ type: 'success', message: "".concat(gone.name, " tag deleted.") }));
            focusNext.current = function () { var _a; return (_a = addButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Reading list</Heading>
        {editing ? (
        // The row of tags becomes the field, as the case 'Rename' says for a name that is on screen. Enter and a click away save, Escape cancels.
        <TextField key={editing} id="tag-filter-name" size="small" autoFocus aria-label={editing === 'rename' ? "Rename tag ".concat(tag === null || tag === void 0 ? void 0 : tag.name) : 'New tag name'} placeholder={editing === 'add' ? 'Tag name' : undefined} value={draft} error={taken} errorText="A tag with this name already exists." onChange={function (e) {
                setDraft(e.target.value);
                setTaken(false);
            }} onKeyDown={function (e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    finish(true);
                }
                else if (e.key === 'Escape') {
                    e.preventDefault();
                    cancel(true);
                }
            }} onBlur={function () { return finish(false); }}/>) : (
        // Tags that people add, rename and delete are not a fixed short set, so they are toggle Tags in a row that wraps.
        <Cluster gap="small">
            <Tag variant="contained" size="medium" label="All" state={selected === null ? 'selected' : 'enabled'} onClick={function () { return setSelected(null); }}/>
            {tags.map(function (t) { return (<Tag key={t.id} variant="contained" size="medium" label={t.name} state={t.id === selected ? 'selected' : 'enabled'} onClick={function () { return setSelected(t.id); }}/>); })}
            {/* One More button, for the tag that is selected, so the row has one extra stop and not one per tag. */}
            {tag && (<Tooltip title="More">
                <IconButton ref={moreButton} color="iconOnly" state={menuOpen ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for tag ".concat(tag.name)} aria-haspopup="menu" aria-expanded={menuOpen} onClick={function (e) { return openMenu(e.currentTarget); }}/>
              </Tooltip>)}
            <Button ref={addButton} size="small" type="tertiary" state="enabled" label="Add Tag" decoIcon="Plus" onClickButton={function () { return startEditing('add'); }}/>
          </Cluster>)}
        {shown.length > 0 ? (<TableContainer>
            {shown.map(function (i) { return (<TableRow key={i.id}>
                <TableCell>{i.title}</TableCell>
                <TableCell width="120px">{nameOf(i.tagId)}</TableCell>
              </TableRow>); })}
          </TableContainer>) : (<EmptyBox size="small" icon="Tag" text={"No items tagged '".concat(tag === null || tag === void 0 ? void 0 : tag.name, "'")} secondText="Items you tag appear here."/>)}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label="Tag actions" width={180}>
          <MenuItem size="small" iconName="Pencil" label="Rename" onClick={rename}/>
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" iconName="Trash2" label="Delete" onClick={askToDelete}/>
        </Menu>
      </Popover>
      <Modal isOpen={confirming} size="small" title="Delete Tag" onClose={keepTag} actions={<>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={keepTag}/>
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete}/>
          </>}>
        <Paragraph measure="none">{"This deletes the tag '".concat(doomed.name, "'.")}</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">
          {doomed.count === 1 ? 'Its 1 item stays in All, with no tag.' : "Its ".concat(doomed.count, " items stay in All, with no tag.")}
        </Paragraph>
      </Modal>
    </Center>);
}
