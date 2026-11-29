'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Form from '../../components/form';
import FormField from '../../components/formField';
import DropZone, { type FileRejection } from '../../components/dropZone';
import FileChip from '../../components/fileChip';
import Button from '../../components/button';
import { formatBytes } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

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
