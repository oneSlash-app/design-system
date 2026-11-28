# Plan proposal

The agent is about to change shared work and needs the person to approve it first.

**Not built yet:** Scindo's plan button reads 'Proceed' and comes first, and its buttons change label while loading, such as 'Proceeding...' and 'Cancelling...'. Its plan card has no View Changes button and shows no waiting time. Scindo's Apple app shows no plan card.

## Do

- Follow the rule 'An agent asks before a risky action': the agent does nothing until the person presses 'Approve'.
- Put the card in the agent's `Message`, in a `Surface` with a heading, the plan, then the buttons.
- List every step in a `<StepList numbered>`, in the order the agent will do them, each one waiting.
- Offer 'View Changes' when the changes are ready, so the person sees them before they approve. It opens a `Modal` that lists them.
- List the changed files in that Modal. ODS has no diff part yet.
- Order the buttons 'Cancel', 'Edit', then 'Approve' as the primary Button, at the start of the row under the plan.
- Let the product write the label 'Approve'. The agent never writes the label of an approve or merge button.
- Show the waiting time on the card while it waits: 'Waits until 3:40 PM, then cancels.'
- Make the pressed Button `loading` and keep its label. Disable the others while the request runs.
- Mark the card with an 'Approved' or 'Cancelled' `Tag` once it is decided, and remove its buttons.
- Post one line on what was not done when it is cancelled: 'Acme Agent did not change the pricing page.'
- Mark the card Cancelled when the waiting time is up, with the same line on what was not done.
- Turn the steps into a `Textarea` on 'Edit', one step per line, with 'Cancel' and 'Save'. 'Save' returns to the plan, still waiting for a yes.
- Show the run's progress, with its 'Stop', as the case 'Agent at work' does once the plan is approved.
- Move focus to the field when 'Edit' opens it, and back to 'Edit' after 'Save' or 'Cancel'.
- Move focus to the message box once the card is decided, since its buttons are gone.

## Don't

- Do not carry out any step before the person approves.
- Do not replace the steps or the changes with a one-line summary.
- Do not label the approve button 'Proceed', 'Confirm' or 'OK', or let the agent choose its label.
- Do not change a Button's label while it is loading, such as to 'Proceeding...'.
- Do not let a second click on a decided card approve or cancel it again.
- Do not treat no answer as approval.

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
import StepList from 'oneslash-design-system/components/stepList';
import Textarea from 'oneslash-design-system/components/textarea';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you update the pricing page for the new plans?' };
const proposedAt = new Date('2025-01-15T11:41:00Z');

const firstSteps = [
  'Change the Pro price from $12 to $15',
  'Add the Team plan at $25 per seat',
  'Update the plan table on the pricing page',
  'Open a pull request for review',
];

type Status = 'open' | 'editing' | 'approved' | 'cancelled';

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
  const [pending, setPending] = useState<'approve' | 'cancel' | null>(null);
  const [draft, setDraft] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Decided once: the buttons go away, so a second click cannot approve or cancel it again.
  function decide(action: 'approve' | 'cancel') {
    if (pending || status !== 'open') return;
    setPending(action);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setStatus(action === 'approve' ? 'approved' : 'cancelled');
    }, 1200);
  }

  function startEditing() {
    setDraft(steps.join('\n'));
    setStatus('editing');
  }

  const draftSteps = draft.split('\n').map((s) => s.trim()).filter((s) => s !== '');

  // Back to the plan with the new steps, still waiting for a yes.
  function save() {
    if (draftSteps.length === 0) return;
    setSteps(draftSteps);
    setStatus('open');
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
            meta={agentMeta(proposedAt)}
          >
            <Surface padding="small">
              <Stack gap="medium">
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
                    autoFocus
                    maxRows={10}
                  />
                ) : (
                  // Every step, in the order the agent will do them. Once approved, the first one runs;
                  // once cancelled, every step is marked cancelled.
                  <StepList
                    numbered
                    aria-label="Proposed plan"
                    steps={steps.map((label, i) => ({
                      label,
                      status: status === 'cancelled' ? 'cancelled' : status === 'approved' && i === 0 ? 'running' : 'waiting',
                    }))}
                  />
                )}
                {status === 'cancelled' && <Paragraph measure="none">Acme Agent did not change the pricing page.</Paragraph>}
                {/* The product sets the waiting time. When it is up, the card is marked Cancelled. */}
                {status === 'open' && <Paragraph size="caption" tone="secondary" measure="none">Waits until 3:40 PM, then cancels.</Paragraph>}
                {status === 'open' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'approve' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={() => decide('cancel')} />
                    <Button size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Edit" onClickButton={startEditing} />
                    {/* The product writes this label, never the agent. */}
                    <Button size="small" type="primary" state={pending === 'cancel' ? 'disabled' : 'enabled'} label="Approve" loading={pending === 'approve'} onClickButton={() => decide('approve')} />
                  </Cluster>
                )}
                {status === 'editing' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={() => setStatus('open')} />
                    <Button size="small" type="primary" state={draftSteps.length === 0 ? 'disabled' : 'enabled'} label="Save" onClickButton={save} />
                  </Cluster>
                )}
              </Stack>
            </Surface>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Changes

