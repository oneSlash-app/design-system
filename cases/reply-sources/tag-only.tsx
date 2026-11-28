'use client';
import { Bot, Plug } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Center, Cluster, Stack } from '../../components/layout';

const agentName = 'Acme Agent';

const thread = [
  { from: 'Ben Carter', at: new Date('2025-01-15T11:36:00Z'), text: 'Testing needs two more weeks. It now ends on January 31.' },
  { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Acme Agent, what does that do to the launch date?' },
];
const repliedAt = new Date('2025-01-15T11:41:00Z');
// The agent read only the messages above, which the person can already see.
const reply = 'If testing ends on January 31, the launch moves to March 3. That keeps the two weeks Ben asked for.';

// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={at} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function ReplySourcesTagOnly() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) => (
            <Message
              key={m.from}
              aria-label={m.from}
              avatar={<UserImage userHandle={m.from} decorative />}
              name={m.from}
              meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
            >
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>
          ))}
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={agentMeta(repliedAt)}
            // One kind of source, already on screen: the tag says where the answer came from, and no cards follow.
            footer={
              <Cluster>
                <Tag variant="contained" size="small" color="success" icon={Plug} label="From Chat" />
              </Cluster>
            }
          >
            <Paragraph measure="none">{reply}</Paragraph>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
