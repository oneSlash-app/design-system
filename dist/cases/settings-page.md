# Settings page

A person opens the settings of the product and looks for one area, such as Profile or Billing.

For: an app

## Do

- Title the page 'Settings' with a level 1 `Heading`.
- Follow the rule 'A setting saves in place, or with one Save Button' in every area.
- Put each area's controls in `SettingsSection`s. Put them in `SettingsColumns` when an area has several: one column on a phone, two from `md`.
- Give each `Tab` an `href` and the app's `router`, so the selected Tab follows the page.
- Keep the tabs to four areas or fewer, each named with one short word, such as 'Profile' or 'Billing', so the tabs fit on a phone without scrolling.
- Group the areas in a `Navigation` with `aria-label="Settings"` when there are more. Give each `NavigationGroup` a `label`, such as 'Account' and 'Workspace'.
- Make each nav item a `MenuItem` with an `href`. Mark the open one with `isSelected` and `aria-current="page"`.
- Put 'Log Out' last in the nav, and ask first as the case 'Log-out confirm' says.
- Use `SettingsLayout` for the side nav. From `md` the nav sits beside the area. On a phone the nav is the page, and choosing an item opens that area alone.
- Show a 'Back to Settings' Button above the area on a phone, and nothing at `md` and up. It goes back to the nav.
- Show a setting a person cannot change as read-only, with one line that says who can: 'Only owners can change this.'

## Don't

- Do not use tabs for more than four areas. They run off a phone screen.
- Do not show the nav and the area together on a phone.
- Do not leave a phone with no way back to the nav.
- Do not put a Save Button for the whole page. Each group saves by itself.
- Do not call it 'Preferences' in one place and 'Settings' in another.

## Option: Tabs across the top

Use when: Four areas or fewer, with short names that fit on a phone.

Uses: `Button`, `Center`, `Cluster`, `Form`, `FormField`, `Heading`, `List`, `Paragraph`, `SettingsColumns`, `SettingsSection`, `Stack`, `Switch`, `Tab`, `TabPanel`, `TabsContainer`, `TextField`, `formatMoney`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Form from 'oneslash-design-system/components/form';
import FormField from 'oneslash-design-system/components/formField';
import TextField from 'oneslash-design-system/components/textField';
import Switch from 'oneslash-design-system/components/switch';
import Button from 'oneslash-design-system/components/button';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import TabPanel from 'oneslash-design-system/components/tabPanel';
import SettingsSection, { SettingsColumns } from 'oneslash-design-system/components/settingsSection';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Area = 'profile' | 'notifications' | 'billing';

// Four areas or fewer, each named with one short word, so the tabs fit on a phone. Each tab is a page of its own in a real app, so it has an `href`.
const areas: { id: Area; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'billing', label: 'Billing' },
];

const invoices = [`November 2026, ${formatMoney(24)}`, `October 2026, ${formatMoney(24)}`, `September 2026, ${formatMoney(24)}`];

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

  const billing = (
    <SettingsColumns>
      <SettingsSection id="settings-page-tabs-plan" title="Plan" description="Pro plan, 3 members.">
        <Paragraph size="body2" measure="none">Renews on Dec 1, 2026. Only owners can change the plan.</Paragraph>
      </SettingsSection>
      <SettingsSection id="settings-page-tabs-invoices" title="Invoices" description="The last three months.">
        <List items={invoices} size="body2" />
      </SettingsSection>
    </SettingsColumns>
  );

  const panels = { profile, notifications, billing };

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5" id="settings-page-tabs-title">Settings</Heading>
        <TabsContainer aria-labelledby="settings-page-tabs-title">
          {areas.map((a) => (
            <Tab key={a.id} id={`settings-page-tabs-tab-${a.id}`} controls={`settings-page-tabs-panel-${a.id}`} label={a.label} href={`/settings/${a.id}`} router={router} isSelected={area === a.id} onClickTab={() => setArea(a.id)} />
          ))}
        </TabsContainer>
        {/* Every area is in the page. Only the open one shows. */}
        {areas.map((a) => (
          <TabPanel key={a.id} id={`settings-page-tabs-panel-${a.id}`} labelledBy={`settings-page-tabs-tab-${a.id}`} selected={area === a.id}>
            {panels[a.id]}
          </TabPanel>
        ))}
      </Stack>
    </Center>
  );
}
```

## Option: Side navigation in groups

Use when: There are more areas, and they fall into groups.

Uses: `Button`, `Center`, `Cluster`, `Form`, `FormField`, `Heading`, `MenuItem`, `Modal`, `Navigation`, `NavigationGroup`, `Paragraph`, `SettingsLayout`, `SettingsSection`, `Stack`, `Switch`, `TextField`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronLeft, CreditCard, Key, LogOut, Settings, User, Users, Webhook, type LucideIcon } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Form from 'oneslash-design-system/components/form';
import FormField from 'oneslash-design-system/components/formField';
import TextField from 'oneslash-design-system/components/textField';
import Switch from 'oneslash-design-system/components/switch';
import Button from 'oneslash-design-system/components/button';
import Navigation, { NavigationGroup } from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import SettingsSection, { SettingsLayout } from 'oneslash-design-system/components/settingsSection';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On macOS use a `Settings` scene with one tab per area, or a `NavigationSplitView` with a sidebar `List` in `Section`s. On iPhone the list is the first screen and an item pushes its area. On Android use a list of areas that opens each one on its own screen.
