import React from "react";
import ItemList from "../components/itemList";
import { SettingsLayout } from "../components/settingsSection";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
import TitleBar from "../components/titleBar";
import TextField from "../components/textField";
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
    var rows = _a.rows, _b = _a.field, field = _b === void 0 ? false : _b, _c = _a.archive, archive = _c === void 0 ? false : _c;
    var _d = React.useState(rows), list = _d[0], setList = _d[1];
    var _e = React.useState(rows[0].id), current = _e[0], setCurrent = _e[1];
    var _f = React.useState(false), open = _f[0], setOpen = _f[1];
    var _g = React.useState(""), reply = _g[0], setReply = _g[1];
    var item = list.find(function (m) { return m.id === current; });
    var onArchive = function () {
        var at = list.findIndex(function (m) { return m.id === current; });
        var next = list.filter(function (m) { return m.id !== current; });
        setList(next);
        if (next.length)
            setCurrent(next[Math.min(at, next.length - 1)].id);
    };
    return (<SettingsLayout navWidth="wide" showContent={open} back={<Button type="tertiary" size="small" state="enabled" label="Back to Inbox" decoIcon="ChevronLeft" onClickButton={function () { return setOpen(false); }}/>} nav={<ItemList id="inbox" aria-label="Inbox" items={list} selectedId={current} onSelect={function (id) {
                setCurrent(id);
                setOpen(true);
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
