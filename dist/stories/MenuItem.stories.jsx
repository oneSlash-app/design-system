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
import React from "react";
import MenuItem from "../components/menuItem";
import Menu from "../components/menu";
import IconButton from "../components/iconButton";
var meta = {
    title: "Components/MenuItem",
    component: MenuItem,
    argTypes: {
        label: { control: "text" },
        iconName: { control: "text" },
        isSelected: { control: "boolean" },
        size: {
            control: "select",
            options: ["tiny", "small", "medium"],
        },
        iconRight: { control: "text" },
    },
};
export default meta;
export var Default = {
    args: {
        label: "Menu Item",
        iconName: "File",
        isSelected: false,
    },
};
export var Selected = {
    args: {
        label: "Selected Item",
        iconName: "Check",
        isSelected: true,
    },
};
export var WithRightIcon = {
    args: {
        label: "Expandable Item",
        iconName: "Folder",
        iconRight: "ChevronRight",
        isSelected: false,
    },
};
export var WithTag = {
    args: {
        label: "Notifications",
        iconName: "Bell",
        tag: { label: "5", iconName: "Star" },
        isSelected: false,
    },
};
export var WithTagColor = {
    args: {
        label: "New Feature",
        iconName: "Sparkles",
        tag: { label: "New", color: "success" },
        isSelected: false,
    },
};
export var WithUserImage = {
    args: {
        label: "John Doe",
        userHandle: "johndoe",
        userImgUrl: "",
        isSelected: false,
    },
};
export var SmallSize = {
    args: {
        label: "Small Menu Item",
        iconName: "Settings",
        size: "small",
        isSelected: false,
    },
};
export var WithRightAction = {
    args: {
        label: "Removable Item",
        iconName: "File",
        isSelected: false,
        rightAction: <IconButton iconName="X" size="small" color="tertiary" state="enabled" onClick={function () { return alert('Remove clicked'); }}/>,
    },
};
export var WithCustomIcon = {
    args: {
        label: "Brand Item",
        icon: (<svg viewBox="0 0 16 16" className="w-4 h-4 fill-current">
        <rect x="2" y="2" width="12" height="12" rx="3"/>
      </svg>),
        size: "small",
        isSelected: false,
    },
};
export var Danger = {
    args: {
        label: "Delete",
        iconName: "Trash2",
        color: "danger",
        isSelected: false,
    },
};
export var SelectedWithTags = {
    render: function () { return (<div style={{ width: 280 }} className="flex flex-col gap-1">
      <MenuItem label="Inbox" iconName="Inbox" isSelected tag={{ label: "3", variant: "textOnly" }}/>
      <MenuItem label="Online" iconName="Users" isSelected tag={{ label: "Live", variant: "dot", color: "success" }}/>
      <MenuItem label="Drafts" iconName="File" tag={{ label: "3", variant: "textOnly" }}/>
      <MenuItem label="Offline" iconName="Users" tag={{ label: "Away", variant: "dot", color: "warning" }}/>
    </div>); },
};
// level 2 is a place inside a place; level 3 is a place inside a level 2 place. Nothing goes deeper.
export var Levels = {
    render: function () { return (<div style={{ width: 280 }} className="flex flex-col gap-1">
      <MenuItem size="small" iconName="Building2" label="Acme" role="button" aria-expanded iconRight="ChevronDown"/>
      <MenuItem size="small" iconName="Folder" label="Website" level={2}/>
      <MenuItem size="small" iconName="File" label="Launch checklist" level={3}/>
      <MenuItem size="small" iconName="File" label="Pricing page" level={3} href="/pricing" isSelected aria-current="page"/>
    </div>); },
};
// A disabled row is dimmed and cannot be chosen. A selected one keeps its fill. With href there is no link.
export var Disabled = {
    render: function () { return (<div style={{ width: 280 }} className="flex flex-col gap-1">
      <MenuItem size="small" iconName="Plus" label="Creating…" role="button" disabled/>
      <MenuItem size="small" iconName="Inbox" label="Inbox" isSelected disabled tag={{ label: "3", variant: "textOnly" }}/>
      <MenuItem size="small" iconName="Globe" label="Website" href="/website" disabled/>
      <MenuItem size="small" iconName="Trash2" label="Delete" color="danger" disabled/>
      <MenuItem size="small" iconName="Copy" label="Duplicate"/>
    </div>); },
};
// For tests/interactions.spec.ts: counts how often each row's onClick runs. The link goes to a hash,
// and 'Stay here' cancels its navigation.
function ClickProbeRows() {
    var _a = React.useState({ link: 0, stay: 0, row: 0, off: 0 }), counts = _a[0], setCounts = _a[1];
    var count = function (key) { return setCounts(function (c) {
        var _a;
        return (__assign(__assign({}, c), (_a = {}, _a[key] = c[key] + 1, _a)));
    }); };
    return (<div style={{ width: 280 }} className="flex flex-col gap-1">
      <MenuItem size="small" label="Profile" href="#profile" onClick={function () { return count("link"); }}/>
      <MenuItem size="small" label="Stay here" href="#stay" onClick={function (e) {
            e.preventDefault();
            count("stay");
        }}/>
      <MenuItem size="small" label="Rename" onClick={function () { return count("row"); }}/>
      <MenuItem size="small" label="Creating" href="#creating" disabled onClick={function () { return count("off"); }}/>
      <output>{"link ".concat(counts.link, ", stay ").concat(counts.stay, ", row ").concat(counts.row, ", disabled ").concat(counts.off)}</output>
    </div>);
}
export var ClickProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <ClickProbeRows />; },
};
// For tests/interactions.spec.ts only: a navigable Menu's keys skip a disabled row
export var NavigableDisabledProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Menu navigable aria-label="Row actions" width="240px">
      <MenuItem size="small" label="Open" role="menuitem"/>
      <MenuItem size="small" label="Rename" role="menuitem" disabled/>
      <MenuItem size="small" label="Delete" role="menuitem"/>
    </Menu>); },
};
