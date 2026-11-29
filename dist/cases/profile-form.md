# Profile

A person changes how they appear and how they sign in: their picture, their name and their password.

**Not built yet:** Scindo on the web shows the picture only as a preview, with no way to change or remove it, and has no password. Its name Save Button shows nothing when the save fails. Commentify labels its buttons 'Saving…' while they run and masks its password field with a style tag because its TextField had no password type.

## Do

- Follow the rule 'A setting saves in place, or with one Save Button'.
- Put the picture, the name and the password in their own `SettingsSection`s. Do not mix a control that saves on change and a Save Button in one section.
- Save the picture as soon as the person chooses it, with 'Change Picture' and 'Remove'. Show `loading` on 'Change Picture' while it saves, and nothing when it works.
- Give 'Remove' an `aria-label` that names the thing: 'Remove picture'. Show it only when there is a picture to remove.
- Give the name one Save Button inside a `Form`. It is `state="disabled"` while the name has not changed, shows `loading` while it saves, and reads 'Saved' for 2 seconds.
- Give the password one 'Update Password' Button. It is disabled while the field is empty, and reads 'Saved' for 2 seconds. Then clear the field.
- Use `<TextField type="password">` for the password, with `autoComplete="new-password"`.
- Wrap each field in a `FormField` and pass `id`, `aria-describedby` and `aria-invalid` to the control, so its label, help and error are tied to it.
- Show a problem with a field under it, as the rule 'A form error shows next to the problem' says: 'Enter your name.' and 'Use at least 8 characters.'
- Disable the field while its request runs, and keep what the person typed when the save fails.
- Use `UserImage` with the person's name as `userHandle`, so a person with no picture sees their initial.

## Don't

- Do not add one Save Button for the whole page. Each group saves by itself.
- Do not label the Button 'Saving...' while it runs. It keeps its label.
- Do not show a toast when the name or the password is saved. The Button says it.
- Do not keep the password in the field after it is saved.
- Do not ask for the new password twice. Show the field and the length rule.

## Example: Picture, name and password

Uses: `Button`, `Center`, `Cluster`, `Form`, `FormField`, `Heading`, `SettingsSection`, `Stack`, `TextField`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Form from 'oneslash-design-system/components/form';
import FormField from 'oneslash-design-system/components/formField';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import UserImage from 'oneslash-design-system/components/userImage';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A picture the person chose. A real app uploads the file and gets a URL back.
const chosenPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%232f6b4f'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%23fff'/%3E%3Cpath d='M10 64c2-15 11-22 22-22s20 7 22 22z' fill='%23fff'/%3E%3C/svg%3E";

const minPasswordLength = 8;

export default function ProfileForm() {
  const [picture, setPicture] = useState<string | undefined>(undefined);
  const [savingPicture, setSavingPicture] = useState(false);

  const [savedName, setSavedName] = useState('Dana Lee');
  const [name, setName] = useState('Dana Lee');
  const [nameError, setNameError] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);

  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Stops every request and every 'Saved' if the example goes away before they end.
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Stands in for the request to the server.
  function later(callback: () => void, ms: number) {
    timers.current.push(setTimeout(callback, ms));
  }

  // The picture is one control on its own, so it saves as soon as it is chosen or removed. Nothing shows when it works.
  function savePicture(next: string | undefined) {
    if (savingPicture) return;
    setSavingPicture(true);
    later(() => {
      setPicture(next);
      setSavingPicture(false);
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
      later(() => setNameSaved(false), 2000);
    }, 1200);
  }

  function handleUpdatePassword() {
    if (savingPassword) return;
    if (password.length < minPasswordLength) {
      setPasswordError(`Use at least ${minPasswordLength} characters.`);
      return;
    }
    setPasswordError('');
    setSavingPassword(true);
    later(() => {
      setPassword('');
      setSavingPassword(false);
      setPasswordSaved(true);
      later(() => setPasswordSaved(false), 2000);
    }, 1200);
  }

  const nameChanged = name !== savedName;

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Profile</Heading>

        <SettingsSection title="Picture" description="Shown beside your name in Acme.">
          <Cluster gap="large">
            <UserImage userHandle={savedName} userImgUrl={picture} size={64} />
            <Cluster gap="small">
              <Button size="small" type="secondary" state="enabled" label="Change Picture" loading={savingPicture} onClickButton={() => savePicture(chosenPicture)} />
              {picture && <Button size="small" type="tertiary" state={savingPicture ? 'disabled' : 'enabled'} label="Remove" aria-label="Remove picture" onClickButton={() => savePicture(undefined)} />}
            </Cluster>
          </Cluster>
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
              <Button size="medium" type="primary" state={password || savingPassword ? 'enabled' : 'disabled'} label={passwordSaved ? 'Saved' : 'Update Password'} htmlType="submit" loading={savingPassword} />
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

Seen in: Commentify, Scindo.
