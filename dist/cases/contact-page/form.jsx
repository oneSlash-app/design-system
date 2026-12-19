'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Form from '../../components/form';
import TextField from '../../components/textField';
import Textarea from '../../components/textarea';
import Alert from '../../components/alert';
import Button from '../../components/button';
import { Stack } from '../../components/layout';
// A small check: some text, an @, then some text.
function looksLikeEmail(value) {
    return /^[^@\s]+@[^@\s]+$/.test(value);
}
export default function ContactPageForm() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState({ name: '', email: '', message: '' });
    const [sent, setSent] = useState(false);
    const [sending, setSending] = useState(false);
    const timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(() => () => clearTimeout(timer.current), []);
    // Any edit clears the confirmation and the problem with that field.
    function edit(field, set, value) {
        set(value);
        setSent(false);
        setErrors((current) => ({ ...current, [field]: '' }));
    }
    function handleSubmit() {
        if (sending)
            return;
        setSent(false);
        const next = {
            name: name.trim() ? '' : 'Enter your name.',
            email: !email.trim() ? 'Enter your email.' : looksLikeEmail(email.trim()) ? '' : 'Enter an email address, like name@example.com.',
            message: message.trim() ? '' : 'Write a message.',
        };
        setErrors(next);
        if (next.name || next.email || next.message)
            return;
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
    return (<PageShell>
      <Stack gap="xxlarge">
        <PageHeader level={1} title="Contact" lede="I read every message and reply within two days."/>
        <Form aria-label="Contact" onSubmit={handleSubmit}>
          {/* The confirmation stays until the next edit, so it has no close button and does not close on its own. */}
          {sent && <Alert type="success" variant="inline" message="Message sent. I reply within two days." autoDismiss={false}/>}
          <TextField id="contact-page-name" label="Name" autoComplete="name" value={name} disabled={sending} error={Boolean(errors.name)} errorText={errors.name} onChange={(e) => edit('name', setName, e.target.value)}/>
          <TextField id="contact-page-email" label="Email" type="email" autoComplete="email" value={email} disabled={sending} error={Boolean(errors.email)} errorText={errors.email} onChange={(e) => edit('email', setEmail, e.target.value)}/>
          <Textarea id="contact-page-message" label="Message" maxRows={8} value={message} disabled={sending} error={Boolean(errors.message)} errorText={errors.message} onChange={(e) => edit('message', setMessage, e.target.value)}/>
          <Stack align="start">
            <Button size="large" type="primary" state="enabled" label="Send" htmlType="submit" loading={sending}/>
          </Stack>
        </Form>
      </Stack>
    </PageShell>);
}
