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
import StepList from '../../components/stepList';
import Textarea from '../../components/textarea';
import { Center, Cluster, Stack } from '../../components/layout';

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
