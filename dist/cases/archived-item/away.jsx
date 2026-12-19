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
import { Archive } from 'lucide-react';
import Button from '../../components/button';
import ItemList from '../../components/itemList';
import PageShell from '../../components/pageShell';
import Paragraph from '../../components/paragraph';
import Surface from '../../components/surface';
import TitleBar from '../../components/titleBar';
import { Cluster, Stack } from '../../components/layout';
var firstTasks = [
    { id: 'budget', label: 'Budget review', secondLabel: 'Dana Lee' },
    { id: 'hiring', label: 'Hiring plan', secondLabel: 'Ben Carter' },
    { id: 'launch', label: 'Launch checklist', secondLabel: 'Omar Reyes' },
    { id: 'critique', label: 'Design critique', secondLabel: 'Dana Lee' },
];
export default function ArchivedItemAway() {
    // A real app reads the tasks from the server and saves each change.
    var _a = useState([]), archived = _a[0], setArchived = _a[1];
    var _b = useState(), openId = _b[0], setOpenId = _b[1];
    var _c = useState(null), undoable = _c[0], setUndoable = _c[1];
    var archivedButton = useRef(null);
    var undoButton = useRef(null);
    var tasks = firstTasks.filter(function (t) { return !archived.includes(t.id); });
    var last = firstTasks.find(function (t) { return t.id === undoable; });
    // The row is gone, so focus goes to 'Undo'.
    useEffect(function () {
        var _a;
        if (undoable)
            (_a = undoButton.current) === null || _a === void 0 ? void 0 : _a.focus();
    }, [undoable]);
    function archive(id) {
        setArchived(function (ids) { return __spreadArray(__spreadArray([], ids, true), [id], false); });
        setUndoable(id);
    }
    function undo() {
        var _a;
        setArchived(function (ids) { return ids.filter(function (id) { return id !== undoable; }); });
        setUndoable(null);
        // 'Undo' goes away with its line, so focus goes to the Button above it first.
        (_a = archivedButton.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    return (<PageShell>
      <Stack gap="large">
        {/* Opens the list of archived tasks */}
        <TitleBar title="Tasks" actions={<Button ref={archivedButton} size="medium" type="secondary" state="enabled" label="Archived" href="#archived"/>}/>
        {/* The line stays until the next action, with no timer. */}
        {last && (<Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Paragraph size="body2" measure="none">{last.label} archived.</Paragraph>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={"Undo archiving ".concat(last.label)} onClickButton={undo}/>
            </Cluster>
          </Surface>)}
        {tasks.length > 0 ? (
        // Each row gets a small Archive button. On a phone a swipe of the row to either side does the same.
        <ItemList id="tasks" aria-label="Tasks" items={tasks} selectedId={openId} onSelect={setOpenId} rowAction={{ label: 'Archive', icon: Archive, onAction: archive }}/>) : (<Paragraph tone="secondary">No tasks left.</Paragraph>)}
      </Stack>
    </PageShell>);
}
