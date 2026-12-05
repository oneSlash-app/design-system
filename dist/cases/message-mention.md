# Mention in a message

A sent message names a person or the agent with an @.

For: an app, an agent

## Do

- Show each mention with `Mention`, inside the message's `Paragraph`: an @ and the name, on a quiet fill. It wraps with the line.
- Show the full name the person has now: '@Ben Carter'. Keep who is named with the message, not only the text, so a changed name still shows right.
- Mark a mention of the reader with `self`. It gets the accent fill and heavier text, and a screen reader hears '(you)'.
- Show a mention of the agent the same way, with the agent's name: '@Acme Agent'. It calls the agent, as the case 'Message composer' says.
- Use the same mention in a person's message and in an agent's reply.
- Mark only a name that was picked from the list in the case 'Mention list'.
- Leave an @ before any other word as plain text, such as '@marketing' or an email address.
- Tell the named person outside the message too: a notification, and an unread count on the thread's row, as the case 'Sidebar with sections and counts' says.
- Leave a plain mention as text. It is not a control, so Tab does not stop on it.
- Pass `href` when the product has a page for each person. The mention is then a link named by the @ and the name, and Tab reaches it.
- Leave a mention of the agent plain when the agent has no page of its own.

## Don't

- Do not mark a mention with color alone. `Mention` adds the @, a fill and a heavier weight.
- Do not mark every word that starts with @.
- Do not show a handle or an id in place of the name, such as '@dlee'.
- Do not rely on the mention to tell the person. They may never open the thread.
- Do not tint the whole row that names the reader. The fill on the mention is the mark.
- Do not give the agent's mention an icon or a color of its own. The agent's own rows say what it is.

## Option: Plain mention

Use when: The default: the name is marked, and pressing it does nothing.

Uses: `Center`, `Heading`, `Mention`, `Message`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import Mention from 'oneslash-design-system/components/mention';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// The person reading the thread. A mention of them is the one that stands out.
const me = 'Dana Lee';
const agentName = 'Acme Agent';

const at = (time: string) => new Date(`2026-11-16T${time}:00Z`);

export default function MessageMentionPlain() {
  // A real app keeps who is named with each message and draws a Mention for each, with the name the person has now.
  const mention = (name: string) => <Mention name={name} self={name === me} />;

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label="Ben Carter"
            avatar={<UserImage userHandle="Ben Carter" decorative />}
            name="Ben Carter"
            meta={<TimeStamp createdAt={at('14:38')} dateFormat="absolute" data="time" hourCycle="12" />}
          >
            {/* The reader is named, and so is someone else. Only the reader's mention has the accent fill. */}
            <Paragraph measure="none">
              {mention('Dana Lee')} the pricing copy is in. Can you read it before {mention('Omar Reyes')} signs off?
            </Paragraph>
          </Message>
          <Message
            aria-label="Dana Lee"
            avatar={<UserImage userHandle="Dana Lee" decorative />}
            name="Dana Lee"
            meta={<TimeStamp createdAt={at('14:40')} dateFormat="absolute" data="time" hourCycle="12" />}
          >
            {/* A mention of the agent looks like any other mention, and calls the agent. */}
            <Paragraph measure="none">
              Will do. {mention(agentName)} can you check every link on the page?
            </Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={
              <>
                <Tag variant="contained" size="small" label="Agent" />
                <TimeStamp createdAt={at('14:41')} dateFormat="absolute" data="time" hourCycle="12" />
                <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
              </>
            }
          >
            {/* The agent's reply uses the same mention. */}
            <Paragraph measure="none">
              All 14 links on the pricing page work, {mention('Dana Lee')}.
            </Paragraph>
          </Message>
          <Message
            aria-label="Omar Reyes"
            avatar={<UserImage userHandle="Omar Reyes" decorative />}
            name="Omar Reyes"
            meta={<TimeStamp createdAt={at('14:44')} dateFormat="absolute" data="time" hourCycle="12" />}
          >
            {/* Neither @ was picked from the list, so both stay plain text. */}
            <Paragraph measure="none">
              Thanks. I will tell @marketing, and questions can go to press@example.com.
            </Paragraph>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Mention that opens a profile

Use when: The product has a page for each person.

Uses: `Center`, `Heading`, `Mention`, `Message`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import Mention from 'oneslash-design-system/components/mention';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// The person reading the thread. A mention of them is the one that stands out.
const me = 'Dana Lee';
const agentName = 'Acme Agent';

// Each person's page. A real app reads these from the server, with the name the person has now.
const profiles: Record<string, string> = {
  'Dana Lee': '/people/dana-lee',
  'Ben Carter': '/people/ben-carter',
  'Omar Reyes': '/people/omar-reyes',
};

const at = (time: string) => new Date(`2026-11-16T${time}:00Z`);

export default function MessageMentionLinked() {
  // A person's mention is a link to their page. The agent has no page here, so its mention stays plain.
  const mention = (name: string) => <Mention name={name} self={name === me} href={profiles[name]} />;

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label="Ben Carter"
            avatar={<UserImage userHandle="Ben Carter" decorative />}
            name="Ben Carter"
            meta={<TimeStamp createdAt={at('14:38')} dateFormat="absolute" data="time" hourCycle="12" />}
          >
            {/* Both mentions are links. The reader's own still has the accent fill. */}
            <Paragraph measure="none">
              {mention('Dana Lee')} the pricing copy is in. Can you read it before {mention('Omar Reyes')} signs off?
            </Paragraph>
          </Message>
          <Message
            aria-label="Dana Lee"
            avatar={<UserImage userHandle="Dana Lee" decorative />}
            name="Dana Lee"
            meta={<TimeStamp createdAt={at('14:40')} dateFormat="absolute" data="time" hourCycle="12" />}
          >
            {/* The agent's mention is text, not a link: Tab does not stop on it. */}
            <Paragraph measure="none">
              Will do. {mention(agentName)} can you check every link on the page?
            </Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={
              <>
                <Tag variant="contained" size="small" label="Agent" />
                <TimeStamp createdAt={at('14:41')} dateFormat="absolute" data="time" hourCycle="12" />
                <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
              </>
            }
          >
            <Paragraph measure="none">
              All 14 links on the pricing page work, {mention('Dana Lee')}. {mention('Ben Carter')} wrote the copy they sit in.
            </Paragraph>
          </Message>
          <Message
            aria-label="Omar Reyes"
            avatar={<UserImage userHandle="Omar Reyes" decorative />}
            name="Omar Reyes"
            meta={<TimeStamp createdAt={at('14:44')} dateFormat="absolute" data="time" hourCycle="12" />}
          >
            {/* Neither @ was picked from the list, so both stay plain text and link nowhere. */}
            <Paragraph measure="none">
              Thanks. I will tell @marketing, and questions can go to press@example.com.
            </Paragraph>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```
