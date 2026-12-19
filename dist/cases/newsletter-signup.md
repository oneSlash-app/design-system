# Newsletter sign-up

A reader of the public site wants to hear about the product by email, without making an account.

For: a marketing site

## Do

- Follow the rules 'A form error shows next to the problem' and 'Success shows where the person is looking'.
- Use a `Form` with a visible label 'Email address' on a `TextField type="email" autoComplete="email"`, and a Button 'Subscribe'.
- Make 'Subscribe' secondary. The page's one primary Button stays 'Sign Up', as the rule 'A marketing page asks for one main action, in the same words everywhere' says.
- Show a bad address on submit, under the field: 'Enter an email address, like name@example.com.' Keep the Button enabled.
- Make the pressed Button `loading` while the request runs, and keep its label. Make the field `readOnly` meanwhile, so focus stays in it.
- Replace the form with 'Check your email to confirm.' when the request works, and move focus to that line, so a screen reader reads it.
- Send an email to an address already on the list too, saying it is subscribed and how to leave, so the line is true for both.
- Show the same line for an address that is already on the list, so the form never tells who is subscribed.
- Confirm by email before sending anything, as the case 'Check your email' says.
- Say how often the email comes and how to leave, in `section`: 'One email a month with what shipped. Leave any time from the link in each email.'
- Put `section` after the post's text and before `next-link` or `newer-older` from the case 'Page end', which still ends the page. It asks for an email, not an account, so it is not a sign-up banner.
- Put the sign-up above the footer, not in it, as the case 'Site footer' says. The footer's 'Newsletter' link goes to a page with this form.

## Don't

- Do not open the sign-up in a popup on scroll or when the reader leaves.
- Do not tick a box for marketing email before the reader does.
- Do not use a placeholder as the only label.
- Do not label the Button 'Sign Up'. That word means making an account.
- Do not say 'You are already subscribed'. It tells anyone whether an address is on the list.
- Do not disable the Button until the field is filled. Show the error on submit.

## Option: One field above the footer

Use when: A sign-up just above the footer or at the end of a page, one field wide.

Uses: `Button`, `Center`, `Form`, `Heading`, `SiteFooter`, `Stack`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import Heading from 'oneslash-design-system/components/heading';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A small check: some text, an @, then some text.
function looksLikeEmail(value: string) {
  return /^[^@\s]+@[^@\s]+$/.test(value);
}

export default function NewsletterSignupInline() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const doneLine = useRef<HTMLHeadingElement>(null);

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // The form is gone, so focus moves to the line that took its place, and a screen reader reads it.
  useEffect(() => {
    if (done) doneLine.current?.focus({ preventScroll: true });
  }, [done]);

  // While it sends, the field is read-only, not disabled, so focus stays in it.
  function handleSubmit() {
    if (sending) return;
    // An empty field and a bad address get their own words. The Button stays enabled either way.
    const value = email.trim();
    if (!value) {
      setError('Enter your email.');
      return;
    }
    if (!looksLikeEmail(value)) {
      setError('Enter an email address, like name@example.com.');
      return;
    }
    setError('');
    setSending(true);
    // Stands in for the request to the server. It always sends an email: a link to confirm a new address,
    // or a note that an address already on the list is subscribed, with the link to leave.
    // A failed request shows an inline error Alert above the field instead, such as 'Could not subscribe. Try again.'
    timer.current = setTimeout(() => {
      setSending(false);
      // Both get an email, so the same line is true for both, and the form never tells who is subscribed.
      setDone(true);
    }, 1200);
  }

  return (
    <Stack gap="huge">
      {/* The sign-up sits just above the footer, one field wide. The footer itself holds only links. */}
      <Center width="form">
        <Stack gap="large">
          <Heading level={2} size="subtitle1">Get the Acme newsletter</Heading>
          {done ? (
            <Heading ref={doneLine} tabIndex={-1} level={3} size="subtitle1">Check your email to confirm.</Heading>
          ) : (
            <Form aria-label="Get the Acme newsletter" onSubmit={handleSubmit}>
              <TextField
                id="newsletter-signup-inline-email"
                label="Email address"
                type="email"
                autoComplete="email"
                value={email}
                readOnly={sending}
                error={Boolean(error)}
                errorText={error}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
              />
              <Stack align="start">
                <Button size="medium" type="secondary" state="enabled" label="Subscribe" htmlType="submit" loading={sending} />
              </Stack>
            </Form>
          )}
        </Stack>
      </Center>
      <SiteFooter
        brand={{ href: '#top', name: 'Acme' }}
        links={[
          { label: 'Pricing', href: '#pricing' },
          { label: 'Blog', href: '#blog' },
          { label: 'Privacy', href: '#privacy' },
        ]}
        legal="© 2026 Acme. All rights reserved."
      />
    </Stack>
  );
}
```

## Option: A section at the end of a post

Use when: The end of a post, where a reader decides whether to hear more, so it says what comes and how often.

Uses: `Button`, `Center`, `Form`, `Heading`, `Paragraph`, `Stack`, `Surface`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Surface from 'oneslash-design-system/components/surface';
import Form from 'oneslash-design-system/components/form';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A small check: some text, an @, then some text.
function looksLikeEmail(value: string) {
  return /^[^@\s]+@[^@\s]+$/.test(value);
}

export default function NewsletterSignupSection() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const doneLine = useRef<HTMLHeadingElement>(null);

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // The form is gone, so focus moves to the line that took its place, and a screen reader reads it.
  useEffect(() => {
    if (done) doneLine.current?.focus({ preventScroll: true });
  }, [done]);

  // While it sends, the field is read-only, not disabled, so focus stays in it.
  function handleSubmit() {
    if (sending) return;
    // An empty field and a bad address get their own words. The Button stays enabled either way.
    const value = email.trim();
    if (!value) {
      setError('Enter your email.');
      return;
    }
    if (!looksLikeEmail(value)) {
      setError('Enter an email address, like name@example.com.');
      return;
    }
    setError('');
    setSending(true);
    // Stands in for the request to the server. It always sends an email: a link to confirm a new address,
    // or a note that an address already on the list is subscribed, with the link to leave.
    // A failed request shows an inline error Alert above the field instead, such as 'Could not subscribe. Try again.'
    timer.current = setTimeout(() => {
      setSending(false);
      // Both get an email, so the same line is true for both, and the form never tells who is subscribed.
      setDone(true);
    }, 1200);
  }

  return (
    // The end of a post: the section says what comes and how often, then asks for one address.
    <Center width="form">
      <Surface padding="small">
        <Stack gap="large">
          <Stack gap="small">
            <Heading level={2} size="h6">Get the Acme newsletter</Heading>
            <Paragraph tone="secondary" size="body2" measure="none">One email a month with what shipped. Leave any time from the link in each email.</Paragraph>
          </Stack>
          {done ? (
            <Heading ref={doneLine} tabIndex={-1} level={3} size="subtitle1">Check your email to confirm.</Heading>
          ) : (
            <Form aria-label="Get the Acme newsletter" onSubmit={handleSubmit}>
              <TextField
                id="newsletter-signup-section-email"
                label="Email address"
                type="email"
                autoComplete="email"
                value={email}
                readOnly={sending}
                error={Boolean(error)}
                errorText={error}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
              />
              <Stack align="start">
                <Button size="medium" type="secondary" state="enabled" label="Subscribe" htmlType="submit" loading={sending} />
              </Stack>
            </Form>
          )}
        </Stack>
      </Surface>
    </Center>
  );
}
```

## Native

On Apple and Android an app has no newsletter form. Link to the web page that has it, or let the person turn on product news in the app's notification settings.
