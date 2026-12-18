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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import React, { useState } from "react";
import TabbedPanels from "../components/tabbedPanels";
import Card from "../components/card";
var meta = {
    title: "Components/TabbedPanels",
    component: TabbedPanels,
};
export default meta;
var areas = [
    { id: "inbox", label: "Inbox", decoIcon: "Inbox", body: "Every request from Acme customers lands in one list, sorted by what is due first." },
    { id: "projects", label: "Projects", decoIcon: "FolderOpen", body: "Group the work for each customer, with its files, notes and people in one place." },
    { id: "settings", label: "Settings", decoIcon: "Settings", body: "Pick who can see each project, and how often Acme sends a summary." },
];
var fiveSteps = [
    { id: "connect", label: "Connect your inbox", secondLabel: "Two minutes", body: "Sign in once and Acme reads new requests as they come in." },
    { id: "sort", label: "Sort what comes in", secondLabel: "By itself", body: "Each request gets a customer, a due date and the person who owns it." },
    { id: "draft", label: "Draft the answers", secondLabel: "You check each one", body: "Acme writes a first reply from your notes. Nothing is sent until you say so." },
    { id: "follow", label: "Follow up on time", secondLabel: "No reminders to set", body: "When a customer goes quiet, Acme asks you whether to send a short note." },
    { id: "report", label: "See the week at a glance", secondLabel: "Every Friday", body: "A summary of what came in, what went out and what is still open." },
];
var Panels = function (_a) {
    var items = _a.items, layout = _a.layout;
    var _b = useState(items[0].id), selected = _b[0], setSelected = _b[1];
    return (<TabbedPanels id="acme" aria-label="How Acme works" layout={layout} selected={selected} onSelect={setSelected} items={items.map(function (_a) {
        var body = _a.body, item = __rest(_a, ["body"]);
        return (__assign(__assign({}, item), { panel: <Card title={item.label} body={body}/> }));
    })}/>);
};
export var Top = {
    render: function () { return <Panels items={areas}/>; },
};
// Five steps in a column beside the panel from md
export var Side = {
    render: function () { return <Panels items={fiveSteps} layout="side"/>; },
};
// On a phone the steps are one row that scrolls inside itself, over the panel
export var SideOnAPhone = {
    name: "Side on a phone",
    tags: ["phone"],
    render: function () { return <Panels items={fiveSteps} layout="side"/>; },
};
