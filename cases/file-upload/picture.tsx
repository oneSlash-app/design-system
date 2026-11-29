'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import FormField from '../../components/formField';
import DropZone, { type FileRejection } from '../../components/dropZone';
import UserImage from '../../components/userImage';
import { formatBytes } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';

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
              disabled={saving}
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
