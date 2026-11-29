'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SettingsSection from '../../components/settingsSection';
import StepList from '../../components/stepList';
import Progress from '../../components/progress';
import Alert from '../../components/alert';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

type Task = { id: string; label: string; detail: string; action: string; href: string; done: boolean };

// Things to set up that can wait. The app works without them. A real app reads them from the server.
const first: Task[] = [
  { id: 'workspace', label: 'Name your workspace', detail: 'Done Nov 14, 2026', action: 'Rename Workspace', href: '/settings/workspace', done: true },
  { id: 'invite', label: 'Invite your team', detail: 'Done Nov 14, 2026', action: 'Invite People', href: '/settings/members', done: true },
  { id: 'calendar', label: 'Connect a calendar', detail: 'In Settings, under Integrations', action: 'Connect Calendar', href: '/settings/integrations', done: false },
  { id: 'project', label: 'Create your first project', detail: 'On the Projects page', action: 'Create Project', href: '/projects/new', done: false },
];

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

export default function OnboardingChecklist() {
  const [tasks, setTasks] = useState(first);
  const [hidden, setHidden] = useState(false);
  const page = useRef<HTMLHeadingElement>(null);
  const hideButton = useRef<Focusable>(null);
  const firstAction = useRef<Focusable>(null);
  const toastIds = useRef<string[]>([]);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it closes every toast it opened.
  useEffect(() => () => {
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const done = tasks.filter((t) => t.done).length;
  const waiting = tasks.filter((t) => !t.done);
  const allDone = waiting.length === 0;

  // A real app lets the link go to its page, and the step is done when the person comes back.
  // The example marks it done here, so the end of the checklist shows.
  function finish(event: { preventDefault: () => void }, id: string) {
    event.preventDefault();
    const next = tasks.map((t) => (t.id === id ? { ...t, done: true, detail: 'Done Nov 16, 2026' } : t));
    setTasks(next);
    // The pressed link goes away. Focus goes to the next link, or to 'Hide Checklist' after the last one.
    focusNext.current = next.every((t) => t.done)
      ? () => hideButton.current?.focus({ preventScroll: true })
      : () => firstAction.current?.focus({ preventScroll: true });
  }

  // The checklist leaves the home page for good. Its Button goes with it, so focus goes to the page's heading.
  function hide() {
    setHidden(true);
    toastIds.current.push(toast({ type: 'success', message: 'Setup checklist hidden.' }));
    focusNext.current = () => page.current?.focus({ preventScroll: true });
  }

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading ref={page} tabIndex={-1} level={1} size="h5">Home</Heading>
        {!hidden && (
          <SettingsSection title="Set up Acme" description="The app works without these. Finish them when you are ready." id="onboarding-checklist-setup">
            <Stack gap="large">
              <Progress kind="share" label="Set up" value={done} max={tasks.length} valueText={`${done} of ${tasks.length} done`} />
              <StepList aria-label="Setup steps" steps={tasks.map((t) => ({ label: t.label, detail: t.detail, status: t.done ? 'done' : 'waiting' }))} />
              {allDone ? (
                <Stack gap="medium" align="start">
                  {/* An inline Alert is a polite status, so a screen reader hears it. */}
                  <Alert variant="inline" type="success" autoDismiss={false} message="Acme is set up." />
                  <Button ref={hideButton} size="small" type="tertiary" state="enabled" label="Hide Checklist" onClickButton={hide} />
                </Stack>
              ) : (
                // Each waiting step links to the place where it is done.
                <Cluster gap="small">
                  {waiting.map((t, i) => (
                    <Button
                      key={t.id}
                      ref={i === 0 ? firstAction : undefined}
                      size="small"
                      type="secondary"
                      state="enabled"
                      label={t.action}
                      href={t.href}
                      onClickButton={(event: { preventDefault: () => void }) => finish(event, t.id)}
                    />
                  ))}
                </Cluster>
              )}
            </Stack>
          </SettingsSection>
        )}
        <Paragraph tone="secondary" measure="none">Your projects and comments show here.</Paragraph>
      </Stack>
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
    </Center>
  );
}
