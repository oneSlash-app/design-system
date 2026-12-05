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
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import FileChip from '../../components/fileChip';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import StepList from '../../components/stepList';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
var agentName = 'Acme Agent';
var sampleFile = { name: 'Launch email.pdf', kind: 'PDF', size: '240 KB' };
var firstThread = [
    { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The launch email is ready for review.' },
    { id: 'm2', from: 'Omar Reyes', at: new Date('2025-01-15T11:42:00Z'), text: 'I will read it after lunch.' },
];
var FIVE_MINUTES = 5 * 60 * 1000;
// A follow-on row: the same sender as the row above, less than 5 minutes later and on the same day.
function followsOn(rows, i) {
    var prev = rows[i - 1];
    return (!!prev &&
        prev.from === rows[i].from &&
        rows[i].at.getTime() - prev.at.getTime() < FIVE_MINUTES &&
        rows[i].at.toDateString() === prev.at.toDateString());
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
export default function MessageComposerWithTools() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    // A real app keeps the draft per thread, so it is still there when the person comes back.
    var _b = useState(''), text = _b[0], setText = _b[1];
    var _c = useState(null), file = _c[0], setFile = _c[1];
    var _d = useState(false), mentionAgent = _d[0], setMentionAgent = _d[1];
    // The agent's run while it works: the id of its row in the thread, and whether a stop has been asked for.
    var _e = useState(null), run = _e[0], setRun = _e[1];
    var _f = useState(0), seconds = _f[0], setSeconds = _f[1];
    var runTimer = useRef();
    var cancel = useRef();
    var tick = useRef();
    var field = useRef(null);
    // On unmount it stops the agent's run, its clock and the cancel request.
    useEffect(function () { return function () {
        clearTimeout(runTimer.current);
        clearTimeout(cancel.current);
        clearInterval(tick.current);
    }; }, []);
    // The run is over: its own row, in the same place and with the same time, now holds the reply, or the steps and a note.
    function endRun(rowId, text, stopped) {
        if (stopped === void 0) { stopped = false; }
        clearTimeout(runTimer.current);
        clearInterval(tick.current);
        setRun(null);
        setThread(function (rows) { return rows.map(function (m) { return (m.id === rowId ? __assign(__assign({}, m), { text: text, progress: false, stopped: stopped }) : m); }); });
    }
    function addRow(row) {
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [__assign(__assign({}, row), { id: "m".concat(rows.length + 1) })], false); });
    }
    // A real app opens the file picker here; this one attaches a sample file.
    function attach() {
        setFile(sampleFile);
    }
    function removeFile() {
        var _a;
        setFile(null);
        (_a = field.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    // Enter sends and Shift+Enter adds a line. The Composer calls this only when there is something to send.
    function send() {
        // A real app sends the message to the server here and shows it at once.
        addRow({ from: me, at: new Date(), text: text.trim(), file: file !== null && file !== void 0 ? file : undefined });
        setText('');
        setFile(null);
        // One run at a time: a real app queues a second call to the agent.
        if (!mentionAgent || run)
            return;
        // The run gets one row, added now where the reply will appear. Messages sent during the run go below it.
        var startedAt = new Date();
        var rowId = "run-".concat(startedAt.getTime());
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: rowId, from: agentName, agent: true, at: startedAt, text: '', progress: true }], false); });
        setRun({ rowId: rowId, stopping: false });
        setSeconds(0);
        tick.current = setInterval(function () { return setSeconds(function (s) { return s + 1; }); }, 1000);
        // Stands in for the agent's run.
        runTimer.current = setTimeout(function () {
            endRun(rowId, 'The email reads well. The pricing link in the second paragraph points to last year\'s page.');
        }, 3000);
    }
    // Stop asks the server to end the run, and shows loading until it has. Only then does the row say it
    // stopped: it keeps its steps, the one not done is cancelled, and a line says what was done.
    // Stop is gone, so focus goes to the message box.
    function stop() {
        if (!run || run.stopping)
            return;
        clearTimeout(runTimer.current);
        setRun(__assign(__assign({}, run), { stopping: true }));
        // Stands in for the request to the server.
        cancel.current = setTimeout(function () {
            var _a;
            endRun(run.rowId, 'Stopped after 1 of 2 steps. Nothing was changed.', true);
            (_a = field.current) === null || _a === void 0 ? void 0 : _a.focus();
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m, i) {
            return m.progress && (run === null || run === void 0 ? void 0 : run.rowId) === m.id ? (
            // While the agent works, its row shows where the reply will appear: the seconds so far,
            // the steps, and the only Stop. The case 'Agent at work' has the full pattern.
            <Message key={m.id} aria-label={"".concat(m.from, ", agent")} avatar={<UserImage userHandle={m.from} icon={Bot} decorative/>} name={m.from} meta={agentMeta(m.at)} footer={
                // It shows loading while the run is stopping.
                <Cluster>
                    <Button size="small" type="secondary" state="enabled" label="Stop" loading={run.stopping} onClickButton={stop}/>
                  </Cluster>}>
                {/* A real app wraps this part in a polite live region, since StepList has none. */}
                <Stack gap="medium">
                  <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>
                  <StepList aria-label="Acme Agent's steps" steps={[
                    { label: 'Read the thread', status: 'done' },
                    { label: 'Checking the links in the email', status: 'running' },
                ]}/>
                </Stack>
              </Message>) : (<Message key={m.id} aria-label={m.agent ? "".concat(m.from, ", agent") : m.from} compact={followsOn(thread, i)} avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} decorative/> : <UserImage userHandle={m.from} decorative/>} name={m.from} meta={m.agent ? agentMeta(m.at) : <TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>} 
            // A sent file opens when its chip is pressed. A real app links to the stored file.
            footer={m.file ? <FileChip name={m.file.name} kind={m.file.kind} meta={m.file.size} href="/files/launch-email.pdf" openInNewTab/> : undefined}>
                {m.stopped ? (
                // As in the case 'Agent at work': the steps stay, with the one not done cancelled.
                <Stack gap="medium">
                    <StepList aria-label="Acme Agent's steps" steps={[
                        { label: 'Read the thread', status: 'done' },
                        { label: 'Checking the links in the email', status: 'cancelled' },
                    ]}/>
                    <Paragraph measure="none">{m.text}</Paragraph>
                  </Stack>) : (m.text && <Paragraph measure="none">{m.text}</Paragraph>)}
              </Message>);
        })}
        </Stack>
        {/* On a touch screen, pass submitOnEnter={false} so Return adds a line. */}
        <Composer ref={field} id="message-composer-tools-message" aria-label="Message" 
    // The placeholder says who will read the message.
    placeholder={mentionAgent ? "Message ".concat(agentName) : 'Message the team'} value={text} onChange={setText} onSubmit={send} canSubmit={text.trim() !== '' || file !== null} 
    // The Composer keeps Send while the agent works, so a message to people still goes. Stop is on the agent's row.
    above={file ? <FileChip name={file.name} kind={file.kind} meta={file.size} onRemove={removeFile}/> : undefined} tools={<>
              <Tooltip title="Attach files">
                <IconButton color="iconOnly" state="enabled" size="small" iconName="Paperclip" ariaLabel="Attach files" onClick={attach}/>
              </Tooltip>
              <Tooltip title="Mention the agent">
                <IconButton color="iconOnly" state={mentionAgent ? 'selected' : 'enabled'} size="small" icon={Bot} ariaLabel="Mention the agent" aria-pressed={mentionAgent} onClick={function () { return setMentionAgent(function (on) { return !on; }); }}/>
              </Tooltip>
            </>}/>
      </Stack>
    </Center>);
}
