'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Form from '../../components/form';
import FormField from '../../components/formField';
import TextField from '../../components/textField';
import Button from '../../components/button';
import UserImage from '../../components/userImage';
import DropZone from '../../components/dropZone';
import { formatBytes } from '../../components/formatNumber';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';
// A picture the person chose. A real app uploads the file and gets a URL back.
var chosenPicture = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%232f6b4f'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%23fff'/%3E%3Cpath d='M10 64c2-15 11-22 22-22s20 7 22 22z' fill='%23fff'/%3E%3C/svg%3E";
// 5 MB as formatBytes counts it (base 1024), so the words and the check agree
var maxPictureBytes = 5 * 1024 * 1024;
// The zone reports a reason. The words are this page's, shown under the picture.
function sayRejected(rejections) {
    var reason = rejections[0].reason;
    if (reason === 'type')
        return 'Choose a JPG, PNG or WebP picture.';
    if (reason === 'size')
        return "Choose a picture under ".concat(formatBytes(maxPictureBytes), ".");
    return 'Choose one picture.';
}
var minPasswordLength = 8;
// Stands in for the server's check. In this example every current password is right except this one.
var wrongCurrentPassword = 'incorrect';
export default function ProfileForm() {
    var _a = useState(undefined), picture = _a[0], setPicture = _a[1];
    // Which picture Button was pressed, so only that one shows `loading`.
    var _b = useState(null), savingPicture = _b[0], setSavingPicture = _b[1];
    var _c = useState(''), pictureError = _c[0], setPictureError = _c[1];
    var _d = useState('Dana Lee'), savedName = _d[0], setSavedName = _d[1];
    var _e = useState('Dana Lee'), name = _e[0], setName = _e[1];
    var _f = useState(''), nameError = _f[0], setNameError = _f[1];
    var _g = useState(false), savingName = _g[0], setSavingName = _g[1];
    var _h = useState(false), nameSaved = _h[0], setNameSaved = _h[1];
    var _j = useState(''), currentPassword = _j[0], setCurrentPassword = _j[1];
    var _k = useState(''), currentPasswordError = _k[0], setCurrentPasswordError = _k[1];
    var _l = useState(''), password = _l[0], setPassword = _l[1];
    var _m = useState(''), passwordError = _m[0], setPasswordError = _m[1];
    var _o = useState(false), savingPassword = _o[0], setSavingPassword = _o[1];
    var _p = useState(false), passwordSaved = _p[0], setPasswordSaved = _p[1];
    var timers = useRef([]);
    // One 'Saved' timer per group, cleared before a new one starts, so an old one cannot end a new 'Saved' early.
    var nameSavedTimer = useRef();
    var passwordSavedTimer = useRef();
    // The first picture save fails, as if the upload dropped, so the example shows both paths.
    var pictureFails = useRef(true);
    // Stops every request and every 'Saved' if the example goes away before they end.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        clearTimeout(nameSavedTimer.current);
        clearTimeout(passwordSavedTimer.current);
    }; }, []);
    // Stands in for the request to the server.
    function later(callback, ms) {
        timers.current.push(setTimeout(callback, ms));
    }
    // The picture is one control on its own, so it saves as soon as it is chosen or removed. Nothing shows when it works.
    // When it fails, the old picture stays and a line under the Buttons says why.
    function savePicture(next, pressed) {
        if (savingPicture)
            return;
        setPictureError('');
        setSavingPicture(pressed);
        later(function () {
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
            clearTimeout(nameSavedTimer.current);
            nameSavedTimer.current = setTimeout(function () { return setNameSaved(false); }, 2000);
        }, 1200);
    }
    function handleUpdatePassword() {
        if (savingPassword || !currentPassword || !password)
            return;
        setCurrentPasswordError('');
        if (password.length < minPasswordLength) {
            setPasswordError("Use at least ".concat(minPasswordLength, " characters."));
            return;
        }
        setPasswordError('');
        setSavingPassword(true);
        later(function () {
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
            passwordSavedTimer.current = setTimeout(function () { return setPasswordSaved(false); }, 2000);
        }, 1200);
    }
    var nameChanged = name !== savedName;
    return (<Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Profile</Heading>

        <SettingsSection title="Picture" description="Shown beside your name in Acme.">
          {/* The error shows under the picture and its Buttons, and is read with the zone. */}
          <FormField id="profile-form-picture" label="New picture" error={pictureError}>
            {function (f) { return (<Cluster gap="small">
                <DropZone id={f.id} size="compact" label="Drop a picture here" buttonLabel="Change Picture" hint={"JPG, PNG or WebP, up to ".concat(formatBytes(maxPictureBytes))} accept={['image/jpeg', 'image/png', 'image/webp']} maxBytes={maxPictureBytes} loading={savingPicture === 'change'} disabled={savingPicture === 'remove'} aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} status={pictureError || undefined} onFiles={function () { return savePicture(chosenPicture, 'change'); }} onReject={function (rejections) { return setPictureError(sayRejected(rejections)); }}>
                  <UserImage userHandle={savedName} userImgUrl={picture} size={64}/>
                </DropZone>
                {picture && <Button size="small" type="tertiary" state={savingPicture === 'change' ? 'disabled' : 'enabled'} label="Remove" aria-label="Remove picture" loading={savingPicture === 'remove'} onClickButton={function () { return savePicture(undefined, 'remove'); }}/>}
              </Cluster>); }}
          </FormField>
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
            <FormField id="profile-form-current-password" label="Current password" error={currentPasswordError}>
              {function (f) { return (<TextField id={f.id} type="password" aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={currentPassword} disabled={savingPassword} autoComplete="current-password" onChange={function (e) { setCurrentPassword(e.target.value); setCurrentPasswordError(''); setPasswordSaved(false); }}/>); }}
            </FormField>
            <FormField id="profile-form-password" label="New password" help={"Use at least ".concat(minPasswordLength, " characters.")} error={passwordError}>
              {function (f) { return (<TextField id={f.id} type="password" aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={password} disabled={savingPassword} autoComplete="new-password" onChange={function (e) { setPassword(e.target.value); setPasswordError(''); setPasswordSaved(false); }}/>); }}
            </FormField>
            <Cluster>
              <Button size="medium" type="primary" state={(currentPassword && password) || savingPassword ? 'enabled' : 'disabled'} label={passwordSaved ? 'Saved' : 'Update Password'} htmlType="submit" loading={savingPassword}/>
            </Cluster>
          </Form>
        </SettingsSection>
      </Stack>
    </Center>);
}
