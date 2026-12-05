# File upload

A person adds a file from their device, such as a new profile picture or the receipts for a report.

For: an app

## Do

- Use `DropZone`. A person can drop a file on it or choose one with its Button, so it works with a keyboard, a screen reader and touch.
- Use `size="compact"` around the picture for one picture, with `buttonLabel="Change Picture"`. Use the large zone with `multiple` and `maxFiles` for a list.
- Say what is allowed in `hint`, with the size from `formatBytes`: 'JPG, PNG or WebP, up to 5 MB'.
- Pass `accept` and `maxBytes`. The zone checks each file and reports the ones that do not pass, each with a reason.
- Turn each reason into words under the zone, through `FormField`, as the rule 'A form error shows next to the problem' says: 'Choose a JPG, PNG or WebP picture.' and 'Choose a picture under 5 MB.'
- Name the file when several are added at once: 'Hotel invoice.docx is not a PDF, PNG or JPG file.'
- Pass the `FormField`'s `aria-describedby` and `aria-invalid` to the zone, and the same error words as `status`, so the error is read with the control.
- Save a picture as soon as it is chosen, as the rule 'A setting saves in place, or with one Save Button' says. Show `loading` on 'Change Picture' while it saves, by passing `loading` to the zone, and nothing when it works.
- Show each file in a list as a `FileChip` with its type, its size and a remove button: 'Remove Hotel receipt.pdf'.
- Keep the list to the limit the hint names, across every choice: 'Add up to 5 files.'
- Save a list with one Save Button. It is disabled while nothing changed, shows `loading` while it saves, and reads 'Saved' for 2 seconds.

## Don't

- Do not make dropping the only way to add a file.
- Do not show a file error in a toast. Show it under the zone.
- Do not change the Button's label while it saves, such as to 'Saving…'.
- Do not write a size by hand. Use `formatBytes`, and check against the same number of bytes it shows.
- Do not refuse a file without saying why.

## Option: One picture beside its preview

Use when: One picture replaces the one shown, such as a profile picture.

Uses: `Center`, `DropZone`, `FormField`, `Heading`, `Stack`, `UserImage`, `formatBytes`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import FormField from 'oneslash-design-system/components/formField';
import DropZone, { type FileRejection } from 'oneslash-design-system/components/dropZone';
import UserImage from 'oneslash-design-system/components/userImage';
import { formatBytes } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A picture the person chose. A real app uploads the file and gets a URL back.
const chosenPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%232f6b4f'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%23fff'/%3E%3Cpath d='M10 64c2-15 11-22 22-22s20 7 22 22z' fill='%23fff'/%3E%3C/svg%3E";

// 5 MB as formatBytes counts it (base 1024), so the words and the check agree
const maxBytes = 5 * 1024 * 1024;

// The zone reports a reason. The words are this page's, shown under the zone.
function say(rejections: FileRejection[]) {
  const reason = rejections[0].reason;
  if (reason === 'type') return 'Choose a JPG, PNG or WebP picture.';
  if (reason === 'size') return `Choose a picture under ${formatBytes(maxBytes)}.`;
  return 'Choose one picture.';
}

