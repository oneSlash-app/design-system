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
import EmptyBox from '../../components/emptyBox';
import { Center, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
export default function ConversationStartersNone() {
    var _a = useState([]), thread = _a[0], setThread = _a[1];
    var _b = useState(''), text = _b[0], setText = _b[1];
    function send() {
        // A real app sends the message to the server here and shows it at once.
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: new Date(), text: text.trim() }], false); });
        setText('');
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {thread.length === 0 ? (
        // A thread between people: no starters, and secondText says what to do.
        <EmptyBox size="large" icon="MessageCircle" text="No messages yet" secondText="Send the first message to the team in Launch plan."/>) : (
        // A real app gives the list that holds the rows role="log".
        <Stack gap="small">
            {thread.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>}>
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>); })}
          </Stack>)}
        <Composer id="conversation-starters-none-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send}/>
      </Stack>
    </Center>);
}
