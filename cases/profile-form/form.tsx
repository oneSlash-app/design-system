'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Form from '../../components/form';
import FormField from '../../components/formField';
import TextField from '../../components/textField';
import Button from '../../components/button';
import UserImage from '../../components/userImage';
import DropZone, { type FileRejection } from '../../components/dropZone';
import { formatBytes } from '../../components/formatNumber';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';

// A picture the person chose. A real app uploads the file and gets a URL back.
const chosenPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%232f6b4f'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%23fff'/%3E%3Cpath d='M10 64c2-15 11-22 22-22s20 7 22 22z' fill='%23fff'/%3E%3C/svg%3E";

// 5 MB as formatBytes counts it (base 1024), so the words and the check agree
const maxPictureBytes = 5 * 1024 * 1024;

// The zone reports a reason. The words are this page's, shown under the picture.
function sayRejected(rejections: FileRejection[]) {
  const reason = rejections[0].reason;
  if (reason === 'type') return 'Choose a JPG, PNG or WebP picture.';
  if (reason === 'size') return `Choose a picture under ${formatBytes(maxPictureBytes)}.`;
  return 'Choose one picture.';
}

const minPasswordLength = 8;
// Stands in for the server's check. In this example every current password is right except this one.
const wrongCurrentPassword = 'incorrect';

