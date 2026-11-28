# Conversation starters

A thread has no messages yet, and the person may not know what to write first.

**Not built yet:** Scindo on the web shows its starters as `Tag`s under the `EmptyBox`, not as its `action`. It shows them in threads between people too, and puts '@Agent' before the text.

## Do

- Show the empty thread as the rule 'An empty list says what will fill it' says. Use `EmptyBox` with `size="large"`, the `text` 'No messages yet', and a `secondText` that says what to do.
- Pass the starters as the `action`: a `Cluster` of three or four clickable `Tag`s, each a short thing to ask in the person's words.
- Pass `toggle={false}` to each starter `Tag`, so it is a plain button and not a toggle.
- Use `Tag`, not Button: a starter is a phrase the person might say, and a Button label is in Title Case.
- Fill the Composer with the starter and focus it, with the caret at the end. Do not send it: the person reads it and can change it first.
- Say who reads the message in the placeholder: 'Message Acme Agent'.
- Hide the starters once the thread has a message.
- Write the starters for the place: in a task, ask about the plan; in a channel, ask about what the team discussed.

## Don't

- Do not send a starter on a click.
- Do not show starters in a thread between people. Say what to do in `secondText` instead.
- Do not offer more than four starters.
- Do not write starters in the system's words, such as 'Run summary'.

## Option: Things to ask

Use when: A conversation with the agent: three or four things to ask it.

Uses: `Center`, `Cluster`, `Composer`, `EmptyBox`, `Heading`, `Message`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Tag from 'oneslash-design-system/components/tag';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';
const agentName = 'Acme Agent';

// Things to ask, in the person's words.
const starters = [
  'Summarize the launch plan',
  'Draft the launch email',
  'List what is still open',
  'Check the pricing page for mistakes',
];

type Row = { id: string; from: string; at: Date; text: string };

export default function ConversationStartersChips() {
  const [thread, setThread] = useState<Row[]>([]);
  const [text, setText] = useState('');
  // Set when a starter fills the field; the effect below focuses it with the caret at the end.
  const [filled, setFilled] = useState(0);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!filled || !field.current) return;
    const end = field.current.value.length;
    field.current.focus();
    field.current.setSelectionRange(end, end);
  }, [filled]);

  // Fills the field and does not send: the person can change it first.
  function fillWith(starter: string) {
    setText(starter);
    setFilled((n) => n + 1);
  }

  function send() {
    // A real app sends the message to the agent here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">{`Ask ${agentName}`}</Heading>
        {thread.length === 0 ? (
          <EmptyBox
            size="large"
            icon="MessageCircle"
            text="No messages yet"
            secondText={`Ask ${agentName} about the launch, or start with one of these.`}
            action={
              <Cluster gap="small">
                {starters.map((s) => (
                  <Tag key={s} variant="contained" size="small" label={s} toggle={false} onClick={() => fillWith(s)} />
                ))}
              </Cluster>
            }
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
          ref={field}
          id="conversation-starters-chips-message"
          aria-label="Message"
          placeholder={`Message ${agentName}`}
          value={text}
          onChange={setText}
          onSubmit={send}
        />
      </Stack>
    </Center>
  );
}
```

## Option: No starters

Use when: A thread between people, where the agent is not the one asked.

Uses: `Center`, `Composer`, `EmptyBox`, `Heading`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useState } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import { Center, Stack } from 'oneslash-design-system/components/layout';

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
            icon="MessageCircle"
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
```

Seen in: Scindo.
