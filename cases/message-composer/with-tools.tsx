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

// A follow-on row: the same sender as the row above, less than 5 minutes later.
function followsOn(rows: Row[], i: number) {
  const prev = rows[i - 1];
  return !!prev && prev.from === rows[i].from && rows[i].at.getTime() - prev.at.getTime() < FIVE_MINUTES;
}

// The time as TimeStamp shows it, for the row's aria-label.
function clock(at: Date) {
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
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
  const run = useRef<ReturnType<typeof setTimeout>>();
  const field = useRef<HTMLTextAreaElement>(null);

  // On unmount it stops the agent's run.
  useEffect(() => () => clearTimeout(run.current), []);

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
    if (!mentionAgent) return;
    setRunStarted(new Date());
    // Stands in for the agent's run.
    run.current = setTimeout(() => {
      setRunStarted(null);
      addRow({ from: agentName, agent: true, at: new Date(), text: 'The email reads well. The pricing link in the second paragraph points to last year\'s page.' });
    }, 3000);
  }

  // The run ends here, so the note that it stopped is true when it shows.
  function stop() {
    clearTimeout(run.current);
    setRunStarted(null);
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
              aria-label={`${m.from}${m.agent ? ', agent' : ''}, ${clock(m.at)}`}
              compact={followsOn(thread, i)}
              avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} /> : <UserImage userHandle={m.from} />}
              name={m.from}
              meta={m.agent ? agentMeta(m.at) : <TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
              footer={m.file ? <FileChip name={m.file.name} kind={m.file.kind} meta={m.file.size} /> : undefined}
            >
              {m.text && <Paragraph measure="none">{m.text}</Paragraph>}
            </Message>
          ))}
          {runStarted && (
            // While the agent works, its row shows where the reply will appear, with a Stop button.
            <Message
              aria-label={`${agentName}, agent, working`}
              avatar={<UserImage userHandle={agentName} icon={Bot} />}
              name={agentName}
              meta={agentMeta(runStarted)}
              footer={<Button size="small" type="secondary" state="enabled" label="Stop" onClickButton={stop} />}
            >
              <Paragraph tone="secondary" measure="none">Reading the email</Paragraph>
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
          // While the agent works, send becomes Stop and Enter does not send.
          sending={runStarted !== null}
          onStop={runStarted ? stop : undefined}
          above={file ? <FileChip name={file.name} kind={file.kind} meta={file.size} onRemove={removeFile} /> : undefined}
          tools={
            <>
              <Tooltip title="Attach Files">
                <IconButton color="iconOnly" state="enabled" size="small" iconName="Paperclip" ariaLabel="Attach Files" onClick={attach} />
              </Tooltip>
              <Tooltip title="Mention the Agent">
                <IconButton
                  color="iconOnly"
                  state={mentionAgent ? 'selected' : 'enabled'}
                  size="small"
                  icon={Bot}
                  ariaLabel="Mention the Agent"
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
