# Message that did not send

A person sent a message and it did not reach the people it was for, because the app is offline or because something needs fixing first.

For: an app, an agent

## Do

- Keep the message in the thread as a `Message`, where the person wrote it, with a line in its `footer` that says it did not send.
- Write 'Not sent yet. Trying again.' when the app will send it by itself, with 'Send Now' and 'Discard'.
- Say why it did not send and what fixes it when it needs the person: 'Not sent. Reconnect Figma, then send again.' Link the fix to the place that does it, with 'Try Again' and 'Discard'.
- Make the line's Buttons `size="small"`, with an `aria-label` that names the message: 'Send now: Can you check the plan table on…'.
- Show a warning `Alert` above the `Composer` while the app is offline: 'You are offline. Messages send when you are back.' Give it no close button and `autoDismiss={false}`.
- Keep the `Composer` working. The person can type and send more, and each new message waits in the thread too.
- Show 'Send Now' and 'Try Again' as `loading` while they send, and keep their labels.
- Move focus to the `Composer` when the message sends or is discarded, because the line and its Buttons are gone.
- Send focus to the `Composer` after 'Discard', not to the next row as the case 'Message actions' does after a delete. A failed message is usually the last one.
- Say in a polite status line, once, when waiting messages have sent: 'Back online. 2 messages sent.'

## Don't

- Do not fade the text as the only sign that it did not send. Say it in words under the message.
- Do not show a toast for a failure that stays. The line stays with the message until it sends or is discarded.
- Do not lose the text. It stays in the thread until it sends or the person discards it.
- Do not show the error's own message, such as 'Request failed with status 401'.
- Do not block the Composer while one message waits.

## Option: Sends again by itself

