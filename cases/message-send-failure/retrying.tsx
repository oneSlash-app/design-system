'use client';
import { useEffect, useRef, useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Alert from '../../components/alert';
import Button from '../../components/button';
import Composer from '../../components/composer';
import { Center, Cluster, Stack } from '../../components/layout';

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
