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
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Checkbox from '../../components/checkBox';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Modal from '../../components/modal';
import Tag from '../../components/tag';
import EmptyBox from '../../components/emptyBox';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
// A real app reads these from the server. They all fit on one page.
var firstTasks = [
    { id: 't1', title: 'Write the launch email', assignee: 'Ben Carter', done: false },
    { id: 't2', title: 'Update the pricing page', assignee: 'Dana Lee', done: false },
    { id: 't3', title: 'Check the plan table on a phone', assignee: 'Omar Reyes', done: false },
    { id: 't4', title: 'Send the press kit', assignee: 'Mia Park', done: true },
    { id: 't5', title: 'Book the launch call', assignee: null, done: false },
    { id: 't6', title: 'Review the help article', assignee: 'Ben Carter', done: false },
    { id: 't7', title: 'Record the demo video', assignee: 'Omar Reyes', done: false },
    { id: 't8', title: 'Translate the FAQ', assignee: null, done: false },
];
var plural = function (n) { return "".concat(n, " ").concat(n === 1 ? 'task' : 'tasks'); };
// Names up to three tasks, then counts the rest: 'A', 'B' and 2 more tasks.
function nameTasks(list) {
    var _a;
    var names = list.slice(0, 3).map(function (t) { return "'".concat(t.title, "'"); });
    var rest = list.length - names.length;
    if (rest > 0)
        return "".concat(names.join(', '), " and ").concat(rest, " more ").concat(rest === 1 ? 'task' : 'tasks');
    if (names.length <= 1)
        return (_a = names[0]) !== null && _a !== void 0 ? _a : '';
    return "".concat(names.slice(0, -1).join(', '), " and ").concat(names[names.length - 1]);
}
export default function BulkActionsList() {
    var _a = useState(firstTasks), tasks = _a[0], setTasks = _a[1];
    // Opens with three tasks picked, so the bar shows.
    var _b = useState(['t1', 't3', 't5']), picked = _b[0], setPicked = _b[1];
    var _c = useState(null), menuAnchor = _c[0], setMenuAnchor = _c[1];
    var _d = useState(false), menuOpen = _d[0], setMenuOpen = _d[1];
    // The tasks the confirm names. They stay set while the Modal fades out.
    var _e = useState([]), toDelete = _e[0], setToDelete = _e[1];
    var _f = useState(false), confirming = _f[0], setConfirming = _f[1];
    var _g = useState(false), deleting = _g[0], setDeleting = _g[1];
    var timer = useRef();
    var toastIds = useRef([]);
    // Holds the header Checkbox. Checkbox takes no ref, so focus goes to the box inside this line.
    var headerBox = useRef(null);
    // With no task left there is no header Checkbox, so focus goes to Add Task.
    var addTask = useRef(null);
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
    var headerCheckbox = function () { var _a, _b; return (_b = (_a = headerBox.current) === null || _a === void 0 ? void 0 : _a.querySelector('input')) !== null && _b !== void 0 ? _b : addTask.current; };
    var pickedTasks = tasks.filter(function (t) { return picked.includes(t.id); });
    var count = pickedTasks.length;
    var all = tasks.length > 0 && count === tasks.length;
    function toggle(id, on) {
        setPicked(function (list) { return (on ? __spreadArray(__spreadArray([], list, true), [id], false) : list.filter(function (x) { return x !== id; })); });
    }
    // Mixed or empty: pick every task. All picked: pick none.
    function toggleAll(on) {
        setPicked(on ? tasks.map(function (t) { return t.id; }) : []);
    }
    // The bar and its Buttons go, so focus goes to the header Checkbox.
    function clearSelection() {
        setPicked([]);
        focusNext.current = function () { var _a; return (_a = headerCheckbox()) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function update(change, message) {
        setTasks(function (list) { return list.map(function (t) { return (picked.includes(t.id) ? change(t) : t); }); });
        toastIds.current.push(toast({ type: 'success', message: message }));
    }
    function choose(action) {
        setMenuOpen(false);
        action();
    }
    // Escape, a click outside and Cancel all close it, except while the request runs.
    function closeConfirm() {
        if (deleting)
            return;
        setConfirming(false);
    }
    function deletePicked() {
        if (deleting)
            return;
        var ids = toDelete.map(function (t) { return t.id; });
        setDeleting(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setDeleting(false);
            setTasks(function (list) { return list.filter(function (t) { return !ids.includes(t.id); }); });
            setPicked([]);
            setConfirming(false);
            toastIds.current.push(toast({ type: 'success', message: "".concat(plural(ids.length), " deleted.") }));
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Launch tasks</Heading>
        {/* The toolbar. While any task is picked, the bar takes its place. */}
        <Cluster justify="between">
          {/* On the page from the start, so each new count is heard once. */}
          <Paragraph id="bulk-actions-list-count" role="status" size="body2" measure="none">
            {count > 0 ? "".concat(count, " selected") : plural(tasks.length)}
          </Paragraph>
          {count > 0 ? (<Cluster gap="small">
              <Button size="small" type="secondary" state="enabled" label="Mark Done" onClickButton={function () { return update(function (t) { return (__assign(__assign({}, t), { done: true })); }, "".concat(plural(count), " marked done.")); }}/>
              <Button size="small" type="secondary" color="danger" state="enabled" label="Delete" onClickButton={function () { setToDelete(pickedTasks); setConfirming(true); }}/>
              <Tooltip title="More">
                <IconButton color="iconOnly" state={menuOpen ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for ".concat(plural(count))} aria-haspopup="menu" aria-expanded={menuOpen} onClick={function (e) {
                setMenuAnchor(e.currentTarget);
                setMenuOpen(function (o) { return !o; });
            }}/>
              </Tooltip>
              <Button size="small" type="tertiary" state="enabled" label="Clear Selection" onClickButton={clearSelection}/>
            </Cluster>) : (<Button ref={addTask} size="small" type="secondary" state="enabled" label="Add Task" decoIcon="Plus" onClickButton={function () { return console.info('Open the new task form'); }}/>)}
        </Cluster>

        {tasks.length === 0 ? (<EmptyBox size="large" text="No tasks" secondText="Tasks you add to this project appear here."/>) : (<TableContainer aria-label="Launch tasks" minWidth="520px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="48px">
                  <Paragraph ref={headerBox} measure="none">
                    <Checkbox aria-label="Select all tasks" checked={all} indeterminate={count > 0 && !all} onChange={toggleAll}/>
                  </Paragraph>
                </TableHeaderCell>
                <TableHeaderCell>Task</TableHeaderCell>
                <TableHeaderCell width="140px">Assignee</TableHeaderCell>
                <TableHeaderCell width="80px">Status</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {tasks.map(function (t) {
                var _a;
                return (<TableRow key={t.id}>
                <TableCell width="48px">
                  <Checkbox aria-label={"Select ".concat(t.title)} checked={picked.includes(t.id)} onChange={function (on) { return toggle(t.id, on); }}/>
                </TableCell>
                <TableCell>{t.title}</TableCell>
                <TableCell width="140px">{(_a = t.assignee) !== null && _a !== void 0 ? _a : 'No one'}</TableCell>
                <TableCell width="80px">
                  <Tag variant="textOnly" size="small" label={t.done ? 'Done' : 'Open'}/>
                </TableCell>
              </TableRow>);
            })}
          </TableContainer>)}
      </Stack>

      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label={"Actions for ".concat(plural(count))} width={200}>
          <MenuItem size="small" iconName="UserCheck" label="Assign to Me" onClick={function () { return choose(function () { return update(function (t) { return (__assign(__assign({}, t), { assignee: me })); }, "".concat(plural(count), " assigned to you.")); }); }}/>
          <MenuItem size="small" iconName="UserX" label="Unassign" onClick={function () { return choose(function () { return update(function (t) { return (__assign(__assign({}, t), { assignee: null })); }, "".concat(plural(count), " unassigned.")); }); }}/>
        </Menu>
      </Popover>

      {/* After a delete the bar is gone, so the Modal gives focus to the header Checkbox. Cancel gives it back to Delete. */}
      <Modal isOpen={confirming} size="small" title={"Delete ".concat(toDelete.length, " ").concat(toDelete.length === 1 ? 'Task' : 'Tasks')} onClose={closeConfirm} returnFocus={headerCheckbox} actions={<>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeConfirm}/>
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={deletePicked}/>
          </>}>
        <Paragraph measure="none">{"This deletes ".concat(nameTasks(toDelete), ".")}</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Their comments and files go too.</Paragraph>
      </Modal>
    </Center>);
}
