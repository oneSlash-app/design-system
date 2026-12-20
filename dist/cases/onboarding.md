# First-run setup

A person has just signed up, and the app needs a few things from them before it works or before it is fully set up.

For: an app

## Do

- Follow the rule 'A form error shows next to the problem'.
- Ask only for what the app cannot work without. Everything else goes in the checklist or in Settings.
- Say the count of steps up front, in words above the heading: 'Step 2 of 3'.
- Center each step in `<Center width="form">`, and title it with a `Heading level={1}` that names the step: 'Name your workspace'.
- Give the heading a `ref` and `tabIndex={-1}`, and move focus to it on every step change, so a screen reader hears where the person is.
- Put each step in its own `Form`. 'Continue' is the primary Button and submits it. Give the last step 'Go to Workspace'.
- Give every step after the first a tertiary 'Back'. Keep what the person typed in state, so Back shows it again.
- Save each step when the person continues. A person who leaves comes back to the first step not done, with what they entered.
- Make Back and Continue again change what was saved, never make it twice: the same workspace name goes on at once, and only new addresses are invited.
- Give an optional step a tertiary 'Skip for Now'. It sends nothing and goes on at once. The last step says what was sent, counting invites sent before Back.
- Make the pressed Button `loading` while the request runs, and keep the step, its fields and its label on screen.
- Keep the step and what was typed when a request fails. Show an inline error `Alert` at the top of the form, above the fields and the Buttons.
- Show a field's error on submit, under the field: 'Enter a name for your workspace.'
- Show what can wait as a `SettingsSection` on the home page: a `Progress kind="share"` with `valueText` such as '2 of 4 done', then a `StepList` of done and waiting steps.
- Link each waiting step to the place where it is done, such as 'Connect Calendar'.
- Say 'Acme is set up.' in an inline success `Alert` once every step is done, and offer a tertiary 'Hide Checklist'. Move focus to the page's heading when it hides.

## Don't

- Do not show progress as a bar of colored segments with no words.
- Do not disable Continue until a field is filled. Show the error on submit.
- Do not swap the step for a spinner while a request runs.
- Do not make a tour of the interface a step. Show help where the person needs it.
- Do not lose what the person typed when they go Back or a request fails.
- Do not make a second workspace or send an invite twice when the person goes Back and on again.
- Do not put a step the app can work without before the app. Put it in the checklist.

## Option: Steps before the app

