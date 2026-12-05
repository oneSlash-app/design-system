# Hand-off

The agent cannot finish the work itself and hands it to a named person, or to another agent with a different job.

For: an agent

## Do

- Hand off in a `Message` from the agent, in the thread where the work is, marked as the rule 'An agent says what it is' says.
- Say what the agent did, what it needs and from whom: 'I need Ben Carter to approve the production deploy.'
- Mention the person by name, so the product notifies them.
- Link the thing they must act on in a `SourceCard`, so they do not have to look for it.
- Show who the work waits for in a `Tag`: 'Waiting for Ben Carter'.
- Say what happens if nobody acts, as the rule 'An agent cancels and reports when nobody answers' says: 'If nobody approves by 5:00 PM, I cancel the deploy.'
- Offer 'Take Over' as a secondary Button to a reader who can do the work. Remove it once it is pressed, put the reader's name in the Tag, say who took over, and move focus to the `SourceCard`.
- Say the hand-off to another agent in one line with its reason: 'Handed off to Acme Reviewer. It checks every change before it merges.'
- Let the new agent's first message say what it will do. Mark it as the rule 'An agent says what it is' says.

## Don't

- Do not hand off silently. The thread says who has the work now.
- Do not show a bare caption that names the new owner and gives no reason.
- Do not hand off to a person without saying what they must do.
- Do not let the work wait with no end. Say when it is cancelled.

## Option: To a person

Use when: The agent cannot go on and a named person must.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Message`, `Paragraph`, `SourceCard`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot, Rocket } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the session and the person's role. Dana Lee can approve deploys too.
const me = 'Dana Lee';
const canTakeOver = true;

const agentName = 'Acme Agent';
const approver = 'Ben Carter';

const request = { from: me, at: new Date('2026-11-16T14:30:00Z'), text: 'Can you ship the new pricing page today?' };
const handedOffAt = new Date('2026-11-16T14:40:00Z');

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

export default function AgentHandoffToPerson() {
  const [takenOver, setTakenOver] = useState(false);
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const deployCard = useRef<Focusable>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // The work moves to the reader. 'Take Over' goes away, so focus goes to the deploy they now approve.
  function takeOver() {
    if (pending || takenOver) return;
    setPending(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(false);
      setTakenOver(true);
      focusNext.current = () => deployCard.current?.focus();
    }, 1200);
  }

  const waitingFor = takenOver ? me : approver;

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
            meta={agentMeta(handedOffAt)}
            footer={
              canTakeOver && !takenOver ? (
                // Only for a reader who can do the work themselves.
                <Cluster>
                  <Button size="small" type="secondary" state="enabled" label="Take Over" loading={pending} onClickButton={takeOver} />
                </Cluster>
              ) : undefined
            }
          >
            <Stack gap="medium">
              <Paragraph measure="none">I merged the pricing changes, and every check passed. Production deploys need a release manager, and I am not one.</Paragraph>
              {/* A real app shows the name as a mention, which notifies Ben Carter. */}
              <Paragraph measure="none">I need {approver} to approve the production deploy.</Paragraph>
              <SourceCard ref={deployCard} icon={Rocket} title="Pricing page deploy" meta="Production · Ready to approve" href="/deploys/482" />
              {/* A real app announces the changed Tag in a polite live region. */}
              <Cluster gap="small">
                <Tag variant="contained" size="small" color="warning" label={`Waiting for ${waitingFor}`} />
                {takenOver && <Paragraph size="caption" tone="secondary" measure="none">{me} took over from {approver}.</Paragraph>}
              </Cluster>
              <Paragraph size="caption" tone="secondary" measure="none">If nobody approves by 5:00 PM, I cancel the deploy and say so here. Nothing goes live without an approval.</Paragraph>
            </Stack>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: To another agent

Use when: Another agent with a different job takes over.

Uses: `Center`, `Heading`, `Message`, `Paragraph`, `SourceCard`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { Bot, GitPullRequest } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import { Center, Stack } from 'oneslash-design-system/components/layout';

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
```
