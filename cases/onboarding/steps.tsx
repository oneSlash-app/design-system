'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Form from '../../components/form';
import TextField from '../../components/textField';
import Alert from '../../components/alert';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

const titles = ['Name your workspace', 'Invite your team', 'You are set'];

// A small check: some text, an @, then some text.
function looksLikeEmail(value: string) {
  return /^[^@\s]+@[^@\s]+$/.test(value);
}

function addresses(text: string) {
  return text.split(',').map((a) => a.trim()).filter(Boolean);
}

// `failOn` makes the workspace request fail once, so a test can see the error. A real app leaves it out.
export default function OnboardingSteps({ failOn }: { failOn?: 'workspace' } = {}) {
  const [step, setStep] = useState(0);
  // What the person typed stays in state, so Back shows it again.
  const [name, setName] = useState('');
  const [emails, setEmails] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // How many invites went out. null when the person skipped the step.
  const [invited, setInvited] = useState<number | null>(null);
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
    if (!name.trim()) {
      setNameError('Enter a name for your workspace.');
      return;
    }
    setLoading(true);
    // Stands in for the request to the server. The step and its Buttons stay while it runs.
    timer.current = setTimeout(() => {
      setLoading(false);
      if (failOn === 'workspace' && !failed.current) {
        failed.current = true;
        setError('The workspace was not created. Try again.');
        return;
      }
      go(1);
    }, 1200);
  }

  function sendInvites() {
    if (loading) return;
    setError('');
    setEmailError('');
    const list = addresses(emails);
    if (list.length === 0) {
      setEmailError('Enter an email address, or choose Skip for Now.');
      return;
    }
    const wrong = list.find((a) => !looksLikeEmail(a));
    if (wrong) {
      setEmailError(`Check ${wrong}. Enter an address like name@example.com.`);
      return;
    }
    setLoading(true);
    // Stands in for the request to the server. A failed request shows an inline error Alert, as on the first step.
    timer.current = setTimeout(() => {
      setLoading(false);
      setInvited(list.length);
      go(2);
    }, 1200);
  }

  // Skip sends nothing and goes on at once.
  function skip() {
    if (loading) return;
    setInvited(null);
    go(2);
  }

  const workspace = name.trim();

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
            <Button size="medium" type="tertiary" state="enabled" label="Back" decoIcon="ChevronLeft" onClickButton={back} />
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
            {invited === null
              ? `${workspace} is ready. No invites were sent. You can invite your team later in Settings, under Members.`
              : `${workspace} is ready. Invites went to ${invited} ${invited === 1 ? 'person' : 'people'}.`}
          </Paragraph>
          <Cluster gap="small" justify="between">
            <Button size="medium" type="tertiary" state="enabled" label="Back" decoIcon="ChevronLeft" onClickButton={back} />
            {/* A real app goes to the new workspace. */}
            <Button size="medium" type="primary" state="enabled" label="Go to Workspace" href="/workspace" />
          </Cluster>
        </Stack>
      )}
    </Center>
  );
}
