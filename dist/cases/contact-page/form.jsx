'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
    var _a = useState(''), name = _a[0], setName = _a[1];
    var _b = useState(''), email = _b[0], setEmail = _b[1];
    var _c = useState(''), message = _c[0], setMessage = _c[1];
    var _d = useState({ name: '', email: '', message: '' }), errors = _d[0], setErrors = _d[1];
    var _e = useState(false), sent = _e[0], setSent = _e[1];
    var _f = useState(false), sending = _f[0], setSending = _f[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // Any edit clears the confirmation and the problem with that field.
    function edit(field, set, value) {
        set(value);
        setSent(false);
        setErrors(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[field] = '', _a)));
        });
    }
    function handleSubmit() {
        if (sending)
            return;
        setSent(false);
        var next = {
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
        timer.current = setTimeout(function () {
            setSending(false);
            setSent(true);
            setName('');
            setEmail('');
            setMessage('');
        }, 1200);
    }
    return (<PageShell>
      <Stack gap="xxlarge">
        <PageHeader level={1} title="Get in touch" lede="Dana reads every message and replies within two days."/>
        <Form aria-label="Contact" onSubmit={handleSubmit}>
          {/* The confirmation stays until the next edit, so it has no close button and does not close on its own. */}
          {sent && <Alert type="success" variant="inline" message="Message sent. Dana replies within two days." autoDismiss={false}/>}
          <TextField id="contact-page-name" label="Name" autoComplete="name" value={name} disabled={sending} error={Boolean(errors.name)} errorText={errors.name} onChange={function (e) { return edit('name', setName, e.target.value); }}/>
          <TextField id="contact-page-email" label="Email" type="email" autoComplete="email" value={email} disabled={sending} error={Boolean(errors.email)} errorText={errors.email} onChange={function (e) { return edit('email', setEmail, e.target.value); }}/>
          <Textarea id="contact-page-message" label="Message" maxRows={8} value={message} disabled={sending} error={Boolean(errors.message)} errorText={errors.message} onChange={function (e) { return edit('message', setMessage, e.target.value); }}/>
          <Stack align="start">
            <Button size="large" type="primary" state="enabled" label="Send" htmlType="submit" loading={sending}/>
          </Stack>
        </Form>
      </Stack>
    </PageShell>);
}
