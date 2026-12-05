# Run that stopped short

The agent's run stopped before the end: one step failed, or the run reached a limit of steps, time or budget with work left.

For: an agent

## Do

- Follow the rule 'An agent that stops short says what it finished and what is left'.
- Use this case when a run has steps that can be tried again. The case 'Agent at work' points here for a run that fails or stops at a limit.
- Keep the run's progress row from the case 'Agent at work', with its `StepList` still on screen when the run stops.
- Mark each step done, failed or cancelled, and the steps not started as waiting. `StepList` draws a mark and a word for each, so color is never the only sign.
- Say why in the `detail` of the step that stopped: 'Could not save planTable.tsx. Another change was saving it at the same time.'
- Say under the list what is done and whether anything changed: '2 of 4 steps are done. No files were changed after step 2.' Take it from the server's answer.
- Give that line `role="status"`, so a screen reader hears it once when the run stops.
- Move focus to the row's first Button when the run stops, since 'Stop' had focus and is gone.
- Offer 'Stop Here' and then 'Try Step Again' as the primary Button when one step failed and can run again.
- Run only the failed step and the ones after it on 'Try Step Again'. The steps that are done stay done.
- Offer 'Stop Here' and then 'Continue' as the primary Button when the person can lift the limit. Say what 'Continue' does: 'Continue lets this run go past the budget cap.'
- Offer 'Upgrade to Pro' in place of 'Continue' when the limit is the plan's, as the case 'Upgrade prompt' says, to a person who can upgrade.
- Say who can lift the limit when the person cannot, in the words of the case 'Composer at a limit': 'Ask a workspace admin to raise the budget cap.'
- Show how long the run waits for an answer: 'Waits 10 more minutes, then stops here.' Then mark the steps left cancelled and say so in the thread.
- Mark the steps that will not run cancelled after 'Stop Here', and say what was left undone.
- Move focus to 'Stop' when the run goes on, and to the message box when the row's Buttons go away.

## Don't

- Do not start again from step one when a person asks to retry.
- Do not end with only 'Something went wrong', or report the stop only in a toast away from the row.
- Do not open an upgrade Modal in the thread when a run reaches a limit.
- Do not hide the steps that are done.
- Do not show 'Continue' to someone who cannot lift the limit.

## Option: A step failed

Use when: One step failed and can be tried again.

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

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you add the Business plan to the pricing page and open a pull request?' };
const runStartedAt = new Date('2026-11-16T14:31:00Z');

const plan = [
  'Read the pricing page',
  'Add the Business plan to plans.json',
  'Update the plan table',
  'Open a pull request',
];

// The step that fails the first time, and why. A real app takes both from the server's answer.
const failingStep = 2;
const failReason = 'Could not save planTable.tsx. Another change was saving it at the same time.';

const reply = 'The Business plan is on the pricing page, and the pull request is open for review.';

type Phase = 'running' | 'stopping' | 'failed' | 'stopped' | 'done';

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