Use when: The app can send it again without help, such as when it is offline.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Composer`, `Heading`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import Composer from 'oneslash-design-system/components/composer';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; at: Date; text: string; state: 'sent' | 'waiting' | 'sending' };

// Opens offline, with Dana's last message waiting to go.
const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2026-11-16T14:31:00'), text: 'The pricing page is ready for a last look.', state: 'sent' },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2026-11-16T14:35:00'), text: 'I fixed the plan table on phones.', state: 'sent' },
  { id: 'm3', from: me, at: new Date('2026-11-16T14:40:00'), text: 'Can you check the plan table on a phone before 4:00 PM?', state: 'waiting' },
];

// Names a message by its first words, for the Buttons under it.
const firstWords = (text: string) => (text.length > 32 ? `${text.slice(0, 32).trimEnd()}…` : text);

export default function MessageSendFailureRetrying() {
  const [thread, setThread] = useState(firstThread);
  const [online, setOnline] = useState(false);
  const [text, setText] = useState('');
  // Said once, in the polite status line, when the waiting messages have gone.
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const composer = useRef<HTMLTextAreaElement>(null);
  // Each new message gets its own id, so no two rows share one after a discard.
  const nextId = useRef(firstThread.length + 1);
  // The thread as last drawn, for the request that ends later.
  const latest = useRef(thread);
  latest.current = thread;
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // The Composer keeps working while a message waits. Offline, a new message waits in the thread too.
  function send() {
    const id = `m${nextId.current++}`;
    setThread((rows) => [...rows, { id, from: me, at: new Date(), text: text.trim(), state: online ? 'sent' : 'waiting' }]);
    setText('');
  }

  // Sends at once. Here the connection is back, so every waiting message goes with it.
  function sendNow(id: string) {
    if (thread.some((m) => m.state === 'sending')) return;
    setThread((rows) => rows.map((m) => (m.id === id ? { ...m, state: 'sending' } : m)));
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      const waiting = latest.current.filter((m) => m.state !== 'sent').length;
      setThread((rows) => rows.map((m) => ({ ...m, state: 'sent' })));
      setOnline(true);
      setStatus(`Back online. ${waiting} ${waiting === 1 ? 'message' : 'messages'} sent.`);
      // The line and its Buttons are gone, so focus goes to the message box.
      focusNext.current = () => composer.current?.focus();
    }, 1200);
  }

  // Takes the message out of the thread. It was never sent, so no one else saw it.
  function discard(id: string) {
    setThread((rows) => rows.filter((m) => m.id !== id));
    focusNext.current = () => composer.current?.focus();
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) => {
            const notSent = m.state !== 'sent';
            return (
              <Message
                key={m.id}
                aria-label={notSent ? `${m.from}, not sent yet` : m.from}
                avatar={<UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
                footer={
                  notSent ? (
                    <Stack gap="small">
                      <Paragraph size="body2" tone="secondary" measure="none">Not sent yet. Trying again.</Paragraph>
                      <Cluster gap="small">
                        <Button size="small" type="secondary" state="enabled" label="Send Now" aria-label={`Send now: ${firstWords(m.text)}`} loading={m.state === 'sending'} onClickButton={() => sendNow(m.id)} />
                        <Button size="small" type="tertiary" state={m.state === 'sending' ? 'disabled' : 'enabled'} label="Discard" aria-label={`Discard: ${firstWords(m.text)}`} onClickButton={() => discard(m.id)} />
                      </Cluster>
                    </Stack>
                  ) : undefined
                }
              >
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>
            );
          })}
        </Stack>
        <Stack gap="small">
          {!online && <Alert type="warning" variant="inline" message="You are offline. Messages send when you are back." autoDismiss={false} />}
          {/* On the page from the start, so it is heard once when the messages go. */}
          <Paragraph role="status" size="body2" tone="secondary" measure="none">{status}</Paragraph>
          <Composer
            ref={composer}
            id="message-send-failure-retrying-message"
            aria-label="Message"
            placeholder="Message the team"
            value={text}
            onChange={setText}
            onSubmit={send}
          />
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Waits for a fix

Use when: Sending cannot work until the person does something, such as reconnect an account.

Uses: `Button`, `Center`, `Cluster`, `Composer`, `Heading`, `Link`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import Button from 'oneslash-design-system/components/button';
import Composer from 'oneslash-design-system/components/composer';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; at: Date; text: string; state: 'sent' | 'failed' | 'sending' };

// This thread is shared with a Figma file. Dana's access to Figma ran out, so her last reply did not send.
const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2026-11-16T14:31:00'), text: 'The hero image is too dark on phones.', state: 'sent' },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2026-11-16T14:35:00'), text: 'I can try a lighter one this afternoon.', state: 'sent' },
  { id: 'm3', from: me, at: new Date('2026-11-16T14:40:00'), text: 'Yes, try the lighter one and we check it on Monday.', state: 'failed' },
];

// Names a message by its first words, for the Buttons under it.
const firstWords = (text: string) => (text.length > 32 ? `${text.slice(0, 32).trimEnd()}…` : text);

export default function MessageSendFailureNeedsAPerson() {
  const [thread, setThread] = useState(firstThread);
  const [connected, setConnected] = useState(false);
  const [text, setText] = useState('');
  // Said once, in the polite status line, when a message has gone.
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const composer = useRef<HTMLTextAreaElement>(null);
  // Each new message gets its own id, so no two rows share one after a discard.
  const nextId = useRef(firstThread.length + 1);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // The Composer keeps working. Until Figma is reconnected, a new reply cannot send either, and says so.
  function send() {
    const id = `m${nextId.current++}`;
    setThread((rows) => [...rows, { id, from: me, at: new Date(), text: text.trim(), state: connected ? 'sent' : 'failed' }]);
    setText('');
  }

  // Stands in for a person who reconnected Figma first, so it sends.
  function tryAgain(id: string) {
    if (thread.some((m) => m.state === 'sending')) return;
    setThread((rows) => rows.map((m) => (m.id === id ? { ...m, state: 'sending' } : m)));
    timer.current = setTimeout(() => {
      setThread((rows) => rows.map((m) => (m.id === id ? { ...m, state: 'sent' } : m)));
      setConnected(true);
      setStatus('Message sent.');
      // The line and its Buttons are gone, so focus goes to the message box.
      focusNext.current = () => composer.current?.focus();
    }, 1200);
  }

  // Takes the message out of the thread. It was never sent, so no one else saw it.
  function discard(id: string) {
    setThread((rows) => rows.filter((m) => m.id !== id));
    focusNext.current = () => composer.current?.focus();
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Homepage hero</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Replies here also go to the comments on the Figma file.</Paragraph>
        </Stack>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) => {
            const notSent = m.state !== 'sent';
            return (
              <Message
                key={m.id}
                aria-label={notSent ? `${m.from}, not sent` : m.from}
                avatar={<UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
                footer={
                  notSent ? (
                    <Stack gap="small">
                      {/* The reason and its fix. The link goes where the fix is done. */}
                      <Paragraph size="body2" tone="secondary" measure="none">
                        Not sent. <Link href="/settings/integrations" size="body2">Reconnect Figma</Link>, then send again.
                      </Paragraph>
                      <Cluster gap="small">
                        <Button size="small" type="secondary" state="enabled" label="Try Again" aria-label={`Try again: ${firstWords(m.text)}`} loading={m.state === 'sending'} onClickButton={() => tryAgain(m.id)} />
                        <Button size="small" type="tertiary" state={m.state === 'sending' ? 'disabled' : 'enabled'} label="Discard" aria-label={`Discard: ${firstWords(m.text)}`} onClickButton={() => discard(m.id)} />
                      </Cluster>
                    </Stack>
                  ) : undefined
                }
              >
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>
            );
          })}
        </Stack>
        <Stack gap="small">
          {/* On the page from the start, so it is heard once when the message goes. */}
          <Paragraph role="status" size="body2" tone="secondary" measure="none">{status}</Paragraph>
          <Composer
            ref={composer}
            id="message-send-failure-needs-a-person-message"
            aria-label="Message"
            placeholder="Message the team"
            value={text}
            onChange={setText}
            onSubmit={send}
          />
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple show the line under the message in a footnote style, with 'Send Now' and 'Discard' as Buttons and a banner above the text field while offline. On Android use the same line under the message, and a `Snackbar` only for a failure that clears itself.
