# Agent at work

The agent is working on a request in the thread, and its reply is not ready yet.

**Not built yet:** Scindo on the web shows no 'Agent' tag on the progress row, its Stop is an icon button with a cross, and its current step is a blinking dot. Scindo's Apple app shows no progress row: while the agent works, Send turns into Stop.

## Do

- Follow the rule 'An agent shows its progress': one row in the thread, where the reply will appear.
- Mark the row as the rule 'An agent says what it is' says: an icon avatar, the agent's name, an 'Agent' `Tag`, the time and the model line.
- Show the seconds so far in a caption, 'Working for 12 seconds', and update it once a second.
- Show the steps in a `StepList`: the finished ones with a check, and the current one running, in plain words.
- Leave out steps the agent has not started, unless it knows them.
- Put the only 'Stop' in the row's `footer`, for the whole run, and under the reply while it is written.
- Make 'Stop' `loading` while the run stops. Once the run has ended, replace the row in place with a note on what was and was not done.
- Say 'Stopped. Nothing was changed.' when nothing was. When part was done, say what: 'Stopped after 2 of 4 steps. The rest of the plan was not done.'
- Say 'Stopped. Nothing was written.' when a streaming reply is stopped before any text.
- Keep the text and say 'Stopped before the reply was finished.' when a streaming reply is stopped after some text.
- Show a failed run in the row: an inline error `Alert` with no close button and `autoDismiss={false}`, the failed step marked, and 'Try Again'.
- Turn the row into the agent's reply when the run is done, and remove 'Stop'.
- Move focus to the message box when 'Stop' goes away and no other control takes its place.
- Announce the changing part politely, such as the running step: the app wraps it in a polite live region, since `StepList` has none.
- Give the list that holds the rows `role="log"`.

## Don't

- Do not show a spinner with no words.
- Do not hide 'Stop' while the agent writes its reply.
- Do not put 'Stop' in the Composer of a thread that people also write in.
- Do not say the agent stopped before the run has really ended.
- Do not report a failed run only in a toast away from the row.

## Option: Steps

Use when: The run has steps to show.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `Message`, `Paragraph`, `Stack`, `StepList`, `Tag`, `TimeStamp`, `UserImage`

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
import Alert from 'oneslash-design-system/components/alert';
import StepList, { type StepListStep } from 'oneslash-design-system/components/stepList';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you check the pricing page against the new plans?' };
const runStartedAt = new Date('2025-01-15T11:41:00Z');

// Each step in plain words: what the agent is doing now, and what it did once the step is done.
const plan = [
  { doing: 'Reading the thread', done: 'Read the thread' },
  { doing: 'Finding the new plans', done: 'Found the new plans' },
  { doing: 'Reading the pricing page', done: 'Read the pricing page' },
  { doing: 'Comparing the prices', done: 'Compared the prices' },
];

const reply = "The pricing page still shows last year's prices. Pro is $12 there, and the new plans set it at $15.";

type Phase = 'running' | 'stopping' | 'stopped' | 'failed' | 'done';

// Finished steps keep a check, the current one runs, and steps the agent has not started are not shown.
function stepsUpTo(current: number, failed: boolean): StepListStep[] {
  return plan.slice(0, current + 1).map((s, i) =>
    i < current ? { label: s.done, status: 'done' } : { label: s.doing, status: failed ? 'failed' : 'running' },
  );
}

