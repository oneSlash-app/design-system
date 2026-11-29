'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import Form from '../../components/form';
import TextField from '../../components/textField';
import Button from '../../components/button';
import { Stack } from '../../components/layout';

// The example checks nothing real and sends nothing. It accepts one made-up passphrase, 'acme-demo', so you can see both outcomes.
// A real page asks its server. The server checks the password and sets a cookie, and it sends the private content only to a visitor with that cookie. The page never holds the secret.
const PASSPHRASE = 'acme-demo';

export default function PasswordGatePage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  // A new key remounts the field with focus, so a wrong password leaves the cursor in the field, even after a click on the Button.
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const lockAgain = useRef<HTMLButtonElement | HTMLAnchorElement>(null);

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // The field is gone once the work shows, so focus moves to the first control in it.
  useEffect(() => {
    if (unlocked) lockAgain.current?.focus();
  }, [unlocked]);

  function handleSubmit() {
    if (checking) return;
    if (!password.trim()) {
      setError('Enter the password.');
      setAttempt((n) => n + 1);
      return;
    }
    setError('');
    setChecking(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setChecking(false);
      if (password === PASSPHRASE) {
        setUnlocked(true);
      } else {
        setError('That password is not right.');
        setAttempt((n) => n + 1);
      }
    }, 600);
  }

  if (unlocked) {
    return (
      <PageShell>
        <Stack gap="xlarge">
          <PageHeader level={1} title="Task threads, a case study" lede="How we moved decisions out of meetings and into the thread where the work happens." />
          <Paragraph tone="secondary">The screens, the notes and the decisions are here. Dana shares them with the people she is talking to.</Paragraph>
          <Stack align="start">
            <Button ref={lockAgain} size="medium" type="secondary" state="enabled" label="Lock Again" onClickButton={() => { setUnlocked(false); setPassword(''); }} />
          </Stack>
        </Stack>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <Surface padding="xlarge" minHeight="tall" align="center">
        <Stack gap="large">
          <Heading level={1} size="h5">This work is behind a password</Heading>
          <Paragraph>
            Dana shares it with the people she is talking to. If you do not have the password, <Link href="#contact">ask for it</Link>.
          </Paragraph>
          <Form aria-label="Private work" onSubmit={handleSubmit}>
            <TextField key={attempt} id="password-gate-password" label="Password" type="password" autoComplete="current-password" autoFocus={attempt > 0} value={password} error={Boolean(error)} errorText={error} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
            <Stack align="start">
              <Button size="medium" type="primary" state="enabled" label="View Work" htmlType="submit" loading={checking} />
            </Stack>
          </Form>
        </Stack>
      </Surface>
    </PageShell>
  );
}
