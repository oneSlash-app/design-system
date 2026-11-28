'use client';
import { useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import Alert from '../../components/alert';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app passes the router from its framework, such as Next's useRouter().
const router = { push: (url: string) => console.info(`Go to ${url}`) };

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; at: Date; text: string };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The pricing page is live.' },
  { id: 'm2', from: 'Omar Haddad', at: new Date('2025-01-15T11:42:00Z'), text: 'Who writes the launch email?' },
];

const FIVE_MINUTES = 5 * 60 * 1000;

// A follow-on row: the same sender as the row above, less than 5 minutes later and on the same day.
function followsOn(rows: Row[], i: number) {
  const prev = rows[i - 1];
  return (
    !!prev &&
    prev.from === rows[i].from &&
    rows[i].at.getTime() - prev.at.getTime() < FIVE_MINUTES &&
    rows[i].at.toDateString() === prev.at.toDateString()
  );
}

export default function ComposerLimitNoticeWithAction() {
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState('');
  // Opens on the notice, as if the workspace just used its last AI agent response of the month.
  const [showNotice, setShowNotice] = useState(true);
  const field = useRef<HTMLTextAreaElement>(null);

  // 'Not Now' goes away with the notice, so focus goes to the message box.
  function notNow() {
    setShowNotice(false);
    field.current?.focus();
  }

  // The agent cannot be called, but messages to people still send.
  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m, i) => (
            <Message
              key={m.id}
              aria-label={m.from}
              compact={followsOn(thread, i)}
              avatar={<UserImage userHandle={m.from} decorative />}
              name={m.from}
              meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
            >
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>
          ))}
        </Stack>
        <Composer
          ref={field}
          id="composer-limit-action-message"
          aria-label="Message"
          // After 'Not Now' the placeholder says when agent replies start again.
          placeholder={showNotice ? 'Message the team' : 'Message the team. Agent replies start again on December 1.'}
          value={text}
          onChange={setText}
          onSubmit={send}
          // A standing condition: no close button on the Alert, and no auto-dismiss. 'Not Now' closes it.
          // This person can change the plan, so they get the button that lifts the limit. Alert has no action slot.
          above={
            showNotice ? (
              <Stack gap="small">
                <Alert
                  type="warning"
                  variant="inline"
                  autoDismiss={false}
                  message="You've used all 50 AI agent responses this month."
                  secondMessage="They start again on December 1. The Pro plan gives Acme Design 1,000 AI agent responses a month."
                />
                <Cluster gap="small">
                  <Button size="small" type="tertiary" state="enabled" label="Not Now" onClickButton={notNow} />
                  <Button size="small" type="primary" state="enabled" label="Upgrade to Pro" onClickButton={() => router.push('/settings/billing?plan=pro')} />
                </Cluster>
              </Stack>
            ) : undefined
          }
          tools={
            // It stays pressable while the limit stands, as the case 'Upgrade prompt' says: pressing it shows the notice
            // again. It does not turn on until the limit is lifted.
            <Tooltip title="Mention the agent">
              <IconButton color="iconOnly" state="enabled" size="small" icon={Bot} ariaLabel="Mention the agent" aria-pressed={false} onClick={() => setShowNotice(true)} />
            </Tooltip>
          }
        />
      </Stack>
    </Center>
  );
}
