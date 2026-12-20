# Message composer

A person writes a message at the bottom of a thread.

For: an app, an agent

## Do

- Use `Composer` under the thread, with an `aria-label`, since it has no visible label.
- Send on Enter and add a line on Shift+Enter, on a keyboard. On a touch screen, set `submitOnEnter={false}` so Return adds a line.
- Say who will read the message in the placeholder: 'Message the team', or 'Message Acme Agent' while the agent is called.
- Add the sent message to the thread at once, and set the Composer's `value` to an empty string.
- Put the tools in `tools`: an attach `IconButton`, and a toggle that calls the agent, `state="selected"` and `aria-pressed` while it is on.
- Pass `canSubmit` when a file alone can be sent.
- Put Stop on the agent's progress row, as the rule 'An agent shows its progress' says. The Composer keeps Send, so a message to people still goes.
- Pass `onStop` in a conversation with the agent only, so Send becomes Stop.
- Show the agent's name, its 'Agent' `Tag`, the model line, the seconds so far and a `StepList` on the progress row. The case 'Agent at work' has the full pattern.
- Show 'Working for 12 seconds' in the progress row's body, above the steps.
- Show 'Stop' as `loading` until the run has ended. Then the row keeps its steps and says what was done, as the case 'Agent at work' says.
- Move focus to the message box when Stop goes away.
- Announce the progress row politely to screen readers: the app wraps the changing part in a polite live region, since the row has none.
- Show a message that did not send in the thread with its reason under it, as the case 'Message that did not send' says. While the app is offline, a warning Alert sits above the message box.
- Keep the draft when the person leaves the thread, and show it again when they come back.
- Follow the case 'Writing suggestion on a draft' for a rewrite of the draft.

## Don't

- Do not clear the field before the message is in the thread.
- Do not write a placeholder that does not say who reads the message, such as 'Type here'.
- Do not send on Return on a touch screen.
- Do not hide the Stop on the agent's row while the agent works.
- Do not turn Send into Stop in a thread that people also write in.

## Option: Plain composer

Use when: Only people read the thread.

Uses: `Center`, `Composer`, `Heading`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useState } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; at: Date; text: string };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The launch email is ready for review.' },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2025-01-15T11:42:00Z'), text: 'I will read it after lunch.' },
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

export default function MessageComposerPlain() {
  const [thread, setThread] = useState(firstThread);
  // A real app keeps the draft per thread, so it is still there when the person comes back.
  const [text, setText] = useState('');

  // Enter sends and Shift+Enter adds a line. The Composer calls this only when there is text.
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
        {/* On a touch screen, pass submitOnEnter={false} so Return adds a line. */}
        <Composer
          id="message-composer-message"
          aria-label="Message"
          placeholder="Message the team"
          value={text}
          onChange={setText}
          onSubmit={send}
        />
      </Stack>
    </Center>
  );
}
```

## Option: Composer with tools

Use when: The person can attach files and call the agent.

Uses: `Button`, `Center`, `Cluster`, `Composer`, `FileChip`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `StepList`, `Tag`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot, Paperclip } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import FileChip from 'oneslash-design-system/components/fileChip';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import StepList from 'oneslash-design-system/components/stepList';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';
const agentName = 'Acme Agent';

type Attachment = { name: string; kind: string; size: string };
// `progress` marks the agent's row while its run is live. The same row later holds the reply, or the steps and a note.
type Row = { id: string; from: string; agent?: boolean; at: Date; text: string; file?: Attachment; progress?: boolean; stopped?: boolean };

const sampleFile: Attachment = { name: 'Launch email.pdf', kind: 'PDF', size: '240 KB' };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The launch email is ready for review.' },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2025-01-15T11:42:00Z'), text: 'I will read it after lunch.' },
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

function secondsLine(seconds: number) {
  return `Working for ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
}

// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={at} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function MessageComposerWithTools() {
  const [thread, setThread] = useState(firstThread);
  // A real app keeps the draft per thread, so it is still there when the person comes back.
  const [text, setText] = useState('');
  const [file, setFile] = useState<Attachment | null>(null);
  const [mentionAgent, setMentionAgent] = useState(false);
  // The agent's run while it works: the id of its row in the thread, and whether a stop has been asked for.
  const [run, setRun] = useState<{ rowId: string; stopping: boolean } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const runTimer = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const tick = useRef<ReturnType<typeof setInterval>>();
  const field = useRef<HTMLTextAreaElement>(null);

  // On unmount it stops the agent's run, its clock and the cancel request.
  useEffect(() => () => {
    clearTimeout(runTimer.current);
    clearTimeout(cancel.current);
    clearInterval(tick.current);
  }, []);

  // The run is over: its own row, in the same place and with the same time, now holds the reply, or the steps and a note.
  function endRun(rowId: string, text: string, stopped = false) {
    clearTimeout(runTimer.current);
    clearInterval(tick.current);
    setRun(null);
    setThread((rows) => rows.map((m) => (m.id === rowId ? { ...m, text, progress: false, stopped } : m)));
  }

  function addRow(row: Omit<Row, 'id'>) {
    setThread((rows) => [...rows, { ...row, id: `m${rows.length + 1}` }]);
  }

  // A real app opens the file picker here; this one attaches a sample file.
  function attach() {
    setFile(sampleFile);
  }

  function removeFile() {
    setFile(null);
    field.current?.focus();
  }

  // Enter sends and Shift+Enter adds a line. The Composer calls this only when there is something to send.
  function send() {
    // A real app sends the message to the server here and shows it at once.
    addRow({ from: me, at: new Date(), text: text.trim(), file: file ?? undefined });
    setText('');
    setFile(null);
    // One run at a time: a real app queues a second call to the agent.
    if (!mentionAgent || run) return;
    // The run gets one row, added now where the reply will appear. Messages sent during the run go below it.
    const startedAt = new Date();
    const rowId = `run-${startedAt.getTime()}`;
    setThread((rows) => [...rows, { id: rowId, from: agentName, agent: true, at: startedAt, text: '', progress: true }]);
    setRun({ rowId, stopping: false });
    setSeconds(0);
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    // Stands in for the agent's run.
    runTimer.current = setTimeout(() => {
      endRun(rowId, 'The email reads well. The pricing link in the second paragraph points to last year\'s page.');
    }, 3000);
  }

  // Stop asks the server to end the run, and shows loading until it has. Only then does the row say it
  // stopped: it keeps its steps, the one not done is cancelled, and a line says what was done.
  // Stop is gone, so focus goes to the message box.
  function stop() {
    if (!run || run.stopping) return;
    clearTimeout(runTimer.current);
    setRun({ ...run, stopping: true });
    // Stands in for the request to the server.
    cancel.current = setTimeout(() => {
      endRun(run.rowId, 'Stopped after 1 of 2 steps. Nothing was changed.', true);
      field.current?.focus();
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m, i) =>
            m.progress && run?.rowId === m.id ? (
              // While the agent works, its row shows where the reply will appear: the seconds so far,
              // the steps, and the only Stop. The case 'Agent at work' has the full pattern.
              <Message
                key={m.id}
                aria-label={`${m.from}, agent`}
                avatar={<UserImage userHandle={m.from} icon={Bot} decorative />}
                name={m.from}
                meta={agentMeta(m.at)}
                footer={
                  // It shows loading while the run is stopping.
                  <Cluster>
                    <Button size="small" type="secondary" state="enabled" label="Stop" loading={run.stopping} onClickButton={stop} />
                  </Cluster>
                }
              >
                {/* A real app wraps this part in a polite live region, since StepList has none. */}
                <Stack gap="medium">
                  <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>
                  <StepList
                    aria-label="Acme Agent's steps"
                    steps={[
                      { label: 'Read the thread', status: 'done' },
                      { label: 'Checking the links in the email', status: 'running' },
                    ]}
                  />
                </Stack>
              </Message>
            ) : (
              <Message
                key={m.id}
                aria-label={m.agent ? `${m.from}, agent` : m.from}
                compact={followsOn(thread, i)}
                avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} decorative /> : <UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={m.agent ? agentMeta(m.at) : <TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
                // A sent file opens when its chip is pressed. A real app links to the stored file.
                footer={m.file ? <FileChip name={m.file.name} kind={m.file.kind} meta={m.file.size} href="/files/launch-email.pdf" openInNewTab /> : undefined}
              >
                {m.stopped ? (
                  // As in the case 'Agent at work': the steps stay, with the one not done cancelled.
                  <Stack gap="medium">
                    <StepList
                      aria-label="Acme Agent's steps"
                      steps={[
                        { label: 'Read the thread', status: 'done' },
                        { label: 'Checking the links in the email', status: 'cancelled' },
                      ]}
                    />
                    <Paragraph measure="none">{m.text}</Paragraph>
                  </Stack>
                ) : (
                  m.text && <Paragraph measure="none">{m.text}</Paragraph>
                )}
              </Message>
            ),
          )}
        </Stack>
        {/* On a touch screen, pass submitOnEnter={false} so Return adds a line. */}
        <Composer
          ref={field}
          id="message-composer-tools-message"
          aria-label="Message"
          // The placeholder says who will read the message.
          placeholder={mentionAgent ? `Message ${agentName}` : 'Message the team'}
          value={text}
          onChange={setText}
          onSubmit={send}
          canSubmit={text.trim() !== '' || file !== null}
          // The Composer keeps Send while the agent works, so a message to people still goes. Stop is on the agent's row.
          above={file ? <FileChip name={file.name} kind={file.kind} meta={file.size} onRemove={removeFile} /> : undefined}
          tools={
            <>
              <Tooltip title="Attach files">
                <IconButton color="iconOnly" state="enabled" size="small" icon={Paperclip} ariaLabel="Attach files" onClick={attach} />
              </Tooltip>
              <Tooltip title="Mention the agent">
                <IconButton
                  color="iconOnly"
                  state={mentionAgent ? 'selected' : 'enabled'}
                  size="small"
                  icon={Bot}
                  ariaLabel="Mention the agent"
                  aria-pressed={mentionAgent}
                  onClick={() => setMentionAgent((on) => !on)}
                />
              </Tooltip>
            </>
          }
        />
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `TextField` with `axis: .vertical`. On a Mac, Return sends and Shift-Return adds a line. On an iPhone, Return adds a line. While the agent works, Send becomes Stop.
