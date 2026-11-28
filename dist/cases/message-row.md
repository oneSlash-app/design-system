# Message row

A thread shows messages from people, and sometimes from an agent.

**Not built yet:** Scindo on the web shows no 'Agent' tag on an agent's row, and its message list is not a log for screen readers. Scindo's Apple app shows no model name and does not group messages.

## Do

- Show each row with `Message`: the sender's `UserImage`, their name and the time. A person's avatar is their picture or their initial.
- Mark an agent's row as the rule 'An agent says what it is' says: an icon avatar, its name, an 'Agent' `Tag` and the model line beside the time.
- Give an agent's avatar `UserImage` with `icon`: the product's mark on its own agent, a plain `Bot` on an agent from outside.
- Write the model line in small secondary text, such as `<Paragraph size="caption" tone="secondary">`, when the product knows the model.
- Show the time with `<TimeStamp dateFormat="absolute" data="time">`. The date line says the day.
- Make a row `compact` when the row above is from the same sender and less than 5 minutes older.
- Put a date line between days, a `Line` with a `label`: 'Today', 'Yesterday', then the weekday and the date.
- Pass an `aria-label` with the sender and the time on every row, compact ones too.
- Give the list that holds the rows `role="log"`, so a screen reader reads new messages as they arrive.
- Write an agent's text as plain sentences in `Paragraph`.

## Don't

- Do not show a photo or an initial for an agent.
- Do not group rows from two senders, or rows from two days. The first row after a date line shows its header.
- Do not leave the `aria-label` off a compact row. It shows no name or time.
- Do not put the agent's model in its name. It goes on the model line.

## Option: People and an agent

Use when: A thread where people and an agent both write.

Uses: `Center`, `Heading`, `Message`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

type Row = { id: string; from: string; agent?: boolean; at: Date; text: string };

const thread: Row[] = [
  { id: 'm1', from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you list what is still open for the launch?' },
  { id: 'm2', from: 'Acme Agent', agent: true, at: new Date('2025-01-15T11:41:00Z'), text: 'Three tasks are open: the press kit, the pricing page and the launch email.' },
  { id: 'm3', from: 'Ben Carter', at: new Date('2025-01-15T11:44:00Z'), text: 'I can take the press kit.' },
];

// The time as TimeStamp shows it, for the row's aria-label.
function clock(at: Date) {
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
}

export default function MessageRowPersonAndAgent() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) =>
            m.agent ? (
              // An agent's row: an icon avatar, its name, an 'Agent' tag, the time and the model line.
              <Message
                key={m.id}
                aria-label={`${m.from}, agent, ${clock(m.at)}`}
                avatar={<UserImage userHandle={m.from} icon={Bot} />}
                name={m.from}
                meta={
                  <>
                    <Tag variant="contained" size="small" label="Agent" />
                    <TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />
                    <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
                  </>
                }
              >
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>
            ) : (
              // A person's row: their picture or initial, their name and the time.
              <Message
                key={m.id}
                aria-label={`${m.from}, ${clock(m.at)}`}
                avatar={<UserImage userHandle={m.from} />}
                name={m.from}
                meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
              >
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>
            ),
          )}
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Grouped rows

Use when: Several messages in a row come from one sender.

Uses: `Center`, `Heading`, `Line`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`

```tsx
'use client';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Line from 'oneslash-design-system/components/line';
import { Center, Stack } from 'oneslash-design-system/components/layout';

type Row = { id: string; from: string; at: Date; text: string };

// A real app labels the days 'Today', 'Yesterday', then the weekday and the date.
const days: { label: string; rows: Row[] }[] = [
  {
    label: 'Monday, January 13',
    rows: [
      { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-13T16:10:00Z'), text: 'I sent the pricing page draft to legal.' },
      { id: 'm2', from: 'Ben Carter', at: new Date('2025-01-13T16:12:00Z'), text: 'They usually answer within a day.' },
    ],
  },
  {
    label: 'Today',
    rows: [
      { id: 'm3', from: 'Ben Carter', at: new Date('2025-01-15T11:30:00Z'), text: 'Legal approved the pricing page.' },
      { id: 'm4', from: 'Ben Carter', at: new Date('2025-01-15T11:31:00Z'), text: 'They asked for two small wording changes, both in the footer.' },
      { id: 'm5', from: 'Ben Carter', at: new Date('2025-01-15T11:33:00Z'), text: 'I made them already.' },
      { id: 'm6', from: 'Dana Lee', at: new Date('2025-01-15T11:45:00Z'), text: 'Thanks. I will publish it this afternoon.' },
    ],
  },
];

const FIVE_MINUTES = 5 * 60 * 1000;

// A follow-on row: the same sender as the row above, less than 5 minutes later, on the same day.
function followsOn(rows: Row[], i: number) {
  const prev = rows[i - 1];
  return !!prev && prev.from === rows[i].from && rows[i].at.getTime() - prev.at.getTime() < FIVE_MINUTES;
}

// The time as TimeStamp shows it, for the row's aria-label.
function clock(at: Date) {
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
}

export default function MessageRowGrouped() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="medium">
          {days.map((day) => (
            <Stack key={day.label} gap="small">
              <Line label={day.label} />
              {day.rows.map((m, i) => (
                <Message
                  key={m.id}
                  // A compact row shows no name or time, so its aria-label carries both.
                  aria-label={`${m.from}, ${clock(m.at)}`}
                  compact={followsOn(day.rows, i)}
                  avatar={<UserImage userHandle={m.from} />}
                  name={m.from}
                  meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
                >
                  <Paragraph measure="none">{m.text}</Paragraph>
                </Message>
              ))}
            </Stack>
          ))}
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple a row shows the avatar, the name and the time, with an 'Agent' label next to an agent's name.

Seen in: Commentify, Scindo.
