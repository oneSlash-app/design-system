# Contact page

A visitor wants to reach the person behind a site.

## Do

- For `form`, use a `Form` with Name, Email and Message, and follow the rules 'A form error shows next to the problem' and 'Success shows where the person is looking'.
- Show a problem with one field under that field. Say what to do: 'Enter an email address, like name@example.com.'
- Keep the label 'Send' while sending, and make the Button `loading`. Disable the fields.
- Show success in an inline success `Alert` with `autoDismiss={false}`: 'Message sent. Dana replies within two days.' Clear it on the next edit, and clear the fields.
- Say how long a reply takes, in the lede or in the confirmation.
- Add a spam-trap input named `website` in your own code, hidden from sight and from screen readers, with `tabIndex={-1}` and `autoComplete="off"`. The server drops a message that fills it. ODS has no hidden field, so the example leaves it out. Never show it as a visible `TextField`.
- Show a failed send above the fields in `<Alert type="error" variant="inline" showCloseButton>`: 'Could not send your message. Try again.' Keep what the visitor typed.
- For `links`, give the address as a `Link` with `mailto:` and as a `CopyField`, so a visitor with no mail app can copy it.
- Use one address only: 'hello@acme.example'.

## Don't

- Do not change the Send label to Sending while it runs.
- Do not clear what the visitor typed after a failed send.
- Do not open the mail app from a Button with `window.open`. Use a link with `mailto:`.
- Do not close the confirmation on a timer. It stays until the next edit.
- Do not show both options on one page. Pick one.

## Option: A message form

Use when: A visitor writes a message here, and the person reads and answers it.

Uses: `Alert`, `Button`, `Form`, `PageHeader`, `PageShell`, `Stack`, `TextField`, `Textarea`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import Textarea from 'oneslash-design-system/components/textarea';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import { Stack } from 'oneslash-design-system/components/layout';

// A small check: some text, an @, then some text.
function looksLikeEmail(value: string) {
  return /^[^@\s]+@[^@\s]+$/.test(value);
}

export default function ContactPageForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Any edit clears the confirmation and the problem with that field.
  function edit(field: 'name' | 'email' | 'message', set: (value: string) => void, value: string) {
    set(value);
    setSent(false);
    setErrors((current) => ({ ...current, [field]: '' }));
  }

  function handleSubmit() {
    if (sending) return;
    setSent(false);
    const next = {
      name: name.trim() ? '' : 'Enter your name.',
      email: !email.trim() ? 'Enter your email.' : looksLikeEmail(email.trim()) ? '' : 'Enter an email address, like name@example.com.',
      message: message.trim() ? '' : 'Write a message.',
    };
    setErrors(next);
    if (next.name || next.email || next.message) return;
    setSending(true);
    // A real page also has a hidden spam-trap input named `website`, in its own code. ODS has no hidden field, so the example leaves it out.
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setSending(false);
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    }, 1200);
  }

  return (
    <PageShell>
      <Stack gap="xxlarge">
        <PageHeader level={1} title="Get in touch" lede="Dana reads every message and replies within two days." />
        <Form aria-label="Contact" onSubmit={handleSubmit}>
          {/* The confirmation stays until the next edit, so it has no close button and does not close on its own. */}
          {sent && <Alert type="success" variant="inline" message="Message sent. Dana replies within two days." autoDismiss={false} />}
          <TextField id="contact-page-name" label="Name" autoComplete="name" value={name} disabled={sending} error={Boolean(errors.name)} errorText={errors.name} onChange={(e) => edit('name', setName, e.target.value)} />
          <TextField id="contact-page-email" label="Email" type="email" autoComplete="email" value={email} disabled={sending} error={Boolean(errors.email)} errorText={errors.email} onChange={(e) => edit('email', setEmail, e.target.value)} />
          <Textarea id="contact-page-message" label="Message" maxRows={8} value={message} disabled={sending} error={Boolean(errors.message)} errorText={errors.message} onChange={(e) => edit('message', setMessage, e.target.value)} />
          <Stack align="start">
            <Button size="large" type="primary" state="enabled" label="Send" htmlType="submit" loading={sending} />
          </Stack>
        </Form>
      </Stack>
    </PageShell>
  );
}
```

## Option: An address only

Use when: There is no inbox to read. The page gives an address and nothing else.

Uses: `CopyField`, `Link`, `PageHeader`, `PageShell`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Link from 'oneslash-design-system/components/link';
import CopyField from 'oneslash-design-system/components/copyField';
import { Stack } from 'oneslash-design-system/components/layout';

export default function ContactPageLinks() {
  return (
    <PageShell>
      <Stack gap="xxlarge">
        <PageHeader level={1} title="Get in touch" lede="Write to Dana at this address. Replies come within two days." />
        <Stack gap="large">
          {/* A mailto link opens the visitor's own mail app. */}
          <Link href="mailto:hello@acme.example">hello@acme.example</Link>
          {/* For a visitor with no mail app: copy the address. */}
          <CopyField id="contact-page-address" label="Email address" value="hello@acme.example" />
        </Stack>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple a message form is a grouped `Form` with a Send button in the toolbar. For an address only, use a `Link` with a `mailto:` address.
