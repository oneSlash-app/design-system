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
import StepList, { type StepListStep } from '../../components/stepList';
import Textarea from '../../components/textarea';
import { Center, Cluster, Stack } from '../../components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you update the pricing page for the new plans?' };
const proposedAt = new Date('2025-01-15T11:41:00Z');

const firstSteps = [
  'Change the Pro price from $12 to $15',
  'Add the Team plan at $25 per seat',
  'Update the plan table on the pricing page',
  'Open a pull request for review',
];

const reply = 'The pricing page is updated, and the pull request is open for review.';

type Status = 'open' | 'editing' | 'approved' | 'cancelled';
type Run = 'running' | 'stopping' | 'stopped' | 'done';

// Finished steps keep a check, the current one runs, and while it runs the steps the agent has not started are not shown.
// Once the run is stopped, the whole list shows: the step it stopped on and the steps after it are cancelled.
function stepsUpTo(steps: string[], current: number, stopped = false): StepListStep[] {
  return (stopped ? steps : steps.slice(0, current + 1)).map((label, i) => ({ label, status: i < current ? 'done' : stopped ? 'cancelled' : 'running' }));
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

export default function AgentPlanProposalSteps() {
  const [steps, setSteps] = useState(firstSteps);
  const [status, setStatus] = useState<Status>('open');
  const [pending, setPending] = useState<'approve' | 'cancel' | 'save' | null>(null);
  const [draft, setDraft] = useState('');
  // The run after 'Approve', in its own progress row under the card.
  const [run, setRun] = useState<Run | null>(null);
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState(proposedAt);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const tick = useRef<ReturnType<typeof setInterval>>();
  const step = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const editButton = useRef<Focusable>(null);
  const stopButton = useRef<Focusable>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops the requests, the run and its clock.
  useEffect(() => () => {
    clearTimeout(timer.current);
    clearInterval(tick.current);
    clearTimeout(step.current);
    clearTimeout(cancel.current);
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Stands in for the agent's run: one step every 1.5 seconds.
  function advance(at: number) {
    step.current = setTimeout(() => {
      if (at === steps.length - 1) {
        clearInterval(tick.current);
        setRun('done');
        return;
      }
      setCurrent(at + 1);
      advance(at + 1);
    }, 1500);
  }

  // The card stays as the record, and the run shows in its own progress row below it.
  // 'Approve' is gone and 'Stop' is the control that took its place, so focus goes to 'Stop'.
  function startRun() {
    setRun('running');
    setCurrent(0);
    setSeconds(0);
    setStartedAt(new Date());
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    advance(0);
    focusNext.current = () => stopButton.current?.focus();
  }

  // Decided once: the buttons go away, so a second click cannot approve or cancel it again.
  // After 'Cancel' nothing takes their place: a real app moves focus to the message box.
  function decide(action: 'approve' | 'cancel') {
    if (pending || status !== 'open') return;
    setPending(action);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      if (action === 'cancel') {
        setStatus('cancelled');
        return;
      }
      setStatus('approved');
      startRun();
    }, 1200);
  }

  // Stop asks the server to end the run. The row says it stopped only once the run has ended.
  function stop() {
    if (run !== 'running') return;
    clearTimeout(step.current);
    setRun('stopping');
    // Stands in for the request to the server.
    cancel.current = setTimeout(() => {
      clearInterval(tick.current);
      setRun('stopped');
    }, 1200);
  }

  function startEditing() {
    if (pending) return;
    setDraft(steps.join('\n'));
    setStatus('editing');
  }

  // 'Discard' leaves the edit and keeps the plan as it was. 'Cancel' would cancel the whole proposal.
  function discard() {
    setStatus('open');
    focusNext.current = () => editButton.current?.focus();
  }

  const draftSteps = draft.split('\n').map((s) => s.trim()).filter((s) => s !== '');

  // 'Save' sends the edited steps to the agent. The plan comes back with them, still waiting for a yes.
  function save() {
    if (pending || draftSteps.length === 0) return;
    setPending('save');
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setSteps(draftSteps);
      setStatus('open');
      focusNext.current = () => editButton.current?.focus();
    }, 1200);
  }

  // A stop says how far the run got, so it never says nothing changed when something did.
  // A real app takes the count from the server's answer, not from the list on screen.
  const stoppedNote = current === 0
    ? 'Stopped. Nothing was changed.'
    : `Stopped after ${current} of ${steps.length} steps. The rest of the plan was not done.`;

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
            meta={agentMeta(proposedAt)}
          >
            <Surface padding="small">
              <Stack gap="medium">
                {/* A real app announces the decided Tag in a polite live region. */}
                <Cluster gap="small">
                  <Heading level={2} size="subtitle1">Proposed plan</Heading>
                  {status === 'approved' && <Tag variant="contained" size="small" color="success" label="Approved" />}
                  {status === 'cancelled' && <Tag variant="contained" size="small" label="Cancelled" />}
                </Cluster>
                {status === 'editing' ? (
                  <Textarea
                    id="agent-plan-proposal-steps"
                    label="Steps, one per line"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onSubmit={save}
                    autoFocus
                    maxRows={10}
                    disabled={pending === 'save'}
                  />
                ) : (
                  // Every step, in the order the agent will do them. Once decided, the card is the record:
                  // an approved plan keeps its steps as they were, and a cancelled one marks each step cancelled.
                  <StepList
                    numbered
                    aria-label="Proposed plan"
                    steps={steps.map((label) => ({ label, status: status === 'cancelled' ? 'cancelled' : 'waiting' }))}
                  />
                )}
                {/* The product sets the waiting time and counts it down. When it is up, the card is marked Cancelled. */}
                {(status === 'open' || status === 'editing') && (
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then cancels.</Paragraph>
                )}
                {status === 'open' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'approve' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={() => decide('cancel')} />
                    <Button ref={editButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Edit" onClickButton={startEditing} />
                    {/* The product writes this label, never the agent. */}
                    <Button size="small" type="primary" state={pending === 'cancel' ? 'disabled' : 'enabled'} label="Approve" loading={pending === 'approve'} onClickButton={() => decide('approve')} />
                  </Cluster>
                )}
                {status === 'editing' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'save' ? 'disabled' : 'enabled'} label="Discard" onClickButton={discard} />
                    <Button size="small" type="primary" state={draftSteps.length === 0 ? 'disabled' : 'enabled'} label="Save" loading={pending === 'save'} onClickButton={save} />
                  </Cluster>
                )}
              </Stack>
            </Surface>
          </Message>
          {status === 'cancelled' && (
            // One line in the thread on what was not done, under the card.
            <Message compact aria-label={`${agentName}, agent`}>
              <Paragraph measure="none">Cancelled. Nothing was changed.</Paragraph>
            </Message>
          )}
          {run && (
            // The run's own progress row, as the case 'Agent at work' shows.
            <Message
              aria-label={`${agentName}, agent`}
              avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
              name={agentName}
              meta={agentMeta(startedAt)}
              footer={
                run === 'running' || run === 'stopping' ? (
                  // The only Stop, on the row for the whole run. It shows loading while the run is stopping.
                  // When it goes, a real app moves focus to the message box.
                  <Cluster>
                    <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={run === 'stopping'} onClickButton={stop} />
                  </Cluster>
                ) : undefined
              }
            >
              {run === 'done' ? (
                <Paragraph measure="none">{reply}</Paragraph>
              ) : run === 'stopped' ? (
                // The steps stay, as the rule 'An agent that stops short says what it finished and what is left' says.
                <Stack gap="medium">
                  <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(steps, current, true)} />
                  <Paragraph measure="none">{stoppedNote}</Paragraph>
                </Stack>
              ) : (
                // A real app wraps this part in a polite live region, since StepList has none.
                <Stack gap="medium">
                  <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>
                  <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(steps, current)} />
                </Stack>
              )}
            </Message>
          )}
        </Stack>
      </Stack>
    </Center>
  );
}
