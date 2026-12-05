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
var request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you add the Business plan to the pricing page and open a pull request?' };
var runStartedAt = new Date('2026-11-16T14:31:00Z');
var plan = [
    'Read the pricing page',
    'Add the Business plan to plans.json',
    'Update the plan table',
    'Open a pull request',
];
// The step that fails the first time, and why. A real app takes both from the server's answer.
var failingStep = 2;
var failReason = 'Could not save planTable.tsx. Another change was saving it at the same time.';
var reply = 'The Business plan is on the pricing page, and the pull request is open for review.';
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
// `live` is for tests only: the run starts at step 1 and fails at step 3, so focus can be seen to move when it stops.
export default function AgentRunFailureStepFailed(_a) {
    var _b = _a === void 0 ? {} : _a, _c = _b.live, live = _c === void 0 ? false : _c;
    // Opens on a still of the failed run, so the picture in the docs does not move.
    var _d = useState(live ? 'running' : 'failed'), phase = _d[0], setPhase = _d[1];
    var _e = useState(live ? 0 : failingStep), current = _e[0], setCurrent = _e[1];
    var _f = useState(0), seconds = _f[0], setSeconds = _f[1];
    var _g = useState(runStartedAt), startedAt = _g[0], setStartedAt = _g[1];
    var tick = useRef();
    var step = useRef();
    var cancel = useRef();
    var firstButton = useRef(null);
    var stopButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // The failing step fails once. 'Try Step Again' then works.
    var failed = useRef(!live);
    // Whether the run ended on the failed step ('Stop Here') or was stopped while a step ran ('Stop').
    var _h = useState(false), endedOnFailure = _h[0], setEndedOnFailure = _h[1];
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
            if (at === failingStep && !failed.current) {
                failed.current = true;
                stopTimers();
                setPhase('failed');
                // 'Stop' had focus and is gone, so focus goes to the row's first Button.
                focusNext.current = function () { var _a; return (_a = firstButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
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
        setCurrent(from);
        setSeconds(0);
        setStartedAt(new Date());
        tick.current = setInterval(function () { return setSeconds(function (s) { return s + 1; }); }, 1000);
        advance(from);
    }
    useEffect(function () {
        // Runs once, on mount.
        if (live)
            runFrom(0);
    }, []);
    // Only the failed step and the ones after it run again. 'Stop' takes the place of the Buttons, so it gets focus.
    function tryStepAgain() {
        if (phase !== 'failed')
            return;
        runFrom(current);
        focusNext.current = function () { var _a; return (_a = stopButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The run ends where it is. The Buttons go and nothing takes their place: a real app moves focus to the message box.
    function stopHere() {
        if (phase !== 'failed')
            return;
        setEndedOnFailure(true);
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
            if (phase === 'failed')
                return { label: label, status: 'failed', detail: failReason };
            if (phase === 'stopped')
                return { label: label, status: endedOnFailure ? 'failed' : 'cancelled' };
            return { label: label, status: 'running' };
        }
        return { label: label, status: phase === 'stopped' ? 'cancelled' : 'waiting' };
    });
    // A real app takes the count, and what changed, from the server's answer.
    var doneLine = "".concat(current, " of ").concat(plan.length, " steps are done.");
    var changedLine = current === 0 ? 'Nothing was changed.' : "No files were changed after step ".concat(current, ".");
    var leftLine = current === plan.length - 1 ? "Step ".concat(plan.length, " was not done.") : "Steps ".concat(current + 1, " to ").concat(plan.length, " were not done.");
    var statusLine = phase === 'failed'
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
                </Cluster>) : phase === 'failed' ? (<Stack gap="small">
                  {/* The product sets the waiting time and counts it down. When it is up, the steps left are cancelled. */}
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then stops here.</Paragraph>
                  <Cluster gap="small">
                    <Button ref={firstButton} size="small" type="tertiary" state="enabled" label="Stop Here" onClickButton={stopHere}/>
                    <Button size="small" type="primary" state="enabled" label="Try Step Again" onClickButton={tryStepAgain}/>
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
