'use client';
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';

type Row = { id: string; from: string; agent?: boolean; at: Date; text: string };

const thread: Row[] = [
  { id: 'm1', from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you list what is still open for the launch?' },
  { id: 'm2', from: 'Acme Agent', agent: true, at: new Date('2025-01-15T11:41:00Z'), text: 'Three tasks are open: the press kit, the pricing page and the launch email.' },
  { id: 'm3', from: 'Ben Carter', at: new Date('2025-01-15T11:44:00Z'), text: 'I can take the press kit.' },
];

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
              // The product's own agent shows the product's mark; an agent from outside shows a plain bot icon.
              // Acme has no mark here, so Acme Agent uses Bot.
              <Message
                key={m.id}
                aria-label={`${m.from}, agent`}
                avatar={<UserImage userHandle={m.from} icon={Bot} decorative />}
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
                aria-label={m.from}
                avatar={<UserImage userHandle={m.from} decorative />}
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
