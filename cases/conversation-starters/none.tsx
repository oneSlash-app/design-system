'use client';
import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import EmptyBox from '../../components/emptyBox';
import { Center, Stack } from '../../components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; at: Date; text: string };

export default function ConversationStartersNone() {
  const [thread, setThread] = useState<Row[]>([]);
  const [text, setText] = useState('');

  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {thread.length === 0 ? (
          // A thread between people: no starters, and secondText says what to do.
          <EmptyBox
            size="large"
            icon={MessageCircle}
            text="No messages yet"
            secondText="Send the first message to the team in Launch plan."
          />
        ) : (
          // A real app gives the list that holds the rows role="log".
          <Stack gap="small">
            {thread.map((m) => (
              <Message
                key={m.id}
                aria-label={m.from}
                avatar={<UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
              >
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>
            ))}
          </Stack>
        )}
        <Composer
          id="conversation-starters-none-message"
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
