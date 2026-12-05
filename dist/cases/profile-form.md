# Profile

A person changes how they appear and how they sign in: their picture, their name and their password.

For: an app

## Do

- Follow the rule 'A setting saves in place, or with one Save Button'.
- Put the picture, the name and the password in their own `SettingsSection`s. Do not mix a control that saves on change and a Save Button in one section.
- Save the picture as soon as the person chooses it, with 'Change Picture' and 'Remove'. Show `loading` on the Button that was pressed while it saves, and nothing when it works.
- When the picture fails to save, keep the old one and say why under the Buttons: 'Could not save. Try again.'
- Give 'Remove' an `aria-label` that names the thing: 'Remove picture'. Show it only when there is a picture to remove.
- Give the name one Save Button inside a `Form`. It is `state="disabled"` while the name has not changed, shows `loading` while it saves, and reads 'Saved' for 2 seconds.
- Give the password one 'Update Password' Button. Ask for the current password and the new one. It is disabled while either field is empty, and reads 'Saved' for 2 seconds. Then clear both fields.
- Show a wrong current password under that field, and keep what the person typed in both.
- Use `<TextField type="password">` for both, with `autoComplete="current-password"` and `autoComplete="new-password"`.
- Wrap each field in a `FormField` and pass `id` and `aria-describedby` to the control, and `aria-invalid` to a `TextField` or `Textarea`. This ties its label, help and error to it.
- Show a problem with a field under it, as the rule 'A form error shows next to the problem' says: 'Enter your name.' and 'Use at least 8 characters.'
- Disable the field while its request runs, and keep what the person typed when the save fails.
- Use `UserImage` with the person's name as `userHandle`, so a person with no picture sees their initial.
- Follow the case 'File upload' for the picture.

## Don't

- Do not add one Save Button for the whole page. Each group saves by itself.
- Do not label the Button 'Saving…' while it runs. It keeps its label.
- Do not show a toast when the name or the password is saved. The Button says it.
- Do not keep the passwords in the fields after they are saved.
- Do not ask for the new password twice. Show one field and the length rule.

## Example: Picture, name and password

Uses: `Button`, `Center`, `Cluster`, `DropZone`, `Form`, `FormField`, `Heading`, `SettingsSection`, `Stack`, `TextField`, `UserImage`, `formatBytes`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Form from 'oneslash-design-system/components/form';
import FormField from 'oneslash-design-system/components/formField';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import UserImage from 'oneslash-design-system/components/userImage';
import DropZone, { type FileRejection } from 'oneslash-design-system/components/dropZone';
import { formatBytes } from 'oneslash-design-system/components/formatNumber';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a grouped `Form` with the name in a `TextField` and a `SecureField` for the password, and a `PhotosPicker` for the picture. The picture saves when it is chosen.
