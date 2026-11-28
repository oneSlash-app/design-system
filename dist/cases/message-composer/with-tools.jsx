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
import { Center, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
var agentName = 'Acme Agent';
var sampleFile = { name: 'Launch email.pdf', kind: 'PDF', size: '240 KB' };
var firstThread = [
    { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The launch email is ready for review.' },
    { id: 'm2', from: 'Omar Haddad', at: new Date('2025-01-15T11:42:00Z'), text: 'I will read it after lunch.' },
];
var FIVE_MINUTES = 5 * 60 * 1000;
// A follow-on row: the same sender as the row above, less than 5 minutes later.
function followsOn(rows, i) {
    var prev = rows[i - 1];
    return !!prev && prev.from === rows[i].from && rows[i].at.getTime() - prev.at.getTime() < FIVE_MINUTES;
}
// The time as TimeStamp shows it, for the row's aria-label.
function clock(at) {
    return "".concat(String(at.getHours()).padStart(2, '0'), ":").concat(String(at.getMinutes()).padStart(2, '0'));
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
    var _e = useState(null), runStarted = _e[0], setRunStarted = _e[1];
    var run = useRef();
    var field = useRef(null);
    // On unmount it stops the agent's run.
    useEffect(function () { return function () { return clearTimeout(run.current); }; }, []);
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
        if (!mentionAgent)
            return;
        setRunStarted(new Date());
        // Stands in for the agent's run.
        run.current = setTimeout(function () {
            setRunStarted(null);
            addRow({ from: agentName, agent: true, at: new Date(), text: 'The email reads well. The pricing link in the second paragraph points to last year\'s page.' });
        }, 3000);
    }
    // The run ends here, so the note that it stopped is true when it shows.
    function stop() {
        clearTimeout(run.current);
        setRunStarted(null);
        addRow({ from: agentName, agent: true, at: new Date(), text: 'Stopped.' });
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m, i) { return (<Message key={m.id} aria-label={"".concat(m.from).concat(m.agent ? ', agent' : '', ", ").concat(clock(m.at))} compact={followsOn(thread, i)} avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot}/> : <UserImage userHandle={m.from}/>} name={m.from} meta={m.agent ? agentMeta(m.at) : <TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>} footer={m.file ? <FileChip name={m.file.name} kind={m.file.kind} meta={m.file.size}/> : undefined}>
              {m.text && <Paragraph measure="none">{m.text}</Paragraph>}
            </Message>); })}
          {runStarted && (
        // While the agent works, its row shows where the reply will appear, with a Stop button.
        <Message aria-label={"".concat(agentName, ", agent, working")} avatar={<UserImage userHandle={agentName} icon={Bot}/>} name={agentName} meta={agentMeta(runStarted)} footer={<Button size="small" type="secondary" state="enabled" label="Stop" onClickButton={stop}/>}>
              <Paragraph tone="secondary" measure="none">Reading the email</Paragraph>
            </Message>)}
        </Stack>
        {/* On a touch screen, pass submitOnEnter={false} so Return adds a line. */}
        <Composer ref={field} id="message-composer-tools-message" aria-label="Message" 
    // The placeholder says who will read the message.
    placeholder={mentionAgent ? "Message ".concat(agentName) : 'Message the team'} value={text} onChange={setText} onSubmit={send} canSubmit={text.trim() !== '' || file !== null} 
    // While the agent works, send becomes Stop and Enter does not send.
    sending={runStarted !== null} onStop={runStarted ? stop : undefined} above={file ? <FileChip name={file.name} kind={file.kind} meta={file.size} onRemove={removeFile}/> : undefined} tools={<>
              <Tooltip title="Attach Files">
                <IconButton color="iconOnly" state="enabled" size="small" iconName="Paperclip" ariaLabel="Attach Files" onClick={attach}/>
              </Tooltip>
              <Tooltip title="Mention the Agent">
                <IconButton color="iconOnly" state={mentionAgent ? 'selected' : 'enabled'} size="small" icon={Bot} ariaLabel="Mention the Agent" aria-pressed={mentionAgent} onClick={function () { return setMentionAgent(function (on) { return !on; }); }}/>
              </Tooltip>
            </>}/>
      </Stack>
    </Center>);
}
