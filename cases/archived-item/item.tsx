'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import TitleBar from '../../components/titleBar';
import Alert from '../../components/alert';
import Button from '../../components/button';
import TextField from '../../components/textField';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Paragraph from '../../components/paragraph';
import Line from '../../components/line';
import Composer from '../../components/composer';
import { Center, Stack } from '../../components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

// `day` is the words of the date line over the first row of a day.
type Row = { id: string; from: string; at: Date; day: string; text: string };

// A real app reads these from the server. The task was archived on Nov 12, 2026.
const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2026-11-10T14:40:00Z'), day: 'Tuesday, November 10, 2026', text: 'Every team has posted its numbers. The summary is in the shared folder.' },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2026-11-10T14:52:00Z'), day: 'Tuesday, November 10, 2026', text: 'I checked the table against the invoices. It is right.' },
  { id: 'm3', from: 'Ben Carter', at: new Date('2026-11-10T15:05:00Z'), day: 'Tuesday, November 10, 2026', text: 'Then the review is done.' },
];

const FIVE_MINUTES = 5 * 60 * 1000;

// A follow-on row: the same sender as the row above, less than 5 minutes later and on the same day.
const followsOn = (rows: Row[], i: number) =>
  i > 0 && rows[i - 1].from === rows[i].from && rows[i - 1].day === rows[i].day && rows[i].at.getTime() - rows[i - 1].at.getTime() < FIVE_MINUTES;

export default function ArchivedItemItem() {
  // Opens archived, as if the person followed a link to an old task.
  const [archived, setArchived] = useState(true);
  const [description, setDescription] = useState('What each team spent against its plan this year, with a note on every plan that went over.');
  const [dueDate, setDueDate] = useState('Nov 10, 2026');
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState('');
  const composer = useRef<HTMLTextAreaElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // No confirm and no 'Undo': it can be archived again. A real app has 'Archive' among the task's own actions,
  // which this example leaves out. The Alert and its Button go, the message box comes back, and focus goes to it.
  // A real app puts the Alert back if the request fails, and says so in an error toast.
  function unarchive() {
    setArchived(false);
    focusNext.current = () => composer.current?.focus();
  }

  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), day: 'Today', text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <TitleBar title="Budget review" />
        {/* One line at the top says the task is archived, since when, and what 'Unarchive' gives back. It has no close button. */}
        {archived && (
          <Alert
            type="info"
            variant="inline"
            autoDismiss={false}
            message="Archived on Nov 12, 2026. Unarchive it to send messages."
            action={<Button size="small" type="secondary" state="enabled" label="Unarchive" aria-label="Unarchive Budget review" onClickButton={unarchive} />}
          />
        )}
        {/* Read-only, not disabled: the person can still read, select and copy the values. */}
        <Stack gap="medium">
          <TextField id="archived-item-description" label="Description" multiline maxRows={3} value={description} readOnly={archived} onChange={(e) => setDescription(e.target.value)} />
          <TextField id="archived-item-due" label="Due date" value={dueDate} readOnly={archived} onChange={(e) => setDueDate(e.target.value)} />
        </Stack>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m, i) => (
            <Fragment key={m.id}>
              {/* A date line over the first row of each day. */}
              {(i === 0 || thread[i - 1].day !== m.day) && <Line label={m.day} />}
              <Message
                aria-label={m.from}
                compact={followsOn(thread, i)}
                avatar={<UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" hourCycle="12" />}
              >
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>
            </Fragment>
          ))}
        </Stack>
        {/* The message box is gone while the task is archived, not disabled. A disabled box says nothing about why. */}
        {!archived && (
          <Composer
            ref={composer}
            id="archived-item-message"
            aria-label="Message"
            placeholder="Message the team"
            value={text}
            onChange={setText}
            onSubmit={send}
          />
        )}
      </Stack>
    </Center>
  );
}
