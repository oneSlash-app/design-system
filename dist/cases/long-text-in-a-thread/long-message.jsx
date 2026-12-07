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
var _a;
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Markdown from '../../components/markdown';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
var FENCE = '```';
var thread = [
    {
        id: 'm1',
        from: 'Ben Carter',
        at: '2026-11-16T14:31:00Z',
        // 24 lines. Line 15 opens a code block.
        text: [
            'Notes from the budget meeting with finance:',
            '',
            '- Every team sends its numbers by Monday.',
            '- Travel counts toward the team budget this year.',
            '- Software over 5,000 dollars a year needs a note.',
            '- Design is at 62 percent of its plan.',
            '- Product is at 71 percent.',
            '- Support will go over by about 4 percent.',
            '- Sales sends its numbers on Friday.',
            '- Finance is at 88 percent.',
            '- The review is on Monday at 3:00 PM.',
            '- People can join by video.',
            '',
            'Finance works out the last two columns like this:',
            FENCE,
            'percent_of_plan = spent / planned * 100',
            'left = planned - spent',
            FENCE,
            '',
            'Next steps:',
            '',
            '- Ben reads every note before the review.',
            '- Dana adds a chart that compares the two quarters.',
            '- Omar adds the conference trip to the design numbers.',
        ].join('\n'),
    },
    { id: 'm2', from: 'Dana Lee', at: '2026-11-16T14:36:00Z', text: 'Acme Agent, list every team against its plan, and what is still open before the review.' },
    {
        id: 'm3',
        from: 'Acme Agent',
        agent: true,
        at: '2026-11-16T14:37:00Z',
        // 20 lines, and never cut: it is the agent's newest reply, the answer the person is waiting for.
        text: [
            'Here is every team against its plan:',
            '',
            '- Design: 62 percent',
            '- Product: 71 percent',
            '- Support: 104 percent',
            '- Sales: 79 percent',
            '- Finance: 88 percent',
            '',
            'Still open before the review:',
            '',
            '1. Support has not said why it is over its plan.',
            '2. Sales has no note for its new software.',
            '3. Design has not added the conference trip.',
            '4. Nobody has checked the travel numbers since July.',
            '5. The chart that compares the two quarters is missing.',
            '6. Legal has not sent any numbers.',
            '',
            'Support is the only team over its plan. Its two hires in October explain most of it.',
            '',
            'I read the numbers from the budget sheet as it was at 2:36 PM.',
        ].join('\n'),
    },
];
var MAX_LINES = 15;
// The first 15 lines of a message that runs past 15, or null for a message that is shown whole.
function firstLines(text) {
    var lines = text.split('\n');
    if (lines.length <= MAX_LINES)
        return null;
    var kept = lines.slice(0, MAX_LINES);
    // The cut never falls inside the first line of a code block: when line 15 opens a block, the cut moves to before it.
    var open = kept.filter(function (line) { return line.startsWith(FENCE); }).length % 2 === 1;
    if (open && kept[kept.length - 1].startsWith(FENCE))
        kept.pop();
    return kept.join('\n').trimEnd();
}
// The start of a message, cut at a word, for the name of its Button.
var firstWords = function (text) {
    var line = text.split('\n')[0];
    return line.length > 32 ? "".concat(line.slice(0, 32).replace(/\s+\S*$/, ''), "\u2026") : line;
};
// The agent's newest reply is never cut. An older reply from the agent is cut like any other message.
var newestFromAgent = (_a = __spreadArray([], thread, true).reverse().find(function (m) { return m.agent; })) === null || _a === void 0 ? void 0 : _a.id;
export default function LongTextInAThreadLongMessage() {
    // The long messages that are open. They start cut.
    var _a = useState([]), opened = _a[0], setOpened = _a[1];
    var rows = useRef({});
    // The message that 'Show Less' has just put back.
    var closed = useRef(null);
    // After 'Show Less' the message is short again and its top may be above the window. This brings the top back
    // into view. It does nothing when the whole message is already in view.
    useEffect(function () {
        var _a;
        if (!closed.current)
            return;
        (_a = rows.current[closed.current]) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: 'nearest' });
        closed.current = null;
    });
    function toggle(id) {
        var open = opened.includes(id);
        if (open)
            closed.current = id;
        setOpened(function (ids) { return (open ? ids.filter(function (x) { return x !== id; }) : __spreadArray(__spreadArray([], ids, true), [id], false)); });
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Budget review</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map(function (m) {
            var preview = m.id === newestFromAgent ? null : firstLines(m.text);
            var open = opened.includes(m.id);
            return (<Message key={m.id} ref={function (el) {
                    rows.current[m.id] = el;
                }} aria-label={m.agent ? "".concat(m.from, ", agent") : m.from} avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} decorative/> : <UserImage userHandle={m.from} decorative/>} name={m.from} meta={<>
                    {m.agent && <Tag variant="contained" size="small" label="Agent"/>}
                    <TimeStamp createdAt={m.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC"/>
                    {m.agent && <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>}
                  </>}>
                <Stack gap="small">
                  <Markdown id={"long-text-in-a-thread-".concat(m.id)} text={preview !== null && !open ? preview : m.text}/>
                  {preview !== null && (<Cluster>
                      {/* One Button for both ways, so focus stays on it. Its name says which message it opens. */}
                      <Button size="small" type="textOnly" state="enabled" label={open ? 'Show Less' : 'Show More'} aria-label={"".concat(open ? 'Show less' : 'Show more', ": ").concat(firstWords(m.text))} aria-expanded={open} onClickButton={function () { return toggle(m.id); }}/>
                    </Cluster>)}
                </Stack>
              </Message>);
        })}
        </Stack>
      </Stack>
    </Center>);
}
