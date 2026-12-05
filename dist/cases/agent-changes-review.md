# Review of an agent's changes

The agent has changed files or other work and a person reviews the changes before they are applied.

For: an agent

## Do

- Follow the rule 'An agent asks before a risky action': nothing is applied until the person presses the apply Button.
- Show the changes themselves, each file in a `Diff`, not a summary of them. `Diff` marks each line with a `+` or `-` and hidden text, so color is never the only sign.
- Put each file in an `Accordion` item titled with its path, with the first one open, when the changes belong together. Say the count in `secondTitle`: '13 added, 3 removed'.
- Say the size of the whole change above the files: '3 files, 24 lines added, 6 removed'. Count it from the lines, not by hand.
- Order the Buttons 'Cancel', 'Request Changes', then 'Apply Changes' as the primary Button, under the files.
- Mark the card 'Cancelled' on 'Cancel', and add one line under it: 'Cancelled. Nothing was changed.'
- Show the waiting time above the Buttons while the card is open: 'Waits 10 more minutes, then cancels.'
- Open a `Textarea` labelled 'What should change?' on 'Request Changes', with 'Discard' and 'Send', as the case 'Plan proposal' does.
- Give each change its own `SettingsSection`, titled with the file or the thing it changes, when each change stands alone. Put its `Diff` and its Buttons in it.
- Give each change 'Accept' as a small secondary Button and 'Reject' as a small tertiary one. Name the change in each `aria-label`: 'Accept the change to data/plans.json'.
- Show an 'Accepted' or 'Rejected' `Tag` on a decided change, with an 'Undo' tertiary Button in place of its Buttons.
- Move focus after 'Accept' or 'Reject' to the next change that is not decided, on its first Button. When none is left, move it to the apply Button.
- Move focus to 'Reject All' when none is left and none was accepted, and to the change's 'Accept' after 'Undo'.
- Count the accepted changes in the apply Button's label: 'Apply 2 Changes'. With none accepted it is disabled, and a line under the changes says why: 'Accept at least one change to apply it.'
- Say how many changes are not decided yet, and that applying leaves them out.
- Make the pressed Button `loading` and keep its label. Disable the others while the request runs.
- Mark the card with an 'Applied', 'Rejected' or 'Cancelled' `Tag` once it is done, remove its Buttons and say in one line what was applied.

## Don't

- Do not apply a change on 'Accept'. Applying is one step at the end.
- Do not show added and removed lines by color alone.
- Do not replace the changes with a list of file names.
- Do not change the apply Button's label while it is loading, such as to 'Applying...'.
- Do not let a second press on a decided card apply or reject it again.

## Option: All at once

Use when: The changes belong together, such as one fix across files.

Uses: `Accordion`, `Button`, `Center`, `Cluster`, `Diff`, `Heading`, `Message`, `Paragraph`, `Stack`, `Surface`, `Tag`, `Textarea`, `TimeStamp`, `UserImage`, `diffLines`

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
import Accordion from 'oneslash-design-system/components/accordion';
import Diff, { diffLines } from 'oneslash-design-system/components/diff';
import Textarea from 'oneslash-design-system/components/textarea';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: Change by change

Use when: Each change stands alone and a person may want only some.

Uses: `Button`, `Center`, `Cluster`, `Diff`, `Heading`, `Message`, `Paragraph`, `SettingsSection`, `Stack`, `Surface`, `Tag`, `TimeStamp`, `UserImage`, `diffLines`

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
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import Diff, { diffLines } from 'oneslash-design-system/components/diff';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```
