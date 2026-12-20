'use client';
import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronLeft, CreditCard, Key, LogOut, Settings, User, Users, Webhook, type LucideIcon } from 'lucide-react';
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

type Area = { id: string; label: string; icon: LucideIcon; group: string; description: string };

// Areas in groups, as the side nav lists them. Each is a page of its own in a real app, so it has an `href`.
const areas: Area[] = [
  { id: 'profile', label: 'Profile', icon: User, group: 'Account', description: 'How people see you in Acme.' },
  { id: 'notifications', label: 'Notifications', icon: Bell, group: 'Account', description: 'Choose what reaches you.' },
  { id: 'general', label: 'General', icon: Settings, group: 'Workspace', description: 'The name and defaults of the Acme workspace.' },
  { id: 'members', label: 'Members', icon: Users, group: 'Workspace', description: 'Who is in Acme, and what they can do.' },
  { id: 'billing', label: 'Billing', icon: CreditCard, group: 'Workspace', description: 'Your plan and invoices.' },
  { id: 'api-keys', label: 'API Keys', icon: Key, group: 'Developers', description: 'Keys for tools that use Acme.' },
  { id: 'webhooks', label: 'Webhooks', icon: Webhook, group: 'Developers', description: 'Send Acme events to other tools.' },
];

const groups = ['Account', 'Workspace', 'Developers'];

export default function SettingsPageSideNav() {
  const [areaId, setAreaId] = useState('profile');
  // On a phone the nav is the page: it shows until the person opens an area, and 'Back to Settings' returns to it.
  const [opened, setOpened] = useState(false);
  const [savedName, setSavedName] = useState('Dana Lee');
  const [name, setName] = useState('Dana Lee');
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [values, setValues] = useState({ mentions: true, digest: false });
  const [busy, setBusy] = useState({ mentions: false, digest: false });
  const [confirmingLogOut, setConfirmingLogOut] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Cleared before a new 'Saved' starts, so an old timer cannot end it early.
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();

  // Stops every request and the 'Saved' if the example goes away before they end.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    clearTimeout(savedTimer.current);
  }, []);

  const area = areas.find((a) => a.id === areaId) ?? areas[0];

  function handleOpen(id: string) {
    setAreaId(id);
    setOpened(true);
  }

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleLogOutClose() {
    if (loggingOut) return;
    setConfirmingLogOut(false);
  }

  function handleLogOut() {
    if (loggingOut) return;
    setLoggingOut(true);
    timers.current.push(setTimeout(() => {
      setLoggingOut(false);
      setConfirmingLogOut(false);
      setLoggedOut(true);
    }, 1200));
  }

  // A group of fields has one Save Button: `loading`, then 'Saved' for 2 seconds.
  function handleSave() {
    if (saving) return;
    if (!name.trim()) {
      setNameError('Enter your name.');
      return;
    }
    setNameError('');
    setSaving(true);
    // Stands in for the request to the server.
    timers.current.push(setTimeout(() => {
      setSavedName(name.trim());
      setName(name.trim());
      setSaving(false);
      setSaved(true);
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setSaved(false), 2000);
    }, 1200));
  }

  // A switch on its own saves as soon as it changes, and shows nothing when it works.
  function handleSwitch(key: 'mentions' | 'digest', next: boolean) {
    setBusy((current) => ({ ...current, [key]: true }));
    setValues((current) => ({ ...current, [key]: next }));
    timers.current.push(setTimeout(() => setBusy((current) => ({ ...current, [key]: false })), 900));
  }

  const profile = (
    <SettingsSection id="settings-page-nav-name" title="Name" description="How people see you in messages and on tasks.">
      <Form aria-label="Name" gap="medium" onSubmit={handleSave}>
        <FormField id="settings-page-nav-name-field" label="Name" error={nameError}>
          {(f) => <TextField id={f.id} aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={name} disabled={saving} onChange={(e) => { setName(e.target.value); setNameError(''); setSaved(false); }} />}
        </FormField>
        <Cluster>
          <Button size="medium" type="primary" state={name !== savedName || saving ? 'enabled' : 'disabled'} label={saved ? 'Saved' : 'Save'} htmlType="submit" loading={saving} />
        </Cluster>
      </Form>
    </SettingsSection>
  );

  const notifications = (
    <SettingsSection id="settings-page-nav-email" title="Email" description="Sent to dana@acme.example.">
      <Switch id="settings-page-nav-mentions" label="Mentions" description="An email when someone mentions you." checked={values.mentions} busy={busy.mentions} onChange={(next) => handleSwitch('mentions', next)} />
      <Switch id="settings-page-nav-digest" label="Weekly digest" description="A summary of last week, every Monday." checked={values.digest} busy={busy.digest} onChange={(next) => handleSwitch('digest', next)} />
    </SettingsSection>
  );

  // A real app goes to its login page here. The example shows a short logged-out page instead.
  if (loggedOut) {
    return (
      <Center fill>
        <Heading level={1} size="h5">You are logged out</Heading>
        <Cluster>
          <Button size="medium" type="primary" state="enabled" label="Log In" onClickButton={() => setLoggedOut(false)} />
        </Cluster>
      </Center>
    );
  }

  const nav = (
    <Navigation aria-label="Settings">
      {groups.map((group) => (
        <NavigationGroup key={group} label={group}>
          {areas.filter((a) => a.group === group).map((a) => (
            <MenuItem
              key={a.id}
              size="small"
              label={a.label}
              icon={a.icon}
              href={`/settings/${a.id}`}
              isSelected={a.id === area.id}
              aria-current={a.id === area.id ? 'page' : undefined}
              onClick={(event: { preventDefault: () => void }) => {
                // A real app lets the link go to its page. The example keeps the choice in state.
                event.preventDefault();
                handleOpen(a.id);
              }}
            />
          ))}
        </NavigationGroup>
      ))}
      <NavigationGroup label="Session">
        <MenuItem size="small" label="Log Out" icon={LogOut} role="button" onClick={() => setConfirmingLogOut(true)} />
      </NavigationGroup>
    </Navigation>
  );

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Settings</Heading>
        <SettingsLayout
          nav={nav}
          showContent={opened}
          back={<Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Settings" onClickButton={() => setOpened(false)} />}
        >
          <Stack gap="small">
            <Heading level={2} size="h6">{area.label}</Heading>
            <Paragraph tone="secondary" size="body2" measure="none">{area.description}</Paragraph>
          </Stack>
          {area.id === 'profile' && profile}
          {area.id === 'notifications' && notifications}
          {area.id !== 'profile' && area.id !== 'notifications' && (
            <Paragraph size="body2" measure="none">Nothing to show for {area.label} in this example.</Paragraph>
          )}
        </SettingsLayout>
      </Stack>
      <Modal
        isOpen={confirmingLogOut}
        size="small"
        title="Log Out"
        onClose={handleLogOutClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={loggingOut ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleLogOutClose} />
            <Button size="small" type="primary" state="enabled" label="Log Out" loading={loggingOut} onClickButton={handleLogOut} />
          </>
        }
      >
        <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
      </Modal>
    </Center>
  );
}
