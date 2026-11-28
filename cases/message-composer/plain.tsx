'use client';
import { useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import { Center, Stack } from '../../components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; at: Date; text: string };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The launch email is ready for review.' },
  { id: 'm2', from: 'Omar Haddad', at: new Date('2025-01-15T11:42:00Z'), text: 'I will read it after lunch.' },
];

const FIVE_MINUTES = 5 * 60 * 1000;

// A follow-on row: the same sender as the row above, less than 5 minutes later.
function followsOn(rows: Row[], i: number) {
  const prev = rows[i - 1];
  return !!prev && prev.from === rows[i].from && rows[i].at.getTime() - prev.at.getTime() < FIVE_MINUTES;
}

// The time as TimeStamp shows it, for the row's aria-label.
function clock(at: Date) {
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
}

export default function MessageComposerPlain() {
  const [thread, setThread] = useState(firstThread);
  // A real app keeps the draft per thread, so it is still there when the person comes back.
  const [text, setText] = useState('');

  // Enter sends and Shift+Enter adds a line. The Composer calls this only when there is text.
  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m, i) => (
            <Message
              key={m.id}
              aria-label={`${m.from}, ${clock(m.at)}`}
              compact={followsOn(thread, i)}
              avatar={<UserImage userHandle={m.from} />}
              name={m.from}
              meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
            >
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>
          ))}
        </Stack>
        {/* On a touch screen, pass submitOnEnter={false} so Return adds a line. */}
        <Composer
          id="message-composer-message"
          aria-label="Message"
          placeholder="Message the team"
          value={text}
          onChange={setText}
          onSubmit={send}
        />
      </Stack>
    </Center>
  );
}
