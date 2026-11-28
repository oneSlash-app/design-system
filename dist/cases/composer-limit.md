# Composer at a limit

The agent cannot be called from the composer because the workspace reached a limit, such as its agent replies for the month.

**Not built yet:** Scindo on the web shows the monthly limit in an overlay over the thread, and shows its Upgrade button to everyone. Its other limits show as an error Alert that the person closes.

## Do

- Follow the rule 'An agent refuses clearly' word for word: "You've used all 50 AI agent responses this month."
- Put the notice in the Composer's `above` slot: `<Alert variant="inline" autoDismiss={false}>`, with no close button on the Alert itself.
- Say when it resets and who can change it: 'Ask a workspace admin to upgrade Acme Design to Pro for more replies.'
- Give everyone 'Not Now', a tertiary Button, so the refusal can be closed. Put the Buttons in a `Cluster` under the Alert.
- Give a person who can lift the limit the action after 'Not Now', as a primary Button, such as 'Upgrade to Pro'.
- Keep the agent toggle pressable while the limit stands, as the case 'Upgrade prompt' says. Pressing it shows the notice again, and it does not turn on.
- Say in the placeholder when agent replies start again, once the person chose 'Not Now'.
- Move focus to the message box after 'Not Now', since the Button that had it is gone.
- Keep the field and send working, so messages to people still go.
- Follow the case 'Upgrade prompt' for a limit reached anywhere outside the message box.

## Don't

- Do not disable the whole Composer. Only the agent is refused.
- Do not hide or disable the agent toggle. The person presses it and learns why it does not work.
- Do not show the upgrade Button to someone who cannot upgrade.
- Do not show a general error, or a toast that goes away, for a limit.
- Do not cover the thread with a Modal when the agent is refused.

## Option: Notice

Use when: The person cannot lift the limit.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Composer`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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

export default function ComposerLimitNotice() {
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
          id="composer-limit-notice-message"
          aria-label="Message"
          // After 'Not Now' the placeholder says when agent replies start again.
          placeholder={showNotice ? 'Message the team' : 'Message the team. Agent replies start again on December 1.'}
          value={text}
          onChange={setText}
          onSubmit={send}
          // A standing condition: no close button on the Alert, and no auto-dismiss. 'Not Now' closes it.
          // This person cannot change the plan, so it says who can. Everyone can close a refusal. Alert has no action slot.
          above={
            showNotice ? (
              <Stack gap="small">
                <Alert
                  type="warning"
                  variant="inline"
                  autoDismiss={false}
                  message="You've used all 50 AI agent responses this month."
                  secondMessage="They start again on December 1. Ask a workspace admin to upgrade Acme Design to Pro for more replies."
                />
                <Cluster gap="small">
                  <Button size="small" type="tertiary" state="enabled" label="Not Now" onClickButton={notNow} />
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
```

## Option: Notice with an action

Use when: The person can lift the limit.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Composer`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple the notice is a row above the composer, with an Upgrade or Change Budget Cap button for admins and never a link to a web page.

Seen in: Scindo.
