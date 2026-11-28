# Agent question

The agent needs an answer from the person before it can go on.

**Not built yet:** A waiting question in Scindo never times out: it stays open until someone answers or skips it. Its answer button reads 'Submit', and its buttons read 'Submitting...' and 'Skipping...' while they load. With no recommended answer it preselects the first one. Scindo's Apple app shows no question card.

## Do

- Put the card in the agent's `Message`, in a `Surface` with the question as its heading.
- Say which question it is in a caption when there are several: 'Question 1 of 3'.
- Show a few answers as `<RadioGroup variant="card">`, with an `aria-label` that starts with the question.
- Preselect nothing unless the agent recommends an answer. Then give it the `badge` 'Recommended' and preselect it.
- Take a free answer in a `Textarea` with a visible label.
- Order the buttons 'Skip', a tertiary Button that is always there, then 'Answer' as the primary Button.
- Disable 'Answer' until an answer is picked or typed.
- Make the pressed Button `loading` and keep its label. Disable the field and the other Button while the request runs.
- Follow the rule 'An agent cancels and reports when nobody answers': show the waiting time on the card, 'Waits until 3:40 PM, then cancels.'
- Show the answer as text with an 'Answered' `Tag` once it is sent, and remove the buttons.
- Mark a skipped question with a 'Skipped' `Tag`, and say that the agent will list it as an open question in the plan.
- Mark the card with a 'Cancelled' `Tag` when the waiting time is up, and post one line on what was not done: 'Nobody answered by 3:40 PM, so Acme Agent did not choose the plans for the pricing page.'
- Notify the person who asked when the agent needs their answer.
- Move focus to the message box once the question is answered or skipped, since its buttons are gone.

## Don't

- Do not treat no answer as a yes, or pick an answer for the person.
- Do not leave a question waiting with no end, and do not cancel it without saying so in the thread.
- Do not hide 'Skip'.
- Do not change a Button's label while it is loading, such as to 'Submitting...'.

## Option: Choices

Use when: The answer is one of a few.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Message`, `Paragraph`, `RadioGroup`, `Stack`, `Surface`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import Surface from 'oneslash-design-system/components/surface';
import RadioGroup from 'oneslash-design-system/components/radioGroup';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you plan the new pricing page?' };
const askedAt = new Date('2025-01-15T11:41:00Z');

const question = 'Which plans should the pricing page show?';

const options = [
  { value: 'three', label: 'Free, Pro and Team' },
  { value: 'two', label: 'Pro and Team only' },
  { value: 'four', label: 'Free, Pro, Team and Enterprise' },
];

type Status = 'open' | 'answered' | 'skipped';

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

export default function AgentQuestionChoices() {
  // No option is recommended, so nothing starts selected.
  const [selected, setSelected] = useState('');
  const [status, setStatus] = useState<Status>('open');
  const [pending, setPending] = useState<'answer' | 'skip' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  function send(action: 'answer' | 'skip') {
    if (pending || status !== 'open' || (action === 'answer' && selected === '')) return;
    setPending(action);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setStatus(action === 'answer' ? 'answered' : 'skipped');
    }, 1200);
  }

  const answer = options.find((o) => o.value === selected);

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={request.from}
            avatar={<UserImage userHandle={request.from} />}
            name={request.from}
            meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} />}
            name={agentName}
            meta={agentMeta(askedAt)}
          >
            <Surface padding="small">
              <Stack gap="medium">
                {/* The agent has more than one question, so the card says which one this is. */}
                <Paragraph size="caption" tone="secondary" measure="none">Question 1 of 3</Paragraph>
                <Cluster gap="small">
                  <Heading level={2} size="subtitle1">{question}</Heading>
                  {status === 'answered' && <Tag variant="contained" size="small" color="success" label="Answered" />}
                  {status === 'skipped' && <Tag variant="contained" size="small" label="Skipped" />}
                </Cluster>
                {status === 'open' && (
                  <>
                    <RadioGroup
                      variant="card"
                      aria-label={question}
                      options={options}
                      selectedValue={selected}
                      onChange={setSelected}
                      disabled={pending !== null}
                    />
                    {/* The product sets the waiting time. When it is up, the card is marked Cancelled. */}
                    <Paragraph size="caption" tone="secondary" measure="none">Waits until 3:40 PM, then cancels.</Paragraph>
                    <Cluster gap="small">
                      <Button size="small" type="tertiary" state={pending === 'answer' ? 'disabled' : 'enabled'} label="Skip" loading={pending === 'skip'} onClickButton={() => send('skip')} />
                      <Button
                        size="small"
                        type="primary"
                        state={selected === '' || pending === 'skip' ? 'disabled' : 'enabled'}
                        label="Answer"
                        loading={pending === 'answer'}
                        onClickButton={() => send('answer')}
                      />
                    </Cluster>
                  </>
                )}
                {status === 'answered' && answer && <Paragraph measure="none">{answer.label}</Paragraph>}
                {status === 'skipped' && <Paragraph measure="none">Acme Agent will list this as an open question in the plan.</Paragraph>}
              </Stack>
            </Surface>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Free text

Use when: The answer is the person's own words.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Message`, `Paragraph`, `Stack`, `Surface`, `Tag`, `Textarea`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import Surface from 'oneslash-design-system/components/surface';
import Textarea from 'oneslash-design-system/components/textarea';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you add the Team plan to the pricing page?' };
const askedAt = new Date('2025-01-15T11:41:00Z');

