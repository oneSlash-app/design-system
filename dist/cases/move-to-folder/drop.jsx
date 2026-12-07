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
import PageShell from '../../components/pageShell';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Navigation from '../../components/navigation';
import ItemList from '../../components/itemList';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import { SettingsLayout } from '../../components/settingsSection';
import { Cluster, Stack } from '../../components/layout';
// The places in the sidebar. 'No Folder' holds what is in none, and a row dropped on it leaves its folder.
var places = [
    { id: null, name: 'No Folder', icon: 'FolderMinus' },
    { id: 'design', name: 'Design', icon: 'Folder' },
    { id: 'finance', name: 'Finance', icon: 'Folder' },
    { id: 'marketing', name: 'Marketing', icon: 'Folder' },
];
// A real app reads these from the server.
var firstReports = [
    { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026', summary: 'What each team spent against its plan this year.', folder: 'finance' },
    { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026', summary: 'Revenue, new accounts and churn for July to September.', folder: 'finance' },
    { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026', summary: 'Open roles for the first half of next year.', folder: 'finance' },
    { id: 'brand', name: 'Brand guide', updated: 'Updated Oct 20, 2026', summary: 'The logo, the colors and how to write for Acme.', folder: 'design' },
    { id: 'launch', name: 'Launch plan', updated: 'Updated Nov 2, 2026', summary: 'The announcement, the pricing page and the support hand-off.', folder: 'marketing' },
    { id: 'notes', name: 'Meeting notes', updated: 'Updated Nov 12, 2026', summary: 'Notes from the Monday planning meeting.', folder: null },
];
var placeName = function (id) { var _a; return (_a = places.find(function (p) { return p.id === id; })) === null || _a === void 0 ? void 0 : _a.name; };
export default function MoveToFolderDrop() {
    var _a;
    var _b = useState(firstReports), reports = _b[0], setReports = _b[1];
    // The place whose list shows, and the report that is open in it.
    var _c = useState('finance'), placeId = _c[0], setPlaceId = _c[1];
    var _d = useState('budget'), openId = _d[0], setOpenId = _d[1];
    // The newest move. Only it has a line, and the line has no timer.
    var _e = useState(null), moved = _e[0], setMoved = _e[1];
    var _f = useState(null), menuAnchor = _f[0], setMenuAnchor = _f[1];
    var _g = useState(false), menuOpen = _g[0], setMenuOpen = _g[1];
    // On a phone the folders are one screen and a folder's list is the next.
    var _h = useState(true), showList = _h[0], setShowList = _h[1];
    var undoButton = useRef(null);
    var moveButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var shown = reports.filter(function (r) { return r.folder === placeId; });
    // One report is always open, the first at the start, as the case 'List and detail' says.
    var open = (_a = shown.find(function (r) { return r.id === openId; })) !== null && _a !== void 0 ? _a : shown[0];
    var movedReport = moved ? reports.find(function (r) { return r.id === moved.id; }) : undefined;
    // Leaving the list ends the line: 'Undo' is for the move the person just made.
    function openPlace(id) {
        setPlaceId(id);
        setMoved(null);
        setShowList(true);
    }
    // One way in for the menu and for a drop. The folder the report is already in changes nothing and shows no line.
    function moveTo(id, to) {
        var _a;
        var r = reports.find(function (x) { return x.id === id; });
        if (!r || r.folder === to)
            return;
        // No confirm: the report moves at once and leaves this list. The next row opens, and focus goes to 'Undo'.
        var at = shown.findIndex(function (x) { return x.id === id; });
        var next = (_a = shown[at + 1]) !== null && _a !== void 0 ? _a : shown[at - 1];
        setReports(function (list) { return list.map(function (x) { return (x.id === id ? __assign(__assign({}, x), { folder: to }) : x); }); });
        setMoved({ id: id, from: r.folder, to: to });
        if (next)
            setOpenId(next.id);
        focusNext.current = function () { var _a; return (_a = undoButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The row comes back to its folder and opens again. The line is gone, so focus goes to its 'Move to'.
    function undo(m) {
        setReports(function (list) { return list.map(function (x) { return (x.id === m.id ? __assign(__assign({}, x), { folder: m.from }) : x); }); });
        setMoved(null);
        setOpenId(m.id);
        focusNext.current = function () { var _a; return (_a = moveButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function choose(to) {
        setMenuOpen(false);
        if (open)
            moveTo(open.id, to);
    }
    // Each folder takes a dropped row of the list, and nothing else: a dragged file or selected text shows no drop state.
    // While a row is over a folder, the folder shows the selected fill and an outline.
    var sidebar = (<Navigation aria-label="Folders">
      {places.map(function (p) {
            var _a, _b;
            return (<MenuItem key={p.name} id={"move-to-folder-drop-place-".concat((_a = p.id) !== null && _a !== void 0 ? _a : 'none')} size="small" iconName={p.icon} label={p.name} href={"/reports/".concat((_b = p.id) !== null && _b !== void 0 ? _b : 'no-folder')} isSelected={p.id === placeId} aria-current={p.id === placeId ? 'page' : undefined} onDropItem={function (id) { return moveTo(id, p.id); }} onClick={function (event) {
                    // A real app lets the link go to its page. The example keeps the choice in state.
                    event.preventDefault();
                    openPlace(p.id);
                }}/>);
        })}
    </Navigation>);
    return (<PageShell>
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Reports</Heading>
        <SettingsLayout nav={sidebar} showContent={showList} back={<Button size="small" type="tertiary" state="enabled" decoIcon="ChevronLeft" label="Back to Folders" onClickButton={function () { return setShowList(false); }}/>}>
          <Heading level={2} size="h6">{placeName(placeId)}</Heading>
          {/* The line stays until the next move or until the person leaves. It has no timer, and only the newest move has one. */}
          {moved && movedReport && (<Surface tone="panel" padding="small" align="start">
              <Cluster justify="between">
                <Paragraph size="body2" measure="none">
                  {moved.to ? "".concat(movedReport.name, " moved to ").concat(placeName(moved.to), ".") : "".concat(movedReport.name, " moved out of ").concat(placeName(moved.from), ".")}
                </Paragraph>
                <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={"Undo moving ".concat(movedReport.name)} onClickButton={function () { return undo(moved); }}/>
              </Cluster>
            </Surface>)}
          {open ? (<Stack gap="large">
              {/* `draggable` lets a row be dropped on a folder. A drag carries one row. */}
              <ItemList id="move-to-folder-drop" aria-label={"Reports in ".concat(placeName(placeId))} items={shown.map(function (r) { return ({ id: r.id, label: r.name, secondLabel: r.updated }); })} selectedId={open.id} onSelect={setOpenId} draggable/>
              {/* The open report, under its list. A wider page puts it beside the list, as the case 'List and detail' does. */}
              <Surface tone="panel" padding="small" align="start">
                <Stack gap="medium">
                  <Cluster justify="between">
                    <Heading level={3} size="subtitle1">{open.name}</Heading>
                    {/* A drop needs a pointer, so the menu is here too. Its name starts with the visible label and names the report. */}
                    <Button ref={moveButton} size="small" type="secondary" state={menuOpen ? 'selected' : 'enabled'} label="Move to" decoIcon="FolderInput" aria-label={"Move to a folder: ".concat(open.name)} aria-haspopup="menu" aria-expanded={menuOpen} onClickButton={function (e) {
                setMenuAnchor(e.currentTarget);
                setMenuOpen(function (o) { return !o; });
            }}/>
                  </Cluster>
                  <Paragraph measure="none">{open.summary}</Paragraph>
                  <Paragraph size="body2" tone="secondary" measure="none">{open.updated}</Paragraph>
                </Stack>
              </Surface>
            </Stack>) : (<EmptyBox size="small" text={placeId ? "No reports in ".concat(placeName(placeId)) : 'No reports without a folder'} secondText="Reports you move here appear here."/>)}
        </SettingsLayout>
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        {/* A menu of choices: each folder is a `menuitemradio`, and the one the report is in is checked. 'No Folder' is first. */}
        <Menu navigable aria-label={open ? "Move ".concat(open.name, " to") : 'Move to'} width={200}>
          <MenuItem size="small" iconName={places[0].icon} label={places[0].name} role="menuitemradio" isSelected={(open === null || open === void 0 ? void 0 : open.folder) === null} onClick={function () { return choose(null); }}/>
          <Line />
          {places.slice(1).map(function (p) { return (<MenuItem key={p.name} size="small" iconName={p.icon} label={p.name} role="menuitemradio" isSelected={(open === null || open === void 0 ? void 0 : open.folder) === p.id} onClick={function () { return choose(p.id); }}/>); })}
        </Menu>
      </Popover>
    </PageShell>);
}
