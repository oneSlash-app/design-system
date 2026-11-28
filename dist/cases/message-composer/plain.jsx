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
var me = 'Dana Lee';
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
export default function MessageComposerPlain() {
    var _a = useState(firstThread), thread = _a[0], setThread = _a[1];
    // A real app keeps the draft per thread, so it is still there when the person comes back.
    var _b = useState(''), text = _b[0], setText = _b[1];
    // Enter sends and Shift+Enter adds a line. The Composer calls this only when there is text.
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
          {thread.map(function (m, i) { return (<Message key={m.id} aria-label={"".concat(m.from, ", ").concat(clock(m.at))} compact={followsOn(thread, i)} avatar={<UserImage userHandle={m.from}/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>}>
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>); })}
        </Stack>
        {/* On a touch screen, pass submitOnEnter={false} so Return adds a line. */}
        <Composer id="message-composer-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send}/>
      </Stack>
    </Center>);
}
