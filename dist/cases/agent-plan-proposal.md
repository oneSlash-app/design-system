# Plan proposal

The agent is about to change shared work and needs the person to approve it first.

For: an agent

## Do

- Follow the rule 'An agent asks before a risky action': the agent does nothing until the person presses 'Approve', or 'Apply Changes' on a changes card.
- Put the card in the agent's `Message`, in a `Surface` with a heading, the plan, then the buttons.
- List every step in a `<StepList numbered>`, in the order the agent will do them, each one waiting.
- Say what the run will touch before it starts: the files, tools or people.
- Offer 'View Changes' when the changes are ready, so the person sees them before they approve. It opens a `Modal` that lists them.
- List each changed file in that Modal with one line on what changes in it.
- Follow the case 'Review of an agent's changes' when the person needs to read the changed lines.
- Order the steps card's buttons 'Cancel', 'Edit', then 'Approve' as the primary Button, at the start of the row under the plan.
- Order the changes card's buttons 'Cancel', 'Request Changes', then 'Apply Changes' as the primary Button, as the case 'Review of an agent's changes' does.
- Let the product write the labels 'Approve' and 'Apply Changes'. The agent never writes the label of an approve or merge button.
- Show the waiting time on the card while it waits, and while the person edits: 'Waits 10 more minutes, then cancels.'
- Notify the person who asked when the agent needs their answer.
- Make the pressed Button `loading` and keep its label. Disable the others while the request runs.
- Keep the card and its buttons when a request fails. Show an inline error `Alert` above the buttons, as the rule 'A form error shows next to the problem' says.
- Mark a steps card with an 'Approved' or 'Cancelled' `Tag` once it is decided, and remove its buttons.
- Mark a changes card with an 'Applied', 'Rejected' or 'Cancelled' `Tag`, as the case 'Review of an agent's changes' does.
- Announce the decided `Tag` politely: the app wraps it in a polite live region.
- Keep an approved card as the record: the steps as they were approved, none running, and no buttons.
- Move the run to its own progress row under the card, as the case 'Agent at work' shows, with its 'Stop'.
- Say how far a stopped run got: 'Stopped after 2 of 4 steps. The rest of the plan was not done.' Take the count from the server's answer, not from the list on screen.
- Add one compact agent row under a cancelled card that says what was not done: 'Cancelled. Nothing was changed.'
- Mark the card Cancelled when the waiting time is up, with the same row on what was not done.
- Turn the steps into a `Textarea` on 'Edit', one step per line, with 'Discard' and 'Save'.
- Use 'Discard' to leave an edit on an agent card, since 'Cancel' there cancels the proposal. Editing your own message keeps 'Cancel'.
- Send the edited steps to the agent on 'Save'. The plan comes back with the new steps, still waiting for a yes.
- Open a `Textarea` labelled 'What should change?' on 'Request Changes', with 'Discard' and 'Send'.
- Say on the card that the agent is redoing the changes once the request is sent, and remove its buttons.
- Move focus to the field when 'Edit' or 'Request Changes' opens it, and back to that button after 'Discard', or after 'Save' in an edit.
- Move focus to 'Stop' when the run's progress row appears.
- Move focus to the message box when the card's buttons or 'Stop' go away and nothing takes their place.
- Use the case 'Plan sign-off' when several people must approve one plan, or the plan is a document beside the task.

## Don't

- Do not carry out any step before the person approves.
- Do not replace the steps or the changes with a one-line summary.
- Do not label the approve button 'Proceed', 'Confirm' or 'OK', or let the agent choose its label.
- Do not change a Button's label while it is loading, such as to 'Proceeding...'.
- Do not let a second click on a decided card approve or cancel it again.
- Do not treat no answer as approval.
- Do not show the run's steps as running on the card. The run has its own row.

## Option: Steps

