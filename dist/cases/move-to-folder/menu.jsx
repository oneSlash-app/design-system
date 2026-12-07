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
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server.
var folders = [
    { id: 'design', name: 'Design' },
    { id: 'finance', name: 'Finance' },
    { id: 'marketing', name: 'Marketing' },
];
var firstReports = [
    { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026', folder: 'finance' },
    { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026', folder: 'finance' },
    { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026', folder: 'finance' },
    { id: 'pricing', name: 'Pricing notes', updated: 'Updated Oct 2, 2026', folder: 'finance' },
];
// The folder this page shows.
var here = folders[1];
var folderName = function (id) { var _a; return (_a = folders.find(function (f) { return f.id === id; })) === null || _a === void 0 ? void 0 : _a.name; };
export default function MoveToFolderMenu() {
    var _a = useState(firstReports), reports = _a[0], setReports = _a[1];
    // The newest move. Only it has a line, and the line has no timer.
    var _b = useState(null), moved = _b[0], setMoved = _b[1];
    // The row whose menu is open, and the Button it opens from. Both stay set while the menu fades out.
    var _c = useState(null), menuRow = _c[0], setMenuRow = _c[1];
    var _d = useState(null), menuAnchor = _d[0], setMenuAnchor = _d[1];
    var _e = useState(false), menuOpen = _e[0], setMenuOpen = _e[1];
    var undoButton = useRef(null);
    // Each row's 'Move to' Button by row id, so focus can go to the row that came back.
    var moveButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var shown = reports.filter(function (r) { return r.folder === here.id; });
    var movedReport = moved ? reports.find(function (r) { return r.id === moved.id; }) : undefined;
    function openMenu(r, anchor) {
        if (menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === r.id) {
            setMenuOpen(false);
            return;
        }
        setMenuRow(r);
        setMenuAnchor(anchor);
        setMenuOpen(true);
    }
    // The menu closes on a choice. The folder the report is already in changes nothing and shows no line:
    // the Popover gives focus back to 'Move to'.
    function moveTo(to) {
        if (!menuRow)
            return;
        var r = menuRow;
        setMenuOpen(false);
        if (r.folder === to)
            return;
        // No confirm: the report moves at once and leaves this list. Its Button is gone, so focus goes to 'Undo'.
        setReports(function (list) { return list.map(function (x) { return (x.id === r.id ? __assign(__assign({}, x), { folder: to }) : x); }); });
        setMoved({ id: r.id, from: r.folder, to: to });
        focusNext.current = function () { var _a; return (_a = undoButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The row comes back in its old place. The line is gone, so focus goes to the row's 'Move to'.
    function undo(m) {
        setReports(function (list) { return list.map(function (x) { return (x.id === m.id ? __assign(__assign({}, x), { folder: m.from }) : x); }); });
        setMoved(null);
        focusNext.current = function () { var _a; return (_a = moveButtons.current[m.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">{here.name}</Heading>
        {/* The line stays until the next move or until the person leaves. It has no timer, and only the newest move has one. */}
        {moved && movedReport && (<Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Paragraph size="body2" measure="none">
                {moved.to ? "".concat(movedReport.name, " moved to ").concat(folderName(moved.to), ".") : "".concat(movedReport.name, " moved out of ").concat(folderName(moved.from), ".")}
              </Paragraph>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={"Undo moving ".concat(movedReport.name)} onClickButton={function () { return undo(moved); }}/>
            </Cluster>
          </Surface>)}
        {shown.length > 0 ? (<TableContainer stackOnPhone>
            {shown.map(function (r) {
                var open = menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === r.id;
                return (<TableRow key={r.id}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell width="200px">{r.updated}</TableCell>
                  <TableCell width="128px" align="right">
                    <Cluster justify="end">
                      {/* The name starts with the visible label and names the row. */}
                      <Button ref={function (el) { moveButtons.current[r.id] = el; }} size="small" type="tertiary" state={open ? 'selected' : 'enabled'} label="Move to" decoIcon="FolderInput" aria-label={"Move to a folder: ".concat(r.name)} aria-haspopup="menu" aria-expanded={open} onClickButton={function (e) { return openMenu(r, e.currentTarget); }}/>
                    </Cluster>
                  </TableCell>
                </TableRow>);
            })}
          </TableContainer>) : (<EmptyBox size="small" text={"No reports in ".concat(here.name)} secondText="Reports you move here appear here."/>)}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        {/* A menu of choices: each folder is a `menuitemradio`, and the one the report is in is checked. 'No Folder' is first. */}
        <Menu navigable aria-label={menuRow ? "Move ".concat(menuRow.name, " to") : 'Move to'} width={200}>
          <MenuItem size="small" iconName="FolderMinus" label="No Folder" role="menuitemradio" isSelected={(menuRow === null || menuRow === void 0 ? void 0 : menuRow.folder) === null} onClick={function () { return moveTo(null); }}/>
          <Line />
          {folders.map(function (f) { return (<MenuItem key={f.id} size="small" iconName="Folder" label={f.name} role="menuitemradio" isSelected={(menuRow === null || menuRow === void 0 ? void 0 : menuRow.folder) === f.id} onClick={function () { return moveTo(f.id); }}/>); })}
        </Menu>
      </Popover>
    </Center>);
}
