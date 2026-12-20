# Admin inbox

The owner of a site reads the messages that visitors sent through its contact form.

For: an app

## Do

- Open with a `PageHeader` titled 'Messages' and a lede that counts what is unread: '3 of 12 unread'.
- Show the sender, the date and the first lines of each message. Write the date as plain text, such as Nov 12, 2026.
- Mark an unread message with a `Tag` that says 'Unread', so it does not rely on color.
- Give each row an `IconButton` that toggles read and unread, in a `Tooltip` with its name. Name it for the row's message: 'Mark message from Ben Carter as read'.
- Follow the case 'List and detail' for `split`. Name its Button 'Mark as Read' or 'Mark as Unread'.
- Keep the header while the list loads, and show `Skeleton` rows with one label: 'Loading messages'.
- Follow the case 'Load failure' when the list fails to load: `EmptyBox` 'Could not load messages' with a 'Try Again' Button that is `loading` while it retries.
- Show `EmptyBox` as the case 'Empty list' says when there are no messages: `size="large"` in `list`, `size="small"` in the list column of `split`. Text 'No messages yet', `secondText` 'Messages from the contact form appear here.'

## Don't

- Do not replace the whole page with a loading screen while the list loads.
- Do not show 'No messages yet' when the list failed to load.
- Do not name every IconButton 'Mark as read'. Name the message it acts on.
- Do not mark a message read only by opening it, with no way to undo.
- Do not leave a failed read or unread change with no message.

## Option: One column of messages

Use when: A few messages arrive each week, and each one is read in full in the list.

Uses: `Button`, `Cluster`, `EmptyBox`, `Heading`, `IconButton`, `PageHeader`, `PageShell`, `Paragraph`, `Skeleton`, `Stack`, `Surface`, `Tag`, `Tooltip`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { CloudOff, Mail, MailOpen, RefreshCw } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import IconButton from 'oneslash-design-system/components/iconButton';
import Button from 'oneslash-design-system/components/button';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Skeleton from 'oneslash-design-system/components/skeleton';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

type Message = { id: string; from: string; date: string; text: string; read: boolean };

const first: Message[] = [
  { id: 'm1', from: 'Ben Carter', date: 'Nov 16, 2026', text: 'I saw your page about error messages. Do you give talks? We are planning a day for our design team in January.', read: false },
  { id: 'm2', from: 'Omar Reyes', date: 'Nov 15, 2026', text: 'Is the plan changes case study open to everyone? I would like to share it with my team.', read: false },
  { id: 'm3', from: 'Maya Brooks', date: 'Nov 14, 2026', text: 'Thank you for the reading list. I read the piece on poor connections twice.', read: false },
  { id: 'm4', from: 'Leo Park', date: 'Nov 12, 2026', text: 'Could you share the password for the case studies? I would like to show it to my team.', read: true },
  { id: 'm5', from: 'Sara Idris', date: 'Nov 10, 2026', text: 'We are hiring a designer in the spring. Would you like to talk?', read: true },
  { id: 'm6', from: 'Noah Quinn', date: 'Nov 9, 2026', text: 'Your design system notes helped our team. Is there a newsletter?', read: true },
  { id: 'm7', from: 'Ana Silva', date: 'Nov 7, 2026', text: 'A small thing: the link to the second case study on the About page does not open.', read: true },
  { id: 'm8', from: 'Tom Hale', date: 'Nov 6, 2026', text: 'Can I use one of your diagrams in a talk? I will credit you.', read: true },
  { id: 'm9', from: 'Iris Chen', date: 'Nov 4, 2026', text: 'I would like to ask about the tools you use for prototyping.', read: true },
  { id: 'm10', from: 'Sam Ortiz', date: 'Nov 2, 2026', text: 'Congratulations on the new page. The facts row is very clear.', read: true },
  { id: 'm11', from: 'Eve Lund', date: 'Oct 29, 2026', text: 'We met at the meetup in October. I would like to stay in touch.', read: true },
  { id: 'm12', from: 'Raj Patel', date: 'Oct 22, 2026', text: 'Is the About page available as a printable resume?', read: true },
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
          <Button size="small" type="secondary" state="enabled" label="Refresh" decoIcon={RefreshCw} loading={busy && !failed} onClickButton={load} />
        </Cluster>
        {busy && !failed && (
          <Stack gap="small">
            <Skeleton variant="block" height="large" label="Loading messages" />
            <Skeleton variant="block" height="large" />
            <Skeleton variant="block" height="large" />
          </Stack>
        )}
        {failed && (
          // The list fails as a region, as the case 'Load failure' shows: it stays until the list loads.
          <Surface minHeight="tall" align="center">
            <EmptyBox
              size="large"
              icon={CloudOff}
              text="Could not load messages"
              secondText="Check your connection and try again."
              action={<Button size="medium" type="primary" state="enabled" label="Try Again" loading={busy} onClickButton={load} />}
            />
          </Surface>
        )}
        {!busy && !failed && messages.length === 0 && <EmptyBox size="large" text="No messages yet" secondText="Messages from the contact form appear here." />}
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
                      {/* The icon shows what the Button does: an open envelope marks the message read, a closed one marks it unread. */}
                      <Tooltip title={`Mark message from ${m.from} as ${m.read ? 'unread' : 'read'}`}>
                        <IconButton
                          icon={m.read ? Mail : MailOpen}
                          ariaLabel={`Mark message from ${m.from} as ${m.read ? 'unread' : 'read'}`}
                          color={m.read ? 'iconOnly' : 'primary'}
                          state="enabled"
                          size="medium"
                          onClick={() => toggle(m.id)}
                        />
                      </Tooltip>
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
```

## Option: List beside the message

Use when: Many messages arrive, and the owner works down them one after another.

Uses: `Button`, `Cluster`, `Heading`, `ItemList`, `PageHeader`, `PageShell`, `Paragraph`, `SettingsLayout`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import { ChevronLeft, CircleCheck } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import ItemList from 'oneslash-design-system/components/itemList';
import { SettingsLayout } from 'oneslash-design-system/components/settingsSection';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a `List` with a swipe action to mark a message read or unread, and a `NavigationSplitView` for many messages.
