'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot, Paperclip } from 'lucide-react';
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
import { Center, Cluster, Stack } from '../../components/layout';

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
