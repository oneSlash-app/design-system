var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useState } from "react";
import { Archive } from "lucide-react";
import Button from "../components/button";
import Drawer from "../components/drawer";
import DropZone from "../components/dropZone";
import ItemList, { moveItem } from "../components/itemList";
import MenuItem from "../components/menuItem";
import Modal from "../components/modal";
import Toaster, { toast } from "../components/toaster";
// Probes for tests/motion-hold.spec.ts. They are not part of the docs.
var meta = { title: "MotionHold", tags: ["!dev", "!autodocs", "test-only"] };
export default meta;
var answering = function (answer, change) {
    if (answer === "now")
        change();
    if (answer === "late")
        setTimeout(change, 500);
};
export var DrawerProbe = {
    args: { answer: "now", side: "end" },
    render: function (_a) {
        var answer = _a.answer, side = _a.side;
        var _b = useState(false), open = _b[0], setOpen = _b[1];
        var _c = useState(false), asking = _c[0], setAsking = _c[1];
        var _d = useState(0), calls = _d[0], setCalls = _d[1];
        return (<div style={{ height: 600 }}>
        <Button size="medium" type="secondary" state="enabled" label="Open" onClickButton={function () { return setOpen(true); }}/>
        <output data-testid="calls">{calls}</output>
        <Drawer isOpen={open} side={side} title="Assign Task" onClose={function () {
                setCalls(function (n) { return n + 1; });
                answering(answer, function () { return setOpen(false); });
            }}>
          <Button size="medium" type="secondary" state="enabled" label="Ask" onClickButton={function () { return setAsking(true); }}/>
          <p>Words.</p>
          <div style={{ height: 160 }}/>
          <Modal isOpen={asking} onClose={function () { return setAsking(false); }} title="Sure?">Words.</Modal>
        </Drawer>
      </div>);
    },
};
export var ToastProbe = {
    render: function () {
        var _a = useState(0), n = _a[0], setN = _a[1];
        return (<div style={{ height: 500, paddingTop: 320 }}>
        <Toaster />
        <button type="button" id="add" onClick={function () { setN(n + 1); toast({ message: "Toast ".concat(n + 1), duration: n === 0 ? 900 : null }); }}>Add</button>
      </div>);
    },
};
var people = [
    { id: "budget", label: "Budget review" },
    { id: "hiring", label: "Hiring plan", secondLabel: "Two lines, so this row is taller" },
    { id: "launch", label: "Launch checklist" },
    { id: "critique", label: "Design critique" },
];
export var ListProbe = {
    args: { answer: "now", action: false, many: false, few: false },
    render: function (_a) {
        var answer = _a.answer, action = _a.action, many = _a.many, few = _a.few;
        var _b = useState(many ? Array.from({ length: 30 }, function (_, i) { return ({ id: "r".concat(i), label: "Row ".concat(i) }); }) : few ? people.slice(0, 2) : people), items = _b[0], setItems = _b[1];
        var _c = useState([]), calls = _c[0], setCalls = _c[1];
        var _d = useState(""), open = _d[0], setOpen = _d[1];
        var call = function (text) { return setCalls(function (c) { return __spreadArray(__spreadArray([], c, true), [text], false); }); };
        return (<div style={{ display: "flex", gap: 40, height: few ? 2000 : undefined }}>
        <div id="scroller" style={{ width: 320, height: many ? 300 : undefined, overflowY: many ? "auto" : undefined }}>
          <ItemList id="tasks" aria-label="Tasks" items={items} onSelect={setOpen} onReorder={function (id, to) {
                call("".concat(id, ">").concat(to));
                answering(answer, function () { return setItems(function (now) { return moveItem(now, now.findIndex(function (i) { return i.id === id; }), to); }); });
            }} rowAction={action ? {
                label: "Archive",
                icon: Archive,
                onAction: function (id) {
                    call("archive ".concat(id));
                    answering(answer, function () { return setItems(function (now) { return now.filter(function (i) { return i.id !== id; }); }); });
                },
            } : undefined}/>
        </div>
        <div>
          <MenuItem id="folder" label="Plans folder" onClick={function () { }} onDropItem={function (id) { return call("folder ".concat(id)); }}/>
          <button type="button" id="server" onClick={function () { return setItems(function (now) { return now.slice(1); }); }}>Server change</button>
          <output data-testid="calls">{calls.join(" ")}</output>
          <output data-testid="open">{open}</output>
        </div>
      </div>);
    },
};
export var DropProbe = {
    render: function () { return <div style={{ width: 400, padding: 20 }}><DropZone id="files" label="Drop a picture here" onFiles={function () { }}/></div>; },
};
