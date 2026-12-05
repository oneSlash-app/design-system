'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from '../../components/titleBar';
import Paragraph from '../../components/paragraph';
import TextField from '../../components/textField';
import Button from '../../components/button';
import Modal from '../../components/modal';
import { Center, Cluster, Stack } from '../../components/layout';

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
