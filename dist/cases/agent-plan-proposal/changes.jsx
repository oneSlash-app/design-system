'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Surface from '../../components/surface';
import Modal from '../../components/modal';
import List from '../../components/list';
import StepList from '../../components/stepList';
import Textarea from '../../components/textarea';
import { Center, Cluster, Stack } from '../../components/layout';
var agentName = 'Acme Agent';
var request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you update the pricing page for the new plans?' };
var proposedAt = new Date('2025-01-15T11:44:00Z');
// The changes are a list of the files they touch, each with what changes in it. The case 'Review of an agent's changes' shows the lines with `Diff`.
var changedFiles = [
    { path: 'pages/pricing.tsx', change: 'Adds the Team plan to the page.' },
    { path: 'data/plans.json', change: 'Sets the Pro price to $15 and adds the Team plan at $25 per seat.' },
    { path: 'components/planTable.tsx', change: 'Adds a column for the Team plan.' },
];
// The run after 'Apply Changes': one step per file.
var runSteps = changedFiles.map(function (f) { return "Change ".concat(f.path); });
var reply = 'The three files are changed. The pricing page shows the new plans.';
// Finished steps keep a check, the current one runs, and while it runs the steps the agent has not started are not shown.
// Once the run is stopped, the whole list shows: the step it stopped on and the steps after it are cancelled.
function stepsUpTo(current, stopped) {
    if (stopped === void 0) { stopped = false; }
    return (stopped ? runSteps : runSteps.slice(0, current + 1)).map(function (label, i) { return ({ label: label, status: i < current ? 'done' : stopped ? 'cancelled' : 'running' }); });
}
function secondsLine(seconds) {
    return "Working for ".concat(seconds, " ").concat(seconds === 1 ? 'second' : 'seconds');
}
// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at) {
    return (<>
      <Tag variant="contained" size="small" label="Agent"/>
      <TimeStamp createdAt={at} dateFormat="absolute" data="time"/>
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>);
}
export default function AgentPlanProposalChanges() {
    var _a = useState('open'), status = _a[0], setStatus = _a[1];
    var _b = useState(null), pending = _b[0], setPending = _b[1];
    var _c = useState(false), viewing = _c[0], setViewing = _c[1];
    var _d = useState(''), draft = _d[0], setDraft = _d[1];
    // The run after 'Apply Changes', in its own progress row under the card.
    var _e = useState(null), run = _e[0], setRun = _e[1];
    var _f = useState(0), current = _f[0], setCurrent = _f[1];
    var _g = useState(0), seconds = _g[0], setSeconds = _g[1];
    var _h = useState(proposedAt), startedAt = _h[0], setStartedAt = _h[1];
    var timer = useRef();
    var tick = useRef();
    var step = useRef();
    var cancel = useRef();
    var requestButton = useRef(null);
    var stopButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops the requests, the run and its clock.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        clearInterval(tick.current);
        clearTimeout(step.current);
        clearTimeout(cancel.current);
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Stands in for the agent's run: one step every 1.5 seconds.
    function advance(at) {
        step.current = setTimeout(function () {
            if (at === runSteps.length - 1) {
                clearInterval(tick.current);
                setRun('done');
                return;
            }
            setCurrent(at + 1);
            advance(at + 1);
        }, 1500);
    }
    // The card stays as the record, and the run shows in its own progress row below it.
    // 'Apply Changes' is gone and 'Stop' is the control that took its place, so focus goes to 'Stop'.
    function startRun() {
        setRun('running');
        setCurrent(0);
        setSeconds(0);
        setStartedAt(new Date());
        tick.current = setInterval(function () { return setSeconds(function (s) { return s + 1; }); }, 1000);
        advance(0);
        focusNext.current = function () { var _a; return (_a = stopButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // Decided once: the buttons go away, so a second click cannot approve or cancel it again.
    // After 'Cancel' nothing takes their place: a real app moves focus to the message box.
    function decide(action) {
        if (pending || status !== 'open')
            return;
        setPending(action);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            if (action === 'cancel') {
                setStatus('cancelled');
                return;
            }
            setStatus('approved');
            startRun();
        }, 1200);
    }
    // Stop asks the server to end the run. The row says it stopped only once the run has ended.
    function stop() {
        if (run !== 'running')
            return;
        clearTimeout(step.current);
        setRun('stopping');
        // Stands in for the request to the server.
        cancel.current = setTimeout(function () {
            clearInterval(tick.current);
            setRun('stopped');
        }, 1200);
    }
    function startRequest() {
        if (pending)
            return;
        setDraft('');
        setStatus('requesting');
    }
    // 'Discard' leaves the sub-form and keeps the proposal open. 'Cancel' would cancel the whole proposal.
    function discard() {
        setStatus('open');
        focusNext.current = function () { var _a; return (_a = requestButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    var empty = draft.trim() === '';
    // 'Send' gives the agent what should change. The card's buttons go, and the agent redoes the changes.
    // Nothing takes their place: a real app moves focus to the message box.
    function send() {
        if (pending || empty)
            return;
        setPending('send');
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            setStatus('redoing');
        }, 1200);
    }
    // A real app takes the count from the server's answer. Here the file that was being changed when the run
    // stopped may be partly changed, so the note says so and does not claim it is untouched.
    var partFile = changedFiles[current].path;
    var stoppedNote = current === 0
        ? "Stopped before any file was done. ".concat(partFile, " may be partly changed. Check it.")
        : "Stopped after ".concat(current, " of ").concat(runSteps.length, " files. ").concat(partFile, " may be partly changed. Check it.");
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={request.from} avatar={<UserImage userHandle={request.from} decorative/>} name={request.from} meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time"/>}>
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot} decorative/>} name={agentName} meta={agentMeta(proposedAt)}>
            <Surface padding="small">
              <Stack gap="medium">
                {/* A real app announces the decided Tag in a polite live region. */}
                <Cluster gap="small">
                  <Heading level={2} size="subtitle1">Changes ready</Heading>
                  {status === 'approved' && <Tag variant="contained" size="small" color="success" label="Applied"/>}
                  {status === 'cancelled' && <Tag variant="contained" size="small" label="Cancelled"/>}
                </Cluster>
                <Paragraph measure="none">These changes set the Pro price to $15 and add the Team plan to the pricing page. Three files change.</Paragraph>
                {(status === 'open' || status === 'requesting') && (<Cluster>
                    <Button size="small" type="secondary" state="enabled" label="View Changes" onClickButton={function () { return setViewing(true); }}/>
                  </Cluster>)}
                {status === 'requesting' && (<Textarea id="agent-plan-proposal-change-request" label="What should change?" value={draft} onChange={function (e) { return setDraft(e.target.value); }} onSubmit={send} autoFocus disabled={pending === 'send'}/>)}
                {status === 'redoing' && (<Paragraph measure="none">Acme Agent is redoing the changes. It posts a new card when they are ready.</Paragraph>)}
                {/* The product sets the waiting time and counts it down. When it is up, the card is marked Cancelled. */}
                {(status === 'open' || status === 'requesting') && (<Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then cancels.</Paragraph>)}
                {status === 'open' && (<Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'approve' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={function () { return decide('cancel'); }}/>
                    <Button ref={requestButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Request Changes" onClickButton={startRequest}/>
                    {/* The product writes this label, never the agent. */}
                    <Button size="small" type="primary" state={pending === 'cancel' ? 'disabled' : 'enabled'} label="Apply Changes" loading={pending === 'approve'} onClickButton={function () { return decide('approve'); }}/>
                  </Cluster>)}
                {status === 'requesting' && (<Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'send' ? 'disabled' : 'enabled'} label="Discard" onClickButton={discard}/>
                    <Button size="small" type="primary" state={empty ? 'disabled' : 'enabled'} label="Send" loading={pending === 'send'} onClickButton={send}/>
                  </Cluster>)}
              </Stack>
            </Surface>
          </Message>
          {status === 'cancelled' && (
        // One line in the thread on what was not done, under the card.
        <Message compact aria-label={"".concat(agentName, ", agent")}>
              <Paragraph measure="none">Cancelled. Nothing was changed.</Paragraph>
            </Message>)}
          {run && (
        // The run's own progress row, as the case 'Agent at work' shows.
        <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot} decorative/>} name={agentName} meta={agentMeta(startedAt)} footer={run === 'running' || run === 'stopping' ? (
            // The only Stop, on the row for the whole run. It shows loading while the run is stopping.
            // When it goes, a real app moves focus to the message box.
            <Cluster>
                    <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={run === 'stopping'} onClickButton={stop}/>
                  </Cluster>) : undefined}>
              {run === 'done' ? (<Paragraph measure="none">{reply}</Paragraph>) : run === 'stopped' ? (
            // The steps stay, as the rule 'An agent that stops short says what it finished and what is left' says.
            <Stack gap="medium">
                  <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current, true)}/>
                  <Paragraph measure="none">{stoppedNote}</Paragraph>
                </Stack>) : (
            // A real app wraps this part in a polite live region, since StepList has none.
            <Stack gap="medium">
                  <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>
                  <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current)}/>
                </Stack>)}
            </Message>)}
        </Stack>
      </Stack>
      <Modal isOpen={viewing} title="Changed Files" onClose={function () { return setViewing(false); }} actions={<Button size="small" type="tertiary" state="enabled" label="Close" onClickButton={function () { return setViewing(false); }}/>}>
        <Paragraph measure="none">These files change when you apply the changes.</Paragraph>
        <List marker="dot" size="body1" items={changedFiles.map(function (f) { return (<Stack key={f.path} gap="small">
              <Paragraph mono measure="none">{f.path}</Paragraph>
              <Paragraph size="body2" tone="secondary" measure="none">{f.change}</Paragraph>
            </Stack>); })}/>
      </Modal>
    </Center>);
}
