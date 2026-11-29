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
import { useState } from 'react';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';
var initialPlaces = [
    { id: 'inbox', label: 'Inbox', icon: 'Inbox', group: 'Mail' },
    { id: 'mentions', label: 'Mentions', icon: 'AtSign', group: 'Mail' },
    { id: 'sent', label: 'Sent', icon: 'Send', group: 'Mail' },
    { id: 'launch', label: 'Launch plan', icon: 'ListChecks', group: 'Tasks' },
    { id: 'review', label: 'Design review', icon: 'ListChecks', group: 'Tasks' },
    { id: 'pricing', label: 'Pricing page', icon: 'ListChecks', group: 'Tasks' },
];
var groups = ['Mail', 'Tasks'];
// What has not been read, by place. A place with none has no entry, and shows no count.
var initialUnread = { inbox: 3, mentions: 1, launch: 2 };
export default function SidebarNavFlat() {
    var _a;
    var _b = useState(initialPlaces), places = _b[0], setPlaces = _b[1];
    var _c = useState('sent'), currentId = _c[0], setCurrentId = _c[1];
    var _d = useState(initialUnread), unread = _d[0], setUnread = _d[1];
    var _e = useState(0), created = _e[0], setCreated = _e[1];
    var current = (_a = places.find(function (p) { return p.id === currentId; })) !== null && _a !== void 0 ? _a : places[0];
    // Opening a place reads it, so its count goes away.
    function open(id) {
        setCurrentId(id);
        setUnread(function (u) {
            var _a;
            return (__assign(__assign({}, u), (_a = {}, _a[id] = 0, _a)));
        });
    }
    // The new task goes to the top of its group, and opens.
    function newTask() {
        var id = "new-".concat(created + 1);
        setCreated(created + 1);
        setPlaces(function (all) { return __spreadArray([{ id: id, label: "New task ".concat(created + 1), icon: 'ListChecks', group: 'Tasks' }], all, true); });
        setCurrentId(id);
    }
    return (<Center>
      <Stack gap="large">
        <Navigation aria-label="Main">
          {groups.map(function (group) { return (<NavigationGroup key={group} label={group}>
              {group === 'Tasks' && <MenuItem size="small" iconName="Plus" label="New Task" role="button" onClick={newTask}/>}
              {places.filter(function (p) { return p.group === group; }).map(function (p) {
                var _a;
                var count = (_a = unread[p.id]) !== null && _a !== void 0 ? _a : 0;
                return (<MenuItem key={p.id} size="small" label={p.label} iconName={p.icon} href={"/".concat(p.id)} isSelected={p.id === current.id} aria-current={p.id === current.id ? 'page' : undefined} 
                // A count is what has not been read, as quiet text. Nothing shows at zero, and the name says the count.
                tag={count > 0 ? { label: String(count), variant: 'textOnly' } : undefined} aria-label={count > 0 ? "".concat(p.label, ", ").concat(count, " unread") : undefined} onClick={function (event) {
                        // A real app lets the link go to its page. The example keeps the choice in state.
                        event.preventDefault();
                        open(p.id);
                    }}/>);
            })}
            </NavigationGroup>); })}
        </Navigation>
        <Paragraph tone="secondary" size="body2" measure="none">You are in {current.label}.</Paragraph>
      </Stack>
    </Center>);
}
