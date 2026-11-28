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
import Alert from '../../components/alert';
import StepList, { type StepListStep } from '../../components/stepList';
import { Center, Cluster, Stack } from '../../components/layout';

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
