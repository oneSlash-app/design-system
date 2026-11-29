'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Form from '../../components/form';
import FormField from '../../components/formField';
import TextField from '../../components/textField';
import Button from '../../components/button';
import UserImage from '../../components/userImage';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';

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
