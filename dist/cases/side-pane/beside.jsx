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
import { useRef, useState } from 'react';
import AppShell from '../../components/appShell';
import SidePane from '../../components/sidePane';
import TitleBar from '../../components/titleBar';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import UserImage from '../../components/userImage';
import Paragraph from '../../components/paragraph';
import { Cluster, Stack } from '../../components/layout';
var members = [
    { name: 'Dana Lee', role: 'Owner' },
    { name: 'Ben Carter', role: 'Editor' },
    { name: 'Omar Reyes', role: 'Editor' },
];
var places = [
    { id: 'inbox', label: 'Inbox', icon: 'Inbox' },
    { id: 'tasks', label: 'Tasks', icon: 'ListChecks' },
    { id: 'files', label: 'Files', icon: 'Files' },
];
// The projects the person made
var projects = [
    { id: 'website', label: 'Website', icon: 'Globe' },
    { id: 'mobile-app', label: 'Mobile App', icon: 'Smartphone' },
];
export default function SidePaneBeside() {
    var _a;
    var _b = useState(false), navOpen = _b[0], setNavOpen = _b[1];
    var _c = useState('tasks'), placeId = _c[0], setPlaceId = _c[1];
    // One pane at a time. Opening another replaces it.
    var _d = useState(null), open = _d[0], setOpen = _d[1];
    // Only the pane that holds a document can be resized.
    var _e = useState(448), briefWidth = _e[0], setBriefWidth = _e[1];
    var pane = useRef(null);
    var place = (_a = __spreadArray(__spreadArray([], places, true), projects, true).find(function (p) { return p.id === placeId; })) !== null && _a !== void 0 ? _a : places[0];
    // Pressed again while its pane is open, the opener brings the pane forward instead of opening a second one.
    function opener(id, label, icon) {
        return (<Tooltip title={label}>
        <IconButton color="iconOnly" state={open === id ? 'selected' : 'enabled'} size="medium" iconName={icon} ariaLabel={label} aria-expanded={open === id} onClick={function () { var _a; return (open === id ? (_a = pane.current) === null || _a === void 0 ? void 0 : _a.focus() : setOpen(id)); }}/>
      </Tooltip>);
    }
    var row = function (p) { return (<MenuItem key={p.id} size="small" label={p.label} iconName={p.icon} href={"/".concat(p.id)} isSelected={p.id === place.id} aria-current={p.id === place.id ? 'page' : undefined} onClick={function (event) {
            // A real app lets the link go to its page. The example keeps the choice in state.
            event.preventDefault();
            setPlaceId(p.id);
        }}/>); };
    var sidebar = (<Navigation aria-label="Main">
      {places.map(row)}
      <NavigationGroup label="Projects">{projects.map(row)}</NavigationGroup>
    </Navigation>);
    return (<AppShell title={place.label} navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar} pane={open && (<SidePane key={open} ref={pane} title={open === 'members' ? 'Members' : 'Brief'} onClose={function () { return setOpen(null); }} width={open === 'brief' ? briefWidth : undefined} onWidthChange={open === 'brief' ? setBriefWidth : undefined}>
            {open === 'members' ? (<Stack gap="medium">
                {members.map(function (m) { return (<Cluster key={m.name}>
                    <UserImage userHandle={m.name} decorative/>
                    <Paragraph size="body1" measure="none">{m.name}</Paragraph>
                    <Paragraph tone="secondary" size="body2" measure="none">{m.role}</Paragraph>
                  </Cluster>); })}
              </Stack>) : (<Stack gap="medium">
                <Paragraph measure="none">Acme ships the new home page on Friday. Omar Reyes owns the copy and Dana Lee the screens.</Paragraph>
                <Paragraph tone="secondary" measure="none">The pane stays beside the page, so the task and the brief are read together. Drag its edge, or use the arrow keys on it, to make it wider.</Paragraph>
              </Stack>)}
          </SidePane>)}>
      <Stack gap="large">
        <TitleBar title="Launch plan" actions={<>{opener('members', 'Members', 'Users')}{opener('brief', 'Brief', 'FileText')}</>}/>
        <Paragraph tone="secondary" measure="none">Ben Carter is writing the announcement. Omar Reyes is waiting for the new screens.</Paragraph>
      </Stack>
    </AppShell>);
}