const question = 'What should the Team plan say under its price?';

type Status = 'open' | 'answered' | 'skipped';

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

export default function AgentQuestionFreeText() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<Status>('open');
  const [pending, setPending] = useState<'answer' | 'skip' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  const empty = text.trim() === '';

  // Ctrl+Enter or Cmd+Enter in the field answers too.
  function send(action: 'answer' | 'skip') {
    if (pending || status !== 'open' || (action === 'answer' && empty)) return;
    setPending(action);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setStatus(action === 'answer' ? 'answered' : 'skipped');
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={request.from}
            avatar={<UserImage userHandle={request.from} />}
            name={request.from}
            meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} />}
            name={agentName}
            meta={agentMeta(askedAt)}
          >
            <Surface padding="small">
              <Stack gap="medium">
                {/* One question only, so there is no 'Question 1 of 3' line. */}
                <Cluster gap="small">
                  <Heading level={2} size="subtitle1">{question}</Heading>
                  {status === 'answered' && <Tag variant="contained" size="small" color="success" label="Answered" />}
                  {status === 'skipped' && <Tag variant="contained" size="small" label="Skipped" />}
                </Cluster>
                {status === 'open' && (
                  <>
                    <Textarea
                      id="agent-question-answer"
                      label="Your answer"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      onSubmit={() => send('answer')}
                      disabled={pending !== null}
                    />
                    {/* The product sets the waiting time. When it is up, the card is marked Cancelled. */}
                    <Paragraph size="caption" tone="secondary" measure="none">Waits until 3:40 PM, then cancels.</Paragraph>
                    <Cluster gap="small">
                      <Button size="small" type="tertiary" state={pending === 'answer' ? 'disabled' : 'enabled'} label="Skip" loading={pending === 'skip'} onClickButton={() => send('skip')} />
                      <Button
                        size="small"
                        type="primary"
                        state={empty || pending === 'skip' ? 'disabled' : 'enabled'}
                        label="Answer"
                        loading={pending === 'answer'}
                        onClickButton={() => send('answer')}
                      />
                    </Cluster>
                  </>
                )}
                {status === 'answered' && <Paragraph measure="none">{text.trim()}</Paragraph>}
                {status === 'skipped' && <Paragraph measure="none">Acme Agent will list this as an open question in the plan.</Paragraph>}
              </Stack>
            </Surface>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

Seen in: Scindo.
