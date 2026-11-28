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
import { useEffect, useRef, useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import EmptyBox from '../../components/emptyBox';
import Tag from '../../components/tag';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
var agentName = 'Acme Agent';
// Things to ask, in the person's words.
var starters = [
    'Summarize the launch plan',
    'Draft the launch email',
    'List what is still open',
    'Check the pricing page for mistakes',
];
export default function ConversationStartersChips() {
    var _a = useState([]), thread = _a[0], setThread = _a[1];
    var _b = useState(''), text = _b[0], setText = _b[1];
    // Set when a starter fills the field; the effect below focuses it with the caret at the end.
    var _c = useState(0), filled = _c[0], setFilled = _c[1];
    var field = useRef(null);
    useEffect(function () {
        if (!filled || !field.current)
            return;
        var end = field.current.value.length;
        field.current.focus();
        field.current.setSelectionRange(end, end);
    }, [filled]);
    // Fills the field and does not send: the person can change it first.
    function fillWith(starter) {
        setText(starter);
        setFilled(function (n) { return n + 1; });
    }
    function send() {
        // A real app sends the message to the agent here and shows it at once.
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: new Date(), text: text.trim() }], false); });
        setText('');
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">{"Ask ".concat(agentName)}</Heading>
        {thread.length === 0 ? (<EmptyBox size="large" icon="MessageCircle" text="No messages yet" secondText={"Ask ".concat(agentName, " about the launch, or start with one of these.")} action={<Cluster gap="small">
                {starters.map(function (s) { return (<Tag key={s} variant="contained" size="small" label={s} toggle={false} onClick={function () { return fillWith(s); }}/>); })}
              </Cluster>}/>) : (
        // A real app gives the list that holds the rows role="log".
        <Stack gap="small">
            {thread.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>}>
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>); })}
          </Stack>)}
        <Composer ref={field} id="conversation-starters-chips-message" aria-label="Message" placeholder={"Message ".concat(agentName)} value={text} onChange={setText} onSubmit={send}/>
      </Stack>
    </Center>);
}
