'use client';
import { useEffect, useRef, useState } from 'react';
import Form from '../../components/form';
import TextField from '../../components/textField';
import Button from '../../components/button';
import Heading from '../../components/heading';
import SiteFooter from '../../components/siteFooter';
import { Center, Stack } from '../../components/layout';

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
