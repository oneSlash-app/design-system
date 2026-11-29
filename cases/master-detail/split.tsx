'use client';
import { useState } from 'react';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import { SettingsLayout } from '../../components/settingsSection';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import PageShell from '../../components/pageShell';
import { Cluster, Stack } from '../../components/layout';

type Message = { id: string; from: string; subject: string; time: string; body: string[] };

const messages: Message[] = [
  { id: 'launch-plan', from: 'Ben Carter', subject: 'Launch plan is ready', time: '9:12 AM', body: ['The plan is in the shared folder. It covers the announcement, the pricing page and the support hand-off.', 'Can you read the pricing part before noon? Omar Reyes is waiting on it.'] },
  { id: 'new-screens', from: 'Omar Reyes', subject: 'New screens for Friday', time: '8:40 AM', body: ['I added the new home page screens. The sign-up form now sits above the pricing table.', 'Tell me what to change by Thursday.'] },
  { id: 'invoice', from: 'Ben Carter', subject: 'Invoice for October', time: 'Yesterday', body: ['The invoice for October is attached. It includes the three new seats.'] },
  { id: 'offsite', from: 'Omar Reyes', subject: 'Team offsite in March', time: 'Monday', body: ['I found two dates for the offsite. Please say which one works for you.'] },
];

export default function MasterDetailSplit() {
  // One message is always open, the first at the start.
  const [openId, setOpenId] = useState(messages[0].id);
  // On a phone the list is the screen until a message is chosen, and Back returns to it.
  const [showDetail, setShowDetail] = useState(false);

  const message = messages.find((m) => m.id === openId) ?? messages[0];

  const list = (
    <Navigation aria-label="Messages">
      {messages.map((m) => (
        <MenuItem
          key={m.id}
          size="medium"
          label={m.from}
          secondLabel={m.subject}
          href={`/inbox/${m.id}`}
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
        <Heading level={1} size="h5">Inbox</Heading>
        <SettingsLayout
          navWidth="wide"
          nav={list}
          showContent={showDetail}
          back={<Button size="small" type="tertiary" state="enabled" decoIcon="ChevronLeft" label="Back to Inbox" onClickButton={() => setShowDetail(false)} />}
        >
          <Stack gap="small">
            <Heading level={2} size="h6">{message.subject}</Heading>
            <Paragraph tone="secondary" size="body2" measure="none">{message.from}, {message.time}</Paragraph>
          </Stack>
          <Stack gap="medium">
            {message.body.map((paragraph) => (
              <Paragraph key={paragraph} measure="none">{paragraph}</Paragraph>
            ))}
          </Stack>
          <Cluster>
            <Button size="medium" type="primary" state="enabled" label="Reply" decoIcon="Reply" />
          </Cluster>
        </SettingsLayout>
      </Stack>
    </PageShell>
  );
}
