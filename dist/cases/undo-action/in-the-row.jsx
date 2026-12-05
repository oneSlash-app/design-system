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
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server.
var reports = [
    { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026' },
    { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026' },
    { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026' },
    { id: 'roadmap', name: 'Roadmap', updated: 'Updated Oct 16, 2026' },
];
// Stands in for a request that does not go through: 'Hiring plan' never archives.
var failsFor = 'hiring';
export default function UndoActionInTheRow() {
    // Opens with one row archived, as if the person just chose Archive on it.
    var _a = useState(['budget']), archived = _a[0], setArchived = _a[1];
    var timers = useRef([]);
    var toastIds = useRef([]);
    // Each row's Archive and Undo button by row id. One replaces the other, so focus moves between them.
    var archiveButtons = useRef({});
    var undoButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops every request and closes every toast it opened.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // No confirm: the row changes at once. 'Archive' is gone, so focus goes to 'Undo' in the same place.
    function archive(r) {
        setArchived(function (list) { return __spreadArray(__spreadArray([], list, true), [r.id], false); });
        focusNext.current = function () { var _a; return (_a = undoButtons.current[r.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
        if (r.id !== failsFor)
            return;
        // Stands in for the request to the server. It fails, so the row goes back as it was.
        timers.current.push(setTimeout(function () {
            var _a;
            // 'Undo' goes away with the line. If it has focus, focus goes back to 'Archive'.
            var hadFocus = Boolean((_a = undoButtons.current[r.id]) === null || _a === void 0 ? void 0 : _a.matches(':focus'));
            setArchived(function (list) { return list.filter(function (id) { return id !== r.id; }); });
            if (hadFocus)
                focusNext.current = function () { var _a; return (_a = archiveButtons.current[r.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
            toastIds.current.push(toast({ type: 'error', message: "Could not archive ".concat(r.name, ". Try again.") }));
        }, 900));
    }
    // 'Undo' is gone once the row is back, so focus goes to the row's 'Archive'.
    function undo(r) {
        setArchived(function (list) { return list.filter(function (id) { return id !== r.id; }); });
        focusNext.current = function () { var _a; return (_a = archiveButtons.current[r.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Reports</Heading>
        <TableContainer>
          {reports.map(function (r) { return (archived.includes(r.id) ? (
        // The row keeps its place until the person leaves the page, so nothing jumps and 'Undo' has no timer.
        <TableRow key={r.id}>
              <TableCell>
                {/* The same two lines, so the row is as tall as it was and the rows under it stay where they are. */}
                <Stack gap="small">
                  <Paragraph size="body2" tone="secondary" measure="none">{r.name} archived.</Paragraph>
                  <Paragraph size="caption" tone="secondary" measure="none">{r.updated}</Paragraph>
                </Stack>
              </TableCell>
              <TableCell width="104px" align="right">
                <Cluster justify="end">
                  <Button ref={function (el) { undoButtons.current[r.id] = el; }} size="small" type="tertiary" state="enabled" label="Undo" aria-label={"Undo archiving ".concat(r.name)} onClickButton={function () { return undo(r); }}/>
                </Cluster>
              </TableCell>
            </TableRow>) : (<TableRow key={r.id}>
              <TableCell>
                <Stack gap="small">
                  {r.name}
                  <Paragraph size="caption" tone="secondary" measure="none">{r.updated}</Paragraph>
                </Stack>
              </TableCell>
              {/* A fixed last column keeps 'Archive' and 'Undo' in one place. */}
              <TableCell width="104px" align="right">
                <Cluster justify="end">
                  <Button ref={function (el) { archiveButtons.current[r.id] = el; }} size="small" type="tertiary" state="enabled" label="Archive" aria-label={"Archive ".concat(r.name)} onClickButton={function () { return archive(r); }}/>
                </Cluster>
              </TableCell>
            </TableRow>)); })}
        </TableContainer>
      </Stack>
    </Center>);
}
