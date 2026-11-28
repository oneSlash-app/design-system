# Typing and thread status

Other people in the thread are writing a message that has not arrived yet.

**Not built yet:** Scindo on the web names people by their full name and ends the line with three dots.

## Do

- Show one line just above the Composer, in small secondary text: `<Paragraph size="caption" tone="secondary">`.
- Name one person by first name: 'Dana is typing…'.
- Name two people: 'Dana and Omar are typing…'.
- Name the first person and count the rest when three or more type: 'Dana and 2 others are typing…'.
- End the line with an ellipsis, one character.
- Remove the line a few seconds after the last keystroke, or when the message arrives.
- Leave out the person who is reading.
- Show an agent at work with its progress row, not as typing. The case 'Agent at work' has the pattern.
- Keep the line out of a live region. It changes too often to read aloud.

## Don't

- Do not say an agent is typing.
- Do not list every name when three or more people type.

## Example: Typing line

Uses: `Center`, `Composer`, `Heading`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useState } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Ben Carter';

type Row = { id: string; from: string; at: Date; text: string };

const firstThread: Row[] = [
  { id: 'm1', from: 'Omar Haddad', at: new Date('2025-01-15T11:38:00Z'), text: 'Is the launch email going out today?' },
  { id: 'm2', from: me, at: new Date('2025-01-15T11:40:00Z'), text: 'Dana has the final copy. Dana, can you confirm?' },
];

export default function TypingAndStatusLine() {
  const [thread, setThread] = useState(firstThread);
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
        {/* A real app gives the list that holds the rows role="log". */}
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
        <Stack gap="small">
          {/* One person typing. Two: 'Dana and Omar are typing…'. Three or more: 'Dana and 2 others are typing…'.
              A real app removes the line a few seconds after the last keystroke. It is not a live region. */}
          <Paragraph size="caption" tone="secondary" measure="none">Dana is typing…</Paragraph>
          <Composer
            id="typing-and-status-message"
            aria-label="Message"
            placeholder="Message the team"
            value={text}
            onChange={setText}
            onSubmit={send}
          />
        </Stack>
      </Stack>
    </Center>
  );
}
```

Seen in: Scindo.
