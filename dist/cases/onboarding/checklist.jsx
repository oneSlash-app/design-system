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
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SettingsSection from '../../components/settingsSection';
import StepList from '../../components/stepList';
import Progress from '../../components/progress';
import Alert from '../../components/alert';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
// Things to set up that can wait. The app works without them. A real app reads them from the server.
var first = [
    { id: 'workspace', label: 'Name your workspace', detail: 'Done Nov 14, 2026', action: 'Rename Workspace', href: '/settings/workspace', done: true },
    { id: 'invite', label: 'Invite your team', detail: 'Done Nov 14, 2026', action: 'Invite People', href: '/settings/members', done: true },
    { id: 'calendar', label: 'Connect a calendar', detail: 'In Settings, under Integrations', action: 'Connect Calendar', href: '/settings/integrations', done: false },
    { id: 'project', label: 'Create your first project', detail: 'On the Projects page', action: 'Create Project', href: '/projects/new', done: false },
];
export default function OnboardingChecklist() {
    var _a = useState(first), tasks = _a[0], setTasks = _a[1];
    var _b = useState(false), hidden = _b[0], setHidden = _b[1];
    var page = useRef(null);
    var hideButton = useRef(null);
    var firstAction = useRef(null);
    var toastIds = useRef([]);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it closes every toast it opened.
    useEffect(function () { return function () {
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var done = tasks.filter(function (t) { return t.done; }).length;
    var waiting = tasks.filter(function (t) { return !t.done; });
    var allDone = waiting.length === 0;
    // A real app lets the link go to its page, and the step is done when the person comes back.
    // The example marks it done here, so the end of the checklist shows.
    function finish(event, id) {
        event.preventDefault();
        var next = tasks.map(function (t) { return (t.id === id ? __assign(__assign({}, t), { done: true, detail: 'Done Nov 16, 2026' }) : t); });
        setTasks(next);
        // The pressed link goes away. Focus goes to the next link, or to 'Hide Checklist' after the last one.
        focusNext.current = next.every(function (t) { return t.done; })
            ? function () { var _a; return (_a = hideButton.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); }
            : function () { var _a; return (_a = firstAction.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
    }
    // The checklist leaves the home page for good. Its Button goes with it, so focus goes to the page's heading.
    function hide() {
        setHidden(true);
        toastIds.current.push(toast({ type: 'success', message: 'Setup checklist hidden.' }));
        focusNext.current = function () { var _a; return (_a = page.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
    }
    return (<Center width="page">
      <Stack gap="xlarge">
        <Heading ref={page} tabIndex={-1} level={1} size="h5">Home</Heading>
        {!hidden && (<SettingsSection title="Set up Acme" description="The app works without these. Finish them when you are ready." id="onboarding-checklist-setup">
            <Stack gap="large">
              <Progress kind="share" label="Set up" value={done} max={tasks.length} valueText={"".concat(done, " of ").concat(tasks.length, " done")}/>
              <StepList aria-label="Setup steps" steps={tasks.map(function (t) { return ({ label: t.label, detail: t.detail, status: t.done ? 'done' : 'waiting' }); })}/>
              {allDone ? (<Stack gap="medium" align="start">
                  {/* An inline Alert is a polite status, so a screen reader hears it. */}
                  <Alert variant="inline" type="success" autoDismiss={false} message="Acme is set up."/>
                  <Button ref={hideButton} size="small" type="tertiary" state="enabled" label="Hide Checklist" onClickButton={hide}/>
                </Stack>) : (
            // Each waiting step links to the place where it is done.
            <Cluster gap="small">
                  {waiting.map(function (t, i) { return (<Button key={t.id} ref={i === 0 ? firstAction : undefined} size="small" type="secondary" state="enabled" label={t.action} href={t.href} onClickButton={function (event) { return finish(event, t.id); }}/>); })}
                </Cluster>)}
            </Stack>
          </SettingsSection>)}
        <Paragraph tone="secondary" measure="none">Your projects and comments show here.</Paragraph>
      </Stack>
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
    </Center>);
}
