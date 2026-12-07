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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React from "react";
import MenuItem from "../components/menuItem";
import Menu from "../components/menu";
import IconButton from "../components/iconButton";
import ItemList from "../components/itemList";
import { ITEM_DRAG_TYPE } from "../internal/reorder";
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
var dropRows = [
    { id: "budget", label: "Budget review" },
    { id: "hiring", label: "Hiring plan" },
    { id: "launch", label: "Launch checklist" },
];
function DropRows(_a) {
    var _b = _a.probe, probe = _b === void 0 ? false : _b;
    var _c = React.useState([]), moved = _c[0], setMoved = _c[1];
    var _d = React.useState(0), calls = _d[0], setCalls = _d[1];
    var _e = React.useState("none"), last = _e[0], setLast = _e[1];
    var drop = function (folder) { return function (id) {
        setCalls(function (n) { return n + 1; });
        setLast("".concat(id, " to ").concat(folder));
        setMoved(function (now) { return __spreadArray(__spreadArray([], now, true), [id], false); });
    }; };
    var rows = dropRows.filter(function (row) { return !moved.includes(row.id); });
    return (<div className="flex gap-6 p-4">
      <div style={{ width: 240 }}>
        <ItemList id="tasks" aria-label="Tasks" items={rows} onSelect={function () { }} draggable/>
      </div>
      <div style={{ width: 240 }} className="flex flex-col gap-1">
        <MenuItem id="folder-archive" size="small" iconName="Folder" label="Archive" role="button" onClick={function () { }} onDropItem={drop("Archive")}/>
        <MenuItem id="folder-website" size="small" iconName="Folder" label="Website" role="button" onClick={function () { }} onDropItem={drop("Website")}/>
        <MenuItem id="folder-locked" size="small" iconName="Folder" label="Locked" role="button" disabled onDropItem={drop("Locked")}/>
        <MenuItem id="folder-plans" size="small" iconName="Folder" label="Plans" href="#plans" onDropItem={drop("Plans")}/>
        {probe && (<>
            <output>{"Calls: ".concat(calls)}</output>
            <output>{"Last: ".concat(last)}</output>
          </>)}
      </div>
    </div>);
}
// A row dragged out of a draggable ItemList can be dropped on a MenuItem with onDropItem. While it is over the row, the row takes the selected fill and a 2px outline.
export var DropTarget = {
    render: function () { return <DropRows />; },
};
// The drop state, held for the snapshot: a list row is over 'Website'. The row takes the selected fill, and a 2px
// outline sits around it, off the fill, so it shows on the page in every theme. A real drag shows the same.
export var DropTargetOver = {
    render: function () { return <DropRows />; },
    play: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var data;
        var _c;
        var canvasElement = _b.canvasElement;
        return __generator(this, function (_d) {
            data = new DataTransfer();
            data.setData(ITEM_DRAG_TYPE, "budget");
            (_c = canvasElement.querySelector("#folder-website")) === null || _c === void 0 ? void 0 : _c.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true, dataTransfer: data }));
            return [2 /*return*/];
        });
    }); },
};
// For tests/interactions.spec.ts only: counts the drops on four rows, one of them disabled and one a link.
export var DropTargetProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <DropRows probe/>; },
};
