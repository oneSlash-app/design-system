'use client';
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
import TitleBar from '../../components/titleBar';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server, newest first.
var firstTasks = [
    { id: 'budget', name: 'Budget review', by: 'Ben Carter', on: 'Nov 12, 2026', messages: 14 },
    { id: 'q3', name: 'Q3 report', by: 'Dana Lee', on: 'Nov 9, 2026', messages: 32 },
    { id: 'hiring', name: 'Hiring plan', by: 'Omar Reyes', on: 'Oct 26, 2026', messages: 8 },
    { id: 'roadmap', name: 'Roadmap', by: 'Mia Park', on: 'Oct 16, 2026', messages: 21 },
];
export default function ArchivedItemList() {
    // Every row on the page. A task that was unarchived keeps its row until the person leaves.
    var _a = useState(firstTasks), tasks = _a[0], setTasks = _a[1];
    var _b = useState([]), unarchived = _b[0], setUnarchived = _b[1];
    // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
    var _c = useState(null), menuRow = _c[0], setMenuRow = _c[1];
    var _d = useState(null), menuAnchor = _d[0], setMenuAnchor = _d[1];
    var _e = useState(false), menuOpen = _e[0], setMenuOpen = _e[1];
    // The row that asks to confirm the delete. One row at a time.
    var _f = useState(null), confirmingId = _f[0], setConfirmingId = _f[1];
    var _g = useState(false), deleting = _g[0], setDeleting = _g[1];
    var timer = useRef();
    var toastIds = useRef([]);
    var cancelDelete = useRef(null);
    // Each row's More and Undo button by row id. One replaces the other, so focus moves between them.
    var moreButtons = useRef({});
    var undoButtons = useRef({});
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
    var count = tasks.filter(function (t) { return !unarchived.includes(t.id); }).length;
    function openMenu(t, anchor) {
        if (menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === t.id) {
            setMenuOpen(false);
            return;
        }
        setMenuRow(t);
        setMenuAnchor(anchor);
        setMenuOpen(true);
    }
    // Every item closes the menu, and Escape and a click outside do too.
    function choose(action) {
        if (!menuRow)
            return;
        var t = menuRow;
        setMenuOpen(false);
        action(t);
    }
    // No confirm: the task can be archived again. The row keeps its place and turns into one line.
    // The More button is gone, so focus goes to 'Undo' in the same place.
    // A real app puts the row back if the request fails, and says so in an error toast.
    function unarchive(t) {
        setUnarchived(function (list) { return __spreadArray(__spreadArray([], list, true), [t.id], false); });
        focusNext.current = function () { var _a; return (_a = undoButtons.current[t.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Undo' is gone once the row is back, so focus goes to the row's More button.
    function undo(t) {
        setUnarchived(function (list) { return list.filter(function (id) { return id !== t.id; }); });
        focusNext.current = function () { var _a; return (_a = moreButtons.current[t.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // A delete cannot be put back, so the confirm opens in the row, with focus on 'Cancel'.
    function askToDelete(t) {
        setConfirmingId(t.id);
        focusNext.current = function () { var _a; return (_a = cancelDelete.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's More button.
    function keepTask() {
        if (deleting || !confirmingId)
            return;
        var id = confirmingId;
        setConfirmingId(null);
        focusNext.current = function () { var _a; return (_a = moreButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function confirmDelete() {
        var _a;
        if (deleting || !confirmingId)
            return;
        var id = confirmingId;
        var at = tasks.findIndex(function (t) { return t.id === id; });
        var gone = tasks[at];
        var neighbor = (_a = tasks[at + 1]) !== null && _a !== void 0 ? _a : tasks[at - 1];
        setDeleting(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setDeleting(false);
            setConfirmingId(null);
            setTasks(function (list) { return list.filter(function (t) { return t.id !== id; }); });
            toastIds.current.push(toast({ type: 'success', message: "".concat(gone.name, " deleted.") }));
            // The row is gone: focus goes to the Button of the next row, or of the one before it when it was the last.
            focusNext.current = function () { var _a, _b; return (_b = (neighbor ? (_a = moreButtons.current[neighbor.id]) !== null && _a !== void 0 ? _a : undoButtons.current[neighbor.id] : null)) === null || _b === void 0 ? void 0 : _b.focus(); };
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <TitleBar title="Archived tasks"/>
          {tasks.length > 0 && (<Paragraph tone="secondary" size="body2" measure="none">{count === 1 ? '1 archived task' : "".concat(count, " archived tasks")}</Paragraph>)}
        </Stack>
        {tasks.length === 0 ? (<Surface minHeight="tall" align="center">
            <EmptyBox size="large" icon="Archive" text="No archived tasks" secondText="Tasks you archive appear here."/>
          </Surface>) : (
        // Each row is read on its own and nothing is sorted, so on a phone the rows stack and nothing scrolls sideways.
        <TableContainer aria-label="Archived tasks" minWidth="640px" stackOnPhone>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell width="150px">Archived by</TableHeaderCell>
                <TableHeaderCell width="130px">Archived on</TableHeaderCell>
                <TableHeaderCell width="168px">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {tasks.map(function (t) {
                if (unarchived.includes(t.id)) {
                    // The row keeps its place until the person leaves the page, so nothing jumps and 'Undo' has no timer.
                    return (<TableRow key={t.id}>
                    <TableCell>
                      <Paragraph size="body2" tone="secondary" measure="none">{t.name} unarchived.</Paragraph>
                    </TableCell>
                    {/* The same four cells as every row, so 'Undo' sits under 'Actions', where the More button was. */}
                    <TableCell width="150px">{null}</TableCell>
                    <TableCell width="130px">{null}</TableCell>
                    <TableCell width="168px">
                      <Button ref={function (el) { undoButtons.current[t.id] = el; }} size="small" type="tertiary" state="enabled" label="Undo" aria-label={"Undo unarchiving ".concat(t.name)} onClickButton={function () { return undo(t); }}/>
                    </TableCell>
                  </TableRow>);
                }
                var confirming = t.id === confirmingId;
                return (<TableRow key={t.id}>
                  <TableCell>
                    <Stack gap="small">
                      {t.name}
                      {confirming && <Paragraph size="body2" tone="secondary" measure="none">{"This deletes the task and its ".concat(t.messages, " messages. It cannot be undone.")}</Paragraph>}
                    </Stack>
                  </TableCell>
                  <TableCell width="150px" label="Archived by">{t.by}</TableCell>
                  <TableCell width="130px" label="Archived on">{t.on}</TableCell>
                  {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                  <TableCell width="168px">
                    {confirming ? (<Cluster gap="small">
                        <Button ref={cancelDelete} size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel deleting ".concat(t.name)} onClickButton={keepTask}/>
                        <Button size="small" type="primary" color="danger" state="enabled" label="Delete" aria-label={"Delete ".concat(t.name)} loading={deleting} onClickButton={confirmDelete}/>
                      </Cluster>) : (<Tooltip title="More">
                        <IconButton ref={function (el) { moreButtons.current[t.id] = el; }} color="iconOnly" state={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === t.id ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for ".concat(t.name)} aria-haspopup="menu" aria-expanded={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === t.id} onClick={function (e) { return openMenu(t, e.currentTarget); }}/>
                      </Tooltip>)}
                  </TableCell>
                </TableRow>);
            })}
          </TableContainer>)}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label={menuRow ? "Actions for ".concat(menuRow.name) : 'Task actions'} width={200}>
          <MenuItem size="small" iconName="ArchiveRestore" label="Unarchive" onClick={function () { return choose(unarchive); }}/>
          <Line />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" iconName="Trash2" label="Delete" onClick={function () { return choose(askToDelete); }}/>
        </Menu>
      </Popover>
    </Center>);
}