export default function ProfileForm() {
  const [picture, setPicture] = useState<string | undefined>(undefined);
  // Which picture Button was pressed, so only that one shows `loading`.
  const [savingPicture, setSavingPicture] = useState<'change' | 'remove' | null>(null);
  const [pictureError, setPictureError] = useState('');

  const [savedName, setSavedName] = useState('Dana Lee');
  const [name, setName] = useState('Dana Lee');
  const [nameError, setNameError] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [currentPasswordError, setCurrentPasswordError] = useState('');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // One 'Saved' timer per group, cleared before a new one starts, so an old one cannot end a new 'Saved' early.
  const nameSavedTimer = useRef<ReturnType<typeof setTimeout>>();
  const passwordSavedTimer = useRef<ReturnType<typeof setTimeout>>();
  // The first picture save fails, as if the upload dropped, so the example shows both paths.
  const pictureFails = useRef(true);

  // Stops every request and every 'Saved' if the example goes away before they end.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    clearTimeout(nameSavedTimer.current);
    clearTimeout(passwordSavedTimer.current);
  }, []);

  // Stands in for the request to the server.
  function later(callback: () => void, ms: number) {
    timers.current.push(setTimeout(callback, ms));
  }

  // The picture is one control on its own, so it saves as soon as it is chosen or removed. Nothing shows when it works.
  // When it fails, the old picture stays and a line under the Buttons says why.
  function savePicture(next: string | undefined, pressed: 'change' | 'remove') {
    if (savingPicture) return;
    setPictureError('');
    setSavingPicture(pressed);
    later(() => {
      setSavingPicture(null);
      if (pictureFails.current) {
        pictureFails.current = false;
        setPictureError('Could not save. Try again.');
        return;
      }
      setPicture(next);
    }, 900);
  }

  // The name is a group with one Save Button: 'Saved' shows for 2 seconds, and the Button is disabled while nothing changed.
  function handleSaveName() {
    if (savingName) return;
    if (!name.trim()) {
      setNameError('Enter your name.');
      return;
    }
    setNameError('');
    setSavingName(true);
    later(() => {
      setSavedName(name.trim());
      setName(name.trim());
      setSavingName(false);
      setNameSaved(true);
      clearTimeout(nameSavedTimer.current);
      nameSavedTimer.current = setTimeout(() => setNameSaved(false), 2000);
    }, 1200);
  }

  function handleUpdatePassword() {
    if (savingPassword || !currentPassword || !password) return;
    setCurrentPasswordError('');
    if (password.length < minPasswordLength) {
      setPasswordError(`Use at least ${minPasswordLength} characters.`);
      return;
    }
    setPasswordError('');
    setSavingPassword(true);
    later(() => {
      setSavingPassword(false);
      // A wrong current password shows under that field, and both fields keep what the person typed.
      if (currentPassword === wrongCurrentPassword) {
        setCurrentPasswordError('This is not your current password. Enter it again.');
        return;
      }
      setCurrentPassword('');
      setPassword('');
      setPasswordSaved(true);
      clearTimeout(passwordSavedTimer.current);
      passwordSavedTimer.current = setTimeout(() => setPasswordSaved(false), 2000);
    }, 1200);
  }

  const nameChanged = name !== savedName;

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Profile</Heading>

        <SettingsSection title="Picture" description="Shown beside your name in Acme.">
          {/* The error shows under the picture and its Buttons, and is read with the zone. */}
          <FormField id="profile-form-picture" label="New picture" error={pictureError}>
            {(f) => (
              <Cluster gap="small">
                <DropZone
                  id={f.id}
                  size="compact"
                  label="Drop a picture here"
                  buttonLabel="Change Picture"
                  hint={`JPG, PNG or WebP, up to ${formatBytes(maxPictureBytes)}`}
                  accept={['image/jpeg', 'image/png', 'image/webp']}
                  maxBytes={maxPictureBytes}
                  loading={savingPicture === 'change'}
                  disabled={savingPicture === 'remove'}
                  aria-describedby={f['aria-describedby']}
                  aria-invalid={f['aria-invalid']}
                  status={pictureError || undefined}
                  onFiles={() => savePicture(chosenPicture, 'change')}
                  onReject={(rejections) => setPictureError(sayRejected(rejections))}
                >
                  <UserImage userHandle={savedName} userImgUrl={picture} size={64} />
                </DropZone>
                {picture && <Button size="small" type="tertiary" state={savingPicture === 'change' ? 'disabled' : 'enabled'} label="Remove" aria-label="Remove picture" loading={savingPicture === 'remove'} onClickButton={() => savePicture(undefined, 'remove')} />}
              </Cluster>
            )}
          </FormField>
        </SettingsSection>

        <SettingsSection title="Name" description="How people see you in messages and on tasks.">
          <Form aria-label="Name" gap="medium" onSubmit={handleSaveName}>
            <FormField id="profile-form-name" label="Name" error={nameError}>
              {(f) => (
                <TextField
                  id={f.id}
                  aria-describedby={f['aria-describedby']}
                  aria-invalid={f['aria-invalid']}
                  value={name}
                  disabled={savingName}
                  autoComplete="name"
                  onChange={(e) => { setName(e.target.value); setNameError(''); setNameSaved(false); }}
                />
              )}
            </FormField>
            <Cluster>
              <Button size="medium" type="primary" state={nameChanged || savingName ? 'enabled' : 'disabled'} label={nameSaved ? 'Saved' : 'Save'} htmlType="submit" loading={savingName} />
            </Cluster>
          </Form>
        </SettingsSection>

        <SettingsSection title="Password" description="Sign in with dana@acme.example and a password.">
          <Form aria-label="Password" gap="medium" onSubmit={handleUpdatePassword}>
            <FormField id="profile-form-current-password" label="Current password" error={currentPasswordError}>
              {(f) => (
                <TextField
                  id={f.id}
                  type="password"
                  aria-describedby={f['aria-describedby']}
                  aria-invalid={f['aria-invalid']}
                  value={currentPassword}
                  disabled={savingPassword}
                  autoComplete="current-password"
                  onChange={(e) => { setCurrentPassword(e.target.value); setCurrentPasswordError(''); setPasswordSaved(false); }}
                />
              )}
            </FormField>
            <FormField id="profile-form-password" label="New password" help={`Use at least ${minPasswordLength} characters.`} error={passwordError}>
              {(f) => (
                <TextField
                  id={f.id}
                  type="password"
                  aria-describedby={f['aria-describedby']}
                  aria-invalid={f['aria-invalid']}
                  value={password}
                  disabled={savingPassword}
                  autoComplete="new-password"
                  onChange={(e) => { setPassword(e.target.value); setPasswordError(''); setPasswordSaved(false); }}
                />
              )}
            </FormField>
            <Cluster>
              <Button size="medium" type="primary" state={(currentPassword && password) || savingPassword ? 'enabled' : 'disabled'} label={passwordSaved ? 'Saved' : 'Update Password'} htmlType="submit" loading={savingPassword} />
            </Cluster>
          </Form>
        </SettingsSection>
      </Stack>
    </Center>
  );
}
