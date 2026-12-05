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
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server.
var reports = [
    { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026', summary: 'Revenue, new accounts and churn for July to September.' },
    { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026', summary: 'What each team spent against its plan this year.' },
    { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026', summary: 'Open roles for the first half of next year.' },
    { id: 'roadmap', name: 'Roadmap', updated: 'Updated Oct 16, 2026', summary: 'What ships in the next two quarters.' },
];
export default function UndoActionLine() {
    // Opens on the list, as if the person just chose Archive on the page of 'Q3 report'.
    var _a = useState(['q3']), archived = _a[0], setArchived = _a[1];
    // The report the line is about. Only the newest action has a line.
    var _b = useState('q3'), undoable = _b[0], setUndoable = _b[1];
    // The report whose page is open. With none, the list shows.
    var _c = useState(null), openId = _c[0], setOpenId = _c[1];
    var undoButton = useRef(null);
    var backButton = useRef(null);
    // Each row's Open button by row id, so focus can go to the row that came back.
    var openButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var shown = reports.filter(function (r) { return !archived.includes(r.id); });
    var open = reports.find(function (r) { return r.id === openId; });
    var lastArchived = reports.find(function (r) { return r.id === undoable; });
    // Leaving the list ends the line: 'Undo' is for the action the person just took.
    function openReport(r) {
        setUndoable(null);
        setOpenId(r.id);
        focusNext.current = function () { var _a; return (_a = backButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function backToList(r) {
        setOpenId(null);
        focusNext.current = function () { var _a; return (_a = openButtons.current[r.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // No confirm: the report is archived at once and its page closes. Focus goes to 'Undo' on the list.
    function archive(r) {
        setArchived(function (list) { return __spreadArray(__spreadArray([], list, true), [r.id], false); });
        setUndoable(r.id);
        setOpenId(null);
        focusNext.current = function () { var _a; return (_a = undoButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The row comes back in its old place. The line is gone, so focus goes to the row's 'Open'.
    function undo(r) {
        setArchived(function (list) { return list.filter(function (id) { return id !== r.id; }); });
        setUndoable(null);
        focusNext.current = function () { var _a; return (_a = openButtons.current[r.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    if (open) {
        return (<Center width="page">
        <Stack gap="large">
          <Cluster justify="between">
            <Heading level={1} size="h5">{open.name}</Heading>
            <Cluster gap="small">
              <Button ref={backButton} size="small" type="tertiary" state="enabled" label="Back to Reports" decoIcon="ArrowLeft" onClickButton={function () { return backToList(open); }}/>
              <Button size="small" type="secondary" state="enabled" label="Archive" decoIcon="Archive" onClickButton={function () { return archive(open); }}/>
            </Cluster>
          </Cluster>
          <Stack gap="small">
            <Paragraph measure="none">{open.summary}</Paragraph>
            <Paragraph size="body2" tone="secondary" measure="none">{open.updated}</Paragraph>
          </Stack>
        </Stack>
      </Center>);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Reports</Heading>
        {/* The line stays until the next action on the list or until the person leaves. It has no timer. */}
        {lastArchived && (<Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Paragraph size="body2" measure="none">{lastArchived.name} archived.</Paragraph>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={"Undo archiving ".concat(lastArchived.name)} onClickButton={function () { return undo(lastArchived); }}/>
            </Cluster>
          </Surface>)}
        {shown.length > 0 ? (<TableContainer>
            {shown.map(function (r) { return (<TableRow key={r.id}>
                <TableCell>
                  <Stack gap="small">
                    {r.name}
                    <Paragraph size="caption" tone="secondary" measure="none">{r.updated}</Paragraph>
                  </Stack>
                </TableCell>
                <TableCell width="96px" align="right">
                  <Cluster justify="end">
                    <Button ref={function (el) { openButtons.current[r.id] = el; }} size="small" type="tertiary" state="enabled" label="Open" aria-label={"Open ".concat(r.name)} onClickButton={function () { return openReport(r); }}/>
                  </Cluster>
                </TableCell>
              </TableRow>); })}
          </TableContainer>) : (<EmptyBox size="small" text="No reports" secondText="Reports you archive are kept in the archive."/>)}
      </Stack>
    </Center>);
}
