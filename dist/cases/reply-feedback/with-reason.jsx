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
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import StepList from '../../components/stepList';
import { Center, Cluster, Stack } from '../../components/layout';
var agentName = 'Acme Agent';
var request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'What changed in the new plans?' };
var firstRepliedAt = new Date('2025-01-15T11:41:00Z');
// Each Regenerate writes the next version of the reply.
var replies = [
    'Pro goes from $12 to $15 a month. There is a new Team plan at $25 per seat, and the Free plan stays the same.',
    'Two things changed. Pro now costs $15 a month instead of $12, and the new Team plan costs $25 per seat.',
];
// Each step in plain words: what the agent is doing now, and what it did once the step is done.
var plan = [
    { doing: 'Reading the thread', done: 'Read the thread' },
    { doing: 'Writing a new reply', done: 'Wrote a new reply' },
];
// A real app sends the reason with the mark, for the team to read.
var reasons = ['Inaccurate', 'Off topic', 'Too long', 'Other'];
function stepsUpTo(current) {
    return plan.slice(0, current + 1).map(function (s, i) { return (i < current ? { label: s.done, status: 'done' } : { label: s.doing, status: 'running' }); });
}
function secondsLine(seconds) {
    return "Working for ".concat(seconds, " ").concat(seconds === 1 ? 'second' : 'seconds');
}
// The agent's marks, as the rule 'An agent says what it is' says. While a new reply is written there is
// no time to show: the old reply's time would be wrong for it.
function agentMeta(at) {
    return (<>
      <Tag variant="contained" size="small" label="Agent"/>
      {at && <TimeStamp createdAt={at} dateFormat="absolute" data="time"/>}
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>);
}
export default function ReplyFeedbackWithReason() {
    // Opens just after the person pressed thumbs down, so the picture in the docs shows the reasons.
    var _a = useState('down'), thumb = _a[0], setThumb = _a[1];
    var _b = useState(false), thanks = _b[0], setThanks = _b[1];
    // The reason row, open after thumbs down until a reason or Skip is picked.
    var _c = useState(true), asking = _c[0], setAsking = _c[1];
    var _d = useState(false), copied = _d[0], setCopied = _d[1];
    var _e = useState(0), version = _e[0], setVersion = _e[1];
    // Each version of the reply has its own time: a regenerated reply shows when it was written.
    var _f = useState(firstRepliedAt), repliedAt = _f[0], setRepliedAt = _f[1];
    var _g = useState('reply'), phase = _g[0], setPhase = _g[1];
    var _h = useState(0), current = _h[0], setCurrent = _h[1];
    var _j = useState(0), seconds = _j[0], setSeconds = _j[1];
    var _k = useState(false), stopped = _k[0], setStopped = _k[1];
    var thanksTimer = useRef();
    var copyTimer = useRef();
    var tick = useRef();
    var step = useRef();
    var cancel = useRef();
    var regenerateButton = useRef(null);
    var stopButton = useRef(null);
    var thumbsDownButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // The clipboard answers later; by then the example may be gone.
    var mounted = useRef(true);
    // On unmount it stops every timer and the run.
    useEffect(function () {
        mounted.current = true;
        return function () {
            mounted.current = false;
            clearTimeout(thanksTimer.current);
            clearTimeout(copyTimer.current);
            clearInterval(tick.current);
            clearTimeout(step.current);
            clearTimeout(cancel.current);
        };
    }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var reply = replies[version];
    function showThanks() {
        clearTimeout(thanksTimer.current);
        setThanks(true);
        thanksTimer.current = setTimeout(function () { return setThanks(false); }, 2000);
    }
    // Pressing a thumb marks it, pressing it again clears it, and the other thumb moves the mark.
    // Thumbs down asks what was wrong; the thanks waits for the answer.
    // A real app sends the mark to the server; the thanks is the only confirmation.
    function mark(next) {
        var value = thumb === next ? null : next;
        setThumb(value);
        setAsking(value === 'down');
        clearTimeout(thanksTimer.current);
        setThanks(false);
        if (value === 'up')
            showThanks();
    }
    // A reason or Skip closes the row. Focus was on a reason or Skip, so it goes back to thumbs down.
    function finish() {
        var _a;
        setAsking(false);
        showThanks();
        (_a = thumbsDownButton.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    function copy() {
        var _a;
        (_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText(reply).then(function () {
            if (!mounted.current)
                return;
            setCopied(true);
            clearTimeout(copyTimer.current);
            copyTimer.current = setTimeout(function () { return setCopied(false); }, 2000);
        }, function () { });
    }
    function endRun() {
        clearInterval(tick.current);
        clearTimeout(step.current);
        setPhase('reply');
        // 'Stop' is gone and the buttons are back, so focus returns to Regenerate.
        focusNext.current = function () { var _a; return (_a = regenerateButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // Stands in for the agent's run: one step every 1.5 seconds.
    function advance(at) {
        step.current = setTimeout(function () {
            if (at === plan.length - 1) {
                setVersion(function (v) { return (v + 1) % replies.length; });
                setRepliedAt(new Date());
                setThumb(null);
                endRun();
                return;
            }
            setCurrent(at + 1);
            advance(at + 1);
        }, 1500);
    }
    // The reply's row turns into the agent's progress row, as the case 'Agent at work' shows.
    function regenerate() {
        clearTimeout(thanksTimer.current);
        setThanks(false);
        setAsking(false);
        setStopped(false);
        setCurrent(0);
        setSeconds(0);
        setPhase('running');
        tick.current = setInterval(function () { return setSeconds(function (s) { return s + 1; }); }, 1000);
        advance(0);
        // Regenerate had focus and is gone; 'Stop' takes its place.
        focusNext.current = function () { var _a; return (_a = stopButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // Stop asks the server to end the run. The reply stays as it was.
    function stop() {
        if (phase !== 'running')
            return;
        clearTimeout(step.current);
        setPhase('stopping');
        // Stands in for the request to the server.
        cancel.current = setTimeout(function () {
            setStopped(true);
            endRun();
        }, 1200);
    }
    var working = phase !== 'reply';
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Pricing</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={request.from} avatar={<UserImage userHandle={request.from} decorative/>} name={request.from} meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time"/>}>
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot} decorative/>} name={agentName} meta={agentMeta(working ? undefined : repliedAt)} footer={working ? (
        // The only Stop, on the row for the whole run. It shows loading while the run is stopping.
        <Cluster>
                  <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop}/>
                </Cluster>) : (
        // One reply is on screen, so 'reply' is enough in the names. With several, each name says which reply.
        <Stack gap="small">
                  <Cluster gap="small">
                    <Tooltip title="Mark as helpful">
                      <IconButton color="iconOnly" state={thumb === 'up' ? 'selected' : 'enabled'} size="small" iconName="ThumbsUp" ariaLabel="Mark reply as helpful" aria-pressed={thumb === 'up'} onClick={function () { return mark('up'); }}/>
                    </Tooltip>
                    <Tooltip title="Mark as not helpful">
                      <IconButton ref={thumbsDownButton} color="iconOnly" state={thumb === 'down' ? 'selected' : 'enabled'} size="small" iconName="ThumbsDown" ariaLabel="Mark reply as not helpful" aria-pressed={thumb === 'down'} onClick={function () { return mark('down'); }}/>
                    </Tooltip>
                    <Tooltip title={copied ? 'Copied' : 'Copy'}>
                      <IconButton color="iconOnly" state="enabled" size="small" iconName={copied ? 'Check' : 'Copy'} ariaLabel={copied ? 'Copied' : 'Copy reply'} onClick={copy}/>
                    </Tooltip>
                    {/* Only on the latest reply. */}
                    <Tooltip title="Regenerate">
                      <IconButton ref={regenerateButton} color="iconOnly" state="enabled" size="small" iconName="RefreshCw" ariaLabel="Regenerate reply" onClick={regenerate}/>
                    </Tooltip>
                    {/* A real app wraps the thanks in a polite live region. */}
                    {thanks && <Paragraph size="caption" tone="secondary" measure="none">Thanks. This helps the agent improve.</Paragraph>}
                  </Cluster>
                  {asking && (<Cluster gap="small">
                      <Paragraph size="caption" tone="secondary" measure="none">What was wrong?</Paragraph>
                      {/* Each reason is an answer, not a filter, so it is not a toggle. A Cluster cannot be named:
                    a real app groups the reasons under the question, named 'What was wrong?'. */}
                      {reasons.map(function (r) { return (<Tag key={r} variant="contained" size="small" toggle={false} label={r} onClick={finish}/>); })}
                      <Button size="small" type="tertiary" state="enabled" label="Skip" onClickButton={finish}/>
                    </Cluster>)}
                </Stack>)}>
            {working ? (
        // A real app wraps this part in a polite live region, since StepList has none.
        <Stack gap="medium">
                <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>
                <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current)}/>
              </Stack>) : (<Stack gap="small">
                <Paragraph measure="none">{reply}</Paragraph>
                {stopped && <Paragraph size="caption" tone="secondary" measure="none">Stopped. Nothing was changed.</Paragraph>}
              </Stack>)}
          </Message>
        </Stack>
      </Stack>
    </Center>);
}
