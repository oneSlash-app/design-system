'use client';
import { Bot, GitPullRequest } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SourceCard from '../../components/sourceCard';
import { Center, Stack } from '../../components/layout';

const agentName = 'Acme Agent';
const reviewerName = 'Acme Reviewer';

const request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you fix the broken Terms link in the footer?' };
const fixedAt = new Date('2026-11-16T14:36:00Z');
const reviewAt = new Date('2026-11-16T14:37:00Z');

// Each agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={at} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function AgentHandoffToAgent() {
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
            meta={agentMeta(fixedAt)}
          >
            <Stack gap="medium">
              <Paragraph measure="none">I fixed the Terms link in the footer and opened a pull request.</Paragraph>
              <SourceCard icon={GitPullRequest} title="Fix the Terms link" meta="Pull request · Waiting for review" href="/pulls/1187" />
            </Stack>
          </Message>
          {/* One line, with its reason, so the hand-off is never silent. */}
          <Message compact aria-label={`${agentName}, agent`}>
            <Paragraph size="body2" tone="secondary" measure="none">Handed off to {reviewerName}. It checks every change before it merges.</Paragraph>
          </Message>
          <Message
            aria-label={`${reviewerName}, agent`}
            avatar={<UserImage userHandle={reviewerName} icon={Bot} decorative />}
            name={reviewerName}
            meta={agentMeta(reviewAt)}
          >
            <Stack gap="medium">
              {/* Its first message says what it is and what it will do. */}
              <Paragraph measure="none">I am {reviewerName}, the agent that checks changes before they merge. I am reviewing the fix to the Terms link now, and I will post what I find here.</Paragraph>
              <Paragraph size="caption" tone="secondary" measure="none">If the review needs a decision and nobody answers by 5:00 PM, I cancel the review and say so here. Nothing merges.</Paragraph>
            </Stack>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
