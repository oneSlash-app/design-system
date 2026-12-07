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
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server.
var firstReports = [
    { id: 'q3', name: 'Q3 report', updated: 'Updated 2 days ago' },
    { id: 'budget', name: 'Budget review', updated: 'Updated last week' },
    { id: 'hiring', name: 'Hiring plan', updated: 'Updated 3 weeks ago' },
    { id: 'roadmap', name: 'Roadmap', updated: 'Updated last month' },
];
export default function OverflowMenuOnARow() {
    var _a = useState(firstReports), reports = _a[0], setReports = _a[1];
    // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
    var _b = useState(null), menuRow = _b[0], setMenuRow = _b[1];
    var _c = useState(null), menuAnchor = _c[0], setMenuAnchor = _c[1];
    var _d = useState(false), menuOpen = _d[0], setMenuOpen = _d[1];
    // The row that asks to confirm the delete. One row at a time.
    var _e = useState(null), confirmingId = _e[0], setConfirmingId = _e[1];
    var _f = useState(false), deleting = _f[0], setDeleting = _f[1];
    var timer = useRef();
    var toastIds = useRef([]);
    var cancelDelete = useRef(null);
    // Each row's More button by row id, so focus can move to one when the thing that had it is gone.
    var moreButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // The clipboard answers later; by then the example may be gone.
    var mounted = useRef(true);
    // Gives each copy its own id, so no two rows share a key.
    var copies = useRef(0);
    // On unmount it stops the request and closes every toast it opened.
    useEffect(function () {
        mounted.current = true;
        return function () {
            mounted.current = false;
            clearTimeout(timer.current);
            toastIds.current.forEach(function (id) { return dismissToast(id); });
            toastIds.current = [];
        };
    }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    function openMenu(r, anchor) {
        if (menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === r.id) {
            setMenuOpen(false);
            return;
        }
        setMenuRow(r);
        setMenuAnchor(anchor);
        setMenuOpen(true);
    }
    // Every item closes the menu, and Escape and a click outside do too. The Popover gives focus back to More.
    function choose(action) {
        if (!menuRow)
            return;
        var r = menuRow;
        setMenuOpen(false);
        action(r);
    }
    // The copy shows under the row, so it needs no toast. Focus goes to the copy's More button.
    function duplicate(r) {
        copies.current += 1;
        var copy = { id: "".concat(r.id, "-copy-").concat(copies.current), name: "".concat(r.name, " copy"), updated: 'Updated just now' };
        setReports(function (list) {
            var at = list.findIndex(function (x) { return x.id === r.id; });
            return __spreadArray(__spreadArray(__spreadArray([], list.slice(0, at + 1), true), [copy], false), list.slice(at + 1), true);
        });
        focusNext.current = function () { var _a; return (_a = moreButtons.current[copy.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The menu is gone, so the result shows in a toast. A clipboard that is missing or refuses says to copy by hand,
    // in an error toast that stays until the person closes it.
    function copyLink(r) {
        var link = "https://example.com/reports/".concat(r.id);
        var failed = function () {
            if (!mounted.current)
                return;
            toastIds.current.push(toast({ type: 'error', message: "Copying is blocked here. Select the link and copy it: ".concat(link) }));
        };
        if (!navigator.clipboard)
            return failed();
        navigator.clipboard.writeText(link).then(function () {
            if (!mounted.current)
                return;
            toastIds.current.push(toast({ type: 'success', message: 'Link copied.' }));
        }, failed);
    }
    // The confirm opens in the row, with focus on 'Cancel'.
    function askToDelete(r) {
        setConfirmingId(r.id);
        focusNext.current = function () { var _a; return (_a = cancelDelete.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's More button.
    function keepReport() {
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
        var at = reports.findIndex(function (r) { return r.id === id; });
        var gone = reports[at];
        var neighbor = (_a = reports[at + 1]) !== null && _a !== void 0 ? _a : reports[at - 1];
        setDeleting(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setDeleting(false);
            setConfirmingId(null);
            setReports(function (list) { return list.filter(function (r) { return r.id !== id; }); });
            toastIds.current.push(toast({ type: 'success', message: "".concat(gone.name, " deleted.") }));
            // The row is gone: focus goes to the next row's More button, or the one before it when it was the last.
            focusNext.current = function () { var _a; return (_a = (neighbor ? moreButtons.current[neighbor.id] : null)) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Reports</Heading>
        {reports.length > 0 ? (<TableContainer stackOnPhone>
            {reports.map(function (r) {
                var confirming = r.id === confirmingId;
                return (<TableRow key={r.id}>
                  <TableCell>
                    <Stack gap="small">
                      {r.name}
                      {confirming && <Paragraph size="body2" tone="secondary" measure="none">Delete this report?</Paragraph>}
                    </Stack>
                  </TableCell>
                  <TableCell width="160px">{r.updated}</TableCell>
                  {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                  <TableCell width="168px" align="right">
                    {confirming ? (<Cluster gap="small" justify="end">
                        <Button ref={cancelDelete} size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel deleting ".concat(r.name)} onClickButton={keepReport}/>
                        <Button size="small" type="primary" color="danger" state="enabled" label="Delete" aria-label={"Delete ".concat(r.name)} loading={deleting} onClickButton={confirmDelete}/>
                      </Cluster>) : (<Cluster justify="end">
                        <Tooltip title="More">
                          <IconButton ref={function (el) { moreButtons.current[r.id] = el; }} color="iconOnly" state={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === r.id ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for ".concat(r.name)} aria-haspopup="menu" aria-expanded={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === r.id} onClick={function (e) { return openMenu(r, e.currentTarget); }}/>
                        </Tooltip>
                      </Cluster>)}
                  </TableCell>
                </TableRow>);
            })}
          </TableContainer>) : (<EmptyBox size="small" text="No reports yet" secondText="Reports you create appear here."/>)}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label={menuRow ? "Actions for ".concat(menuRow.name) : 'Report actions'} width={200}>
          <MenuItem size="small" iconName="Copy" label="Duplicate" onClick={function () { return choose(duplicate); }}/>
          <MenuItem size="small" iconName="Link" label="Copy Link" onClick={function () { return choose(copyLink); }}/>
          <Line />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" iconName="Trash2" label="Delete" onClick={function () { return choose(askToDelete); }}/>
        </Menu>
      </Popover>
    </Center>);
}
