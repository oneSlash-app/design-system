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
import { useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import { Center, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Ben Carter';
var firstThread = [
    { id: 'm1', from: 'Omar Haddad', at: new Date('2025-01-15T11:38:00Z'), text: 'Is the launch email going out today?' },
    { id: 'm2', from: me, at: new Date('2025-01-15T11:40:00Z'), text: 'Dana has the final copy. Dana, can you confirm?' },
];
export default function TypingAndStatusLine() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    var _b = useState(''), text = _b[0], setText = _b[1];
    function send() {
        // A real app sends the message to the server here and shows it at once.
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: new Date(), text: text.trim() }], false); });
        setText('');
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>}>
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>); })}
        </Stack>
        <Stack gap="small">
          {/* One person typing. Two: 'Dana and Omar are typing…'. Three or more: 'Dana and 2 others are typing…'.
            A real app removes the line a few seconds after the last keystroke. It is not a live region. */}
          <Paragraph size="caption" tone="secondary" measure="none">Dana is typing…</Paragraph>
          <Composer id="typing-and-status-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send}/>
        </Stack>
      </Stack>
    </Center>);
}
