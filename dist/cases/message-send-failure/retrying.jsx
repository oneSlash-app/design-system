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
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Alert from '../../components/alert';
import Button from '../../components/button';
import Composer from '../../components/composer';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
// Opens offline, with Dana's last message waiting to go.
var firstThread = [
    { id: 'm1', from: 'Ben Carter', at: new Date('2026-11-16T14:31:00'), text: 'The pricing page is ready for a last look.', state: 'sent' },
    { id: 'm2', from: 'Omar Reyes', at: new Date('2026-11-16T14:35:00'), text: 'I fixed the plan table on phones.', state: 'sent' },
    { id: 'm3', from: me, at: new Date('2026-11-16T14:40:00'), text: 'Can you check the plan table on a phone before 4:00 PM?', state: 'waiting' },
];
// Names a message by its first words, for the Buttons under it.
var firstWords = function (text) { return (text.length > 32 ? "".concat(text.slice(0, 32).trimEnd(), "\u2026") : text); };
export default function MessageSendFailureRetrying() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    var _b = useState(false), online = _b[0], setOnline = _b[1];
    var _c = useState(''), text = _c[0], setText = _c[1];
    // Said once, in the polite status line, when the waiting messages have gone.
    var _d = useState(''), status = _d[0], setStatus = _d[1];
    var timer = useRef();
    var composer = useRef(null);
    // Each new message gets its own id, so no two rows share one after a discard.
    var nextId = useRef(firstThread.length + 1);
    // The thread as last drawn, for the request that ends later.
    var latest = useRef(thread);
    latest.current = thread;
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // The Composer keeps working while a message waits. Offline, a new message waits in the thread too.
    function send() {
        var id = "m".concat(nextId.current++);
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: id, from: me, at: new Date(), text: text.trim(), state: online ? 'sent' : 'waiting' }], false); });
        setText('');
    }
    // Sends at once. Here the connection is back, so every waiting message goes with it.
    function sendNow(id) {
        if (thread.some(function (m) { return m.state === 'sending'; }))
            return;
        setThread(function (rows) { return rows.map(function (m) { return (m.id === id ? __assign(__assign({}, m), { state: 'sending' }) : m); }); });
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            var waiting = latest.current.filter(function (m) { return m.state !== 'sent'; }).length;
            setThread(function (rows) { return rows.map(function (m) { return (__assign(__assign({}, m), { state: 'sent' })); }); });
            setOnline(true);
            setStatus("Back online. ".concat(waiting, " ").concat(waiting === 1 ? 'message' : 'messages', " sent."));
            // The line and its Buttons are gone, so focus goes to the message box.
            focusNext.current = function () { var _a; return (_a = composer.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    // Takes the message out of the thread. It was never sent, so no one else saw it.
    function discard(id) {
        setThread(function (rows) { return rows.filter(function (m) { return m.id !== id; }); });
        focusNext.current = function () { var _a; return (_a = composer.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m) {
            var notSent = m.state !== 'sent';
            return (<Message key={m.id} aria-label={notSent ? "".concat(m.from, ", not sent yet") : m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>} footer={notSent ? (<Stack gap="small">
                      <Paragraph size="body2" tone="secondary" measure="none">Not sent yet. Trying again.</Paragraph>
                      <Cluster gap="small">
                        <Button size="small" type="secondary" state="enabled" label="Send Now" aria-label={"Send now: ".concat(firstWords(m.text))} loading={m.state === 'sending'} onClickButton={function () { return sendNow(m.id); }}/>
                        <Button size="small" type="tertiary" state={m.state === 'sending' ? 'disabled' : 'enabled'} label="Discard" aria-label={"Discard: ".concat(firstWords(m.text))} onClickButton={function () { return discard(m.id); }}/>
                      </Cluster>
                    </Stack>) : undefined}>
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>);
        })}
        </Stack>
        <Stack gap="small">
          {!online && <Alert type="warning" variant="inline" message="You are offline. Messages send when you are back." autoDismiss={false}/>}
          {/* On the page from the start, so it is heard once when the messages go. */}
          <Paragraph role="status" size="body2" tone="secondary" measure="none">{status}</Paragraph>
          <Composer ref={composer} id="message-send-failure-retrying-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send}/>
        </Stack>
      </Stack>
    </Center>);
}
