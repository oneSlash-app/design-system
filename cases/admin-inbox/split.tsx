'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import { SettingsLayout } from '../../components/settingsSection';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { Cluster, Stack } from '../../components/layout';

type Message = { id: string; from: string; subject: string; date: string; body: string[]; read: boolean };

const first: Message[] = [
  { id: 'talk', from: 'Ben Carter', subject: 'A talk in January?', date: 'Nov 28, 2026', body: ['I saw your page about error messages. Do you give talks?', 'We are planning a day for our design team in January.'], read: false },
  { id: 'share', from: 'Omar Reyes', subject: 'Sharing the case study', date: 'Nov 27, 2026', body: ['Is the Task threads case study open to everyone?', 'I would like to share it with my team.'], read: false },
  { id: 'thanks', from: 'Maya Brooks', subject: 'Thank you for the reading list', date: 'Nov 26, 2026', body: ['I read the piece on poor connections twice.'], read: false },
  { id: 'password', from: 'Leo Park', subject: 'The case study password', date: 'Nov 24, 2026', body: ['Could you share the password for the case studies?', 'I would like to show it to my team.'], read: true },
  { id: 'hiring', from: 'Sara Idris', subject: 'We are hiring in the spring', date: 'Nov 22, 2026', body: ['We are hiring a designer in the spring. Would you like to talk?'], read: true },
  { id: 'newsletter', from: 'Noah Quinn', subject: 'Is there a newsletter?', date: 'Nov 21, 2026', body: ['Your design system notes helped our team.'], read: true },
];

export default function AdminInboxSplit() {
  const [messages, setMessages] = useState(first);
  // One message is always open, the first at the start.
  const [openId, setOpenId] = useState(first[0].id);
  // On a phone the list is the screen until a message is chosen, and Back returns to it.
  const [showDetail, setShowDetail] = useState(false);

  const message = messages.find((m) => m.id === openId) ?? messages[0];
  const unread = messages.filter((m) => !m.read).length;

  function toggle(id: string) {
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, read: !m.read } : m)));
  }

  const list = (
    <Navigation aria-label="Messages">
      {messages.map((m) => (
        <MenuItem
          key={m.id}
          size="medium"
          label={m.from}
          secondLabel={m.subject}
          tag={m.read ? undefined : { label: 'Unread', variant: 'dot', color: 'info' }}
          href={`/admin/messages/${m.id}`}
          isSelected={m.id === message.id}
          aria-current={m.id === message.id ? 'page' : undefined}
          onClick={(event: { preventDefault: () => void }) => {
            // A real app lets the link go to the message's own address, so it can be shared and reloaded. The example keeps the choice in state.
            event.preventDefault();
            setOpenId(m.id);
            setShowDetail(true);
          }}
        />
      ))}
    </Navigation>
  );

  return (
    <PageShell>
      <Stack gap="xlarge">
        <PageHeader level={1} title="Messages" lede={`${unread} of ${messages.length} unread`} />
        <SettingsLayout
          navWidth="wide"
          nav={list}
          showContent={showDetail}
          back={<Button size="small" type="tertiary" state="enabled" decoIcon="ChevronLeft" label="Back to Messages" onClickButton={() => setShowDetail(false)} />}
        >
          <Stack gap="small">
            <Heading level={2} size="h6">{message.subject}</Heading>
            <Paragraph tone="secondary" size="body2" measure="none">{message.from}, {message.date}</Paragraph>
          </Stack>
          <Stack gap="medium">
            {message.body.map((paragraph) => (
              <Paragraph key={paragraph} measure="none">{paragraph}</Paragraph>
            ))}
          </Stack>
          <Cluster>
            <Button size="medium" type="secondary" state="enabled" decoIcon="CircleCheck" label={message.read ? 'Mark as Unread' : 'Mark as Read'} onClickButton={() => toggle(message.id)} />
          </Cluster>
        </SettingsLayout>
      </Stack>
    </PageShell>
  );
}
