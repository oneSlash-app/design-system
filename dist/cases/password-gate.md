# Password gate

Some work is private. A visitor needs the password to read it, and someone who does not have it needs to know how to ask.

For: a marketing site

## Do

- Put the gate in a `Surface` with a heading that says what is behind it: 'This case study needs a password'. It is the h1 on a whole page and an h2 inside a page.
- Say in one line how to get access, with a `Link` to the contact page.
- Use a password `TextField` and a Button named 'View Work'. Put them in a `Form`, so Enter submits.
- Show a wrong password under the field: 'That password is not right.' Keep focus in the field and keep what was typed.
- Keep the Button's label while it checks, and make it `loading`.
- Keep the field enabled while it checks. A disabled field loses focus, and after a wrong password the cursor must still be in the field.
- Show the work when the password is right, and move focus to the first control in it.
- Follow the rule 'A confirm says exactly what will happen' for `modal`. Put 'Cancel' first and make the Modal title and its action the same words: 'View Work'.
- Let the server check the password and set the cookie. The server sends the private content only to a visitor with the cookie. The page never holds the password.
- Keep the summary and the facts in the page for `inline`, and leave the private part out of the HTML sent to a visitor without the cookie.

## Don't

- Do not send private content to the browser and hide it there, with a style or a check in the page. A visitor can still read it.
- Do not put the password in the page, in a script or in the address.
- Do not say which part of a password was wrong.
- Do not show a bare field with no word on what is behind it or how to ask.
- Do not change the Button's label while it checks.

## Option: The whole page is private

Use when: The whole page is private, and nothing on it is public.

Uses: `Button`, `Form`, `Heading`, `Link`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`, `Surface`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import { Stack } from 'oneslash-design-system/components/layout';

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
          <PageHeader level={1} title="Plan changes, a case study" lede="How we made a plan change clear before anyone pays." />
          <Paragraph tone="secondary">The screens, the notes and the decisions for this case study are here.</Paragraph>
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
          <Heading level={1} size="h5">This case study needs a password</Heading>
          <Paragraph>
            The password comes by email. <Link href="#contact">Ask for the password</Link>.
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
```

## Option: Part of the page is private

Use when: The summary and the facts stay readable, and the rest is behind the gate.

Uses: `Button`, `Figure`, `Form`, `Heading`, `Image`, `Link`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`, `Surface`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import { Stack } from 'oneslash-design-system/components/layout';

// The example checks nothing real and sends nothing. It accepts one made-up passphrase, 'acme-demo', so you can see both outcomes.
// A real page asks its server. The server checks the password and sets a cookie, and it sends the private content only to a visitor with that cookie. The page never holds the secret.

// A stand-in for a screen. A real page passes its own picture.
const screen =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1280 720'%3E%3Crect width='1280' height='720' fill='%23eef2f6'/%3E%3Crect x='120' y='120' width='460' height='480' rx='24' fill='%23ffffff'/%3E%3Crect x='680' y='120' width='480' height='220' rx='24' fill='%23dfe7ef'/%3E%3Crect x='680' y='380' width='480' height='220' rx='24' fill='%232f6b4f'/%3E%3C/svg%3E";

const PASSPHRASE = 'acme-demo';

export default function PasswordGateInline() {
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

  const header = (
    <PageHeader
      level={1}
      title="Plan changes, a case study"
      lede="How we made a plan change clear before anyone pays."
      facts={[
        { label: 'Role', value: 'Lead designer' },
        { label: 'Team', value: '4 people' },
        { label: 'Year', value: '2026' },
      ]}
    />
  );

  return (
    <PageShell>
      <Stack gap="giant">
        {/* The summary and the facts stay readable. Only the screens are behind the gate. */}
        <Stack gap="xlarge">
          {header}
          <Paragraph tone="secondary">People could not tell what a new plan would cost them. We showed the new price and the day it starts before the last step, and fewer people wrote to ask.</Paragraph>
        </Stack>
        {unlocked ? (
          <Stack gap="xlarge">
            <Figure crop={16 / 9} caption="The plan change, before the person pays.">
              <Image src={screen} alt="A plan change screen: the current plan beside the new plan, with the new price in green" width={1280} height={720} />
            </Figure>
            <Stack align="start">
              <Button ref={lockAgain} size="medium" type="secondary" state="enabled" label="Lock Again" onClickButton={() => { setUnlocked(false); setPassword(''); }} />
            </Stack>
          </Stack>
        ) : (
          <Surface padding="large">
            <Stack gap="large">
              <Heading level={2} size="h6">This case study needs a password</Heading>
              <Paragraph>
                The password comes by email. <Link href="#contact">Ask for the password</Link>.
              </Paragraph>
              <Form aria-label="Private work" onSubmit={handleSubmit}>
                <TextField key={attempt} id="password-gate-inline-password" label="Password" type="password" autoComplete="current-password" autoFocus={attempt > 0} value={password} error={Boolean(error)} errorText={error} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
                <Stack align="start">
                  <Button size="medium" type="primary" state="enabled" label="View Work" htmlType="submit" loading={checking} />
                </Stack>
              </Form>
            </Stack>
          </Surface>
        )}
      </Stack>
    </PageShell>
  );
}
```

