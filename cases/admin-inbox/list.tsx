'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import IconButton from '../../components/iconButton';
import Button from '../../components/button';
import Alert from '../../components/alert';
import Skeleton from '../../components/skeleton';
import EmptyBox from '../../components/emptyBox';
import { Cluster, Stack } from '../../components/layout';

type Message = { id: string; from: string; date: string; text: string; read: boolean };

const first: Message[] = [
  { id: 'm1', from: 'Ben Carter', date: 'Nov 28, 2026', text: 'I saw your page about error messages. Do you give talks? We are planning a day for our design team in January.', read: false },
  { id: 'm2', from: 'Omar Reyes', date: 'Nov 27, 2026', text: 'Is the Task threads case study open to everyone? I would like to share it with my team.', read: false },
  { id: 'm3', from: 'Maya Brooks', date: 'Nov 26, 2026', text: 'Thank you for the reading list. I read the piece on poor connections twice.', read: false },
  { id: 'm4', from: 'Leo Park', date: 'Nov 24, 2026', text: 'Could you share the password for the case studies? I would like to show it to my team.', read: true },
  { id: 'm5', from: 'Sara Idris', date: 'Nov 22, 2026', text: 'We are hiring a designer in the spring. Would you like to talk?', read: true },
  { id: 'm6', from: 'Noah Quinn', date: 'Nov 21, 2026', text: 'Your design system notes helped our team. Is there a newsletter?', read: true },
  { id: 'm7', from: 'Ana Silva', date: 'Nov 19, 2026', text: 'A small thing: the link to the second case study on the About page does not open.', read: true },
  { id: 'm8', from: 'Tom Hale', date: 'Nov 18, 2026', text: 'Can I use one of your diagrams in a talk? I will credit you.', read: true },
  { id: 'm9', from: 'Iris Chen', date: 'Nov 16, 2026', text: 'I would like to ask about the tools you use for prototyping.', read: true },
  { id: 'm10', from: 'Sam Ortiz', date: 'Nov 13, 2026', text: 'Congratulations on the new page. The facts row is very clear.', read: true },
  { id: 'm11', from: 'Eve Lund', date: 'Nov 9, 2026', text: 'We met at the meetup in October. I would like to stay in touch.', read: true },
  { id: 'm12', from: 'Raj Patel', date: 'Nov 3, 2026', text: 'Is the About page available as a printable resume?', read: true },
];

export default function AdminInboxList() {
  const [messages, setMessages] = useState(first);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refreshes, setRefreshes] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  const unread = messages.filter((m) => !m.read).length;

  function toggle(id: string) {
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, read: !m.read } : m)));
  }

  function load() {
    if (busy) return;
    const attempt = refreshes + 1;
    setRefreshes(attempt);
    setBusy(true);
    // Stands in for the request to the server. The second refresh fails, so you can see Try Again.
    timer.current = setTimeout(() => {
      setBusy(false);
      setFailed(attempt === 2);
    }, 1000);
  }

  return (
    <PageShell>
      <Stack gap="xlarge">
        {/* The header stays while the list loads or fails. */}
        <PageHeader level={1} title="Messages" lede={`${unread} of ${messages.length} unread`} />
        <Cluster>
          <Button size="small" type="secondary" state="enabled" label="Refresh" decoIcon="RefreshCw" loading={busy && !failed} onClickButton={load} />
        </Cluster>
        {busy && !failed && (
          <Stack gap="small">
            <Skeleton variant="block" height="large" label="Loading messages" />
            <Skeleton variant="block" height="large" />
            <Skeleton variant="block" height="large" />
          </Stack>
        )}
        {failed && (
          <Stack gap="medium" align="start">
            {/* The list stays failed until it loads, so the Alert has no close button and does not close on its own. */}
            <Alert type="error" variant="inline" message="Could not load messages." autoDismiss={false} />
            <Button size="small" type="primary" state="enabled" label="Try Again" loading={busy} onClickButton={load} />
          </Stack>
        )}
        {!busy && !failed && messages.length === 0 && <EmptyBox size="small" text="No messages yet" secondText="Messages from the contact form appear here." />}
        {!busy && !failed && (
          <Stack gap="small">
            {messages.map((m) => (
              <Surface key={m.id} padding="small" align="start">
                <Stack gap="small">
                  <Cluster justify="between">
                    <Cluster gap="small">
                      <Heading level={2} size="subtitle1">{m.from}</Heading>
                      {!m.read && <Tag variant="dot" size="small" color="info" label="Unread" />}
                    </Cluster>
                    <Cluster gap="small">
                      <Paragraph tone="secondary" size="caption">{m.date}</Paragraph>
                      <IconButton
                        iconName="CircleCheck"
                        ariaLabel={`Mark message from ${m.from} as ${m.read ? 'unread' : 'read'}`}
                        color={m.read ? 'iconOnly' : 'primary'}
                        state="enabled"
                        size="medium"
                        onClick={() => toggle(m.id)}
                      />
                    </Cluster>
                  </Cluster>
                  <Paragraph size="body2" measure="none">{m.text}</Paragraph>
                </Stack>
              </Surface>
            ))}
          </Stack>
        )}
      </Stack>
    </PageShell>
  );
}
