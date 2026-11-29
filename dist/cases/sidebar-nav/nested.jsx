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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { useEffect, useState } from 'react';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';
var initialWorkspaces = [
    {
        id: 'acme',
        name: 'Acme',
        tasks: [
            { id: 'launch', label: 'Launch plan' },
            { id: 'pricing', label: 'Pricing page' },
        ],
    },
    {
        id: 'studio',
        name: 'Side Studio',
        tasks: [
            { id: 'logo', label: 'New logo' },
            { id: 'site', label: 'Landing page' },
        ],
    },
];
// What has not been read, by place. A place with none has no entry, and shows no count.
var initialUnread = { pricing: 2, site: 1 };
var STORAGE_KEY = 'sidebar-nav-hidden-groups';
export default function SidebarNavNested() {
    var _a, _b;
    var _c = useState(initialWorkspaces), workspaces = _c[0], setWorkspaces = _c[1];
    var _d = useState('launch'), currentId = _d[0], setCurrentId = _d[1];
    var _e = useState(initialUnread), unread = _e[0], setUnread = _e[1];
    var _f = useState(0), created = _f[0], setCreated = _f[1];
    // The groups the person hid. They stay hidden when the person comes back, so a real app saves them per person.
    var _g = useState([]), hiddenGroups = _g[0], setHiddenGroups = _g[1];
    // Read after the first render, so the server and the browser start from the same page.
    useEffect(function () {
        var _a;
        try {
            var saved = JSON.parse((_a = localStorage.getItem(STORAGE_KEY)) !== null && _a !== void 0 ? _a : '[]');
            if (Array.isArray(saved))
                setHiddenGroups(saved.filter(function (id) { return typeof id === 'string'; }));
        }
        catch (_b) {
            // Storage can be blocked. The groups then start shown.
        }
    }, []);
    function toggleGroup(id) {
        var next = hiddenGroups.includes(id) ? hiddenGroups.filter(function (g) { return g !== id; }) : __spreadArray(__spreadArray([], hiddenGroups, true), [id], false);
        setHiddenGroups(next);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
        catch (_a) {
            // Storage can be blocked. The choice then lasts until the page closes.
        }
    }
    function open(id) {
        setCurrentId(id);
        setUnread(function (u) {
            var _a;
            return (__assign(__assign({}, u), (_a = {}, _a[id] = 0, _a)));
        });
    }
    // The new task goes to the top of its group, and opens.
    function newTask(workspaceId) {
        var id = "new-".concat(created + 1);
        setCreated(created + 1);
        setWorkspaces(function (all) { return all.map(function (w) { return (w.id === workspaceId ? __assign(__assign({}, w), { tasks: __spreadArray([{ id: id, label: "New task ".concat(created + 1) }], w.tasks, true) }) : w); }); });
        setCurrentId(id);
    }
    var currentName = (_b = (_a = workspaces.flatMap(function (w) { return w.tasks; }).find(function (t) { return t.id === currentId; })) === null || _a === void 0 ? void 0 : _a.label) !== null && _b !== void 0 ? _b : '';
    return (<Center>
      <Stack gap="large">
        <Navigation aria-label="Main">
          <NavigationGroup label="Workspaces">
            {workspaces.map(function (w) {
            var hidden = hiddenGroups.includes(w.id);
            // A hidden group keeps its count, on its own row, so nothing unread is out of sight.
            var hiddenUnread = hidden ? w.tasks.reduce(function (sum, t) { var _a; return sum + ((_a = unread[t.id]) !== null && _a !== void 0 ? _a : 0); }, 0) : 0;
            return (<Stack key={w.id} gap="small">
                  {/* The row that holds the others shows or hides them. It keeps its name; aria-expanded says which. */}
                  <MenuItem size="small" label={w.name} iconName="Building2" iconRight={hidden ? 'ChevronRight' : 'ChevronDown'} role="button" aria-expanded={!hidden} 
            // A hidden group keeps its count here, and the name says it.
            tag={hiddenUnread > 0 ? { label: String(hiddenUnread), variant: 'textOnly' } : undefined} aria-label={hiddenUnread > 0 ? "".concat(w.name, ", ").concat(hiddenUnread, " unread") : undefined} onClick={function () { return toggleGroup(w.id); }}/>
                  {/* Each workspace has its own New Task, so its name says which. In a phone menu, close the menu in this onClick. */}
                  {!hidden && <MenuItem size="small" level={2} iconName="Plus" label="New Task" aria-label={"New task in ".concat(w.name)} role="button" onClick={function () { return newTask(w.id); }}/>}
                  {!hidden && w.tasks.map(function (t) {
                    var _a, _b;
                    return (<MenuItem key={t.id} size="small" label={t.label} level={2} iconName="ListChecks" href={"/".concat(w.id, "/").concat(t.id)} isSelected={t.id === currentId} aria-current={t.id === currentId ? 'page' : undefined} tag={((_a = unread[t.id]) !== null && _a !== void 0 ? _a : 0) > 0 ? { label: String(unread[t.id]), variant: 'textOnly' } : undefined} aria-label={((_b = unread[t.id]) !== null && _b !== void 0 ? _b : 0) > 0 ? "".concat(t.label, ", ").concat(unread[t.id], " unread") : undefined} onClick={function (event) {
                            event.preventDefault();
                            open(t.id);
                        }}/>);
                })}
                </Stack>);
        })}
          </NavigationGroup>
        </Navigation>
        <Paragraph tone="secondary" size="body2" measure="none">You are in {currentName}.</Paragraph>
      </Stack>
    </Center>);
}
