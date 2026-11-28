'use client';
import { useState } from 'react';
import { Bot, FileText } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SourceCard from '../../components/sourceCard';
import Surface from '../../components/surface';
import { Center, Grid, Stack } from '../../components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you write up the launch plan as a document?' };
const repliedAt = new Date('2025-01-15T11:41:00Z');
// Two sentences on what the agent made. The document itself stays out of the thread.
const reply = 'I wrote the launch plan as a document. It covers the new date, the testing schedule and the press kit.';

const doc = {
  title: 'Launch plan for March 3',
  meta: 'Document · 4 pages',
  firstLines: ['The launch moves to March 3, after testing ends on January 31.', 'The press kit goes to the press on February 24.'],
};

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

export default function ArtifactCardCard() {
  const [open, setOpen] = useState(false);

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={request.from}
            avatar={<UserImage userHandle={request.from} decorative />}
            name={request.from}
            meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={agentMeta(repliedAt)}
            footer={
              <Grid columns={2} gap="medium">
                <SourceCard icon={FileText} title={doc.title} meta={doc.meta} action="Open" onClick={() => setOpen(true)} />
              </Grid>
            }
          >
            <Paragraph measure="none">{reply}</Paragraph>
          </Message>
        </Stack>
        {/* ODS has no side pane part yet. This Surface stands in for the pane the document opens in, beside the thread. */}
        {open && (
          <Surface padding="medium">
            <Stack gap="medium">
              <Heading level={2} size="subtitle1">{doc.title}</Heading>
              {doc.firstLines.map((line) => (
                <Paragraph key={line} measure="none">{line}</Paragraph>
              ))}
            </Stack>
          </Surface>
        )}
      </Stack>
    </Center>
  );
}
