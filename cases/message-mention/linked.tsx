'use client';
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import Mention from '../../components/mention';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';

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
