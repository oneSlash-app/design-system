# Plan sign-off

The agent wrote a plan for a task, and people approve it before the agent starts the work.

For: an agent

## Do

- Follow the rule 'An agent asks before a risky action': the agent starts nothing until every required person has said yes.
- Show the plan in a `SidePane` titled 'Plan' beside the task, as the case 'Side pane' says. A plan in a chat message stays a card, as the case 'Plan proposal' says.
- Write the plan as headed sections: a `Heading`, then a `Paragraph` or a `List` for each.
- Say who wrote the plan and when: 'Written by Acme Agent, Nov 16, 2026, 2:40 PM'.
- Put the sign-off at the end of the pane, after the whole plan.
- Give one approver 'Cancel', 'Request Changes', then 'Approve' as the primary Button, as the changes card of the case 'Plan proposal' does. 'Cancel' marks the plan Cancelled, and the agent does nothing. 'Request Changes' opens a `Textarea` labelled 'What should change?' with 'Discard' and 'Send', with the same focus rules.
- Show a team's count as `<Progress kind="share" label="Signed off">` with `valueText` such as '2 of 3 people'.
- List who signed and when in a `List`: 'Ben Carter, Nov 16, 2026'. Keep the list as the record once all have signed.
- Say by name who has not signed: 'Waiting for Dana Lee.'
- Show how long the plan waits, as the rule 'An agent cancels and reports when nobody answers' says: 'Waits until Nov 19, 2026, then cancels.' Notify each person who has not signed.
- Give a person who has not signed 'Request Changes' and 'Sign Off' as the primary Button. Give one who has signed a tertiary 'Withdraw Sign-Off'.
- Clear the sign-offs when the agent rewrites the plan after a request, and say so in the warning `Alert`.
- Show the gaps in an inline warning `Alert` when the agent finds some before a sign-off, with 'Review Plan' and 'Sign Off Anyway'. 'Review Plan' moves focus to the plan's first heading.
- Make the pressed Button `loading` and keep its label while the request runs.
- Remove the sign-offs when the plan changes, and say so in an inline warning `Alert`: 'The plan changed, so the 2 sign-offs were removed. Each person signs off again.'
- Show 'Signed off by everyone. Acme Agent starts the work.' in an inline success `Alert` once the last person signs, and remove the Buttons. The Alert is a polite status, so a screen reader hears it.
- Move focus to the pane's title when the Buttons go away and nothing takes their place.
- Give every inline `Alert` here `autoDismiss={false}`, so it stays until the state changes.

## Don't

- Do not let the agent start before every required person has signed off.
- Do not offer an override that skips the sign-offs, such as a commit for an admin.
- Do not change a Button's label while it is loading, such as to 'Checking...'.
- Do not title a confirm 'Sure?'. Name the action, as the rule 'A confirm says exactly what will happen' says.
- Do not show only faces for who signed. Write the names and the dates.

## Option: One person approves

Use when: One person approves the agent's plan before it starts.

Uses: `Alert`, `AppShell`, `Button`, `Cluster`, `Heading`, `IconButton`, `Line`, `List`, `MenuItem`, `Navigation`, `Paragraph`, `SidePane`, `Stack`, `Textarea`, `TitleBar`, `Tooltip`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { FileText, ListChecks } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import SidePane, { type SidePaneHandle } from 'oneslash-design-system/components/sidePane';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TitleBar from 'oneslash-design-system/components/titleBar';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Line from 'oneslash-design-system/components/line';
import Button from 'oneslash-design-system/components/button';
import Textarea from 'oneslash-design-system/components/textarea';
import Alert from 'oneslash-design-system/components/alert';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

type Status = 'open' | 'requesting' | 'redoing' | 'approved' | 'cancelled';
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const task = 'Launch checklist';

// The plan Acme Agent wrote, as headed sections.
const steps = [
  'Acme Agent updates the home page and its tests.',
  'Omar Reyes writes the new copy.',
  'Mia Park checks the screens on a phone.',
  'Ben Carter merges the pull request.',
];

