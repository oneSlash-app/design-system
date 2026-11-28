'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Surface from '../../components/surface';
import RadioGroup from '../../components/radioGroup';
import { Center, Cluster, Stack } from '../../components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you plan the new pricing page?' };
const askedAt = new Date('2025-01-15T11:41:00Z');

// The agent has three questions. Each one replaces the one before it in the same card.
const questions = [
  {
    question: 'Which plans should the pricing page show?',
    options: [
      { value: 'three', label: 'Free, Pro and Team' },
      { value: 'two', label: 'Pro and Team only' },
      { value: 'four', label: 'Free, Pro, Team and Enterprise' },
    ],
  },
  {
    question: 'Should prices show per month or per year?',
    options: [
      { value: 'month', label: 'Per month' },
      { value: 'year', label: 'Per year' },
      { value: 'both', label: 'Both, with a switch' },
    ],
  },
  {
    question: 'Where should the plan table go?',
    options: [
      { value: 'top', label: 'At the top of the page' },
      { value: 'below', label: 'Below the feature list' },
    ],
  },
];

// What the person did with each question: the label of the answer, or null when it was skipped.
type Outcome = string | null;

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
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  // No option is recommended, so nothing starts selected.
  const [selected, setSelected] = useState('');
  const [pending, setPending] = useState<'answer' | 'skip' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  const done = outcomes.length === questions.length;
  const { question, options } = questions[index];

  // After an answer or a skip, the next question replaces this one in the same card, with nothing selected.
  // A real app moves focus to its first answer. After the last one the buttons are gone, and a real app
  // moves focus to the message box.
  function send(action: 'answer' | 'skip') {
    if (pending || done || (action === 'answer' && selected === '')) return;
    setPending(action);
    const outcome = action === 'answer' ? options.find((o) => o.value === selected)?.label ?? null : null;
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setOutcomes((list) => [...list, outcome]);
      setSelected('');
      if (index < questions.length - 1) setIndex(index + 1);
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
            meta={agentMeta(askedAt)}
          >
            <Surface padding="small">
              {done ? (
                // Every question is decided: the card is the record, with each answer or skip.
                // A real app announces the decided Tag in a polite live region.
                <Stack gap="medium">
                  {questions.map((q, i) => (
                    <Stack key={q.question} gap="small">
                      <Cluster gap="small">
                        <Heading level={2} size="subtitle1">{q.question}</Heading>
                        {outcomes[i] === null
                          ? <Tag variant="contained" size="small" label="Skipped" />
                          : <Tag variant="contained" size="small" color="success" label="Answered" />}
                      </Cluster>
                      <Paragraph measure="none">{outcomes[i] ?? 'Acme Agent will list this as an open question in the plan.'}</Paragraph>
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <Stack gap="medium">
                  {/* The agent has more than one question, so the card says which one this is. */}
                  <Paragraph size="caption" tone="secondary" measure="none">{`Question ${index + 1} of ${questions.length}`}</Paragraph>
                  <Heading level={2} size="subtitle1">{question}</Heading>
                  <RadioGroup
                    variant="card"
                    aria-label={question}
                    options={options}
                    selectedValue={selected}
                    onChange={setSelected}
                    disabled={pending !== null}
                  />
                  {/* The product sets the waiting time and counts it down. When it is up, the card is marked Cancelled. */}
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then cancels.</Paragraph>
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
                </Stack>
              )}
            </Surface>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
