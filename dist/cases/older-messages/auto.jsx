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
import Line from '../../components/line';
import LoadMore from '../../components/loadMore';
import Composer from '../../components/composer';
import VisuallyHidden from '../../components/visuallyHidden';
import { Center, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
// The whole thread, oldest first. A real app has only the rows it has loaded and asks the server for the page before them.
var days = [
    {
        day: '2026-11-12',
        hour: '14',
        rows: [
            ['Ben Carter', 'I opened this thread for the budget review. Finance wants the numbers of every team by Monday.'],
            ['Dana Lee', 'Which template should we use?'],
            ['Ben Carter', 'The one from last quarter. It is in the team folder.'],
            ['Omar Reyes', 'Design is at 62 percent of its plan so far.'],
            ['Mia Park', 'Support will go over by about 4 percent. We hired two people in October.'],
            ['Ben Carter', 'Thanks. Put the reason in the notes column.'],
            ['Dana Lee', 'Does travel count toward the team budget this year?'],
            ['Ben Carter', 'Yes. It moved out of the company budget in July.'],
            ['Omar Reyes', 'Then design needs one more day to add the conference trip.'],
            ['Ben Carter', 'That is fine. Friday is early enough.'],
        ],
    },
    {
        day: '2026-11-13',
        hour: '10',
        rows: [
            ['Mia Park', 'The support numbers are in the sheet.'],
            ['Dana Lee', 'Product is in too. We are at 71 percent.'],
            ['Omar Reyes', 'Design is in, with the trip added.'],
            ['Ben Carter', 'Sales has not answered yet. I will ask Leo.'],
            ['Dana Lee', 'Leo is out until Monday.'],
            ['Ben Carter', 'Then Ana can send them. She ran the numbers last quarter.'],
            ['Mia Park', 'Is there a limit for software this year?'],
            ['Ben Carter', 'Not a fixed one. Anything over 5,000 dollars a year needs a note.'],
            ['Omar Reyes', 'Our design tool renews in March. It is under that.'],
            ['Dana Lee', 'I will check the product tools before Monday.'],
        ],
    },
    {
        day: '2026-11-16',
        hour: '09',
        rows: [
            ['Ben Carter', 'Good morning. Sales sent its numbers last night.'],
            ['Dana Lee', 'The product tools are all under the limit.'],
            ['Mia Park', 'Support has one tool over it. The note is in the sheet.'],
            ['Ben Carter', 'Thanks. I will read it before the meeting.'],
            ['Omar Reyes', 'What time is the review?'],
            ['Ben Carter', 'At 3:00 PM, in the large room.'],
            ['Dana Lee', 'Can people join by video?'],
            ['Ben Carter', 'Yes. The link is in the invite.'],
            ['Mia Park', 'I will join by video. I am at the support office today.'],
            ['Omar Reyes', 'Should we bring the numbers from last quarter too?'],
            ['Ben Carter', 'No need. They are on the second tab.'],
            ['Dana Lee', 'I added a chart that compares the two quarters.'],
            ['Ben Carter', 'That helps. Finance asked for exactly that.'],
            ['Omar Reyes', 'Design has nothing to add.'],
            ['Mia Park', 'Same for support.'],
            ['Ben Carter', 'Finance is at 88 percent of its plan. See you all at 3:00.'],
        ],
    },
];
var history = days
    .flatMap(function (d) { return d.rows.map(function (_a, i) {
    var from = _a[0], text = _a[1];
    return ({ from: from, text: text, at: "".concat(d.day, "T").concat(d.hour, ":").concat(String(2 + i * 3).padStart(2, '0'), ":00Z") });
}); })
    .map(function (m, i) { return (__assign(__assign({}, m), { id: "m".concat(i + 1) })); });
// The thread opens with its newest 12 messages, and each load adds the 8 before them. A real app loads more per page.
var FIRST = 12;
var PAGE = 8;
// In this example today is Nov 16, 2026, and every time is in UTC. A real app uses the reader's own day and time zone.
var TODAY = '2026-11-16';
var YESTERDAY = '2026-11-15';
var day = function (at) { return at.slice(0, 10); };
var longDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
var shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
// The date line, as the case 'Message row' says: 'Today', 'Yesterday', or the full date with the year.
var dayLabel = function (d) { return (d === TODAY ? 'Today' : d === YESTERDAY ? 'Yesterday' : longDate.format(new Date("".concat(d, "T12:00:00Z")))); };
var moreId = 'older-messages-more';
var couldNotLoad = 'Earlier messages could not load.';
export default function OlderMessagesAuto() {
    // The place in the history of the oldest message that is loaded. At 0 nothing is left to load.
    var _a = useState(history.length - FIRST), start = _a[0], setStart = _a[1];
    var _b = useState([]), sent = _b[0], setSent = _b[1];
    var _c = useState(false), loading = _c[0], setLoading = _c[1];
    var _d = useState(false), failed = _d[0], setFailed = _d[1];
    // What a screen reader hears when a load ends.
    var _e = useState(''), said = _e[0], setSaid = _e[1];
    var _f = useState(''), text = _f[0], setText = _f[1];
    var requests = useRef(0);
    var request = useRef();
    var title = useRef(null);
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(request.current); }; }, []);
    function loadEarlier() {
        if (loading)
            return;
        requests.current += 1;
        // Stands in for a failure, once: the second request fails.
        var fails = requests.current === 2;
        // The line under the Button goes away here, so the first message is again the row right after the Button.
        setFailed(false);
        setLoading(true);
        setSaid('');
        // Stands in for the request to the server.
        request.current = setTimeout(function () {
            var _a, _b, _c;
            if (fails) {
                setLoading(false);
                setFailed(true);
                setSaid(couldNotLoad);
                return;
            }
            var next = Math.max(0, start - PAGE);
            // The last page takes the Button away. If focus is on it, focus goes to the thread's heading, just above
            // the new rows. `preventScroll` keeps the rows in view where they are. A page that loaded by itself leaves
            // focus where the person has it, such as in the message box.
            var focusOnButton = !!((_b = (_a = title.current) === null || _a === void 0 ? void 0 : _a.parentElement) === null || _b === void 0 ? void 0 : _b.querySelector("#".concat(moreId, ":focus")));
            if (next === 0 && focusOnButton)
                (_c = title.current) === null || _c === void 0 ? void 0 : _c.focus({ preventScroll: true });
            // The rows are added in the same update that ends `loading`, so LoadMore can hold the rows in view.
            setStart(next);
            setLoading(false);
            setSaid("".concat(start - next, " earlier messages shown.").concat(next === 0 ? ' This is the start of the thread.' : ''));
        }, 900);
    }
    function send() {
        // A real app sends the message to the server here and shows it at once.
        setSent(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "s".concat(rows.length + 1), from: me, at: "".concat(TODAY, "T14:40:00Z"), text: text.trim() }], false); });
        setText('');
    }
    var shown = __spreadArray(__spreadArray([], history.slice(start), true), sent, true);
    var more = start > 0;
    return (<Center width="page">
      <Stack gap="large">
        <Heading ref={title} level={1} size="h5" tabIndex={-1}>Budget review</Heading>
        {/* A real app gives the list that holds the rows role="log". Every row, date line and the Button is a direct child of this one list. */}
        <Stack gap="small">
          {shown.flatMap(function (m, i) { return [
            // Nothing is left to load: one line says where the thread begins. It is in the same list as LoadMore, so
            // the last page and this line are added together and the rows in view stay where they are.
            i === 0 && !more && (<Paragraph key="begin" size="caption" tone="secondary" measure="none">{"".concat(history[0].from, " started this thread on ").concat(shortDate.format(new Date(history[0].at)), ".")}</Paragraph>),
            // One date line per day, built from the rows that are loaded. A page that ends in the middle of a day
            // adds its rows under the line that is already there.
            (i === 0 || day(shown[i - 1].at) !== day(m.at)) && <Line key={"day-".concat(day(m.at))} label={dayLabel(day(m.at))}/>,
            // LoadMore sits directly before the first message, with no wrapper, so the first date line is above it.
            // With `auto` it loads when it scrolls into view. After a failure it waits for a press.
            i === 0 && more && (<LoadMore key="more" id={moreId} edge="top" auto label={failed ? 'Try Again' : 'Show Earlier Messages'} loading={loading} failed={failed} onLoad={loadEarlier}/>),
            i === 0 && more && failed && <Paragraph key="failed" size="body2" measure="none">{couldNotLoad}</Paragraph>,
            <Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC"/>}>
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>,
        ]; })}
        </Stack>
        {/* A real app opens a thread at its newest message. Here the message box takes focus when the example opens,
            which brings the end of the thread into view. The top stays out of view until the person scrolls back. */}
        <Composer id="older-messages-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send} autoFocus/>
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="older-messages-status" role="status">{said}</VisuallyHidden>
      </Stack>
    </Center>);
}
