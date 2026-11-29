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
var chosenPicture = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%232f6b4f'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%23fff'/%3E%3Cpath d='M10 64c2-15 11-22 22-22s20 7 22 22z' fill='%23fff'/%3E%3C/svg%3E";
var minPasswordLength = 8;
export default function ProfileForm() {
    var _a = useState(undefined), picture = _a[0], setPicture = _a[1];
    var _b = useState(false), savingPicture = _b[0], setSavingPicture = _b[1];
    var _c = useState('Dana Lee'), savedName = _c[0], setSavedName = _c[1];
    var _d = useState('Dana Lee'), name = _d[0], setName = _d[1];
    var _e = useState(''), nameError = _e[0], setNameError = _e[1];
    var _f = useState(false), savingName = _f[0], setSavingName = _f[1];
    var _g = useState(false), nameSaved = _g[0], setNameSaved = _g[1];
    var _h = useState(''), password = _h[0], setPassword = _h[1];
    var _j = useState(''), passwordError = _j[0], setPasswordError = _j[1];
    var _k = useState(false), savingPassword = _k[0], setSavingPassword = _k[1];
    var _l = useState(false), passwordSaved = _l[0], setPasswordSaved = _l[1];
    var timers = useRef([]);
    // Stops every request and every 'Saved' if the example goes away before they end.
    useEffect(function () { return function () { return timers.current.forEach(clearTimeout); }; }, []);
    // Stands in for the request to the server.
    function later(callback, ms) {
        timers.current.push(setTimeout(callback, ms));
    }
    // The picture is one control on its own, so it saves as soon as it is chosen or removed. Nothing shows when it works.
    function savePicture(next) {
        if (savingPicture)
            return;
        setSavingPicture(true);
        later(function () {
            setPicture(next);
            setSavingPicture(false);
        }, 900);
    }
    // The name is a group with one Save Button: 'Saved' shows for 2 seconds, and the Button is disabled while nothing changed.
    function handleSaveName() {
        if (savingName)
            return;
        if (!name.trim()) {
            setNameError('Enter your name.');
            return;
        }
        setNameError('');
        setSavingName(true);
        later(function () {
            setSavedName(name.trim());
            setName(name.trim());
            setSavingName(false);
            setNameSaved(true);
            later(function () { return setNameSaved(false); }, 2000);
        }, 1200);
    }
    function handleUpdatePassword() {
        if (savingPassword)
            return;
        if (password.length < minPasswordLength) {
            setPasswordError("Use at least ".concat(minPasswordLength, " characters."));
            return;
        }
        setPasswordError('');
        setSavingPassword(true);
        later(function () {
            setPassword('');
            setSavingPassword(false);
            setPasswordSaved(true);
            later(function () { return setPasswordSaved(false); }, 2000);
        }, 1200);
    }
    var nameChanged = name !== savedName;
    return (<Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Profile</Heading>

        <SettingsSection title="Picture" description="Shown beside your name in Acme.">
          <Cluster gap="large">
            <UserImage userHandle={savedName} userImgUrl={picture} size={64}/>
            <Cluster gap="small">
              <Button size="small" type="secondary" state="enabled" label="Change Picture" loading={savingPicture} onClickButton={function () { return savePicture(chosenPicture); }}/>
              {picture && <Button size="small" type="tertiary" state={savingPicture ? 'disabled' : 'enabled'} label="Remove" aria-label="Remove picture" onClickButton={function () { return savePicture(undefined); }}/>}
            </Cluster>
          </Cluster>
        </SettingsSection>

        <SettingsSection title="Name" description="How people see you in messages and on tasks.">
          <Form aria-label="Name" gap="medium" onSubmit={handleSaveName}>
            <FormField id="profile-form-name" label="Name" error={nameError}>
              {function (f) { return (<TextField id={f.id} aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={name} disabled={savingName} autoComplete="name" onChange={function (e) { setName(e.target.value); setNameError(''); setNameSaved(false); }}/>); }}
            </FormField>
            <Cluster>
              <Button size="medium" type="primary" state={nameChanged || savingName ? 'enabled' : 'disabled'} label={nameSaved ? 'Saved' : 'Save'} htmlType="submit" loading={savingName}/>
            </Cluster>
          </Form>
        </SettingsSection>

        <SettingsSection title="Password" description="Sign in with dana@acme.example and a password.">
          <Form aria-label="Password" gap="medium" onSubmit={handleUpdatePassword}>
            <FormField id="profile-form-password" label="New password" help={"Use at least ".concat(minPasswordLength, " characters.")} error={passwordError}>
              {function (f) { return (<TextField id={f.id} type="password" aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={password} disabled={savingPassword} autoComplete="new-password" onChange={function (e) { setPassword(e.target.value); setPasswordError(''); setPasswordSaved(false); }}/>); }}
            </FormField>
            <Cluster>
              <Button size="medium" type="primary" state={password || savingPassword ? 'enabled' : 'disabled'} label={passwordSaved ? 'Saved' : 'Update Password'} htmlType="submit" loading={savingPassword}/>
            </Cluster>
          </Form>
        </SettingsSection>
      </Stack>
    </Center>);
}