## Option: A link to private work asks first

Use when: A list links to private work, and the gate should not leave the list.

Uses: `Button`, `Form`, `Link`, `Modal`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Modal from 'oneslash-design-system/components/modal';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import Button from 'oneslash-design-system/components/button';
import { Stack } from 'oneslash-design-system/components/layout';

// The example checks nothing real and sends nothing. It accepts one made-up passphrase, 'acme-demo', so you can see both outcomes.
// A real page asks its server. The server checks the password and sets a cookie, and it sends the private content only to a visitor with that cookie. The page never holds the secret.
const PASSPHRASE = 'acme-demo';

export default function PasswordGateModal() {
  const [open, setOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  // A new key remounts the field with focus, so a wrong password leaves the cursor in the field, even after a click on the Button.
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleClose() {
    if (checking) return;
    setOpen(false);
    setPassword('');
    setError('');
  }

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
        setOpen(false);
        setPassword('');
      } else {
        setError('That password is not right.');
        setAttempt((n) => n + 1);
      }
    }, 600);
  }

  return (
    <PageShell>
      <Stack gap="xlarge">
        <PageHeader level={1} title="Selected work" lede="Three case studies. The first is open. The others need a password." />
        <Stack gap="large" align="start">
          <Link href="#how-we-write-errors">How we write error messages</Link>
          {/* A link to private work asks for the password first. A real page keeps the link's address, so the work opens there after the check. The trigger stays, so focus has somewhere to go back to. */}
          <Button size="medium" type="textOnly" state="enabled" label="Read the Plan Changes Case Study" onClickButton={() => { if (!unlocked) setOpen(true); }} />
          {unlocked && <Paragraph>It is open for you now.</Paragraph>}
        </Stack>
      </Stack>
      <Modal
        isOpen={open}
        size="small"
        initialFocus="body"
        title="View Work"
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={checking ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state="enabled" label="View Work" loading={checking} onClickButton={handleSubmit} />
          </>
        }
      >
        <Form aria-label="Private work" onSubmit={handleSubmit}>
          <TextField key={attempt} id="password-gate-modal-password" label="Password" type="password" autoComplete="current-password" autoFocus={attempt > 0} value={password} error={Boolean(error)} errorText={error} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
          <Paragraph tone="secondary" size="body2" measure="none">
            This case study needs a password, and it comes by email. <Link href="#contact">Ask for the password</Link>.
          </Paragraph>
        </Form>
      </Modal>
    </PageShell>
  );
}
```

## Native

On Apple use a `SecureField` in a grouped form, and let the server check it. A locked item opens a sheet with the field and Cancel first.