function secondsLine(seconds: number) {
  return `Working for ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
}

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

export default function AgentPendingReplySteps() {
  // Opens on a still of a run in progress, 12 seconds in, so the picture in the docs does not move.
  // 'Run Again' runs it live: the seconds tick and the steps go on.
  const [phase, setPhase] = useState<Phase>('running');
  const [current, setCurrent] = useState(2);
  const [seconds, setSeconds] = useState(12);
  const [startedAt, setStartedAt] = useState(runStartedAt);
  const tick = useRef<ReturnType<typeof setInterval>>();
  const step = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const runAgainButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The first live run fails at the pricing page, so the example shows the failed row; 'Try Again' then works.
  const triedAgain = useRef(false);

  // On unmount it stops the run, its clock and the cancel request.
  useEffect(() => () => {
    clearInterval(tick.current);
    clearTimeout(step.current);
    clearTimeout(cancel.current);
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  function stopTimers() {
    clearInterval(tick.current);
    clearTimeout(step.current);
  }

  // Stands in for the agent's run: one step every 1.5 seconds.
  function advance(at: number) {
    step.current = setTimeout(() => {
      if (at === 2 && !triedAgain.current) {
        stopTimers();
        setPhase('failed');
        return;
      }
      if (at === plan.length - 1) {
        stopTimers();
        setPhase('done');
        return;
      }
      setCurrent(at + 1);
      advance(at + 1);
    }, 1500);
  }

  function runLive() {
    stopTimers();
    setPhase('running');
    setCurrent(0);
    setSeconds(0);
    setStartedAt(new Date());
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    advance(0);
  }

  function tryAgain() {
    triedAgain.current = true;
    runLive();
  }

  // Stop asks the server to end the run. The row says it stopped only once the run has ended.
  function stop() {
    if (phase !== 'running') return;
    clearTimeout(step.current);
    setPhase('stopping');
    // Stands in for the request to the server.
    cancel.current = setTimeout(() => {
      clearInterval(tick.current);
      setPhase('stopped');
      // 'Stop' had focus and is gone. Here 'Run Again' takes its place; in a real app, the message box.
      focusNext.current = () => runAgainButton.current?.focus();
    }, 1200);
  }

  const working = phase === 'running' || phase === 'stopping';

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
            meta={agentMeta(startedAt)}
            footer={
              working ? (
                // The only Stop, on the row for the whole run. It shows loading while the run is stopping.
                <Cluster>
                  <Button size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop} />
                </Cluster>
              ) : phase === 'failed' ? (
                <Cluster>
                  <Button size="small" type="secondary" state="enabled" label="Try Again" onClickButton={tryAgain} />
                </Cluster>
              ) : phase === 'stopped' ? (
                <Cluster>
                  <Button ref={runAgainButton} size="small" type="secondary" state="enabled" label="Run Again" onClickButton={runLive} />
                </Cluster>
              ) : undefined
            }
          >
            {phase === 'done' ? (
              // The run is over: the row is the reply, and Stop is gone. A real app moves focus to the message box.
              <Paragraph measure="none">{reply}</Paragraph>
            ) : phase === 'stopped' ? (
              <Paragraph measure="none">Stopped. Nothing was changed.</Paragraph>
            ) : (
              // A real app wraps this part in a polite live region, since StepList has none.
              <Stack gap="medium">
                {working && <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>}
                <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current, phase === 'failed')} />
                {phase === 'failed' && (
                  // It reports where the run stands, so it has no close button and stays.
                  <Alert type="error" variant="inline" autoDismiss={false} message="Acme Agent could not open the pricing page. Nothing was changed." />
                )}
              </Stack>
            )}
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Streaming reply

Use when: The reply text arrives as it is written.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Message`, `Paragraph`, `Stack`, `StepList`, `Tag`, `TimeStamp`, `UserImage`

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
import StepList, { type StepListStep } from 'oneslash-design-system/components/stepList';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you check the pricing page against the new plans?' };
const runStartedAt = new Date('2025-01-15T11:41:00Z');

// Each step in plain words: what the agent is doing now, and what it did once the step is done.
const plan = [
  { doing: 'Reading the thread', done: 'Read the thread' },
  { doing: 'Reading the pricing page', done: 'Read the pricing page' },
  { doing: 'Writing the reply', done: 'Wrote the reply' },
];
const writing = plan.length - 1;

const words = "The pricing page still shows last year's prices. Pro is $12 there, and the new plans set it at $15. The Team plan is missing too.".split(' ');

type Phase = 'running' | 'stopping' | 'stopped' | 'done';

function stepsUpTo(current: number): StepListStep[] {
  return plan.slice(0, current + 1).map((s, i) =>
    i < current ? { label: s.done, status: 'done' } : { label: s.doing, status: 'running' },
  );
}

function secondsLine(seconds: number) {
  return `Working for ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
}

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

export default function AgentPendingReplyStreaming() {
  // Opens on a still of a run that is writing its reply, 18 seconds in, so the picture in the docs does not move.
  // 'Run Again' runs it live: the seconds tick and the reply grows word by word.
  const [phase, setPhase] = useState<Phase>('running');
  const [current, setCurrent] = useState(writing);
  const [shown, setShown] = useState(10);
  const [seconds, setSeconds] = useState(18);
  const [startedAt, setStartedAt] = useState(runStartedAt);
  const tick = useRef<ReturnType<typeof setInterval>>();
  const step = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const runAgainButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops the run, its clock and the cancel request.
  useEffect(() => () => {
    clearInterval(tick.current);
    clearTimeout(step.current);
    clearTimeout(cancel.current);
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  function stopTimers() {
    clearInterval(tick.current);
    clearTimeout(step.current);
  }

  // Stands in for the agent's run: a step every 1.5 seconds, then a word of the reply every 0.2 seconds.
  function advance(at: number, count: number) {
    if (at < writing) {
      step.current = setTimeout(() => {
        setCurrent(at + 1);
        advance(at + 1, 0);
      }, 1500);
      return;
    }
    step.current = setTimeout(() => {
      if (count === words.length) {
        stopTimers();
        setPhase('done');
        return;
      }
      setShown(count + 1);
      advance(at, count + 1);
    }, 200);
  }

  function runLive() {
    stopTimers();
    setPhase('running');
    setCurrent(0);
    setShown(0);
    setSeconds(0);
    setStartedAt(new Date());
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    advance(0, 0);
  }

  // Stop asks the server to end the run. The row says it stopped only once the run has ended.
  function stop() {
    if (phase !== 'running') return;
    clearTimeout(step.current);
    setPhase('stopping');
    // Stands in for the request to the server.
    cancel.current = setTimeout(() => {
      clearInterval(tick.current);
      setPhase('stopped');
      // 'Stop' had focus and is gone. Here 'Run Again' takes its place; in a real app, the message box.
      focusNext.current = () => runAgainButton.current?.focus();
    }, 1200);
  }

  const working = phase === 'running' || phase === 'stopping';
  const text = words.slice(0, shown).join(' ');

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
            meta={agentMeta(startedAt)}
            footer={
              working ? (
                // The only Stop, under the reply while it is written. It shows loading while the run is stopping.
                <Cluster>
                  <Button size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop} />
                </Cluster>
              ) : phase === 'stopped' ? (
                <Cluster>
                  <Button ref={runAgainButton} size="small" type="secondary" state="enabled" label="Run Again" onClickButton={runLive} />
                </Cluster>
              ) : undefined
            }
          >
            {phase === 'done' ? (
              // The run is over: the row is a plain reply, and Stop is gone. A real app moves focus to the message box.
              <Paragraph measure="none">{text}</Paragraph>
            ) : (
              // A real app wraps this part in a polite live region, since StepList has none.
              <Stack gap="medium">
                {working && <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>}
                {working && <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current)} />}
                {text !== '' && <Paragraph measure="none">{text}</Paragraph>}
                {/* A stop before any text says nothing was written; a stop after some text keeps it. */}
                {phase === 'stopped' && (
                  <Paragraph size="body2" tone="secondary" measure="none">
                    {text === '' ? 'Stopped. Nothing was written.' : 'Stopped before the reply was finished.'}
                  </Paragraph>
                )}
              </Stack>
            )}
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

Seen in: Scindo.