// `live` is for tests only: the run starts at step 1 and fails at step 3, so focus can be seen to move when it stops.
export default function AgentRunFailureStepFailed({ live = false }: { live?: boolean } = {}) {
  // Opens on a still of the failed run, so the picture in the docs does not move.
  const [phase, setPhase] = useState<Phase>(live ? 'running' : 'failed');
  const [current, setCurrent] = useState(live ? 0 : failingStep);
  const [seconds, setSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState(runStartedAt);
  const tick = useRef<ReturnType<typeof setInterval>>();
  const step = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const firstButton = useRef<Focusable>(null);
  const stopButton = useRef<Focusable>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The failing step fails once. 'Try Step Again' then works.
  const failed = useRef(!live);
  // Whether the run ended on the failed step ('Stop Here') or was stopped while a step ran ('Stop').
  const [endedOnFailure, setEndedOnFailure] = useState(false);

  // On unmount it stops the run, its clock and the stop request.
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
      if (at === failingStep && !failed.current) {
        failed.current = true;
        stopTimers();
        setPhase('failed');
        // 'Stop' had focus and is gone, so focus goes to the row's first Button.
        focusNext.current = () => firstButton.current?.focus();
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
    setCurrent(from);
    setSeconds(0);
    setStartedAt(new Date());
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    advance(from);
  }

  useEffect(() => {
    // Runs once, on mount.
    if (live) runFrom(0);
  }, []);

  // Only the failed step and the ones after it run again. 'Stop' takes the place of the Buttons, so it gets focus.
  function tryStepAgain() {
    if (phase !== 'failed') return;
    runFrom(current);
    focusNext.current = () => stopButton.current?.focus();
  }

  // The run ends where it is. The Buttons go and nothing takes their place: a real app moves focus to the message box.
  function stopHere() {
    if (phase !== 'failed') return;
    setEndedOnFailure(true);
    setPhase('stopped');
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
    }, 1200);
  }

  // Done steps keep a check, the step that stopped says why, and the steps after it wait, or are cancelled once the run is over.
  const steps: StepListStep[] = plan.map((label, i) => {
    if (i < current) return { label, status: 'done' };
    if (i === current) {
      if (phase === 'failed') return { label, status: 'failed', detail: failReason };
      if (phase === 'stopped') return { label, status: endedOnFailure ? 'failed' : 'cancelled' };
      return { label, status: 'running' };
    }
    return { label, status: phase === 'stopped' ? 'cancelled' : 'waiting' };
  });

  // A real app takes the count, and what changed, from the server's answer.
  const doneLine = `${current} of ${plan.length} steps are done.`;
  const changedLine = current === 0 ? 'Nothing was changed.' : `No files were changed after step ${current}.`;
  const leftLine = current === plan.length - 1 ? `Step ${plan.length} was not done.` : `Steps ${current + 1} to ${plan.length} were not done.`;
  const statusLine =
    phase === 'failed'
      ? `${doneLine} ${changedLine}`
      : phase === 'stopped'
        ? `Stopped at step ${current + 1}. ${doneLine} ${changedLine} ${leftLine}`
        : doneLine;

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
                  <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop} />
                </Cluster>
              ) : phase === 'failed' ? (
                <Stack gap="small">
                  {/* The product sets the waiting time and counts it down. When it is up, the steps left are cancelled. */}
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then stops here.</Paragraph>
                  <Cluster gap="small">
                    <Button ref={firstButton} size="small" type="tertiary" state="enabled" label="Stop Here" onClickButton={stopHere} />
                    <Button size="small" type="primary" state="enabled" label="Try Step Again" onClickButton={tryStepAgain} />
                  </Cluster>
                </Stack>
              ) : undefined
            }
          >
            {phase === 'done' ? (
              // The run is over: the row is the reply, and Stop is gone. A real app moves focus to the message box.
              <Paragraph measure="none">{reply}</Paragraph>
            ) : (
              <Stack gap="medium">
                {working && <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>}
                <StepList aria-label="Acme Agent's steps" steps={steps} />
                {/* A polite live region, on the page before its text changes, so the stop is heard once. */}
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

## Option: A limit was reached

Use when: The run stopped at a limit of steps, time or budget with work left.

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

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads this from the person's role. Only an admin can let a run go past the budget cap.
const canLift = true;

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you add French and German versions of the pricing page and open a pull request?' };
const runStartedAt = new Date('2026-11-16T14:31:00Z');

const plan = [
  'Read the pricing page',
  'Add the French page',
  'Add the German page',
  'Open a pull request',
];

// Where the run stopped, and why. A real app takes both from the server's answer.
const limitStep = 2;
const limitReason = "Stopped here. The workspace reached its $200.00 budget cap for November.";

const reply = 'The French and German pages are ready, and the pull request is open for review.';

type Phase = 'limit' | 'running' | 'stopping' | 'stopped' | 'done';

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

export default function AgentRunFailureLimitReached() {
  // Opens on a still of the run stopped at the budget cap, so the picture in the docs does not move.
  const [phase, setPhase] = useState<Phase>('limit');
  const [current, setCurrent] = useState(limitStep);
  const [seconds, setSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState(runStartedAt);
  // Whether the run ended at the limit ('Stop Here') or was stopped while a step ran ('Stop').
  const [endedAtLimit, setEndedAtLimit] = useState(false);
  const tick = useRef<ReturnType<typeof setInterval>>();
  const step = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const stopButton = useRef<Focusable>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops the run, its clock and the stop request.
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
      if (at === plan.length - 1) {
        stopTimers();
        setPhase('done');
        return;
      }
      setCurrent(at + 1);
      advance(at + 1);
    }, 1500);
  }

  // The run goes on from the step that stopped. The steps that are done stay done.
  // 'Stop' takes the place of the Buttons, so it gets focus.
  function continueRun() {
    if (phase !== 'limit' || !canLift) return;
    setPhase('running');
    setSeconds(0);
    setStartedAt(new Date());
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    advance(current);
    focusNext.current = () => stopButton.current?.focus();
  }

  // The run ends where it is. The Buttons go and nothing takes their place: a real app moves focus to the message box.
  function stopHere() {
    if (phase !== 'limit') return;
    setEndedAtLimit(true);
    setPhase('stopped');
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
    }, 1200);
  }

  // Done steps keep a check, the step that stopped says why, and the steps after it wait, or are cancelled once the run is over.
  const steps: StepListStep[] = plan.map((label, i) => {
    if (i < current) return { label, status: 'done' };
    if (i === current) {
      if (phase === 'limit' || (phase === 'stopped' && endedAtLimit)) return { label, status: 'cancelled', detail: limitReason };
      if (phase === 'stopped') return { label, status: 'cancelled' };
      return { label, status: 'running' };
    }
    return { label, status: phase === 'stopped' ? 'cancelled' : 'waiting' };
  });

  // A real app takes the count, and what changed, from the server's answer.
  const doneLine = `${current} of ${plan.length} steps are done.`;
  const changedLine = current === limitStep ? 'Only the French page was added.' : `Nothing was changed after step ${current}.`;
  const leftLine = current === plan.length - 1 ? `Step ${plan.length} was not done.` : `Steps ${current + 1} to ${plan.length} were not done.`;
  const statusLine =
    phase === 'limit'
      ? `${doneLine} ${changedLine}`
      : phase === 'stopped'
        ? `Stopped at step ${current + 1}. ${doneLine} ${changedLine} ${leftLine}`
        : doneLine;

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
                  <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop} />
                </Cluster>
              ) : phase === 'limit' ? (
                // In the row, never an upgrade Modal over the thread.
                <Stack gap="small">
                  {/* The product sets the waiting time and counts it down. When it is up, the steps left are cancelled. */}
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then stops here.</Paragraph>
                  {canLift ? (
                    <Paragraph size="caption" tone="secondary" measure="none">Continue lets this run go past the budget cap. The cap stays $200.00 for everything else.</Paragraph>
                  ) : (
                    // This person cannot lift the limit, so it says who can, in the words of the case 'Composer at a limit'.
                    <Alert
                      type="warning"
                      variant="inline"
                      autoDismiss={false}
                      message="You've used all of this month's $200.00 budget cap."
                      secondMessage="It starts again on Dec 1. Ask a workspace admin to raise the budget cap so Acme Agent can finish."
                    />
                  )}
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state="enabled" label="Stop Here" onClickButton={stopHere} />
                    {canLift && <Button size="small" type="primary" state="enabled" label="Continue" onClickButton={continueRun} />}
                  </Cluster>
                </Stack>
              ) : undefined
            }
          >
            {phase === 'done' ? (
              // The run is over: the row is the reply, and Stop is gone. A real app moves focus to the message box.
              <Paragraph measure="none">{reply}</Paragraph>
            ) : (
              <Stack gap="medium">
                {working && <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>}
                <StepList aria-label="Acme Agent's steps" steps={steps} />
                {/* A polite live region, on the page before its text changes, so the stop is heard once. */}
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