// The places. A real app lets each link go to its page.
const sidebar = (
  <Navigation aria-label="Main">
    <MenuItem
      size="small"
      label="Tasks"
      icon={ListChecks}
      href="/tasks"
      isSelected
      aria-current="page"
      onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
    />
  </Navigation>
);

export default function PlanSignOffOneApprover() {
  const [navOpen, setNavOpen] = useState(false);
  // The person opened the plan from the task header. The example starts with the pane open.
  const [open, setOpen] = useState(true);
  const [status, setStatus] = useState<Status>('open');
  const [pending, setPending] = useState<'approve' | 'cancel' | 'send' | null>(null);
  const [draft, setDraft] = useState('');
  const pane = useRef<SidePaneHandle>(null);
  const requestButton = useRef<Focusable>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Acme Agent starts only after 'Approve'. 'Cancel' marks the plan Cancelled, and the agent does nothing.
  // Either way the Buttons go, and nothing takes their place, so focus goes to the pane's title.
  function decide(action: 'approve' | 'cancel') {
    if (pending || status !== 'open') return;
    setPending(action);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setStatus(action === 'cancel' ? 'cancelled' : 'approved');
      focusNext.current = () => pane.current?.focus();
    }, 1200);
  }

  function startRequest() {
    if (pending) return;
    setDraft('');
    setStatus('requesting');
  }

  // 'Discard' leaves the field and keeps the plan waiting. Focus goes back to 'Request Changes'.
  function discard() {
    setStatus('open');
    focusNext.current = () => requestButton.current?.focus({ preventScroll: true });
  }

  const empty = draft.trim() === '';

  // 'Send' gives the agent what should change. The Buttons go, and the agent rewrites the plan.
  function send() {
    if (pending || empty) return;
    setPending('send');
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setStatus('redoing');
      focusNext.current = () => pane.current?.focus();
    }, 1200);
  }

  return (
    <AppShell
      title="Tasks"
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      sidebar={sidebar}
      pane={
        open && (
          <SidePane ref={pane} title="Plan" onClose={() => setOpen(false)}>
            <Stack gap="large">
              <Stack gap="small">
                <Heading level={3} size="subtitle1">Goal</Heading>
                <Paragraph measure="none">Ship the new home page on Nov 20, 2026, with the sign-up form above the pricing table.</Paragraph>
              </Stack>
              <Stack gap="small">
                <Heading level={3} size="subtitle1">Steps</Heading>
                <List marker="number" items={steps} />
              </Stack>
              <Stack gap="small">
                <Heading level={3} size="subtitle1">Out of scope</Heading>
                <Paragraph measure="none">The pricing page stays as it is.</Paragraph>
              </Stack>
              <Paragraph size="caption" tone="secondary" measure="none">Written by Acme Agent, Nov 16, 2026, 2:40 PM</Paragraph>
              <Line />
              {/* The approval comes last, after the whole plan. */}
              <Stack gap="medium">
                <Heading level={3} size="subtitle1">Approval</Heading>
                {status === 'approved' ? (
                  // An inline Alert is a polite status, so a screen reader hears it.
                  <Alert variant="inline" type="success" autoDismiss={false} message="Approved by Dana Lee, Nov 16, 2026, 2:52 PM. Acme Agent starts the work." />
                ) : status === 'cancelled' ? (
                  <Alert variant="inline" type="info" autoDismiss={false} message="Cancelled. Nothing was changed." />
                ) : status === 'redoing' ? (
                  <Alert variant="inline" type="info" autoDismiss={false} message="Acme Agent is rewriting the plan. The new plan shows here when it is ready." />
                ) : (
                  <Paragraph measure="none">Acme Agent starts once Dana Lee approves this plan.</Paragraph>
                )}
                {status === 'requesting' && (
                  <Textarea
                    id="plan-sign-off-change-request"
                    label="What should change?"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onSubmit={send}
                    autoFocus
                    disabled={pending === 'send'}
                  />
                )}
                {status === 'open' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'approve' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={() => decide('cancel')} />
                    <Button ref={requestButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Request Changes" onClickButton={startRequest} />
                    {/* The product writes this label, never the agent. */}
                    <Button size="small" type="primary" state={pending === 'cancel' ? 'disabled' : 'enabled'} label="Approve" loading={pending === 'approve'} onClickButton={() => decide('approve')} />
                  </Cluster>
                )}
                {status === 'requesting' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'send' ? 'disabled' : 'enabled'} label="Discard" onClickButton={discard} />
                    <Button size="small" type="primary" state={empty ? 'disabled' : 'enabled'} label="Send" loading={pending === 'send'} onClickButton={send} />
                  </Cluster>
                )}
              </Stack>
            </Stack>
          </SidePane>
        )
      }
    >
      <Stack gap="large">
        <TitleBar
          title={task}
          actions={
            <Tooltip title="Plan">
              <IconButton
                color="iconOnly"
                state={open ? 'selected' : 'enabled'}
                size="medium"
                icon={FileText}
                ariaLabel={`Show the plan for ${task}`}
                aria-expanded={open}
                onClick={() => (open ? pane.current?.focus() : setOpen(true))}
              />
            </Tooltip>
          }
        />
        <Paragraph tone="secondary" measure="none">Acme Agent wrote a plan for this task. It waits for Dana Lee to approve it.</Paragraph>
      </Stack>
    </AppShell>
  );
}
```

## Option: Everyone signs off

Use when: Every member of the task signs off a shared plan, and work starts when all have.

Uses: `Alert`, `AppShell`, `Button`, `Cluster`, `Heading`, `IconButton`, `Line`, `List`, `MenuItem`, `Navigation`, `Paragraph`, `Progress`, `SidePane`, `Stack`, `Textarea`, `TitleBar`, `Tooltip`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { FileText, ListChecks } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import SidePane, { type SidePaneHandle } from 'oneslash-design-system/components/sidePane';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TitleBar from 'oneslash-design-system/components/titleBar';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Line from 'oneslash-design-system/components/line';
import Button from 'oneslash-design-system/components/button';
import Progress from 'oneslash-design-system/components/progress';
import Textarea from 'oneslash-design-system/components/textarea';
import Alert from 'oneslash-design-system/components/alert';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

type Step = 'waiting' | 'requesting' | 'gaps' | 'signed' | 'done';
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const task = 'Launch checklist';
// A real app reads this from the session.
const me = 'Dana Lee';

// Everyone on the task signs off. Acme Agent starts only when all have.
const members = ['Ben Carter', 'Omar Reyes', me];

const steps = [
  'Acme Agent updates the home page and its tests.',
  'Omar Reyes writes the new copy.',
  'Dana Lee checks the screens on a phone.',
  'Ben Carter merges the pull request.',
];

// The places. A real app lets each link go to its page.
const sidebar = (
  <Navigation aria-label="Main">
    <MenuItem
      size="small"
      label="Tasks"
      icon={ListChecks}
      href="/tasks"
      isSelected
      aria-current="page"
      onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
    />
  </Navigation>
);

export default function PlanSignOffTeam() {
  const [navOpen, setNavOpen] = useState(false);
  // The person opened the plan from the task header. The example starts with the pane open.
  const [open, setOpen] = useState(true);
  // Who signed and when, kept as the record.
  const [signers, setSigners] = useState([
    { name: 'Ben Carter', on: 'Nov 16, 2026' },
    { name: 'Omar Reyes', on: 'Nov 16, 2026' },
  ]);
  const [step, setStep] = useState<Step>('waiting');
  const [pending, setPending] = useState<'check' | 'sign' | 'send' | 'withdraw' | null>(null);
  const [draft, setDraft] = useState('');
  // After a rewrite: how many sign-offs it removed. The rewrite also closed the gaps the agent found.
  const [cleared, setCleared] = useState<number | null>(null);
  const pane = useRef<SidePaneHandle>(null);
  const firstHeading = useRef<HTMLHeadingElement>(null);
  const reviewButton = useRef<Focusable>(null);
  const requestButton = useRef<Focusable>(null);
  const signOffButton = useRef<Focusable>(null);
  const withdrawButton = useRef<Focusable>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const waitingFor = members.filter((m) => !signers.some((s) => s.name === m));
  const waitingLine = waitingFor.length === 1 ? waitingFor[0] : `${waitingFor.slice(0, -1).join(', ')} and ${waitingFor[waitingFor.length - 1]}`;

  // Dana's sign-off is in. When it was the last, Acme Agent starts: the Buttons go and focus goes to the pane's title.
  // Otherwise 'Withdraw Sign-Off' takes the place of 'Sign Off' and takes focus.
  function addMySignOff() {
    const next = [...signers, { name: me, on: 'Nov 16, 2026' }];
    setSigners(next);
    if (next.length === members.length) {
      setStep('done');
      focusNext.current = () => pane.current?.focus();
    } else {
      setStep('signed');
      focusNext.current = () => withdrawButton.current?.focus({ preventScroll: true });
    }
  }

  // Acme Agent checks the plan for gaps first. 'Sign Off' keeps its label while it checks.
  // The first plan has two, so 'Sign Off' gives way to 'Review Plan' and 'Sign Off Anyway', and focus goes to the first.
  function signOff() {
    if (pending) return;
    setPending('check');
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      if (cleared !== null) {
        addMySignOff();
        return;
      }
      setStep('gaps');
      focusNext.current = () => reviewButton.current?.focus({ preventScroll: true });
    }, 1200);
  }

  function startRequest() {
    if (pending) return;
    setDraft('');
    setStep('requesting');
  }

  // 'Discard' leaves the field and keeps the plan as it is. Focus goes back to 'Request Changes'.
  function discard() {
    setStep('waiting');
    focusNext.current = () => requestButton.current?.focus({ preventScroll: true });
  }

  const empty = draft.trim() === '';

  // 'Send' gives the agent what should change. The rewritten plan clears every sign-off, and the warning says so.
  // Focus goes to the pane's title, so the person reads the new plan from the top.
  function send() {
    if (pending || empty) return;
    setPending('send');
    // Stands in for the agent rewriting the plan.
    timer.current = setTimeout(() => {
      setPending(null);
      setCleared(signers.length);
      setSigners([]);
      setStep('waiting');
      focusNext.current = () => pane.current?.focus();
    }, 1200);
  }

  // Withdrawing puts Dana back on the waiting list, and 'Sign Off' comes back with focus.
  function withdraw() {
    if (pending) return;
    setPending('withdraw');
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setSigners((list) => list.filter((s) => s.name !== me));
      setStep('waiting');
      focusNext.current = () => signOffButton.current?.focus({ preventScroll: true });
    }, 1200);
  }

  // The person goes back to read the plan. The warning and its Buttons stay.
  function reviewPlan() {
    firstHeading.current?.focus();
  }

  function signOffAnyway() {
    if (pending) return;
    setPending('sign');
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      addMySignOff();
    }, 1200);
  }

  return (
    <AppShell
      title="Tasks"
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      sidebar={sidebar}
      pane={
        open && (
          <SidePane ref={pane} title="Plan" onClose={() => setOpen(false)}>
            <Stack gap="large">
              <Stack gap="small">
                <Heading ref={firstHeading} tabIndex={-1} level={3} size="subtitle1">Goal</Heading>
                <Paragraph measure="none">Ship the new home page on Nov 20, 2026, with the sign-up form above the pricing table.</Paragraph>
              </Stack>
              <Stack gap="small">
                <Heading level={3} size="subtitle1">Steps</Heading>
                <List marker="number" items={steps} />
              </Stack>
              <Stack gap="small">
                <Heading level={3} size="subtitle1">Out of scope</Heading>
                <Paragraph measure="none">The pricing page stays as it is.</Paragraph>
              </Stack>
              <Paragraph size="caption" tone="secondary" measure="none">{cleared === null ? 'Written by Acme Agent, Nov 16, 2026, 2:40 PM' : 'Rewritten by Acme Agent, Nov 16, 2026, 3:10 PM'}</Paragraph>
              <Line />
              {/* The sign-off comes last, after the whole plan. */}
              <Stack gap="medium">
                <Heading level={3} size="subtitle1">Sign-off</Heading>
                <Progress
                  kind="share"
                  label="Signed off"
                  value={signers.length}
                  max={members.length}
                  valueText={`${signers.length} of ${members.length} people`}
                />
                {signers.length > 0 && <List items={signers.map((s) => `${s.name}, ${s.on}`)} />}
                {cleared !== null && step !== 'done' && (
                  <Alert variant="inline" type="warning" autoDismiss={false} message={`The plan changed, so the ${cleared} sign-offs were removed. Each person signs off again.`} />
                )}
                {step === 'done' ? (
                  // An inline Alert is a polite status, so a screen reader hears it.
                  <Alert variant="inline" type="success" autoDismiss={false} message="Signed off by everyone. Acme Agent starts the work." />
                ) : (
                  <Paragraph measure="none">Waiting for {waitingLine}.</Paragraph>
                )}
                {step === 'requesting' && (
                  <Textarea
                    id="plan-sign-off-team-change-request"
                    label="What should change?"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onSubmit={send}
                    autoFocus
                    disabled={pending === 'send'}
                  />
                )}
                {step === 'gaps' && (
                  <Alert
                    variant="inline"
                    type="warning"
                    autoDismiss={false}
                    message="Acme Agent found 2 gaps in the plan."
                    secondMessage="No one owns the press kit. The support hand-off has no date."
                  />
                )}
                {step === 'waiting' && (
                  <Cluster gap="small">
                    <Button ref={requestButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Request Changes" onClickButton={startRequest} />
                    <Button ref={signOffButton} size="small" type="primary" state="enabled" label="Sign Off" loading={pending === 'check'} onClickButton={signOff} />
                  </Cluster>
                )}
                {step === 'requesting' && (
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'send' ? 'disabled' : 'enabled'} label="Discard" onClickButton={discard} />
                    <Button size="small" type="primary" state={empty ? 'disabled' : 'enabled'} label="Send" loading={pending === 'send'} onClickButton={send} />
                  </Cluster>
                )}
                {step === 'signed' && (
                  <Cluster gap="small">
                    <Button ref={withdrawButton} size="small" type="tertiary" state="enabled" label="Withdraw Sign-Off" loading={pending === 'withdraw'} onClickButton={withdraw} />
                  </Cluster>
                )}
                {step === 'gaps' && (
                  <Cluster gap="small">
                    <Button ref={reviewButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Review Plan" onClickButton={reviewPlan} />
                    <Button size="small" type="primary" state="enabled" label="Sign Off Anyway" loading={pending === 'sign'} onClickButton={signOffAnyway} />
                  </Cluster>
                )}
              </Stack>
            </Stack>
          </SidePane>
        )
      }
    >
      <Stack gap="large">
        <TitleBar
          title={task}
          actions={
            <Tooltip title="Plan">
              <IconButton
                color="iconOnly"
                state={open ? 'selected' : 'enabled'}
                size="medium"
                icon={FileText}
                ariaLabel={`Show the plan for ${task}`}
                aria-expanded={open}
                onClick={() => (open ? pane.current?.focus() : setOpen(true))}
              />
            </Tooltip>
          }
        />
        <Paragraph tone="secondary" measure="none">Acme Agent wrote a plan for this task. Everyone on the task signs it off before the work starts.</Paragraph>
      </Stack>
    </AppShell>
  );
}
```

## Native

On Apple show the plan in an inspector or a sheet, the count as a `ProgressView` with a value label, and the sign-off Buttons in a bottom bar. On Android use a side sheet or a bottom sheet with a `LinearProgressIndicator`.
