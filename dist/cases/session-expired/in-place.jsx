'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from '../../components/titleBar';
import Paragraph from '../../components/paragraph';
import TextField from '../../components/textField';
import Button from '../../components/button';
import Modal from '../../components/modal';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session that ended.
var email = 'dana@acme.example';
export default function SessionExpiredInPlace() {
    // Dana was typing a note when her login ended. The note stays on the page behind the Modal.
    var _a = useState('Thanks for the order. The second box ships on Nov 20, 2026, and the invoice covers both.'), note = _a[0], setNote = _a[1];
    // Opens on the Modal, as if the login just ended.
    var _b = useState(true), loggedOut = _b[0], setLoggedOut = _b[1];
    var _c = useState(''), password = _c[0], setPassword = _c[1];
    var _d = useState(''), passwordError = _d[0], setPasswordError = _d[1];
    var _e = useState(false), loading = _e[0], setLoading = _e[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    function logIn() {
        if (loading)
            return;
        if (!password) {
            setPasswordError('Enter your password.');
            return;
        }
        setPasswordError('');
        setLoading(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setLoading(false);
            setPassword('');
            // The Modal gives focus back to the field the person was typing in.
            setLoggedOut(false);
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <TitleBar title="INV-1291"/>
        <Stack gap="medium">
          {/* The field had focus when the login ended. A real app does not move it. */}
          <TextField id="session-expired-note" label="Note to the customer" multiline maxRows={6} autoFocus value={note} onChange={function (e) { return setNote(e.target.value); }}/>
          <Cluster>
            <Button size="medium" type="primary" state="enabled" label="Save Note" onClickButton={function () { return console.info('Save the note'); }}/>
          </Cluster>
        </Stack>
      </Stack>
      {/* The page cannot save until the person logs in, so Escape and a click outside do not close it. */}
      <Modal isOpen={loggedOut} size="small" title="Log In Again" initialFocus="body" onClose={function () { }} actions={<Button size="small" type="primary" state="enabled" label="Log In" loading={loading} onClickButton={logIn}/>}>
        <Paragraph measure="none">{"Log in as ".concat(email, " to keep working. Your note stays on this page.")}</Paragraph>
        <TextField id="session-expired-password" label="Password" type="password" autoComplete="current-password" value={password} disabled={loading} error={Boolean(passwordError)} errorText={passwordError} onChange={function (e) { setPassword(e.target.value); setPasswordError(''); }} onKeyDown={function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                logIn();
            }
        }}/>
        {/* A new tab, so the note stays on this page. */}
        <Button size="small" type="textOnly" state={loading ? 'disabled' : 'enabled'} label="Forgot Password?" href="/forgot-password" openInNewTab/>
      </Modal>
    </Center>);
}
