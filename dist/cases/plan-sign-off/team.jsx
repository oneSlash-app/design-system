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
import { useEffect, useRef, useState } from 'react';
import AppShell from '../../components/appShell';
import SidePane from '../../components/sidePane';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TitleBar from '../../components/titleBar';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Line from '../../components/line';
import Button from '../../components/button';
import Progress from '../../components/progress';
import Textarea from '../../components/textarea';
import Alert from '../../components/alert';
import { Cluster, Stack } from '../../components/layout';
var task = 'Launch checklist';
// A real app reads this from the session.
var me = 'Dana Lee';
// Everyone on the task signs off. Acme Agent starts only when all have.
var members = ['Ben Carter', 'Omar Reyes', me];
var steps = [
    'Acme Agent updates the home page and its tests.',
    'Omar Reyes writes the new copy.',
    'Dana Lee checks the screens on a phone.',
    'Ben Carter merges the pull request.',
];
// The places. A real app lets each link go to its page.
var sidebar = (<Navigation aria-label="Main">
    <MenuItem size="small" label="Tasks" iconName="ListChecks" href="/tasks" isSelected aria-current="page" onClick={function (event) { return event.preventDefault(); }}/>
  </Navigation>);
export default function PlanSignOffTeam() {
    var _a = useState(false), navOpen = _a[0], setNavOpen = _a[1];
    // The person opened the plan from the task header. The example starts with the pane open.
    var _b = useState(true), open = _b[0], setOpen = _b[1];
    // Who signed and when, kept as the record.
    var _c = useState([
        { name: 'Ben Carter', on: 'Nov 16, 2026' },
        { name: 'Omar Reyes', on: 'Nov 16, 2026' },
    ]), signers = _c[0], setSigners = _c[1];
    var _d = useState('waiting'), step = _d[0], setStep = _d[1];
    var _e = useState(null), pending = _e[0], setPending = _e[1];
    var _f = useState(''), draft = _f[0], setDraft = _f[1];
    // After a rewrite: how many sign-offs it removed. The rewrite also closed the gaps the agent found.
    var _g = useState(null), cleared = _g[0], setCleared = _g[1];
    var pane = useRef(null);
    var firstHeading = useRef(null);
    var reviewButton = useRef(null);
    var requestButton = useRef(null);
    var signOffButton = useRef(null);
    var withdrawButton = useRef(null);
    var timer = useRef();
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops the request.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var waitingFor = members.filter(function (m) { return !signers.some(function (s) { return s.name === m; }); });
    var waitingLine = waitingFor.length === 1 ? waitingFor[0] : "".concat(waitingFor.slice(0, -1).join(', '), " and ").concat(waitingFor[waitingFor.length - 1]);
    // Dana's sign-off is in. When it was the last, Acme Agent starts: the Buttons go and focus goes to the pane's title.
    // Otherwise 'Withdraw Sign-Off' takes the place of 'Sign Off' and takes focus.
    function addMySignOff() {
        var next = __spreadArray(__spreadArray([], signers, true), [{ name: me, on: 'Nov 16, 2026' }], false);
        setSigners(next);
        if (next.length === members.length) {
            setStep('done');
            focusNext.current = function () { var _a; return (_a = pane.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }
        else {
            setStep('signed');
            focusNext.current = function () { var _a; return (_a = withdrawButton.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
        }
    }
    // Acme Agent checks the plan for gaps first. 'Sign Off' keeps its label while it checks.
    // The first plan has two, so 'Sign Off' gives way to 'Review Plan' and 'Sign Off Anyway', and focus goes to the first.
    function signOff() {
        if (pending)
            return;
        setPending('check');
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            if (cleared !== null) {
                addMySignOff();
                return;
            }
            setStep('gaps');
            focusNext.current = function () { var _a; return (_a = reviewButton.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
        }, 1200);
    }
    function startRequest() {
        if (pending)
            return;
        setDraft('');
        setStep('requesting');
    }
    // 'Discard' leaves the field and keeps the plan as it is. Focus goes back to 'Request Changes'.
    function discard() {
        setStep('waiting');
        focusNext.current = function () { var _a; return (_a = requestButton.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
    }
    var empty = draft.trim() === '';
    // 'Send' gives the agent what should change. The rewritten plan clears every sign-off, and the warning says so.
    // Focus goes to the pane's title, so the person reads the new plan from the top.
    function send() {
        if (pending || empty)
            return;
        setPending('send');
        // Stands in for the agent rewriting the plan.
        timer.current = setTimeout(function () {
            setPending(null);
            setCleared(signers.length);
            setSigners([]);
            setStep('waiting');
            focusNext.current = function () { var _a; return (_a = pane.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    // Withdrawing puts Dana back on the waiting list, and 'Sign Off' comes back with focus.
    function withdraw() {
        if (pending)
            return;
        setPending('withdraw');
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            setSigners(function (list) { return list.filter(function (s) { return s.name !== me; }); });
            setStep('waiting');
            focusNext.current = function () { var _a; return (_a = signOffButton.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
        }, 1200);
    }
    // The person goes back to read the plan. The warning and its Buttons stay.
    function reviewPlan() {
        var _a;
        (_a = firstHeading.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    function signOffAnyway() {
        if (pending)
            return;
        setPending('sign');
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            addMySignOff();
        }, 1200);
    }
    return (<AppShell title="Tasks" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar} pane={open && (<SidePane ref={pane} title="Plan" onClose={function () { return setOpen(false); }}>
            <Stack gap="large">
              <Stack gap="small">
                <Heading ref={firstHeading} tabIndex={-1} level={3} size="subtitle1">Goal</Heading>
                <Paragraph measure="none">Ship the new home page on Nov 20, 2026, with the sign-up form above the pricing table.</Paragraph>
              </Stack>
              <Stack gap="small">
                <Heading level={3} size="subtitle1">Steps</Heading>
                <List marker="number" items={steps}/>
              </Stack>
              <Stack gap="small">
                <Heading level={3} size="subtitle1">Out of scope</Heading>
                <Paragraph measure="none">The pricing page stays as it is.</Paragraph>
              </Stack>
              <Paragraph size="caption" tone="secondary" measure="none">{cleared === null ? 'Written by Acme Agent, Nov 16, 2026, 2:40 PM' : 'Rewritten by Acme Agent, Nov 16, 2026, 3:10 PM'}</Paragraph>
              <Line />
              {/* The sign-off comes last, after the whole plan. */}
              <Stack gap="medium">
                <Heading level={3} size="subtitle1">Sign-off</Heading>
                <Progress kind="share" label="Signed off" value={signers.length} max={members.length} valueText={"".concat(signers.length, " of ").concat(members.length, " people")}/>
                {signers.length > 0 && <List items={signers.map(function (s) { return "".concat(s.name, ", ").concat(s.on); })}/>}
                {cleared !== null && step !== 'done' && (<Alert variant="inline" type="warning" autoDismiss={false} message={"The plan changed, so the ".concat(cleared, " sign-offs were removed. Each person signs off again.")}/>)}
                {step === 'done' ? (
            // An inline Alert is a polite status, so a screen reader hears it.
            <Alert variant="inline" type="success" autoDismiss={false} message="Signed off by everyone. Acme Agent starts the work."/>) : (<Paragraph measure="none">Waiting for {waitingLine}.</Paragraph>)}
                {step === 'requesting' && (<Textarea id="plan-sign-off-team-change-request" label="What should change?" value={draft} onChange={function (e) { return setDraft(e.target.value); }} onSubmit={send} autoFocus disabled={pending === 'send'}/>)}
                {step === 'gaps' && (<Alert variant="inline" type="warning" autoDismiss={false} message="Acme Agent found 2 gaps in the plan." secondMessage="No one owns the press kit. The support hand-off has no date."/>)}
                {step === 'waiting' && (<Cluster gap="small">
                    <Button ref={requestButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Request Changes" onClickButton={startRequest}/>
                    <Button ref={signOffButton} size="small" type="primary" state="enabled" label="Sign Off" loading={pending === 'check'} onClickButton={signOff}/>
                  </Cluster>)}
                {step === 'requesting' && (<Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'send' ? 'disabled' : 'enabled'} label="Discard" onClickButton={discard}/>
                    <Button size="small" type="primary" state={empty ? 'disabled' : 'enabled'} label="Send" loading={pending === 'send'} onClickButton={send}/>
                  </Cluster>)}
                {step === 'signed' && (<Cluster gap="small">
                    <Button ref={withdrawButton} size="small" type="tertiary" state="enabled" label="Withdraw Sign-Off" loading={pending === 'withdraw'} onClickButton={withdraw}/>
                  </Cluster>)}
                {step === 'gaps' && (<Cluster gap="small">
                    <Button ref={reviewButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Review Plan" onClickButton={reviewPlan}/>
                    <Button size="small" type="primary" state="enabled" label="Sign Off Anyway" loading={pending === 'sign'} onClickButton={signOffAnyway}/>
                  </Cluster>)}
              </Stack>
            </Stack>
          </SidePane>)}>
      <Stack gap="large">
        <TitleBar title={task} actions={<Tooltip title="Plan">
              <IconButton color="iconOnly" state={open ? 'selected' : 'enabled'} size="medium" iconName="FileText" ariaLabel={"Show the plan for ".concat(task)} aria-expanded={open} onClick={function () { var _a; return (open ? (_a = pane.current) === null || _a === void 0 ? void 0 : _a.focus() : setOpen(true)); }}/>
            </Tooltip>}/>
        <Paragraph tone="secondary" measure="none">Acme Agent wrote a plan for this task. Everyone on the task signs it off before the work starts.</Paragraph>
      </Stack>
    </AppShell>);
}
