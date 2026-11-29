'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import { useEffect, useRef, useState } from 'react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Form from '../../components/form';
import FormField from '../../components/formField';
import TextField from '../../components/textField';
import Switch from '../../components/switch';
import Button from '../../components/button';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import SettingsSection, { SettingsLayout } from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';
// Areas in groups, as the side nav lists them. Each is a page of its own in a real app, so it has an `href`.
var areas = [
    { id: 'profile', label: 'Profile', icon: 'User', group: 'Account', description: 'How people see you in Acme.' },
    { id: 'notifications', label: 'Notifications', icon: 'Bell', group: 'Account', description: 'Choose what reaches you.' },
    { id: 'general', label: 'General', icon: 'Settings', group: 'Workspace', description: 'The name and defaults of the Acme workspace.' },
    { id: 'members', label: 'Members', icon: 'Users', group: 'Workspace', description: 'Who is in Acme, and what they can do.' },
    { id: 'billing', label: 'Billing', icon: 'CreditCard', group: 'Workspace', description: 'Your plan and invoices.' },
    { id: 'api-keys', label: 'API Keys', icon: 'Key', group: 'Developers', description: 'Keys for tools that use Acme.' },
    { id: 'webhooks', label: 'Webhooks', icon: 'Webhook', group: 'Developers', description: 'Send Acme events to other tools.' },
];
var groups = ['Account', 'Workspace', 'Developers'];
export default function SettingsPageSideNav() {
    var _a;
    var _b = useState('profile'), areaId = _b[0], setAreaId = _b[1];
    // On a phone the nav is the page: it shows until the person opens an area, and 'Back to Settings' returns to it.
    var _c = useState(false), opened = _c[0], setOpened = _c[1];
    var _d = useState('Dana Lee'), savedName = _d[0], setSavedName = _d[1];
    var _e = useState('Dana Lee'), name = _e[0], setName = _e[1];
    var _f = useState(''), nameError = _f[0], setNameError = _f[1];
    var _g = useState(false), saving = _g[0], setSaving = _g[1];
    var _h = useState(false), saved = _h[0], setSaved = _h[1];
    var _j = useState({ mentions: true, digest: false }), values = _j[0], setValues = _j[1];
    var _k = useState({ mentions: false, digest: false }), busy = _k[0], setBusy = _k[1];
    var _l = useState(false), confirmingLogOut = _l[0], setConfirmingLogOut = _l[1];
    var _m = useState(false), loggingOut = _m[0], setLoggingOut = _m[1];
    var _o = useState(false), loggedOut = _o[0], setLoggedOut = _o[1];
    var timers = useRef([]);
    // Cleared before a new 'Saved' starts, so an old timer cannot end it early.
    var savedTimer = useRef();
    // Stops every request and the 'Saved' if the example goes away before they end.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        clearTimeout(savedTimer.current);
    }; }, []);
    var area = (_a = areas.find(function (a) { return a.id === areaId; })) !== null && _a !== void 0 ? _a : areas[0];
    function handleOpen(id) {
        setAreaId(id);
        setOpened(true);
    }
    // Escape, a click outside and Cancel all close it, except while the request runs.
    function handleLogOutClose() {
        if (loggingOut)
            return;
        setConfirmingLogOut(false);
    }
    function handleLogOut() {
        if (loggingOut)
            return;
        setLoggingOut(true);
        timers.current.push(setTimeout(function () {
            setLoggingOut(false);
            setConfirmingLogOut(false);
            setLoggedOut(true);
        }, 1200));
    }
    // A group of fields has one Save Button: `loading`, then 'Saved' for 2 seconds.
    function handleSave() {
        if (saving)
            return;
        if (!name.trim()) {
            setNameError('Enter your name.');
            return;
        }
        setNameError('');
        setSaving(true);
        // Stands in for the request to the server.
        timers.current.push(setTimeout(function () {
            setSavedName(name.trim());
            setName(name.trim());
            setSaving(false);
            setSaved(true);
            clearTimeout(savedTimer.current);
            savedTimer.current = setTimeout(function () { return setSaved(false); }, 2000);
        }, 1200));
    }
    // A switch on its own saves as soon as it changes, and shows nothing when it works.
    function handleSwitch(key, next) {
        setBusy(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[key] = true, _a)));
        });
        setValues(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[key] = next, _a)));
        });
        timers.current.push(setTimeout(function () { return setBusy(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[key] = false, _a)));
        }); }, 900));
    }
    var profile = (<SettingsSection id="settings-page-nav-name" title="Name" description="How people see you in messages and on tasks.">
      <Form aria-label="Name" gap="medium" onSubmit={handleSave}>
        <FormField id="settings-page-nav-name-field" label="Name" error={nameError}>
          {function (f) { return <TextField id={f.id} aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={name} disabled={saving} onChange={function (e) { setName(e.target.value); setNameError(''); setSaved(false); }}/>; }}
        </FormField>
        <Cluster>
          <Button size="medium" type="primary" state={name !== savedName || saving ? 'enabled' : 'disabled'} label={saved ? 'Saved' : 'Save'} htmlType="submit" loading={saving}/>
        </Cluster>
      </Form>
    </SettingsSection>);
    var notifications = (<SettingsSection id="settings-page-nav-email" title="Email" description="Sent to dana@acme.example.">
      <Switch id="settings-page-nav-mentions" label="Mentions" description="An email when someone mentions you." checked={values.mentions} busy={busy.mentions} onChange={function (next) { return handleSwitch('mentions', next); }}/>
      <Switch id="settings-page-nav-digest" label="Weekly digest" description="A summary of last week, every Monday." checked={values.digest} busy={busy.digest} onChange={function (next) { return handleSwitch('digest', next); }}/>
    </SettingsSection>);
    // A real app goes to its login page here. The example shows a short logged-out page instead.
    if (loggedOut) {
        return (<Center fill>
        <Heading level={1} size="h5">You are logged out</Heading>
        <Cluster>
          <Button size="medium" type="primary" state="enabled" label="Log In" onClickButton={function () { return setLoggedOut(false); }}/>
        </Cluster>
      </Center>);
    }
    var nav = (<Navigation aria-label="Settings">
      {groups.map(function (group) { return (<NavigationGroup key={group} label={group}>
          {areas.filter(function (a) { return a.group === group; }).map(function (a) { return (<MenuItem key={a.id} size="small" label={a.label} iconName={a.icon} href={"/settings/".concat(a.id)} isSelected={a.id === area.id} aria-current={a.id === area.id ? 'page' : undefined} onClick={function (event) {
                    // A real app lets the link go to its page. The example keeps the choice in state.
                    event.preventDefault();
                    handleOpen(a.id);
                }}/>); })}
        </NavigationGroup>); })}
      <NavigationGroup label="Session">
        <MenuItem size="small" label="Log Out" iconName="LogOut" role="button" onClick={function () { return setConfirmingLogOut(true); }}/>
      </NavigationGroup>
    </Navigation>);
    return (<Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Settings</Heading>
        <SettingsLayout nav={nav} showContent={opened} back={<Button size="small" type="tertiary" state="enabled" decoIcon="ChevronLeft" label="Back to Settings" onClickButton={function () { return setOpened(false); }}/>}>
          <Stack gap="small">
            <Heading level={2} size="h6">{area.label}</Heading>
            <Paragraph tone="secondary" size="body2" measure="none">{area.description}</Paragraph>
          </Stack>
          {area.id === 'profile' && profile}
          {area.id === 'notifications' && notifications}
          {area.id !== 'profile' && area.id !== 'notifications' && (<Paragraph size="body2" measure="none">Nothing to show for {area.label} in this example.</Paragraph>)}
        </SettingsLayout>
      </Stack>
      <Modal isOpen={confirmingLogOut} size="small" title="Log Out" onClose={handleLogOutClose} actions={<>
            <Button size="small" type="tertiary" state={loggingOut ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleLogOutClose}/>
            <Button size="small" type="primary" state="enabled" label="Log Out" loading={loggingOut} onClickButton={handleLogOut}/>
          </>}>
        <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
      </Modal>
    </Center>);
}
