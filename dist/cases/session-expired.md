# Session that ended

A person is using the app when their login ends, such as after a long break or a password change somewhere else.

For: an app

## Do

- Follow the case 'Login page' for the fields, the errors and the loading Button.
- Open a small `Modal` titled 'Log In Again' over the page when the person has unsaved work, so the work stays where it is.
- Say whose login ended and that the work is safe: 'Log in as dana@acme.example to keep working. Your note stays on this page.'
- Ask only for the password in the Modal, or show the provider's Button, such as 'Continue with Google', for a person who logs in that way.
- Show 'Log In' as `loading` while it runs, and keep its label.
- Return focus to where it was when the Modal closes, such as the field with the typed text.
- Open the login page with an info `Alert` when nothing would be lost: 'You were logged out. Log in to go back to Invoices.'
- Keep the page the person was on in the address, and go back to it after they log in.
- Fill in the email the person used, so they only type the password.

## Don't

- Do not send the person to the login page without a word, and drop what they typed.
- Do not close the Modal on Escape or a click outside. The page cannot save until the person logs in.
- Do not land on the home page after the login when the person came from another page.
- Do not say 'Session expired' or 'Token invalid'. Say they were logged out and what to do.

## Option: Log in over the page

Use when: The person has unsaved work on the page, such as text they typed.

Uses: `Button`, `Center`, `Cluster`, `Modal`, `Paragraph`, `Stack`, `TextField`, `TitleBar`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import Modal from 'oneslash-design-system/components/modal';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session that ended.
const email = 'dana@acme.example';

export default function SessionExpiredInPlace() {
  // Dana was typing a note when her login ended. The note stays on the page behind the Modal.
  const [note, setNote] = useState('Thanks for the order. The second box ships on Nov 20, 2026, and the invoice covers both.');
  // Opens on the Modal, as if the login just ended.
  const [loggedOut, setLoggedOut] = useState(true);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  function logIn() {
    if (loading) return;
    if (!password) {
      setPasswordError('Enter your password.');
      return;
    }
    setPasswordError('');
    setLoading(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setLoading(false);
      setPassword('');
      // The Modal gives focus back to the field the person was typing in.
      setLoggedOut(false);
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <TitleBar title="INV-1291" />
        <Stack gap="medium">
          {/* The field had focus when the login ended. A real app does not move it. */}
          <TextField id="session-expired-note" label="Note to the customer" multiline maxRows={6} autoFocus value={note} onChange={(e) => setNote(e.target.value)} />
          <Cluster>
            <Button size="medium" type="primary" state="enabled" label="Save Note" onClickButton={() => console.info('Save the note')} />
          </Cluster>
        </Stack>
      </Stack>
      {/* The page cannot save until the person logs in, so Escape and a click outside do not close it. */}
      <Modal
        isOpen={loggedOut}
        size="small"
        title="Log In Again"
        initialFocus="body"
        onClose={() => {}}
        actions={<Button size="small" type="primary" state="enabled" label="Log In" loading={loading} onClickButton={logIn} />}
      >
        <Paragraph measure="none">{`Log in as ${email} to keep working. Your note stays on this page.`}</Paragraph>
        <TextField
          id="session-expired-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={loading}
          error={Boolean(passwordError)}
          errorText={passwordError}
          onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              logIn();
            }
          }}
        />
        {/* A new tab, so the note stays on this page. */}
        <Button size="small" type="textOnly" state={loading ? 'disabled' : 'enabled'} label="Forgot Password?" href="/forgot-password" openInNewTab />
      </Modal>
    </Center>
  );
}
```

## Option: Log in, then go back

Use when: Nothing on the page would be lost, so the login page can take its place.

Uses: `Alert`, `BrandIcon`, `Button`, `Center`, `Form`, `Heading`, `Image`, `Line`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'oneslash-design-system/components/image';
import Heading from 'oneslash-design-system/components/heading';
import Form from 'oneslash-design-system/components/form';
import Alert from 'oneslash-design-system/components/alert';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import Line from 'oneslash-design-system/components/line';
import BrandIcon from 'oneslash-design-system/components/brandIcon';
import { Center } from 'oneslash-design-system/components/layout';

// The product's mark. A real app passes its own file.
const productMark =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%232f6b4f'/%3E%3Cpath d='M20 9 31 31h-6l-5-11-5 11H9z' fill='%23fff'/%3E%3C/svg%3E";

// A real app passes the router from its framework, such as Next's useRouter().
const router = { push: (url: string) => console.info(`Go to ${url}`) };

// The app sent the person here from '/invoices' with '/login?next=%2Finvoices'. A real app reads it from the address,
// and goes back only to a page of its own.
const next = { path: '/invoices', name: 'Invoices' };

export default function SessionExpiredRedirect() {
  // The email the person used last, so they only type the password.
  const [email, setEmail] = useState('dana@acme.example');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  function handleSubmit() {
    if (loading) return;
    setEmailError('');
    setPasswordError('');
    if (!email.trim()) {
      setEmailError('Enter your email.');
      return;
    }
    if (!password) {
      setPasswordError('Enter your password.');
      return;
    }
    setLoading(true);
    // Stands in for the request to the server. After it, the person goes back to the page they were on.
    timer.current = setTimeout(() => {
      setLoading(false);
      router.push(next.path);
    }, 1200);
  }

  return (
    <Center fill>
      <Image src={productMark} alt="Acme" width={40} height={40} />
      <Heading level={1} size="h5">Log in to Acme</Heading>
      <Form aria-label="Log in" onSubmit={handleSubmit}>
        <Alert type="info" variant="inline" message={`You were logged out. Log in to go back to ${next.name}.`} autoDismiss={false} />
        <TextField id="session-expired-email" label="Email" type="email" autoComplete="username" value={email} disabled={loading} error={Boolean(emailError)} errorText={emailError} onChange={(e) => { setEmail(e.target.value); setEmailError(''); }} />
        <TextField id="session-expired-login-password" label="Password" type="password" autoComplete="current-password" value={password} disabled={loading} error={Boolean(passwordError)} errorText={passwordError} onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }} />
        <Button size="medium" type="primary" state="enabled" label="Log In" htmlType="submit" loading={loading} />
        <Button size="medium" type="textOnly" state={loading ? 'disabled' : 'enabled'} label="Forgot Password?" />
      </Form>
      <Line label="or" />
      <Button size="medium" type="secondary" state="enabled" label="Continue with Google" decoIcon={<BrandIcon name="google" />} />
    </Center>
  );
}
```

## Native

On Apple show the login as a sheet over the screen with the password field, so the screen behind keeps its state; use `ASWebAuthenticationSession` for a provider. On Android show a dialog with the password field, and keep the screen's state in its `ViewModel`.
