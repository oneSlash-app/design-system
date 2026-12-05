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
import SettingsSection from '../../components/settingsSection';
import Diff, { diffLines } from '../../components/diff';
import { Center, Cluster, Stack } from '../../components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
type Decision = 'accepted' | 'rejected';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you check the pricing page for mistakes?' };
const proposedAt = new Date('2026-11-16T14:33:00Z');

// Three changes that each stand alone. A real app gets the lines from the server.
const changes = [
  {
    id: 'heading',
    path: 'pages/pricing.tsx',
    what: "Fixes the spelling of 'Business' in a heading.",
    before: ['<Section>', '  <h2>Busines plan</h2>', '  <PlanTable />', '</Section>'],
    after: ['<Section>', '  <h2>Business plan</h2>', '  <PlanTable />', '</Section>'],
  },
  {
    id: 'price',
    path: 'data/plans.json',
    what: 'Shows the Pro price with cents.',
    before: ['  { "id": "free", "price": "$0.00" },', '  { "id": "pro", "price": "$8" }'],
    after: ['  { "id": "free", "price": "$0.00" },', '  { "id": "pro", "price": "$8.00" }'],
  },
  {
    id: 'terms',
    path: 'components/footer.tsx',
    what: 'Points the Terms link at its new address.',
    before: ['<Link href="/terms-of-service">', '  Terms', '</Link>'],
    after: ['<Link href="/legal/terms">', '  Terms', '</Link>'],
  },
].map((c) => ({ id: c.id, path: c.path, what: c.what, lines: diffLines(c.before.join('\n'), c.after.join('\n')) }));

type Status = 'open' | 'applied' | 'rejected';

