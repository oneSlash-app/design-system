'use client';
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
const me = 'Dana Lee';
// The whole thread, oldest first. A real app has only the rows it has loaded and asks the server for the page before them.
const days = [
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
const history = days
    .flatMap((d) => d.rows.map(([from, text], i) => ({ from, text, at: `${d.day}T${d.hour}:${String(2 + i * 3).padStart(2, '0')}:00Z` })))
    .map((m, i) => ({ ...m, id: `m${i + 1}` }));
// The thread opens with its newest 12 messages, and each load adds the 8 before them. A real app loads more per page.
const FIRST = 12;
const PAGE = 8;
// In this example today is Nov 16, 2026, and every time is in UTC. A real app uses the reader's own day and time zone.
const TODAY = '2026-11-16';
const YESTERDAY = '2026-11-15';
const day = (at) => at.slice(0, 10);
const longDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
// The date line, as the case 'Message row' says: 'Today', 'Yesterday', or the full date with the year.
const dayLabel = (d) => (d === TODAY ? 'Today' : d === YESTERDAY ? 'Yesterday' : longDate.format(new Date(`${d}T12:00:00Z`)));
const moreId = 'older-messages-more';
const couldNotLoad = 'Earlier messages could not load.';
export default function OlderMessagesAuto() {
    // The place in the history of the oldest message that is loaded. At 0 nothing is left to load.
    const [start, setStart] = useState(history.length - FIRST);
    const [sent, setSent] = useState([]);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    // What a screen reader hears when a load ends.
    const [said, setSaid] = useState('');
    const [text, setText] = useState('');
    const requests = useRef(0);
    const request = useRef();
    const title = useRef(null);
    // Stops the request if the example goes away before it ends.
    useEffect(() => () => clearTimeout(request.current), []);
    function loadEarlier() {
        if (loading)
            return;
        requests.current += 1;
        // Stands in for a failure, once: the second request fails.
        const fails = requests.current === 2;
        // After a failure the line and the label 'Try Again' stay while this try loads, so nothing in view moves.
        setLoading(true);
        setSaid('');
        // Stands in for the request to the server.
        request.current = setTimeout(() => {
            if (fails) {
                setLoading(false);
                setFailed(true);
                setSaid(couldNotLoad);
                return;
            }
            const next = Math.max(0, start - PAGE);
            // The last page takes the Button away. If focus is on it, focus goes to the thread's heading, just above
            // the new rows. `preventScroll` keeps the rows in view where they are. A page that loaded by itself leaves
            // focus where the person has it, such as in the message box.
            const focusOnButton = !!title.current?.parentElement?.querySelector(`#${moreId}:focus`);
            if (next === 0 && focusOnButton)
                title.current?.focus({ preventScroll: true });
            // The rows are added in the same update that ends `loading`, so LoadMore can hold the rows in view.
            // A failure line and the label 'Try Again' go in this same update.
            setStart(next);
            setFailed(false);
            setLoading(false);
            setSaid(`${start - next} earlier messages shown.${next === 0 ? ' This is the start of the thread.' : ''}`);
        }, 900);
    }
    function send() {
        // A real app sends the message to the server here and shows it at once.
        setSent((rows) => [...rows, { id: `s${rows.length + 1}`, from: me, at: `${TODAY}T14:40:00Z`, text: text.trim() }]);
        setText('');
    }
    const shown = [...history.slice(start), ...sent];
    const more = start > 0;
    return (<Center width="page">
      <Stack gap="large">
        <Heading ref={title} level={1} size="h5" tabIndex={-1}>Budget review</Heading>
        {/* A real app gives the list that holds the rows role="log". Every row, date line and the Button is a direct child of this one list. */}
        <Stack gap="small">
          {shown.flatMap((m, i) => [
            // Nothing is left to load: one line says where the thread begins. It is in the same list as LoadMore, so
            // the last page and this line are added together and the rows in view stay where they are.
            i === 0 && !more && (<Paragraph key="begin" size="caption" tone="secondary" measure="none">{`${history[0].from} started this thread on ${shortDate.format(new Date(history[0].at))}.`}</Paragraph>),
            // One date line per day, built from the rows that are loaded. A page that ends in the middle of a day
            // adds its rows under the line that is already there.
            (i === 0 || day(shown[i - 1].at) !== day(m.at)) && <Line key={`day-${day(m.at)}`} label={dayLabel(day(m.at))}/>,
            // LoadMore sits directly before the first message, with no wrapper, so the first date line is above it.
            // With `auto` it loads when it scrolls into view. After a failure it waits for a press.
            i === 0 && more && (<LoadMore key="more" id={moreId} edge="top" auto label={failed ? 'Try Again' : 'Show Earlier Messages'} loading={loading} failed={failed} failedText={couldNotLoad} onLoad={loadEarlier}/>),
            <Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC"/>}>
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>,
        ])}
        </Stack>
        {/* A real app opens a thread at its newest message. Here the message box takes focus when the example opens,
            which brings the end of the thread into view. The top stays out of view until the person scrolls back. */}
        <Composer id="older-messages-message" aria-label="Message" placeholder="Message the team" value={text} onChange={setText} onSubmit={send} autoFocus/>
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="older-messages-status" role="status">{said}</VisuallyHidden>
      </Stack>
    </Center>);
}
