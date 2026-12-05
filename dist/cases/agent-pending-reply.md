# Agent at work

The agent is working on a request in the thread, and its reply is not ready yet.

For: an agent

## Do

- Follow the rule 'An agent shows its progress': one row in the thread, where the reply will appear.
- Mark the row as the rule 'An agent says what it is' says: an icon avatar, the agent's name, an 'Agent' `Tag`, the time and the model line.
- Show the seconds so far in a caption, 'Working for 12 seconds', and update it once a second.
- Show the steps in a `StepList`: the finished ones with a check, and the current one running, in plain words.
- Leave out steps the agent has not started, unless it knows them.
- Put the only 'Stop' in the row's `footer`, for the whole run, and under the reply while it is written.
- Make 'Stop' `loading` while the run stops. Once it has ended, keep the steps, mark the ones not done cancelled, and add a line on what was done.
- Say 'Stopped. Nothing was changed.' when nothing was. When part was done, say what: 'Stopped after 2 of 4 steps. The rest of the plan was not done.'
- Say 'Stopped. Nothing was written.' when a streaming reply is stopped before any text.
- Keep the text and say 'Stopped before the reply was finished.' when a streaming reply is stopped after some text.
- Follow the case 'Run that stopped short' when a run with steps fails or stops at a limit.
- Show a reply that failed with no steps to go back to, such as a streaming reply, in the row. Use an inline error `Alert` that says what went wrong, and one 'Try Again'.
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
  { doing: 'Finding the new plans', done: 'Found the new plans' },
  { doing: 'Reading the pricing page', done: 'Read the pricing page' },
  { doing: 'Comparing the prices', done: 'Compared the prices' },
];

const reply = "The pricing page still shows last year's prices. Pro is $12 there, and the new plans set it at $15.";

// Why the step failed. A real app takes it from the server's answer.
const failReason = 'Could not open the pricing page. It did not answer in time.';

type Phase = 'running' | 'stopping' | 'stopped' | 'failed' | 'done';

// Finished steps keep a check, the current one runs, and while it runs the steps the agent has not started are not shown.
// A failed step says why, as the case 'Run that stopped short' does, and the steps after it wait. Once the run is
// stopped, the step it stopped on stays failed after 'Stop Here' and is cancelled after 'Stop', and the steps after it are cancelled.
function stepsUpTo(current: number, phase: Phase, endedOnFailure: boolean): StepListStep[] {
  const shown = phase === 'failed' || phase === 'stopped' ? plan : plan.slice(0, current + 1);
  return shown.map((s, i) => {
    if (i < current) return { label: s.done, status: 'done' };
    if (i > current) return { label: s.doing, status: phase === 'stopped' ? 'cancelled' : 'waiting' };
    if (phase === 'failed') return { label: s.doing, status: 'failed', detail: failReason };
    if (phase === 'stopped') return { label: s.doing, status: endedOnFailure ? 'failed' : 'cancelled' };
    return { label: s.doing, status: 'running' };
  });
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
  const stopHereButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const stopButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Whether the run ended on the failed step ('Stop Here') or was stopped while a step ran ('Stop').
  const [endedOnFailure, setEndedOnFailure] = useState(false);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The first live run fails at the pricing page, so the example shows the failed row; 'Try Step Again' then works.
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
        // 'Stop' had focus and is gone, so focus goes to the row's first Button.
        focusNext.current = () => stopHereButton.current?.focus();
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

  // Runs from `from` on. The steps before it are done and stay done.
  function runFrom(from: number) {
    stopTimers();
    setPhase('running');
    setEndedOnFailure(false);
    setCurrent(from);
    setSeconds(0);
    setStartedAt(new Date());
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    advance(from);
  }

  function runLive() {
    runFrom(0);
  }

  // Only the failed step and the ones after it run again. 'Stop' takes the place of the Buttons, so it gets focus.
  function tryStepAgain() {
    if (phase !== 'failed') return;
    triedAgain.current = true;
    runFrom(current);
    focusNext.current = () => stopButton.current?.focus();
  }

  // The run ends on the failed step. 'Run Again' takes the place of the Buttons; in a real app, the message box.
  function stopHere() {
    if (phase !== 'failed') return;
    setEndedOnFailure(true);
    setPhase('stopped');
    focusNext.current = () => runAgainButton.current?.focus();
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

  // What was done, under the list. Empty while the run goes on. A real app takes the count from the server's answer.
  const statusLine =
    phase === 'failed'
      ? `${current} of ${plan.length} steps are done. Nothing was changed.`
      : phase === 'stopped'
        ? current === 0
          ? 'Stopped. Nothing was changed.'
          : `Stopped after ${current} of ${plan.length} steps. The rest of the plan was not done. Nothing was changed.`
        : '';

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
                  <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop} />
                </Cluster>
              ) : phase === 'failed' ? (
                // As in the case 'Run that stopped short': how long it waits, then 'Stop Here' and 'Try Step Again' as the primary Button.
                <Stack gap="small">
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then stops here.</Paragraph>
                  <Cluster gap="small">
                    <Button ref={stopHereButton} size="small" type="tertiary" state="enabled" label="Stop Here" onClickButton={stopHere} />
                    <Button size="small" type="primary" state="enabled" label="Try Step Again" onClickButton={tryStepAgain} />
                  </Cluster>
                </Stack>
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
            ) : (
              // A real app wraps the running step in a polite live region, since StepList has none.
              // After a stop the steps stay, as the rule 'An agent that stops short says what it finished and what is left' says.
              <Stack gap="medium">
                {working && <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>}
                <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current, phase, endedOnFailure)} />
                {/* What is done, as the case 'Run that stopped short' says. A polite live region, on the page before its text changes, so it is heard. */}
                <Paragraph role="status" measure="none">{statusLine}</Paragraph>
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
