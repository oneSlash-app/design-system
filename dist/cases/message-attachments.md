# Attachments

A person adds files to a message, and people open the files in a message that was sent.

For: an app

## Do

- Show each waiting file as a `FileChip` in the Composer's `above` slot, with `onRemove`.
- To take dropped files too, pass `onDropFiles` to the Composer. Check the type and size of each file, and announce what was added or refused.
- A waiting picture can show a small `thumbnail` on its chip. Make its object URL once, and revoke it when the file is removed or sent.
- Show a file that is still uploading with `state="uploading"` and the `meta` 'Uploading'.
- Show a file that cannot be sent with `state="failed"` and the reason in `meta`: 'Too large. The limit is 25 MB.'
- Pass `onClick` and the `meta` 'Failed. Try again' when the upload can be tried again. A file that is too large can only be removed.
- Announce when an upload finishes or fails: the app puts the words in a polite live region, since the chip announces nothing.
- Block sending while a file uploads or has failed, and say why under the chips: 'Wait for the upload to finish, then send.'
- Give that line an `id`, and point the message box at it with `aria-describedby`, so a screen reader hears why it cannot send.
- Say the limit in one line under the chips when it is reached: 'You can attach up to 5 files.' Disable the attach button too.
- Pass `canSubmit` so a message with files and no text can be sent.
- Keep the files and the text when a send fails. Show an inline error Alert above the message box, as the rule 'A form error shows next to the problem' says.
- Move focus to the next chip after a chip is removed, or to the message box when none is left, since the chip that had it is gone.
- Show images in a sent message as thumbnails: a `Grid` of `LightboxThumbnail`s. Write `alt` text that says what the image shows.
- Show other files as `FileChip`s that open the file, with the kind ('PDF'), the name and the size.
- Keep each image's file reachable: when an image fails to load, the `Lightbox` shows 'This image could not be loaded.' with its alt text.
- Open an image at full size in a `Lightbox`: render one with the list of images, the `index`, `onIndexChange`, `isOpen` and `onClose`, as the case 'Image viewer' says. Closing it gives focus back to the thumbnail.

## Don't

- Do not make dropping the only way to add a file. Keep the attach button.
- Do not show a failed upload only in an Alert away from the file.
- Do not use the file name as the `alt` text of an image. Say what it shows.
- Do not send a message while one of its files is still uploading.
- Do not clear the waiting files when a send is blocked.

## Option: In the composer

Use when: Files are waiting to be sent with the next message.

Uses: `Center`, `Cluster`, `Composer`, `FileChip`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Paperclip } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import FileChip from 'oneslash-design-system/components/fileChip';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: In a sent message

Use when: Files are part of a message in the thread.

Uses: `Center`, `Cluster`, `FileChip`, `Grid`, `Heading`, `Lightbox`, `LightboxThumbnail`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useState } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import FileChip from 'oneslash-design-system/components/fileChip';
import Lightbox, { LightboxThumbnail } from 'oneslash-design-system/components/lightbox';
import { Center, Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

// Two small drawings stand in for the uploaded photos.
const hillside =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23dfe9f2'/%3E%3Ccircle cx='120' cy='32' r='14' fill='%23f2c46d'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%232f6b4f'/%3E%3C/svg%3E";
const desk =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23efe6da'/%3E%3Crect x='30' y='30' width='100' height='60' rx='6' fill='%23333d47'/%3E%3Crect x='38' y='38' width='84' height='44' rx='2' fill='%2389b4d9'/%3E%3Crect x='20' y='92' width='120' height='6' rx='3' fill='%238a6d4b'/%3E%3C/svg%3E";

const photos = [
  { src: hillside, alt: 'Hero option A, a green hillside under a pale sky with the sun on the right' },
  { src: desk, alt: 'Hero option B, a laptop on a wooden desk, its screen blue' },
];

type Row = { id: string; from: string; at: Date; text: string };

const before: Row = { id: 'm1', from: 'Ben Carter', at: new Date('2026-11-16T11:40:00Z'), text: 'Can someone send the launch assets?' };
const withFiles: Row = { id: 'm2', from: 'Dana Lee', at: new Date('2026-11-16T11:44:00Z'), text: 'Here are the two hero options and the brief.' };

export default function MessageAttachmentsInMessage() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={before.from}
            avatar={<UserImage userHandle={before.from} decorative />}
            name={before.from}
            meta={<TimeStamp createdAt={before.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{before.text}</Paragraph>
          </Message>
          <Message
            aria-label={withFiles.from}
            avatar={<UserImage userHandle={withFiles.from} decorative />}
            name={withFiles.from}
            meta={<TimeStamp createdAt={withFiles.at} dateFormat="absolute" data="time" />}
            footer={
              <Stack gap="small">
                {/* Small thumbnails: four columns, two of them used. Each opens the Lightbox; closing it gives focus back to that thumbnail. */}
                <Grid columns={4} compact gap="small">
                  {photos.map((photo, i) => (
                    <LightboxThumbnail
                      key={photo.alt}
                      image={photo}
                      onOpen={() => {
                        setIndex(i);
                        setOpen(true);
                      }}
                    />
                  ))}
                </Grid>
                <Cluster gap="small">
                  {/* Each chip opens the file. */}
                  <FileChip name="Launch brief.pdf" kind="PDF" meta="1.2 MB" href="/files/launch-brief.pdf" openInNewTab />
                  <FileChip name="Press list.xlsx" kind="XLSX" meta="48 KB" href="/files/press-list.xlsx" openInNewTab />
                </Cluster>
              </Stack>
            }
          >
            <Paragraph measure="none">{withFiles.text}</Paragraph>
          </Message>
        </Stack>
      </Stack>
      <Lightbox images={photos} index={index} onIndexChange={setIndex} isOpen={open} onClose={() => setOpen(false)} aria-label="Launch images" />
    </Center>
  );
}
```

## Native

On Apple the attach button opens a menu with Photo Library and Files on iPhone, and opens Files on a Mac. Waiting files show as chips with a remove button. Sent images open full screen.
