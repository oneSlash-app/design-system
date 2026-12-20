'use client';
import { useEffect, useRef, useState } from 'react';
import { FileText, ListChecks } from 'lucide-react';
import AppShell from '../../components/appShell';
import SidePane, { type SidePaneHandle } from '../../components/sidePane';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TitleBar from '../../components/titleBar';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Line from '../../components/line';
import Button from '../../components/button';
import Textarea from '../../components/textarea';
import Alert from '../../components/alert';
import { Cluster, Stack } from '../../components/layout';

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
