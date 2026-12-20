'use client';
import { useState } from 'react';
import { ChevronLeft, CircleCheck } from 'lucide-react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import ItemList from '../../components/itemList';
import { SettingsLayout } from '../../components/settingsSection';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { Cluster, Stack } from '../../components/layout';

type Message = { id: string; from: string; subject: string; date: string; body: string[]; read: boolean };

const first: Message[] = [
  { id: 'talk', from: 'Ben Carter', subject: 'A talk in January?', date: 'Nov 16, 2026', body: ['I saw your page about error messages. Do you give talks?', 'We are planning a day for our design team in January.'], read: false },
  { id: 'share', from: 'Omar Reyes', subject: 'Sharing the case study', date: 'Nov 15, 2026', body: ['Is the plan changes case study open to everyone?', 'I would like to share it with my team.'], read: false },
  { id: 'thanks', from: 'Maya Brooks', subject: 'Thank you for the reading list', date: 'Nov 14, 2026', body: ['I read the piece on poor connections twice.'], read: false },
  { id: 'password', from: 'Leo Park', subject: 'The case study password', date: 'Nov 12, 2026', body: ['Could you share the password for the case studies?', 'I would like to show it to my team.'], read: true },
  { id: 'hiring', from: 'Sara Idris', subject: 'We are hiring in the spring', date: 'Nov 10, 2026', body: ['We are hiring a designer in the spring. Would you like to talk?'], read: true },
  { id: 'newsletter', from: 'Noah Quinn', subject: 'Is there a newsletter?', date: 'Nov 9, 2026', body: ['Your design system notes helped our team.'], read: true },
];

export default function AdminInboxSplit() {
  const [messages, setMessages] = useState(first);
  // One message is always open, the first at the start.
  const [openId, setOpenId] = useState(first[0].id);
  // On a phone the list is the screen until a message is chosen, and Back returns to it.
  const [showDetail, setShowDetail] = useState(false);

  // A real app passes the router from its framework, such as Next's useRouter(), and reads the open message from its
  // address, so it can be shared and reloaded. Here both set the open message.
  const router = {
    push: (url: string) => setOpenId(url.split('/').pop() ?? first[0].id),
    replace: (url: string) => setOpenId(url.split('/').pop() ?? first[0].id),
  };

  const message = messages.find((m) => m.id === openId) ?? messages[0];
  const unread = messages.filter((m) => !m.read).length;

  function toggle(id: string) {
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, read: !m.read } : m)));
  }

  // From md, Up and Down open the next message and focus follows. On a phone they move focus, and Enter opens.
  const list = (
    <ItemList
      id="admin-inbox-split"
      aria-label="Messages"
      items={messages.map((m) => ({
        id: m.id,
        label: m.from,
        secondLabel: m.subject,
        tag: m.read ? undefined : { label: 'Unread', color: 'info' },
      }))}
      selectedId={message.id}
      onSelect={(id, how) => {
        // A move with the arrows replaces the address, so Back leaves the list instead of stepping through every message.
        // With `href` rows, the link itself pushes on a click, so call only `replace`, on a keyboard move.
        if (how === 'keyboard') router.replace(`/admin/messages/${id}`);
        else router.push(`/admin/messages/${id}`);
        setShowDetail(true);
      }}
    />
  );

  return (
    <PageShell>
      <Stack gap="xlarge">
        <PageHeader level={1} title="Messages" lede={`${unread} of ${messages.length} unread`} />
        <SettingsLayout
          navWidth="wide"
          nav={list}
          showContent={showDetail}
          back={<Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Messages" onClickButton={() => setShowDetail(false)} />}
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
            <Button size="medium" type="secondary" state="enabled" decoIcon={CircleCheck} label={message.read ? 'Mark as Unread' : 'Mark as Read'} onClickButton={() => toggle(message.id)} />
          </Cluster>
        </SettingsLayout>
      </Stack>
    </PageShell>
  );
}