Use when: Two to four steps a new person must pass before the app works, such as naming a workspace.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Form`, `Heading`, `Paragraph`, `Stack`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const titles = ['Name your workspace', 'Invite your team', 'You are set'];

// A small check: some text, an @, then some text.
function looksLikeEmail(value: string) {
  return /^[^@\s]+@[^@\s]+$/.test(value);
}

function addresses(text: string) {
  return text.split(',').map((a) => a.trim()).filter(Boolean);
}

// `failOn` makes the workspace request fail once, so a test can see the error. A real app leaves it out.
// A real app saves each step on Continue. A person who leaves comes back to the first step not done,
// with what they entered, and the steps before it show what was saved.
export default function OnboardingSteps({ failOn }: { failOn?: 'workspace' } = {}) {
  const [step, setStep] = useState(0);
  // What the person typed stays in state, so Back shows it again.
  const [name, setName] = useState('');
  const [emails, setEmails] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // What was saved: the workspace's name once it exists, and the addresses already invited.
  // Back and Continue again never make the workspace twice or send an invite twice.
  const [created, setCreated] = useState<string | null>(null);
  const [sent, setSent] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const failed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  // Set on a step change; run after the next render, once the new heading is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Each step change moves focus to the step's heading, so a screen reader reads where the person is.
  // The first step keeps focus where the page put it.
  function go(next: number) {
    setError('');
    setNameError('');
    setEmailError('');
    setStep(next);
    focusNext.current = () => heading.current?.focus({ preventScroll: true });
  }

  function back() {
    if (loading) return;
    go(step - 1);
  }

  function createWorkspace() {
    if (loading) return;
    setError('');
    setNameError('');
    const wanted = name.trim();
    if (!wanted) {
      setNameError('Enter a name for your workspace.');
      return;
    }
    // Already saved with this name: go on with no request.
    if (wanted === created) {
      go(1);
      return;
    }
    setLoading(true);
    // Stands in for the request to the server: it creates the workspace, or renames it when it exists.
    // The step and its Buttons stay while it runs.
    timer.current = setTimeout(() => {
      setLoading(false);
      if (failOn === 'workspace' && !failed.current) {
        failed.current = true;
        setError(created === null ? 'The workspace was not created. Try again.' : 'The workspace was not renamed. Try again.');
        return;
      }
      setCreated(wanted);
      go(1);
    }, 1200);
  }

  function sendInvites() {
    if (loading) return;
    setError('');
    setEmailError('');
    const list = addresses(emails);
    if (list.length === 0 && sent.length === 0) {
      setEmailError('Enter an email address, or choose Skip for Now.');
      return;
    }
    const wrong = list.find((a) => !looksLikeEmail(a));
    if (wrong) {
      setEmailError(`Check ${wrong}. Enter an address like name@example.com.`);
      return;
    }
    // Only addresses not yet invited are sent. With none, the step goes on at once.
    const fresh = list.filter((a) => !sent.includes(a));
    if (fresh.length === 0) {
      go(2);
      return;
    }
    setLoading(true);
    // Stands in for the request to the server. A failed request shows an inline error Alert, as on the first step.
    timer.current = setTimeout(() => {
      setLoading(false);
      setSent((s) => [...s, ...fresh]);
      go(2);
    }, 1200);
  }

  // Skip sends nothing and goes on at once. Invites already sent stay sent.
  function skip() {
    if (loading) return;
    go(2);
  }

  const workspace = created ?? name.trim();

  return (
    <Center width="form">
      <Stack gap="small">
        {/* The count of steps is said up front, in words. */}
        <Paragraph size="body2" tone="secondary" measure="none">{`Step ${step + 1} of ${titles.length}`}</Paragraph>
        <Heading ref={heading} tabIndex={-1} level={1} size="h5">{titles[step]}</Heading>
      </Stack>

      {step === 0 && (
        <Form aria-label={titles[0]} onSubmit={createWorkspace}>
          {/* A failed request keeps the step and what was typed, and says so above the fields and the Buttons. */}
          {error && <Alert type="error" variant="inline" message={error} showCloseButton onClose={() => setError('')} />}
          <TextField
            id="onboarding-steps-workspace"
            label="Workspace name"
            value={name}
            disabled={loading}
            error={Boolean(nameError)}
            errorText={nameError}
            helperText="Your team works here. You can change the name later."
            onChange={(e) => { setName(e.target.value); setNameError(''); }}
          />
          <Cluster gap="small">
            <Button size="medium" type="primary" state="enabled" label="Continue" htmlType="submit" loading={loading} />
          </Cluster>
        </Form>
      )}

      {step === 1 && (
        <Form aria-label={titles[1]} onSubmit={sendInvites}>
          {error && <Alert type="error" variant="inline" message={error} showCloseButton onClose={() => setError('')} />}
          <Paragraph measure="none">{`Invite the people you work with to ${workspace}. You can skip this and invite them later.`}</Paragraph>
          <TextField
            id="onboarding-steps-emails"
            label="Email addresses"
            type="email"
            value={emails}
            disabled={loading}
            error={Boolean(emailError)}
            errorText={emailError}
            helperText="Separate addresses with commas."
            onChange={(e) => { setEmails(e.target.value); setEmailError(''); }}
          />
          <Cluster gap="small" justify="between">
            <Button size="medium" type="tertiary" state="enabled" label="Back" decoIcon={ChevronLeft} onClickButton={back} />
            <Cluster gap="small">
              <Button size="medium" type="tertiary" state="enabled" label="Skip for Now" onClickButton={skip} />
              <Button size="medium" type="primary" state="enabled" label="Continue" htmlType="submit" loading={loading} />
            </Cluster>
          </Cluster>
        </Form>
      )}

      {step === 2 && (
        <Stack gap="large">
          <Paragraph measure="none">
            {sent.length === 0
              ? `${workspace} is ready. No invites were sent. You can invite your team later in Settings, under Members.`
              : `${workspace} is ready. Invites went to ${sent.length} ${sent.length === 1 ? 'person' : 'people'}.`}
          </Paragraph>
          <Cluster gap="small" justify="between">
            <Button size="medium" type="tertiary" state="enabled" label="Back" decoIcon={ChevronLeft} onClickButton={back} />
            {/* A real app goes to the new workspace. */}
            <Button size="medium" type="primary" state="enabled" label="Go to Workspace" href="/workspace" />
          </Cluster>
        </Stack>
      )}
    </Center>
  );
}
```

## Option: Checklist on the home page

Use when: Things to set up that can wait, shown on the home page until they are done.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `Paragraph`, `Progress`, `SettingsSection`, `Stack`, `StepList`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import StepList from 'oneslash-design-system/components/stepList';
import Progress from 'oneslash-design-system/components/progress';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple show the steps as a `NavigationStack` that pushes one `Form` per step, with Back in the navigation bar and Continue in a bottom bar, and post a screen-changed accessibility notification on each step. On Android use one screen per step with a `TopAppBar` back arrow, and the checklist as a card on the home screen.