Use when: The agent will carry out a list of steps.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Message`, `Paragraph`, `Stack`, `StepList`, `Surface`, `Tag`, `Textarea`, `TimeStamp`, `UserImage`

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
import StepList, { type StepListStep } from 'oneslash-design-system/components/stepList';
import Textarea from 'oneslash-design-system/components/textarea';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: Changes

Use when: The agent has changes ready to apply, and one line for each file is enough.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `List`, `Message`, `Modal`, `Paragraph`, `Stack`, `StepList`, `Surface`, `Tag`, `Textarea`, `TimeStamp`, `UserImage`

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
import Modal from 'oneslash-design-system/components/modal';
import List from 'oneslash-design-system/components/list';
import StepList, { type StepListStep } from 'oneslash-design-system/components/stepList';
import Textarea from 'oneslash-design-system/components/textarea';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you update the pricing page for the new plans?' };
const proposedAt = new Date('2025-01-15T11:44:00Z');

// The changes are a list of the files they touch, each with what changes in it. The case 'Review of an agent's changes' shows the lines with `Diff`.
const changedFiles = [
  { path: 'pages/pricing.tsx', change: 'Adds the Team plan to the page.' },
  { path: 'data/plans.json', change: 'Sets the Pro price to $15 and adds the Team plan at $25 per seat.' },
  { path: 'components/planTable.tsx', change: 'Adds a column for the Team plan.' },
];

// The run after 'Apply Changes': one step per file.
const runSteps = changedFiles.map((f) => `Change ${f.path}`);

const reply = 'The three files are changed. The pricing page shows the new plans.';

type Status = 'open' | 'requesting' | 'redoing' | 'approved' | 'cancelled';
type Run = 'running' | 'stopping' | 'stopped' | 'done';

// Finished steps keep a check, the current one runs, and while it runs the steps the agent has not started are not shown.
// Once the run is stopped, the whole list shows: the step it stopped on and the steps after it are cancelled.
function stepsUpTo(current: number, stopped = false): StepListStep[] {
  return (stopped ? runSteps : runSteps.slice(0, current + 1)).map((label, i) => ({ label, status: i < current ? 'done' : stopped ? 'cancelled' : 'running' }));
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

export default function AgentPlanProposalChanges() {
  const [status, setStatus] = useState<Status>('open');
  const [pending, setPending] = useState<'approve' | 'cancel' | 'send' | null>(null);
  const [viewing, setViewing] = useState(false);
  const [draft, setDraft] = useState('');
  // The run after 'Apply Changes', in its own progress row under the card.
  const [run, setRun] = useState<Run | null>(null);
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState(proposedAt);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const tick = useRef<ReturnType<typeof setInterval>>();
  const step = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const requestButton = useRef<Focusable>(null);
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
      if (at === runSteps.length - 1) {
        clearInterval(tick.current);
        setRun('done');
        return;
      }
      setCurrent(at + 1);
      advance(at + 1);
    }, 1500);
  }

  // The card stays as the record, and the run shows in its own progress row below it.
  // 'Apply Changes' is gone and 'Stop' is the control that took its place, so focus goes to 'Stop'.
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

  function startRequest() {
    if (pending) return;
    setDraft('');
    setStatus('requesting');
  }

  // 'Discard' leaves the sub-form and keeps the proposal open. 'Cancel' would cancel the whole proposal.
  function discard() {
    setStatus('open');
    focusNext.current = () => requestButton.current?.focus();
  }

  const empty = draft.trim() === '';

  // 'Send' gives the agent what should change. The card's buttons go, and the agent redoes the changes.
  // Nothing takes their place: a real app moves focus to the message box.
  function send() {
    if (pending || empty) return;
    setPending('send');
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setStatus('redoing');
    }, 1200);
  }

  // A real app takes the count from the server's answer. Here the file that was being changed when the run
  // stopped may be partly changed, so the note says so and does not claim it is untouched.
  const partFile = changedFiles[current].path;
  const stoppedNote = current === 0
    ? `Stopped before any file was done. ${partFile} may be partly changed. Check it.`
    : `Stopped after ${current} of ${runSteps.length} files. ${partFile} may be partly changed. Check it.`;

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
                  <Heading level={2} size="subtitle1">Changes ready</Heading>
                  {status === 'approved' && <Tag variant="contained" size="small" color="success" label="Applied" />}
                  {status === 'cancelled' && <Tag variant="contained" size="small" label="Cancelled" />}
                </Cluster>
                <Paragraph measure="none">These changes set the Pro price to $15 and add the Team plan to the pricing page. Three files change.</Paragraph>
                {(status === 'open' || status === 'requesting') && (
                  <Cluster>
                    <Button size="small" type="secondary" state="enabled" label="View Changes" onClickButton={() => setViewing(true)} />
                  </Cluster>
                )}
                {status === 'requesting' && (
                  <Textarea
                    id="agent-plan-proposal-change-request"
                    label="What should change?"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onSubmit={send}
                    autoFocus
                    disabled={pending === 'send'}
                  />
                )}
                {status === 'redoing' && (
                  <Paragraph measure="none">Acme Agent is redoing the changes. It posts a new card when they are ready.</Paragraph>
                )}
                {/* The product sets the waiting time and counts it down. When it is up, the card is marked Cancelled. */}
                {(status === 'open' || status === 'requesting') && (
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then cancels.</Paragraph>
                )}
                {status === 'open' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'approve' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={() => decide('cancel')} />
                    <Button ref={requestButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Request Changes" onClickButton={startRequest} />
                    {/* The product writes this label, never the agent. */}
                    <Button size="small" type="primary" state={pending === 'cancel' ? 'disabled' : 'enabled'} label="Apply Changes" loading={pending === 'approve'} onClickButton={() => decide('approve')} />
                  </Cluster>
                )}
                {status === 'requesting' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'send' ? 'disabled' : 'enabled'} label="Discard" onClickButton={discard} />
                    <Button size="small" type="primary" state={empty ? 'disabled' : 'enabled'} label="Send" loading={pending === 'send'} onClickButton={send} />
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
                  <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current, true)} />
                  <Paragraph measure="none">{stoppedNote}</Paragraph>
                </Stack>
              ) : (
                // A real app wraps this part in a polite live region, since StepList has none.
                <Stack gap="medium">
                  <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>
                  <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current)} />
                </Stack>
              )}
            </Message>
          )}
        </Stack>
      </Stack>
      <Modal
        isOpen={viewing}
        title="Changed Files"
        onClose={() => setViewing(false)}
        actions={<Button size="small" type="tertiary" state="enabled" label="Close" onClickButton={() => setViewing(false)} />}
      >
        <Paragraph measure="none">These files change when you apply the changes.</Paragraph>
        <List
          marker="dot"
          size="body1"
          items={changedFiles.map((f) => (
            <Stack key={f.path} gap="small">
              <Paragraph mono measure="none">{f.path}</Paragraph>
              <Paragraph size="body2" tone="secondary" measure="none">{f.change}</Paragraph>
            </Stack>
          ))}
        />
      </Modal>
    </Center>
  );
}
```
