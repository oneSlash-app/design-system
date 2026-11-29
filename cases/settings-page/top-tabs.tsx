'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Form from '../../components/form';
import FormField from '../../components/formField';
import TextField from '../../components/textField';
import Switch from '../../components/switch';
import Button from '../../components/button';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import SettingsSection, { SettingsColumns } from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';

type Area = 'profile' | 'notifications' | 'team' | 'billing';

// Four areas or fewer. Each tab is a page of its own in a real app, so it has an `href`.
const areas: { id: Area; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'team', label: 'Team' },
  { id: 'billing', label: 'Billing' },
];

const invoices = ['January 2025, $40.00', 'December 2024, $40.00', 'November 2024, $40.00'];

export default function SettingsPageTopTabs() {
  const [area, setArea] = useState<Area>('profile');
  const [savedName, setSavedName] = useState('Dana Lee');
  const [name, setName] = useState('Dana Lee');
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [values, setValues] = useState({ mentions: true, digest: false });
  const [busy, setBusy] = useState({ mentions: false, digest: false });
  // A real app passes the router from its framework, such as Next's useRouter(). Here it sets the open area.
  const router = { push: (url: string) => setArea(url.split('/').pop() as Area) };
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Cleared before a new 'Saved' starts, so an old timer cannot end it early.
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();

  // Stops every request and the 'Saved' if the example goes away before they end.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    clearTimeout(savedTimer.current);
  }, []);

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
    <SettingsColumns>
      <SettingsSection id="settings-page-tabs-name" title="Name" description="How people see you in messages and on tasks.">
        <Form aria-label="Name" gap="medium" onSubmit={handleSave}>
          <FormField id="settings-page-tabs-name-field" label="Name" error={nameError}>
            {(f) => <TextField id={f.id} aria-describedby={f['aria-describedby']} aria-invalid={f['aria-invalid']} value={name} disabled={saving} onChange={(e) => { setName(e.target.value); setNameError(''); setSaved(false); }} />}
          </FormField>
          <Cluster>
            <Button size="medium" type="primary" state={name !== savedName || saving ? 'enabled' : 'disabled'} label={saved ? 'Saved' : 'Save'} htmlType="submit" loading={saving} />
          </Cluster>
        </Form>
      </SettingsSection>
      <SettingsSection id="settings-page-tabs-email" title="Email" description="Where Acme writes to you.">
        <FormField id="settings-page-tabs-email-field" label="Email" help="Only support can change this. Write to help@acme.example.">
          {(f) => <TextField id={f.id} aria-describedby={f['aria-describedby']} value="dana@acme.example" readOnly onChange={() => {}} />}
        </FormField>
      </SettingsSection>
    </SettingsColumns>
  );

  const notifications = (
    <SettingsColumns>
      <SettingsSection id="settings-page-tabs-email-alerts" title="Email" description="Sent to dana@acme.example.">
        <Switch id="settings-page-tabs-mentions" label="Mentions" description="An email when someone mentions you." checked={values.mentions} busy={busy.mentions} onChange={(next) => handleSwitch('mentions', next)} />
        <Switch id="settings-page-tabs-digest" label="Weekly digest" description="A summary of last week, every Monday." checked={values.digest} busy={busy.digest} onChange={(next) => handleSwitch('digest', next)} />
      </SettingsSection>
    </SettingsColumns>
  );

  const team = (
    <SettingsColumns>
      <SettingsSection id="settings-page-tabs-team" title="Team name" description="Shown to everyone on the team.">
        <FormField id="settings-page-tabs-team-field" label="Name" help="Only owners can change this.">
          {(f) => <TextField id={f.id} aria-describedby={f['aria-describedby']} value="Acme" readOnly onChange={() => {}} />}
        </FormField>
      </SettingsSection>
    </SettingsColumns>
  );

  const billing = (
    <SettingsColumns>
      <SettingsSection id="settings-page-tabs-plan" title="Plan" description="Team plan, 5 seats.">
        <Paragraph size="body2" measure="none">Renews on January 15. Only owners can change the plan.</Paragraph>
      </SettingsSection>
      <SettingsSection id="settings-page-tabs-invoices" title="Invoices" description="The last three months.">
        <List items={invoices} size="body2" />
      </SettingsSection>
    </SettingsColumns>
  );

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Settings</Heading>
        <TabsContainer>
          {areas.map((a) => (
            <Tab key={a.id} label={a.label} href={`/settings/${a.id}`} router={router} isSelected={area === a.id} onClickTab={() => setArea(a.id)} />
          ))}
        </TabsContainer>
        {area === 'profile' && profile}
        {area === 'notifications' && notifications}
        {area === 'team' && team}
        {area === 'billing' && billing}
      </Stack>
    </Center>
  );
}