function changesWord(n: number) {
  return n === 1 ? 'Change' : 'Changes';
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

export default function AgentChangesReviewPerChange() {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [status, setStatus] = useState<Status>('open');
  const [pending, setPending] = useState<'apply' | 'reject' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  // Each change's 'Accept' by change id, so focus can move to the next change that is not decided.
  const acceptButtons = useRef<Record<string, Focusable>>({});
  const applyButton = useRef<Focusable>(null);
  const rejectAllButton = useRef<Focusable>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const accepted = changes.filter((c) => decisions[c.id] === 'accepted').length;
  const undecided = changes.filter((c) => !decisions[c.id]).length;

  // Deciding only marks the change. Nothing is applied until 'Apply'.
  // The Buttons that had focus are gone, so focus goes to the next change that is not decided, after this one first.
  // When every change is decided it goes to 'Apply', or to 'Reject All' when none was accepted, since 'Apply' is then disabled.
  function decide(id: string, decision: Decision) {
    if (pending || status !== 'open') return;
    const next = { ...decisions, [id]: decision };
    setDecisions(next);
    const at = changes.findIndex((c) => c.id === id);
    const order = [...changes.slice(at + 1), ...changes.slice(0, at)];
    const nextOpen = order.find((c) => !next[c.id]);
    const anyAccepted = changes.some((c) => next[c.id] === 'accepted');
    focusNext.current = () =>
      (nextOpen ? acceptButtons.current[nextOpen.id] : anyAccepted ? applyButton.current : rejectAllButton.current)?.focus();
  }

  // 'Undo' goes away with the Tag, so focus goes to the change's 'Accept'.
  function undo(id: string) {
    if (pending || status !== 'open') return;
    setDecisions((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    focusNext.current = () => acceptButtons.current[id]?.focus();
  }

  // Done once: the Buttons go away, so a second press cannot apply or reject again.
  // Nothing takes their place: a real app moves focus to the message box.
  function finish(action: 'apply' | 'reject') {
    if (pending || status !== 'open') return;
    if (action === 'apply' && accepted === 0) return;
    setPending(action);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      if (action === 'reject') {
        setDecisions(Object.fromEntries(changes.map((c) => [c.id, 'rejected' as Decision])));
        setStatus('rejected');
        return;
      }
      setStatus('applied');
    }, 1200);
  }

  const reason =
    accepted === 0
      ? 'Accept at least one change to apply it.'
      : undecided > 0
        ? `${undecided} ${undecided === 1 ? 'change is' : 'changes are'} not decided. Applying leaves ${undecided === 1 ? 'it' : 'them'} out.`
        : `${accepted} of ${changes.length} changes will be applied.`;

  const left = changes.length - accepted;
  const doneLine =
    status === 'applied'
      ? `Applied ${accepted} ${changesWord(accepted).toLowerCase()}. ${left} ${left === 1 ? 'change was' : 'changes were'} not applied.`
      : 'Rejected every change. Nothing was changed.';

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
              <Stack gap="large">
                <Stack gap="small">
                  {/* A real app announces the decided Tag in a polite live region. */}
                  <Cluster gap="small">
                    <Heading level={2} size="h6">Fixes ready</Heading>
                    {status === 'applied' && <Tag variant="contained" size="small" color="success" label="Applied" />}
                    {status === 'rejected' && <Tag variant="contained" size="small" label="Rejected" />}
                  </Cluster>
                  <Paragraph measure="none">I found three mistakes on the pricing page. Each fix stands alone, so pick the ones you want. Nothing changes until you apply.</Paragraph>
                </Stack>
                {changes.map((c) => {
                  const decision = decisions[c.id];
                  return (
                    <SettingsSection key={c.id} level={3} title={c.path} description={c.what}>
                      <Diff id={`agent-changes-review-per-change-${c.id}`} label={`Changes to ${c.path}`} lines={c.lines} wrap />
                      {decision ? (
                        // The Tag says the decision in words, so color is never the only sign.
                        <Cluster gap="small">
                          <Tag variant="contained" size="small" color={decision === 'accepted' ? 'success' : 'default'} label={decision === 'accepted' ? 'Accepted' : 'Rejected'} />
                          {status === 'open' && (
                            <Button size="small" type="tertiary" state={pending ? 'disabled' : 'enabled'} label="Undo" aria-label={`Undo the decision on ${c.path}`} onClickButton={() => undo(c.id)} />
                          )}
                        </Cluster>
                      ) : (
                        <Cluster gap="small">
                          <Button
                            ref={(el) => { acceptButtons.current[c.id] = el; }}
                            size="small"
                            type="secondary"
                            state={pending ? 'disabled' : 'enabled'}
                            label="Accept"
                            aria-label={`Accept the change to ${c.path}`}
                            onClickButton={() => decide(c.id, 'accepted')}
                          />
                          <Button size="small" type="tertiary" state={pending ? 'disabled' : 'enabled'} label="Reject" aria-label={`Reject the change to ${c.path}`} onClickButton={() => decide(c.id, 'rejected')} />
                        </Cluster>
                      )}
                    </SettingsSection>
                  );
                })}
                {status === 'open' && (
                  <Stack gap="small">
                    {/* The product sets the waiting time and counts it down. When it is up, nothing is applied. */}
                    <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then cancels.</Paragraph>
                    <Paragraph id="agent-changes-review-per-change-reason" size="body2" tone="secondary" measure="none">{reason}</Paragraph>
                    <Cluster gap="small">
                      <Button ref={rejectAllButton} size="small" type="tertiary" state={pending === 'apply' ? 'disabled' : 'enabled'} label="Reject All" loading={pending === 'reject'} onClickButton={() => finish('reject')} />
                      {/* The count is always the accepted count. With none accepted it is disabled, and the line above says why. */}
                      <Button
                        ref={applyButton}
                        size="small"
                        type="primary"
                        state={accepted === 0 || pending === 'reject' ? 'disabled' : 'enabled'}
                        label={`Apply ${accepted} ${changesWord(accepted)}`}
                        aria-describedby="agent-changes-review-per-change-reason"
                        loading={pending === 'apply'}
                        onClickButton={() => finish('apply')}
                      />
                    </Cluster>
                  </Stack>
                )}
              </Stack>
            </Surface>
          </Message>
          {status !== 'open' && (
            // One line in the thread on what was applied, under the card.
            <Message compact aria-label={`${agentName}, agent`}>
              <Paragraph measure="none">{doneLine}</Paragraph>
            </Message>
          )}
        </Stack>
      </Stack>
    </Center>
  );
}