export default function FileUploadPicture() {
  const [picture, setPicture] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // The picture is one control on its own, so it saves as soon as it is chosen. Nothing shows when it works.
  // A real app crops the picture to a square in its own code or on the server.
  function handleFiles() {
    setError('');
    setSaving(true);
    // Stands in for the upload.
    timer.current = setTimeout(() => {
      setSaving(false);
      setPicture(chosenPicture);
    }, 900);
  }

  return (
    <Center width="form">
      <Stack gap="large">
        <Heading level={1} size="h5">Profile</Heading>
        <FormField id="file-upload-picture" label="Picture" error={error}>
          {(f) => (
            <DropZone
              id={f.id}
              size="compact"
              label="Drop a picture here"
              buttonLabel="Change Picture"
              hint={`JPG, PNG or WebP, up to ${formatBytes(maxBytes)}`}
              accept={['image/jpeg', 'image/png', 'image/webp']}
              maxBytes={maxBytes}
              loading={saving}
              aria-describedby={f['aria-describedby']}
              aria-invalid={f['aria-invalid']}
              status={error || undefined}
              onFiles={handleFiles}
              onReject={(rejections) => setError(say(rejections))}
            >
              <UserImage userHandle="Dana Lee" userImgUrl={picture} size={64} />
            </DropZone>
          )}
        </FormField>
      </Stack>
    </Center>
  );
}
```

## Option: Files that join a list

Use when: A few files are added to a list, such as attachments to a request.

Uses: `Button`, `Center`, `Cluster`, `DropZone`, `FileChip`, `Form`, `FormField`, `Heading`, `Paragraph`, `Stack`, `formatBytes`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Form from 'oneslash-design-system/components/form';
import FormField from 'oneslash-design-system/components/formField';
import DropZone, { type FileRejection } from 'oneslash-design-system/components/dropZone';
import FileChip from 'oneslash-design-system/components/fileChip';
import Button from 'oneslash-design-system/components/button';
import { formatBytes } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Chosen = { id: string; name: string; size: number };

const maxFiles = 5;
// 10 MB as formatBytes counts it (base 1024), so the words and the check agree
const maxBytes = 10 * 1024 * 1024;

// Two receipts saved earlier. A real app loads them with the request.
const savedFiles: Chosen[] = [
  { id: 'f1', name: 'Hotel receipt.pdf', size: 248_000 },
  { id: 'f2', name: 'Taxi receipt.png', size: 1_820_000 },
];

const kindOf = (name: string) => (name.split('.').pop() ?? '').toUpperCase();

// The zone reports reasons. The words are this page's, one line per file, shown under the zone,
// with the limit line when the same choice also had more files than the list has room for.
function say(rejections: FileRejection[], limit: string) {
  return rejections
    .map((r) =>
      r.reason === 'type'
        ? `${r.name} is not a PDF, PNG or JPG file.`
        : r.reason === 'size'
          ? `${r.name} is over ${formatBytes(maxBytes)}.`
          : `Add up to ${maxFiles} files.`,
    )
    .concat(limit ? [limit] : [])
    .filter((line, i, all) => all.indexOf(line) === i)
    .join(' ');
}

export default function FileUploadFiles() {
  const [files, setFiles] = useState<Chosen[]>(savedFiles);
  const [saved, setSaved] = useState<Chosen[]>(savedFiles);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();
  // Gives each chosen file its own id, so two files with one name are two rows.
  const count = useRef(0);
  // The limit line from the choice being handled. The zone calls onFiles, then onReject, for one choice,
  // so onReject can keep it beside the reasons. It is cleared once that choice is done.
  const limitLine = useRef('');

  // Stops the request and the 'Saved' if the example goes away before they end.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    clearTimeout(savedTimer.current);
  }, []);

  // The list holds five at most. The zone checks one choice; the page checks the list.
  function handleFiles(chosen: File[]) {
    const room = maxFiles - files.length;
    const added = chosen.slice(0, Math.max(0, room)).map((file) => {
      count.current += 1;
      return { id: `new-${count.current}`, name: file.name, size: file.size };
    });
    setFiles((list) => [...list, ...added]);
    limitLine.current = chosen.length > room ? `Add up to ${maxFiles} files.` : '';
    Promise.resolve().then(() => { limitLine.current = ''; });
    setError(limitLine.current);
    setJustSaved(false);
  }

  function handleRemove(id: string) {
    if (saving) return;
    setFiles((list) => list.filter((f) => f.id !== id));
    setError('');
    setJustSaved(false);
  }

  // The list is a group with one Save Button: 'Saved' shows for 2 seconds, and the Button is disabled while nothing changed.
  function handleSave() {
    if (saving) return;
    setSaving(true);
    setError('');
    // Stands in for the upload and the request to the server.
    timers.current.push(setTimeout(() => {
      setSaving(false);
      setSaved(files);
      setJustSaved(true);
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setJustSaved(false), 2000);
    }, 1200));
  }

  const changed = files.length !== saved.length || files.some((f, i) => f.id !== saved[i].id);

  return (
    <Center width="form">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Expense report</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Add the receipts for your trip on Nov 12, 2026.</Paragraph>
        </Stack>
        <Form aria-label="Receipts" gap="large" onSubmit={handleSave}>
          <FormField id="file-upload-files" label="Receipts" error={error}>
            {(f) => (
              <DropZone
                id={f.id}
                label="Drop receipts here"
                buttonLabel="Choose Files"
                hint={`PDF, PNG or JPG, up to ${formatBytes(maxBytes)} each. Add up to ${maxFiles} files.`}
                accept={['application/pdf', 'image/png', 'image/jpeg']}
                maxBytes={maxBytes}
                multiple
                maxFiles={maxFiles}
                disabled={saving}
                aria-describedby={f['aria-describedby']}
                aria-invalid={f['aria-invalid']}
                status={error || undefined}
                onFiles={handleFiles}
                onReject={(rejections) => setError(say(rejections, limitLine.current))}
              />
            )}
          </FormField>
          {files.length > 0 && (
            <Stack gap="small" align="start">
              {files.map((file) => (
                <FileChip
                  key={file.id}
                  name={file.name}
                  kind={kindOf(file.name)}
                  meta={formatBytes(file.size)}
                  onRemove={() => handleRemove(file.id)}
                />
              ))}
            </Stack>
          )}
          <Cluster>
            <Button size="medium" type="primary" state={changed || saving ? 'enabled' : 'disabled'} label={justSaved ? 'Saved' : 'Save'} htmlType="submit" loading={saving} />
          </Cluster>
        </Form>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `PhotosPicker` for a picture and `.fileImporter` for files, and take drops with `.dropDestination`. On Android use the photo picker and the system file picker.
