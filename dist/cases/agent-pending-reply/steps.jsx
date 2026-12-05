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
import StepList from '../../components/stepList';
import { Center, Cluster, Stack } from '../../components/layout';
var agentName = 'Acme Agent';
var request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you check the pricing page against the new plans?' };
var runStartedAt = new Date('2025-01-15T11:41:00Z');
// Each step in plain words: what the agent is doing now, and what it did once the step is done.
var plan = [
    { doing: 'Reading the thread', done: 'Read the thread' },
    { doing: 'Finding the new plans', done: 'Found the new plans' },
    { doing: 'Reading the pricing page', done: 'Read the pricing page' },
    { doing: 'Comparing the prices', done: 'Compared the prices' },
];
var reply = "The pricing page still shows last year's prices. Pro is $12 there, and the new plans set it at $15.";
// Why the step failed. A real app takes it from the server's answer.
var failReason = 'Could not open the pricing page. It did not answer in time.';
// Finished steps keep a check, the current one runs, and while it runs the steps the agent has not started are not shown.
// A failed step says why, as the case 'Run that stopped short' does, and the steps after it wait. Once the run is
// stopped, the step it stopped on stays failed after 'Stop Here' and is cancelled after 'Stop', and the steps after it are cancelled.
function stepsUpTo(current, phase, endedOnFailure) {
    var shown = phase === 'failed' || phase === 'stopped' ? plan : plan.slice(0, current + 1);
    return shown.map(function (s, i) {
        if (i < current)
            return { label: s.done, status: 'done' };
        if (i > current)
            return { label: s.doing, status: phase === 'stopped' ? 'cancelled' : 'waiting' };
        if (phase === 'failed')
            return { label: s.doing, status: 'failed', detail: failReason };
        if (phase === 'stopped')
            return { label: s.doing, status: endedOnFailure ? 'failed' : 'cancelled' };
        return { label: s.doing, status: 'running' };
    });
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
export default function AgentPendingReplySteps() {
    // Opens on a still of a run in progress, 12 seconds in, so the picture in the docs does not move.
    // 'Run Again' runs it live: the seconds tick and the steps go on.
    var _a = useState('running'), phase = _a[0], setPhase = _a[1];
    var _b = useState(2), current = _b[0], setCurrent = _b[1];
    var _c = useState(12), seconds = _c[0], setSeconds = _c[1];
    var _d = useState(runStartedAt), startedAt = _d[0], setStartedAt = _d[1];
    var tick = useRef();
    var step = useRef();
    var cancel = useRef();
    var runAgainButton = useRef(null);
    var stopHereButton = useRef(null);
    var stopButton = useRef(null);
    // Whether the run ended on the failed step ('Stop Here') or was stopped while a step ran ('Stop').
    var _e = useState(false), endedOnFailure = _e[0], setEndedOnFailure = _e[1];
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // The first live run fails at the pricing page, so the example shows the failed row; 'Try Step Again' then works.
    var triedAgain = useRef(false);
    // On unmount it stops the run, its clock and the cancel request.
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
            if (at === 2 && !triedAgain.current) {
                stopTimers();
                setPhase('failed');
                // 'Stop' had focus and is gone, so focus goes to the row's first Button.
                focusNext.current = function () { var _a; return (_a = stopHereButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
                return;
            }
            if (at === plan.length - 1) {
                stopTimers();
                setPhase('done');
                return;
            }
            setCurrent(at + 1);
            advance(at + 1);
        }, 1500);
    }
    // Runs from `from` on. The steps before it are done and stay done.
    function runFrom(from) {
        stopTimers();
        setPhase('running');
        setEndedOnFailure(false);
        setCurrent(from);
        setSeconds(0);
        setStartedAt(new Date());
        tick.current = setInterval(function () { return setSeconds(function (s) { return s + 1; }); }, 1000);
        advance(from);
    }
    function runLive() {
        runFrom(0);
    }
    // Only the failed step and the ones after it run again. 'Stop' takes the place of the Buttons, so it gets focus.
    function tryStepAgain() {
        if (phase !== 'failed')
            return;
        triedAgain.current = true;
        runFrom(current);
        focusNext.current = function () { var _a; return (_a = stopButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The run ends on the failed step. 'Run Again' takes the place of the Buttons; in a real app, the message box.
    function stopHere() {
        if (phase !== 'failed')
            return;
        setEndedOnFailure(true);
        setPhase('stopped');
        focusNext.current = function () { var _a; return (_a = runAgainButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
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
            // 'Stop' had focus and is gone. Here 'Run Again' takes its place; in a real app, the message box.
            focusNext.current = function () { var _a; return (_a = runAgainButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    var working = phase === 'running' || phase === 'stopping';
    // What was done, under the list. Empty while the run goes on. A real app takes the count from the server's answer.
    var statusLine = phase === 'failed'
        ? "".concat(current, " of ").concat(plan.length, " steps are done. Nothing was changed.")
        : phase === 'stopped'
            ? current === 0
                ? 'Stopped. Nothing was changed.'
                : "Stopped after ".concat(current, " of ").concat(plan.length, " steps. The rest of the plan was not done. Nothing was changed.")
            : '';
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
                </Cluster>) : phase === 'failed' ? (
        // As in the case 'Run that stopped short': how long it waits, then 'Stop Here' and 'Try Step Again' as the primary Button.
        <Stack gap="small">
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then stops here.</Paragraph>
                  <Cluster gap="small">
                    <Button ref={stopHereButton} size="small" type="tertiary" state="enabled" label="Stop Here" onClickButton={stopHere}/>
                    <Button size="small" type="primary" state="enabled" label="Try Step Again" onClickButton={tryStepAgain}/>
                  </Cluster>
                </Stack>) : phase === 'stopped' ? (<Cluster>
                  <Button ref={runAgainButton} size="small" type="secondary" state="enabled" label="Run Again" onClickButton={runLive}/>
                </Cluster>) : undefined}>
            {phase === 'done' ? (
        // The run is over: the row is the reply, and Stop is gone. A real app moves focus to the message box.
        <Paragraph measure="none">{reply}</Paragraph>) : (
        // A real app wraps the running step in a polite live region, since StepList has none.
        // After a stop the steps stay, as the rule 'An agent that stops short says what it finished and what is left' says.
        <Stack gap="medium">
                {working && <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>}
                <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current, phase, endedOnFailure)}/>
                {/* What is done, as the case 'Run that stopped short' says. A polite live region, on the page before its text changes, so it is heard. */}
                <Paragraph role="status" measure="none">{statusLine}</Paragraph>
              </Stack>)}
          </Message>
        </Stack>
      </Stack>
    </Center>);
}
