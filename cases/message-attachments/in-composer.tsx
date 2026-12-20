'use client';
import { useEffect, useRef, useState } from 'react';
import { Paperclip } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import FileChip from '../../components/fileChip';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';
const MAX_FILES = 5;

type Upload = { id: string; name: string; kind: string; size: string; state: 'ready' | 'uploading' | 'failed'; error?: string };
type Row = { id: string; from: string; at: Date; text: string; files?: Upload[] };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2026-11-16T11:40:00Z'), text: 'Can someone send the launch assets?' },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2026-11-16T11:42:00Z'), text: 'Dana has the final versions.' },
];

// Opens with one file ready, one still uploading and one the server refused.
const firstFiles: Upload[] = [
  { id: 'f1', name: 'Launch brief.pdf', kind: 'PDF', size: '1.2 MB', state: 'ready' },
  { id: 'f2', name: 'Hero image.png', kind: 'PNG', size: '3.4 MB', state: 'uploading' },
  { id: 'f3', name: 'Product video.mov', kind: 'MOV', size: '48 MB', state: 'failed', error: 'Too large. The limit is 25 MB.' },
];

// What the attach button adds, in turn. A real app opens the file picker.
const sampleFiles = [
  { name: 'Press list.xlsx', kind: 'XLSX', size: '48 KB' },
  { name: 'Pricing sheet.pdf', kind: 'PDF', size: '320 KB' },
  { name: 'Logo.svg', kind: 'SVG', size: '12 KB' },
];

// Where a sent file opens. A real app links to the stored file.
const fileHref = (name: string) => `/files/${name.toLowerCase().replace(/\s+/g, '-')}`;

// The line that says why sending is blocked. The message box points at it with aria-describedby.
const blockedId = 'message-attachments-send-blocked';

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

export default function MessageAttachmentsInComposer() {
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState('');
  const [files, setFiles] = useState(firstFiles);
  const added = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const field = useRef<HTMLTextAreaElement>(null);

  // On unmount it stops every upload still running.
  useEffect(() => () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  }, []);

  const atLimit = files.length >= MAX_FILES;
  const uploading = files.some((f) => f.state === 'uploading');
  const failed = files.find((f) => f.state === 'failed');
  const blockedReason = failed ? `Remove ${failed.name} to send.` : uploading ? 'Wait for the upload to finish, then send.' : null;

  function attach() {
    if (atLimit) return;
    const sample = sampleFiles[added.current % sampleFiles.length];
    const id = `a${added.current + 1}`;
    added.current += 1;
    setFiles((list) => [...list, { ...sample, id, state: 'uploading' }]);
    // Stands in for the request to the server.
    timers.current.push(
      setTimeout(() => {
        setFiles((list) => list.map((f) => (f.id === id ? { ...f, state: 'ready' } : f)));
      }, 1200),
    );
  }

  // The chip that had focus is gone. A real app moves focus to the next chip, or to the message box when
  // none is left. FileChip does not pass a ref to its remove button, so this example always uses the message box.
  function remove(id: string) {
    setFiles((list) => list.filter((f) => f.id !== id));
    field.current?.focus();
  }

  // The Composer calls this only when canSubmit is true: no upload running, none failed.
  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: text.trim(), files }]);
    setText('');
    setFiles([]);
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
              footer={
                m.files && m.files.length > 0 ? (
                  <Cluster gap="small">
                    {m.files.map((f) => (
                      // A sent file opens when its chip is pressed.
                      <FileChip key={f.id} name={f.name} kind={f.kind} meta={f.size} href={fileHref(f.name)} openInNewTab />
                    ))}
                  </Cluster>
                ) : undefined
              }
            >
              {m.text && <Paragraph measure="none">{m.text}</Paragraph>}
            </Message>
          ))}
        </Stack>
        <Composer
          ref={field}
          id="message-attachments-message"
          aria-label="Message"
          placeholder="Message the team"
          value={text}
          onChange={setText}
          onSubmit={send}
          aria-describedby={blockedReason ? blockedId : undefined}
          // Files alone can be sent, but not while one uploads or has failed.
          canSubmit={(text.trim() !== '' || files.length > 0) && !uploading && !failed}
          above={
            files.length > 0 ? (
              <Stack gap="small">
                <Cluster gap="small">
                  {files.map((f) => (
                    <FileChip
                      key={f.id}
                      name={f.name}
                      kind={f.kind}
                      state={f.state}
                      meta={f.state === 'uploading' ? 'Uploading' : f.state === 'failed' ? f.error : f.size}
                      onRemove={() => remove(f.id)}
                    />
                  ))}
                </Cluster>
                {/* A real app also says these in a polite live region when they change. */}
                {blockedReason && (
                  <Paragraph id={blockedId} size="caption" tone="secondary" measure="none">{blockedReason}</Paragraph>
                )}
                {atLimit && (
                  <Paragraph size="caption" tone="secondary" measure="none">{`You can attach up to ${MAX_FILES} files.`}</Paragraph>
                )}
              </Stack>
            ) : undefined
          }
          tools={
            <Tooltip title="Attach files">
              <IconButton
                color="iconOnly"
                state={atLimit ? 'disabled' : 'enabled'}
                size="small"
                icon={Paperclip}
                ariaLabel="Attach files"
                onClick={attach}
              />
            </Tooltip>
          }
        />
      </Stack>
    </Center>
  );
}
