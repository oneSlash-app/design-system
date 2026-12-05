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
import Accordion from '../../components/accordion';
import Diff, { diffLines } from '../../components/diff';
import Textarea from '../../components/textarea';
import { Center, Cluster, Stack } from '../../components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you add the Business plan to the pricing page?' };
const proposedAt = new Date('2026-11-16T14:34:00Z');

// One change across three files: each file before and after. A real app gets the lines from the server.
const files = [
  {
    id: 'plans',
    path: 'data/plans.json',
    before: [
      '[',
      '  { "id": "free", "price": "$0.00" },',
      '  { "id": "pro", "price": "$8.00" }',
      ']',
    ],
    after: [
      '[',
      '  { "id": "free", "price": "$0.00" },',
      '  { "id": "pro", "price": "$8.00" },',
      '  { "id": "business", "price": "$16.00" }',
      ']',
    ],
  },
  {
    id: 'plan-table',
    path: 'ui/planTable.tsx',
    before: [
      'const columns = [',
      "  { id: 'free', title: 'Free' },",
      "  { id: 'pro', title: 'Pro' },",
      '];',
      '',
      'const rows = [',
      "  { feature: 'Members', free: '3', pro: '20' },",
      "  { feature: 'Agent replies', free: '50', pro: '500' },",
      "  { feature: 'Support', free: 'Email', pro: 'Email' },",
      '];',
    ],
    after: [
      'const columns = [',
      "  { id: 'free', title: 'Free' },",
      "  { id: 'pro', title: 'Pro' },",
      "  { id: 'business', title: 'Business' },",
      '];',
      '',
      'const rows = [',
      '  {',
      "    feature: 'Members',",
      "    free: '3', pro: '20', business: 'Any',",
      '  },',
      '  {',
      "    feature: 'Agent replies',",
      "    free: '50', pro: '500', business: '2,000',",
      '  },',
      '  {',
      "    feature: 'Support',",
      "    free: 'Email', pro: 'Email', business: 'Chat',",
      '  },',
      '];',
    ],
  },
  {
    id: 'pricing',
    path: 'pages/pricing.tsx',
    before: [
      "import PlanTable from '../ui/planTable';",
      '',
      'export default function Pricing() {',
      '  return (',
      '    <Page title="Pricing">',
      '      <PlanTable />',
      '    </Page>',
      '  );',
      '}',
    ],
    after: [
      "import PlanTable from '../ui/planTable';",
      "import ContactSales from '../ui/contactSales';",
      "import Faq from '../ui/faq';",
      '',
      'export default function Pricing() {',
      '  return (',
      '    <Page title="Plans and pricing">',
      '      <PlanTable highlight="business" />',
      '      <ContactSales',
      '        plan="business"',
      '        title="Business for larger teams"',
      '      />',
      '      <Faq />',
      '    </Page>',
      '  );',
      '}',
    ],
  },
].map((f) => {
  const lines = diffLines(f.before.join('\n'), f.after.join('\n'));
  return {
    id: f.id,
    path: f.path,
    lines,
    added: lines.filter((l) => l.kind === 'added').length,
    removed: lines.filter((l) => l.kind === 'removed').length,
  };
});

// Counted from the lines, so the summary always matches the files.
const added = files.reduce((n, f) => n + f.added, 0);
const removed = files.reduce((n, f) => n + f.removed, 0);
const summary = `${files.length} files, ${added} lines added, ${removed} removed`;

type Status = 'open' | 'requesting' | 'redoing' | 'applied' | 'cancelled';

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

export default function AgentChangesReviewAllAtOnce() {
  const [status, setStatus] = useState<Status>('open');
  const [pending, setPending] = useState<'apply' | 'cancel' | 'send' | null>(null);
  const [draft, setDraft] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const requestButton = useRef<Focusable>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Decided once: the Buttons go away, so a second press cannot apply or cancel it again.
  // Nothing takes their place: a real app moves focus to the message box.
  function decide(action: 'apply' | 'cancel') {
    if (pending || status !== 'open') return;
    setPending(action);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setStatus(action === 'apply' ? 'applied' : 'cancelled');
    }, 1200);
  }

  function startRequest() {
    if (pending) return;
    setDraft('');
    setStatus('requesting');
  }

  // 'Discard' leaves the field and keeps the changes open for review.
  function discard() {
    setStatus('open');
    focusNext.current = () => requestButton.current?.focus();
  }

  const empty = draft.trim() === '';

  // 'Send' tells the agent what should change. The Buttons go, and the agent redoes the changes.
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
                  {status === 'applied' && <Tag variant="contained" size="small" color="success" label="Applied" />}
                  {status === 'cancelled' && <Tag variant="contained" size="small" label="Cancelled" />}
                </Cluster>
                <Paragraph measure="none">These changes add the Business plan at $16.00 per member per month to the pricing page. They belong together, so they apply together.</Paragraph>
                <Paragraph size="body2" tone="secondary" measure="none">{summary}</Paragraph>
                {/* The changes themselves, one file per item, the first one open. */}
                <Accordion
                  id="agent-changes-review-all-at-once-files"
                  headingLevel={3}
                  defaultOpen={[files[0].id]}
                  items={files.map((f) => ({
                    id: f.id,
                    title: f.path,
                    secondTitle: `${f.added} added, ${f.removed} removed`,
                    content: <Diff id={`agent-changes-review-all-at-once-${f.id}`} label={`Changes to ${f.path}`} lines={f.lines} maxRows={16} wrap />,
                  }))}
                />
                {status === 'requesting' && (
                  <Textarea
                    id="agent-changes-review-all-at-once-request"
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
                {/* The product sets the waiting time and counts it down. When it is up, nothing is applied. */}
                {(status === 'open' || status === 'requesting') && (
                  <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then cancels.</Paragraph>
                )}
                {status === 'open' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'apply' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={() => decide('cancel')} />
                    <Button ref={requestButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Request Changes" onClickButton={startRequest} />
                    {/* The product writes this label, never the agent. */}
                    <Button size="small" type="primary" state={pending === 'cancel' ? 'disabled' : 'enabled'} label="Apply Changes" loading={pending === 'apply'} onClickButton={() => decide('apply')} />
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
          {status === 'applied' && (
            // One line in the thread on what was applied, under the card.
            <Message compact aria-label={`${agentName}, agent`}>
              <Paragraph measure="none">Applied the changes to {files.length} files.</Paragraph>
            </Message>
          )}
          {status === 'cancelled' && (
            // One line in the thread on what was not done, under the card.
            <Message compact aria-label={`${agentName}, agent`}>
              <Paragraph measure="none">Cancelled. Nothing was changed.</Paragraph>
            </Message>
          )}
        </Stack>
      </Stack>
    </Center>
  );
}