Use when: The agent has changes ready to apply.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `List`, `Message`, `Modal`, `Paragraph`, `Stack`, `Surface`, `Tag`, `TimeStamp`, `UserImage`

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
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you update the pricing page for the new plans?' };
const proposedAt = new Date('2025-01-15T11:44:00Z');

// ODS has no diff part yet, so the changes are a list of the files they touch.
const changedFiles = ['pages/pricing.tsx', 'data/plans.json', 'components/planTable.tsx'];

type Status = 'open' | 'approved' | 'cancelled';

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
  const [pending, setPending] = useState<'approve' | 'cancel' | null>(null);
  const [viewing, setViewing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Decided once: the buttons go away, so a second click cannot approve or cancel it again.
  function decide(action: 'approve' | 'cancel') {
    if (pending || status !== 'open') return;
    setPending(action);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setStatus(action === 'approve' ? 'approved' : 'cancelled');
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
            meta={agentMeta(proposedAt)}
          >
            <Surface padding="small">
              <Stack gap="medium">
                <Cluster gap="small">
                  <Heading level={2} size="subtitle1">Changes ready</Heading>
                  {status === 'approved' && <Tag variant="contained" size="small" color="success" label="Approved" />}
                  {status === 'cancelled' && <Tag variant="contained" size="small" label="Cancelled" />}
                </Cluster>
                <Paragraph measure="none">These changes set the Pro price to $15 and add the Team plan to the pricing page. Three files change.</Paragraph>
                {status === 'cancelled' && <Paragraph measure="none">Acme Agent did not change any files.</Paragraph>}
                {status === 'open' && (
                  <>
                    <Cluster>
                      <Button size="small" type="secondary" state="enabled" label="View Changes" onClickButton={() => setViewing(true)} />
                    </Cluster>
                    {/* The product sets the waiting time. When it is up, the card is marked Cancelled. */}
                    <Paragraph size="caption" tone="secondary" measure="none">Waits until 3:40 PM, then cancels.</Paragraph>
                    <Cluster gap="small">
                      <Button size="small" type="tertiary" state={pending === 'approve' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={() => decide('cancel')} />
                      {/* The product writes this label, never the agent. */}
                      <Button size="small" type="primary" state={pending === 'cancel' ? 'disabled' : 'enabled'} label="Approve" loading={pending === 'approve'} onClickButton={() => decide('approve')} />
                    </Cluster>
                  </>
                )}
              </Stack>
            </Surface>
          </Message>
        </Stack>
      </Stack>
      <Modal
        isOpen={viewing}
        title="Changed Files"
        onClose={() => setViewing(false)}
        actions={<Button size="small" type="tertiary" state="enabled" label="Close" onClickButton={() => setViewing(false)} />}
      >
        <Paragraph measure="none">Approve changes these files.</Paragraph>
        <List
          marker="dot"
          size="body1"
          items={changedFiles.map((f) => <Paragraph key={f} mono measure="none">{f}</Paragraph>)}
        />
      </Modal>
    </Center>
  );
}
```

Seen in: Scindo.
