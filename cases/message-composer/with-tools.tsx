'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import FileChip from '../../components/fileChip';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import StepList from '../../components/stepList';
import { Center, Stack } from '../../components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';
const agentName = 'Acme Agent';

type Attachment = { name: string; kind: string; size: string };
type Row = { id: string; from: string; agent?: boolean; at: Date; text: string; file?: Attachment };

const sampleFile: Attachment = { name: 'Launch email.pdf', kind: 'PDF', size: '240 KB' };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The launch email is ready for review.' },
  { id: 'm2', from: 'Omar Haddad', at: new Date('2025-01-15T11:42:00Z'), text: 'I will read it after lunch.' },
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
  const [runStarted, setRunStarted] = useState<Date | null>(null);
  const [seconds, setSeconds] = useState(0);
  const run = useRef<ReturnType<typeof setTimeout>>();
  const tick = useRef<ReturnType<typeof setInterval>>();
  const field = useRef<HTMLTextAreaElement>(null);

  // On unmount it stops the agent's run and its clock.
  useEffect(() => () => {
    clearTimeout(run.current);
    clearInterval(tick.current);
  }, []);

  function endRun() {
    clearTimeout(run.current);
    clearInterval(tick.current);
    setRunStarted(null);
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
    if (!mentionAgent || runStarted) return;
    setRunStarted(new Date());
    setSeconds(0);
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    // Stands in for the agent's run.
    run.current = setTimeout(() => {
      endRun();
      addRow({ from: agentName, agent: true, at: new Date(), text: 'The email reads well. The pricing link in the second paragraph points to last year\'s page.' });
    }, 3000);
  }

  // The run ends here, so the note that it stopped is true when it shows.
  function stop() {
    endRun();
    addRow({ from: agentName, agent: true, at: new Date(), text: 'Stopped.' });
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
              aria-label={m.agent ? `${m.from}, agent` : m.from}
              compact={followsOn(thread, i)}
              avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} decorative /> : <UserImage userHandle={m.from} decorative />}
              name={m.from}
              meta={m.agent ? agentMeta(m.at) : <TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
              // A sent file opens when its chip is pressed. A real app links to the stored file.
              footer={m.file ? <FileChip name={m.file.name} kind={m.file.kind} meta={m.file.size} href="/files/launch-email.pdf" openInNewTab /> : undefined}
            >
              {m.text && <Paragraph measure="none">{m.text}</Paragraph>}
            </Message>
          ))}
          {runStarted && (
            // While the agent works, its row shows where the reply will appear: the seconds so far,
            // the steps, and the only Stop. The case 'Agent at work' has the full pattern.
            <Message
              aria-label={`${agentName}, agent`}
              avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
              name={agentName}
              meta={
                <>
                  {agentMeta(runStarted)}
                  <Paragraph size="caption" tone="secondary" measure="none">{`${seconds}s`}</Paragraph>
                </>
              }
              footer={<Button size="small" type="secondary" state="enabled" label="Stop" onClickButton={stop} />}
            >
              <StepList
                aria-label="Acme Agent's steps"
                steps={[
                  { label: 'Read the thread', status: 'done' },
                  { label: 'Checking the links in the email', status: 'running' },
                ]}
              />
            </Message>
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
                <IconButton color="iconOnly" state="enabled" size="small" iconName="Paperclip" ariaLabel="Attach files" onClick={attach} />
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
