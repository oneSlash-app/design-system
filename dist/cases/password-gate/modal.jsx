'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Modal from '../../components/modal';
import Form from '../../components/form';
import TextField from '../../components/textField';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import Button from '../../components/button';
import { Stack } from '../../components/layout';
// The example checks nothing real and sends nothing. It accepts one made-up passphrase, 'acme-demo', so you can see both outcomes.
// A real page asks its server. The server checks the password and sets a cookie, and it sends the private content only to a visitor with that cookie. The page never holds the secret.
var PASSPHRASE = 'acme-demo';
export default function PasswordGateModal() {
    var _a = useState(false), open = _a[0], setOpen = _a[1];
    var _b = useState(false), unlocked = _b[0], setUnlocked = _b[1];
    var _c = useState(''), password = _c[0], setPassword = _c[1];
    var _d = useState(''), error = _d[0], setError = _d[1];
    var _e = useState(false), checking = _e[0], setChecking = _e[1];
    // A new key remounts the field with focus, so a wrong password leaves the cursor in the field, even after a click on the Button.
    var _f = useState(0), attempt = _f[0], setAttempt = _f[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // Escape, a click outside and Cancel all close it, except while the request runs.
    function handleClose() {
        if (checking)
            return;
        setOpen(false);
        setPassword('');
        setError('');
    }
    function handleSubmit() {
        if (checking)
            return;
        if (!password.trim()) {
            setError('Enter the password.');
            setAttempt(function (n) { return n + 1; });
            return;
        }
        setError('');
        setChecking(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setChecking(false);
            if (password === PASSPHRASE) {
                setUnlocked(true);
                setOpen(false);
                setPassword('');
            }
            else {
                setError('That password is not right.');
                setAttempt(function (n) { return n + 1; });
            }
        }, 600);
    }
    return (<PageShell>
      <Stack gap="xlarge">
        <PageHeader level={1} title="Selected work" lede="Three case studies. The first is open. The others need a password."/>
        <Stack gap="large" align="start">
          <Link href="#how-we-write-errors">How we write error messages</Link>
          {/* A link to private work asks for the password first. A real page keeps the link's address, so the work opens there after the check. The trigger stays, so focus has somewhere to go back to. */}
          <Button size="medium" type="textOnly" state="enabled" label="Read the Task Threads Case Study" onClickButton={function () { if (!unlocked)
        setOpen(true); }}/>
          {unlocked && <Paragraph>It is open for you now.</Paragraph>}
        </Stack>
      </Stack>
      <Modal isOpen={open} size="small" initialFocus="body" title="View Work" onClose={handleClose} actions={<>
            <Button size="small" type="tertiary" state={checking ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose}/>
            <Button size="small" type="primary" state="enabled" label="View Work" loading={checking} onClickButton={handleSubmit}/>
          </>}>
        <Form aria-label="Private work" onSubmit={handleSubmit}>
          <TextField key={attempt} id="password-gate-modal-password" label="Password" type="password" autoComplete="current-password" autoFocus={attempt > 0} value={password} error={Boolean(error)} errorText={error} onChange={function (e) { setPassword(e.target.value); setError(''); }}/>
          <Paragraph tone="secondary" size="body2" measure="none">
            This case study needs a password. Dana sends it on request. <Link href="#contact">Ask for the password</Link>.
          </Paragraph>
        </Form>
      </Modal>
    </PageShell>);
}
