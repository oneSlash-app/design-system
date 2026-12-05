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
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Accordion from '../../components/accordion';
import CodeBlock from '../../components/codeBlock';
import StepList from '../../components/stepList';
import { Center, Cluster, Stack } from '../../components/layout';
var agentName = 'Acme Agent';
var request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you check that every link on the pricing page works?' };
var runStartedAt = new Date('2026-11-16T14:31:00Z');
// The steps stay in plain words. The first one only read inside the workspace, so it has no tool call row.
var plan = [
    { doing: 'Reading the pricing page', done: 'Read the pricing page' },
    { doing: 'Looking for known problems', done: 'Looked for known problems' },
    { doing: 'Checking every link on the page', done: 'Checked every link on the page' },
];
// A real app reads the calls from the server, with every secret already left out.
var issuesCall = {
    id: 'issues',
    title: 'Search issues in the code host',
    tool: 'issues.search',
    state: 'done',
    summary: 'Done. 2 open issues found.',
    input: '{\n  "repository": "acme/site",\n  "query": "pricing page",\n  "state": "open"\n}',
    result: '[\n  { "number": 212, "title": "Business price is out of date" },\n  { "number": 198, "title": "Plan table wraps on a phone" }\n]',
};
var visitsCall = {
    id: 'visits',
    title: 'Read page visits from the analytics app',
    tool: 'analytics.page_visits',
    state: 'failed',
    summary: 'Failed. The analytics app did not answer in time.',
    reason: 'The analytics app did not answer in 30 seconds. The run went on without the visits.',
    // The key is never shown, not even in part.
    input: '{\n  "page": "/pricing",\n  "days": 30,\n  "api_key": "(hidden)"\n}',
    result: 'Error 504: the request timed out after 30 seconds.',
};
var linksInput = '{\n  "page": "/pricing",\n  "follow_redirects": true\n}';
var linksResult = '{\n  "checked": 14,\n  "working": 14,\n  "broken": []\n}';
function linksCall(phase) {
    var call = { id: 'links', title: 'Check the links on the web', tool: 'links.check', input: linksInput };
    if (phase === 'done')
        return __assign(__assign({}, call), { state: 'done', summary: 'Done. All 14 links work.', result: linksResult });
    if (phase === 'stopped')
        return __assign(__assign({}, call), { state: 'cancelled', summary: 'Cancelled. The run was stopped.' });
    return __assign(__assign({}, call), { state: 'running', summary: 'Running' });
}
var reply = 'All 14 links on the pricing page work. Two open issues name the page, and one says the Business price is out of date. I could not read how many people visit the page, since the analytics app did not answer.';
function secondsLine(seconds) {
    return "Working for ".concat(seconds, " ").concat(seconds === 1 ? 'second' : 'seconds');
}
function stepsFor(phase) {
    return plan.map(function (s, i) {
        if (i < plan.length - 1)
            return { label: s.done, status: 'done' };
        if (phase === 'stopped')
            return { label: s.doing, status: 'cancelled' };
        return { label: s.doing, status: 'running' };
    });
}
// What a call's row opens to: the input, then the result. A failed call says why first.
function callDetail(call) {
    return (<Stack gap="medium">
      {call.reason && <Paragraph size="body2" measure="none">{call.reason}</Paragraph>}
      <CodeBlock id={"agent-tool-call-".concat(call.id, "-input")} label={"Input to ".concat(call.tool)} language="JSON" code={call.input}/>
      {call.result ? (<CodeBlock id={"agent-tool-call-".concat(call.id, "-result")} label={"Result from ".concat(call.tool)} code={call.result} maxRows={8}/>) : (<Paragraph size="body2" tone="secondary" measure="none">
          {call.state === 'cancelled' ? 'No result. The run was stopped before the tool answered.' : 'No result yet.'}
        </Paragraph>)}
    </Stack>);
}
export default function AgentToolCallRows() {
    // Opens on a still of a run in progress, 12 seconds in, so the picture in the docs does not move.
    // 'Run Again' runs it live: the seconds tick and the last call finishes.
    var _a = useState('running'), phase = _a[0], setPhase = _a[1];
    var _b = useState(12), seconds = _b[0], setSeconds = _b[1];
    var _c = useState(runStartedAt), startedAt = _c[0], setStartedAt = _c[1];
    var tick = useRef();
    var finish = useRef();
    var cancel = useRef();
    var stopButton = useRef(null);
    var runAgainButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops the run, its clock and the stop request.
    useEffect(function () { return function () {
        clearInterval(tick.current);
        clearTimeout(finish.current);
        clearTimeout(cancel.current);
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // 'Stop' goes away when the run ends. Focus follows only when it was on 'Stop', so a person reading a call keeps their place.
    // Here 'Run Again' takes it; in a real app, the message box.
    function endRun(next) {
        var _a;
        clearInterval(tick.current);
        if ((_a = stopButton.current) === null || _a === void 0 ? void 0 : _a.matches(':focus'))
            focusNext.current = function () { var _a; return (_a = runAgainButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        setPhase(next);
    }
    // Stands in for the agent's run: the last call answers after 3 seconds.
    function runLive() {
        clearInterval(tick.current);
        clearTimeout(finish.current);
        setPhase('running');
        setSeconds(0);
        setStartedAt(new Date());
        tick.current = setInterval(function () { return setSeconds(function (s) { return s + 1; }); }, 1000);
        finish.current = setTimeout(function () { return endRun('done'); }, 3000);
        // 'Run Again' had focus and is gone: 'Stop' takes its place.
        focusNext.current = function () { var _a; return (_a = stopButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // Stop asks the server to end the run. The row says it stopped only once the run has ended.
    function stop() {
        if (phase !== 'running')
            return;
        clearTimeout(finish.current);
        setPhase('stopping');
        // Stands in for the request to the server.
        cancel.current = setTimeout(function () { return endRun('stopped'); }, 1200);
    }
    var working = phase === 'running' || phase === 'stopping';
    var calls = [issuesCall, visitsCall, linksCall(phase)];
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={request.from} avatar={<UserImage userHandle={request.from} decorative/>} name={request.from} meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" hourCycle="12"/>}>
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot} decorative/>} name={agentName} meta={<>
                <Tag variant="contained" size="small" label="Agent"/>
                <TimeStamp createdAt={startedAt} dateFormat="absolute" data="time" hourCycle="12"/>
                <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
              </>} footer={working ? (
        // The only Stop, on the row for the whole run. No call has its own.
        <Cluster>
                  <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop}/>
                </Cluster>) : (
        // Only in this example, so the run can be seen live.
        <Cluster>
                  <Button ref={runAgainButton} size="small" type="secondary" state="enabled" label="Run Again" onClickButton={runLive}/>
                </Cluster>)}>
            <Stack gap="large">
              {phase === 'done' ? (
        // The run is over: the row is the reply. It says what the failed call left out.
        <Paragraph measure="none">{reply}</Paragraph>) : (
        // The steps of the case 'Agent at work', unchanged. A real app wraps the running step in a polite live region.
        <Stack gap="medium">
                  {working && <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>}
                  <StepList aria-label="Acme Agent's steps" steps={stepsFor(phase)}/>
                  <Paragraph role="status" measure="none">
                    {phase === 'stopped' ? 'Stopped after 2 of 3 steps. Nothing was changed.' : ''}
                  </Paragraph>
                </Stack>)}
              {/* The calls that left the workspace or failed, in the order they ran. They stay under the reply. */}
              <Stack gap="small">
                <Heading level={2} size="subtitle2">Tool calls</Heading>
                <Accordion id="agent-tool-call-calls" headingLevel={3} items={calls.map(function (call) { return ({
            id: call.id,
            title: call.title,
            secondTitle: call.summary,
            content: callDetail(call),
        }); })}/>
              </Stack>
            </Stack>
          </Message>
        </Stack>
      </Stack>
    </Center>);
}
