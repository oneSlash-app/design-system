'use client';
import { useEffect, useRef, useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import Button from '../../components/button';
import Composer from '../../components/composer';
import { Center, Cluster, Stack } from '../../components/layout';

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
