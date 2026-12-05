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
import Alert from '../../components/alert';
import StepList from '../../components/stepList';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the person's role. Only an admin can let a run go past the budget cap.
var canLift = true;
var agentName = 'Acme Agent';
var request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you add French and German versions of the pricing page and open a pull request?' };
var runStartedAt = new Date('2026-11-16T14:31:00Z');
var plan = [
    'Read the pricing page',
    'Add the French page',
    'Add the German page',
    'Open a pull request',
];
// Where the run stopped, and why. A real app takes both from the server's answer.
var limitStep = 2;
var limitReason = "Stopped here. The workspace reached its $200.00 budget cap for November.";
var reply = 'The French and German pages are ready, and the pull request is open for review.';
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
export default function AgentRunFailureLimitReached() {
    // Opens on a still of the run stopped at the budget cap, so the picture in the docs does not move.
    var _a = useState('limit'), phase = _a[0], setPhase = _a[1];
    var _b = useState(limitStep), current = _b[0], setCurrent = _b[1];
    var _c = useState(0), seconds = _c[0], setSeconds = _c[1];
    var _d = useState(runStartedAt), startedAt = _d[0], setStartedAt = _d[1];
    // Whether the run ended at the limit ('Stop Here') or was stopped while a step ran ('Stop').
    var _e = useState(false), endedAtLimit = _e[0], setEndedAtLimit = _e[1];
    var tick = useRef();
    var step = useRef();
    var cancel = useRef();
    var stopButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops the run, its clock and the stop request.
    useEffect(function () { return function () {
        clearInterval(tick.current);
        clearTimeout(step.current);
        clearTimeout(cancel.current);
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    function stopTimers() {
        clearInterval(tick.current);
        clearTimeout(step.current);
    }
    // Stands in for the agent's run: one step every 1.5 seconds.
    function advance(at) {
        step.current = setTimeout(function () {
            if (at === plan.length - 1) {
                stopTimers();
                setPhase('done');
                return;
            }
            setCurrent(at + 1);
            advance(at + 1);
        }, 1500);
    }
    // The run goes on from the step that stopped. The steps that are done stay done.
    // 'Stop' takes the place of the Buttons, so it gets focus.
    function continueRun() {
        if (phase !== 'limit' || !canLift)
            return;
        setPhase('running');
        setSeconds(0);
        setStartedAt(new Date());
        tick.current = setInterval(function () { return setSeconds(function (s) { return s + 1; }); }, 1000);
        advance(current);
        focusNext.current = function () { var _a; return (_a = stopButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The run ends where it is. The Buttons go and nothing takes their place: a real app moves focus to the message box.
    function stopHere() {
        if (phase !== 'limit')
            return;
        setEndedAtLimit(true);
        setPhase('stopped');
    }
    // Stop asks the server to end the run. The row says it stopped only once the run has ended.
    function stop() {
        if (phase !== 'running')
            return;
        clearTimeout(step.current);
        setPhase('stopping');
        // Stands in for the request to the server.
        cancel.current = setTimeout(function () {
            clearInterval(tick.current);
            setPhase('stopped');
        }, 1200);
    }
    // Done steps keep a check, the step that stopped says why, and the steps after it wait, or are cancelled once the run is over.
    var steps = plan.map(function (label, i) {
        if (i < current)
            return { label: label, status: 'done' };
        if (i === current) {
            if (phase === 'limit' || (phase === 'stopped' && endedAtLimit))
                return { label: label, status: 'cancelled', detail: limitReason };
            if (phase === 'stopped')
                return { label: label, status: 'cancelled' };
            return { label: label, status: 'running' };
        }
        return { label: label, status: phase === 'stopped' ? 'cancelled' : 'waiting' };
    });
    // A real app takes the count, and what changed, from the server's answer.
    var doneLine = "".concat(current, " of ").concat(plan.length, " steps are done.");
    var changedLine = current === limitStep ? 'Only the French page was added.' : "Nothing was changed after step ".concat(current, ".");
    var leftLine = current === plan.length - 1 ? "Step ".concat(plan.length, " was not done.") : "Steps ".concat(current + 1, " to ").concat(plan.length, " were not done.");
    var statusLine = phase === 'limit'
        ? "".concat(doneLine, " ").concat(changedLine)
        : phase === 'stopped'
            ? "Stopped at step ".concat(current + 1, ". ").concat(doneLine, " ").concat(changedLine, " ").concat(leftLine)
            : doneLine;
    var working = phase === 'running' || phase === 'stopping';
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={request.from} avatar={<UserImage userHandle={request.from} decorative/>} name={request.from} meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time"/>}>
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot} decorative/>} name={agentName} meta={agentMeta(startedAt)} footer={working ? (
        // The only Stop, on the row for the whole run. It shows loading while the run is stopping.
        <Cluster>
                  <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop}/>
                </Cluster>) : phase === 'limit' ? (
        // In the row, never an upgrade Modal over the thread.
        <Stack gap="small">
                  {/* The product sets the waiting time and counts it down. When it is up, the steps left are cancelled. */}
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then stops here.</Paragraph>
                  {canLift ? (<Paragraph size="caption" tone="secondary" measure="none">Continue lets this run go past the budget cap. The cap stays $200.00 for everything else.</Paragraph>) : (
            // This person cannot lift the limit, so it says who can, in the words of the case 'Composer at a limit'.
            <Alert type="warning" variant="inline" autoDismiss={false} message="You've used all of this month's $200.00 budget cap." secondMessage="It starts again on Dec 1. Ask a workspace admin to raise the budget cap so Acme Agent can finish."/>)}
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state="enabled" label="Stop Here" onClickButton={stopHere}/>
                    {canLift && <Button size="small" type="primary" state="enabled" label="Continue" onClickButton={continueRun}/>}
                  </Cluster>
                </Stack>) : undefined}>
            {phase === 'done' ? (
        // The run is over: the row is the reply, and Stop is gone. A real app moves focus to the message box.
        <Paragraph measure="none">{reply}</Paragraph>) : (<Stack gap="medium">
                {working && <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>}
                <StepList aria-label="Acme Agent's steps" steps={steps}/>
                {/* A polite live region, on the page before its text changes, so the stop is heard once. */}
                <Paragraph role="status" measure="none">{statusLine}</Paragraph>
              </Stack>)}
          </Message>
        </Stack>
      </Stack>
    </Center>);
}
