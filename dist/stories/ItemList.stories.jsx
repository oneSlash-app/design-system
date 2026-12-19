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
import React, { useState } from "react";
import { Archive } from "lucide-react";
import ItemList from "../components/itemList";
import { SettingsLayout } from "../components/settingsSection";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import TitleBar from "../components/titleBar";
import TextField from "../components/textField";
import { moveItem } from "../internal/reorder";
var meta = {
    title: "Components/ItemList",
    component: ItemList,
};
export default meta;
var mail = [
    { id: "launch", label: "Ben Carter", secondLabel: "Launch plan is ready" },
    { id: "screens", label: "Omar Reyes", secondLabel: "New screens for Friday" },
    { id: "invoice", label: "Mia Park", secondLabel: "Invoice for October" },
    { id: "offsite", label: "Ana Silva", secondLabel: "Team offsite in March" },
    { id: "pricing", label: "Ben Carter", secondLabel: "Pricing table copy" },
    { id: "hiring", label: "Omar Reyes", secondLabel: "Two new designers" },
    { id: "budget", label: "Mia Park", secondLabel: "Budget for next year" },
    { id: "survey", label: "Leo Grant", secondLabel: "Survey results are in" },
    { id: "travel", label: "Ana Silva", secondLabel: "Travel for the offsite" },
    { id: "logo", label: "Ben Carter", secondLabel: "Logo files" },
    { id: "notes", label: "Omar Reyes", secondLabel: "Notes from Monday" },
    { id: "review", label: "Mia Park", secondLabel: "Review of the new home page" },
];
function InboxBox(_a) {
    var rows = _a.rows, _b = _a.field, field = _b === void 0 ? false : _b, _c = _a.archive, archive = _c === void 0 ? false : _c, _d = _a.links, links = _d === void 0 ? false : _d;
    var _e = React.useState(rows), list = _e[0], setList = _e[1];
    var _f = React.useState(rows[0].id), current = _f[0], setCurrent = _f[1];
    var _g = React.useState(false), open = _g[0], setOpen = _g[1];
    var _h = React.useState(""), reply = _h[0], setReply = _h[1];
    var item = list.find(function (m) { return m.id === current; });
    var onArchive = function () {
        var at = list.findIndex(function (m) { return m.id === current; });
        var next = list.filter(function (m) { return m.id !== current; });
        setList(next);
        if (next.length)
            setCurrent(next[Math.min(at, next.length - 1)].id);
    };
    return (<SettingsLayout navWidth="wide" showContent={open} back={<Button type="tertiary" size="small" state="enabled" label="Back to Inbox" decoIcon="ChevronLeft" onClickButton={function () { return setOpen(false); }}/>} nav={<ItemList id="inbox" aria-label="Inbox" items={links ? list.map(function (m) { return (__assign(__assign({}, m), { href: "#".concat(m.id) })); }) : list} selectedId={current} onSelect={function (id, how) {
                setCurrent(id);
                setOpen(true);
                // An app replaces the address on a keyboard move, so Back does not step through each row. A click's link pushes it.
                if (links && how === "keyboard")
                    window.history.replaceState(null, "", "#".concat(id));
            }}/>}>
      {item && (<>
          <TitleBar title={item.secondLabel}/>
          <Paragraph>{item.label}: the details are in the brief. Reply here when you have read it.</Paragraph>
          {field && <TextField id="inbox-reply" label="Reply" value={reply} onChange={function (e) { return setReply(e.target.value); }}/>}
          {archive && <Button type="secondary" size="small" state="enabled" label="Archive" decoIcon="Archive" onClickButton={onArchive}/>}
        </>)}
    </SettingsLayout>);
}
// Also shot at 375px, where the list is the whole screen until a row is opened
export var Inbox = {
    tags: ["shell"],
    render: function () { return <InboxBox rows={mail.slice(0, 5)}/>; },
};
// Test-only: twelve rows and a field in the detail.
export var InboxProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <InboxBox rows={mail} field/>; },
};
// Test-only: an Archive Button removes the open row.
export var RemoveProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <InboxBox rows={mail.slice(0, 4)} archive/>; },
};
// Test-only: link rows, as an app with an address per item has.
export var LinkProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <InboxBox rows={mail.slice(0, 5)} links/>; },
};
var tasks = [
    { id: "budget", label: "Budget review" },
    { id: "hiring", label: "Hiring plan" },
    { id: "launch", label: "Launch checklist" },
    { id: "critique", label: "Design critique" },
];
function ReorderBox(_a) {
    var _b = _a.order, order = _b === void 0 ? false : _b, _c = _a.apply, apply = _c === void 0 ? "now" : _c;
    var _d = React.useState(tasks), list = _d[0], setList = _d[1];
    var _e = React.useState(tasks[0].id), current = _e[0], setCurrent = _e[1];
    // Counted in the page, not in state: a render of the list would hide how it behaves when nothing else renders it
    var calls = React.useRef(0);
    var callsEl = React.useRef(null);
    return (<div className="flex flex-col gap-4 p-4">
      <div style={{ width: 288 }}>
        <ItemList id="tasks" aria-label="Tasks" items={list} selectedId={current} onSelect={function (id) { return setCurrent(id); }} onReorder={function (id, to) {
            calls.current += 1;
            if (callsEl.current)
                callsEl.current.textContent = String(calls.current);
            var move = function () { return setList(function (now) { return moveItem(now, now.findIndex(function (item) { return item.id === id; }), to); }); };
            if (apply === "now")
                move();
            else if (apply === "later")
                setTimeout(move, 150);
        }}/>
      </div>
      {order && (<>
          <Paragraph>Order: {list.map(function (item) { return item.label; }).join(", ")}</Paragraph>
          <Paragraph>Calls: <span ref={callsEl}>0</span></Paragraph>
        </>)}
    </div>);
}
// Each row has a handle. Space or Enter lifts a row, the arrow keys move it, Space or Enter drops it, Escape puts it back. A row can be dragged too.
export var Reorder = {
    render: function () { return <ReorderBox />; },
};
// A small button at the end of each row. A swipe of the row by touch does the same.
export var RowAction = {
    render: function () {
        var _a = useState(tasks), items = _a[0], setItems = _a[1];
        return (<div style={{ maxWidth: 360 }}>
        <ItemList id="row-action" aria-label="Tasks" items={items} onSelect={function () { }} rowAction={{ label: "Archive", icon: Archive, onAction: function (id) { return setItems(function (now) { return now.filter(function (i) { return i.id !== id; }); }); } }}/>
      </div>);
    },
};
// Test-only: the order and the number of onReorder calls on screen, and a paragraph outside the list to drop on.
export var ReorderProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <ReorderBox order/>; },
};
// Test-only: the order is applied 150ms after onReorder, as an app does that saves first.
export var ReorderLaterProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <ReorderBox order apply="later"/>; },
};
// Test-only: onReorder is called and the order is never changed, as an app does that refuses the move.
export var ReorderRefusedProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <ReorderBox order apply="never"/>; },
};
