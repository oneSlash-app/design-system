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
import { useEffect, useRef, useState } from 'react';
import AppShell from '../../components/appShell';
import SidePane from '../../components/sidePane';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TitleBar from '../../components/titleBar';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Timeline from '../../components/timeline';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Line from '../../components/line';
import Button from '../../components/button';
import Modal from '../../components/modal';
import Alert from '../../components/alert';
import { Cluster, Stack } from '../../components/layout';
var task = 'Launch checklist';
// The plan's saved versions, newest first. The newest is the current plan.
var firstVersions = [
    { id: 'v5', title: 'Moved the launch to Nov 20, 2026', when: 'Nov 16, 2026, 2:40 PM', dateTime: '2026-11-16T14:40', by: 'Dana Lee', steps: ['Update the home page and its tests.', 'Write the new copy.', 'Check the screens on a phone.', 'Merge on Nov 20, 2026.'] },
    { id: 'v4', title: 'Added a check on a phone', when: 'Nov 16, 2026, 9:10 AM', dateTime: '2026-11-16T09:10', by: 'Acme Agent', agent: true, steps: ['Update the home page and its tests.', 'Write the new copy.', 'Check the screens on a phone.', 'Merge on Nov 18, 2026.'] },
    { id: 'v3', title: 'Gave the copy to Omar Reyes', when: 'Nov 15, 2026, 5:45 PM', dateTime: '2026-11-15T17:45', by: 'Ben Carter', steps: ['Update the home page and its tests.', 'Write the new copy.', 'Merge on Nov 18, 2026.'] },
    { id: 'v2', title: 'Split the release into two steps', when: 'Nov 15, 2026, 1:00 PM', dateTime: '2026-11-15T13:00', by: 'Acme Agent', agent: true, steps: ['Update the home page.', 'Merge on Nov 18, 2026.'] },
    { id: 'v1', title: 'Wrote the first plan', when: 'Nov 14, 2026, 10:20 AM', dateTime: '2026-11-14T10:20', by: 'Acme Agent', agent: true, steps: ['Update the home page and merge it.'] },
];
// The places. A real app lets each link go to its page.
var sidebar = (<Navigation aria-label="Main">
    <MenuItem size="small" label="Tasks" iconName="ListChecks" href="/tasks" isSelected aria-current="page" onClick={function (event) { return event.preventDefault(); }}/>
  </Navigation>);
export default function ActivityTimelineVersions() {
    var _a;
    var _b = useState(false), navOpen = _b[0], setNavOpen = _b[1];
    // The person opened the history from the task header and chose a version. The example starts there.
    var _c = useState(true), open = _c[0], setOpen = _c[1];
    var _d = useState(firstVersions), versions = _d[0], setVersions = _d[1];
    var _e = useState('v4'), selectedId = _e[0], setSelectedId = _e[1];
    var _f = useState(false), confirming = _f[0], setConfirming = _f[1];
    var _g = useState(false), restoring = _g[0], setRestoring = _g[1];
    var _h = useState(null), restored = _h[0], setRestored = _h[1];
    var pane = useRef(null);
    var timer = useRef();
    // On unmount it stops the request.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    var current = versions[0];
    var chosen = (_a = versions.find(function (v) { return v.id === selectedId; })) !== null && _a !== void 0 ? _a : current;
    // While the request runs, Escape and Cancel do nothing.
    function keepCurrent() {
        if (restoring)
            return;
        setConfirming(false);
    }
    // The current plan stays as a version. The restore is a new version on top, marked Current.
    // The Modal gives focus back to 'Restore This Version', which stays: the chosen version is not the current one.
    function restore() {
        if (restoring)
            return;
        setRestoring(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setRestoring(false);
            setConfirming(false);
            setVersions(function (list) { return __spreadArray([
                __assign(__assign({}, chosen), { id: "v".concat(list.length + 1), title: "Restored the version from ".concat(chosen.when), when: 'Nov 16, 2026, 2:55 PM', dateTime: '2026-11-16T14:55', by: 'Dana Lee', agent: false })
            ], list, true); });
            setRestored(chosen.when);
        }, 1200);
    }
    return (<AppShell title="Tasks" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar} pane={open && (<SidePane ref={pane} title="History" onClose={function () { return setOpen(false); }}>
            <Stack gap="large">
              {restored && (
            // An inline Alert is a polite status, so a screen reader hears it.
            <Alert variant="inline" type="success" autoDismiss={false} message={"Restored the version from ".concat(restored, ".")}/>)}
              <Timeline id="activity-timeline-versions" aria-label={"Versions of the plan for ".concat(task)} items={versions.map(function (v, i) { return ({
                id: v.id,
                title: v.title,
                when: v.when,
                dateTime: v.dateTime,
                actor: { name: v.by, agent: v.agent },
                tag: i === 0 ? { label: 'Current' } : undefined,
            }); })} selectedId={chosen.id} onSelect={setSelectedId}/>
              <Line />
              {/* The chosen version, under the list. */}
              <Stack gap="medium">
                <Stack gap="small">
                  <Heading level={3} size="subtitle1">{chosen.title}</Heading>
                  <Paragraph size="body2" tone="secondary" measure="none">Saved by {chosen.by}, {chosen.when}</Paragraph>
                </Stack>
                <List marker="number" items={chosen.steps}/>
                {chosen.id !== current.id && (<Cluster>
                    <Button size="small" type="secondary" state="enabled" label="Restore This Version" onClickButton={function () { return setConfirming(true); }}/>
                  </Cluster>)}
              </Stack>
            </Stack>
          </SidePane>)}>
      <Stack gap="large">
        <TitleBar title={task} actions={<Tooltip title="History">
              <IconButton color="iconOnly" state={open ? 'selected' : 'enabled'} size="medium" iconName="History" ariaLabel={"Show the history of ".concat(task)} aria-expanded={open} onClick={function () { var _a; return (open ? (_a = pane.current) === null || _a === void 0 ? void 0 : _a.focus() : setOpen(true)); }}/>
            </Tooltip>}/>
        <Paragraph tone="secondary" measure="none">The plan for this task has {versions.length} saved versions.</Paragraph>
      </Stack>
      <Modal isOpen={confirming} size="small" title="Restore Version" onClose={keepCurrent} actions={<>
            <Button size="small" type="tertiary" state={restoring ? 'disabled' : 'enabled'} label="Cancel" onClickButton={keepCurrent}/>
            <Button size="small" type="primary" state="enabled" label="Restore" loading={restoring} onClickButton={restore}/>
          </>}>
        <Paragraph measure="none">This makes the version from {chosen.when} the current plan, and everyone signs it off again. Your current plan is kept as a version.</Paragraph>
      </Modal>
    </AppShell>);
}
