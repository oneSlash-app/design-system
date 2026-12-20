# No access

A person reaches a page or a setting that their role does not let them see or change, often by a link someone sent.

For: an app

## Do

- Keep the shell and the navigation, as the case 'Error page' does inside the shell. Name the page in the `TitleBar`, so the person knows the link was right.
- Show an `EmptyBox` in the page's place that names what they cannot see: 'You do not have access to Billing'.
- Say who can give access, by name: 'Ask an admin: Dana Lee'.
- Offer one way out, 'Go Home', as the `EmptyBox` action.
- Show one info `Alert` at the top of a settings page the person can only read: 'Only admins can change these settings. Your admin is Dana Lee.' Give it no close button and `autoDismiss={false}`.
- Show the fields with `readOnly`, so the person can still read, select and copy the values.
- Show a choice that has no read-only state, such as a `RadioGroup`, disabled, under the line that says who can change it.
- Leave out the Save Button and every Button that would change a setting.

## Don't

- Do not show a 404 for a page that exists. Say it is there and who can open it.
- Do not hide a navigation item and leave the page blank when a person followed a link to it. Say why they cannot see it.
- Do not show disabled Buttons with no reason. Leave them out, and say once at the top who can change things.
- Do not use `disabled` fields for a page the person can read. Disabled text is faint and cannot be focused.
- Do not say 'Contact your admin' on a page the person cannot change without saying who that is.

## Option: Page they cannot see

Use when: The person opened a page their role cannot see.

Uses: `AppShell`, `Button`, `EmptyBox`, `MenuItem`, `Navigation`, `Paragraph`, `Stack`, `Surface`, `TitleBar`

```tsx
'use client';
import { useState } from 'react';
import { FileText, House, Lock, Settings } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Surface from 'oneslash-design-system/components/surface';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import { Stack } from 'oneslash-design-system/components/layout';

// The places a member can open. Billing is for admins, so it is not in the list:
// the person reached it by a link, and the page says why they cannot see it.
const places = [
  { label: 'Home', icon: House, href: '/' },
  { label: 'Invoices', icon: FileText, href: '/invoices' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];

const sidebar = (
  <Navigation aria-label="Main">
    <Paragraph size="body1" measure="none">Acme</Paragraph>
    {places.map((p) => (
      <MenuItem
        key={p.href}
        size="small"
        label={p.label}
        icon={p.icon}
        href={p.href}
        isSelected={false}
        // A real app lets the link go to its page.
        onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
      />
    ))}
  </Navigation>
);

export default function NoAccessPage() {
  // Below md the sidebar is a Drawer; this says whether it is open.
  const [navOpen, setNavOpen] = useState(false);
  return (
    <AppShell title="Billing" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Stack gap="large">
        {/* The page exists, so it keeps its name. It is not a 404. */}
        <TitleBar title="Billing" />
        <Surface minHeight="tall" align="center">
          <EmptyBox
            size="large"
            icon={Lock}
            text="You do not have access to Billing"
            secondText="Ask an admin: Dana Lee"
            action={<Button size="medium" type="secondary" state="enabled" label="Go Home" href="/" />}
          />
        </Surface>
      </Stack>
    </AppShell>
  );
}
```

## Option: Settings they cannot change

Use when: The person can see a settings page but cannot change it.

Uses: `Alert`, `Center`, `Heading`, `SettingsSection`, `Stack`, `TextField`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Alert from 'oneslash-design-system/components/alert';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import TextField from 'oneslash-design-system/components/textField';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the server. Ben Carter is a member, so he can read them and not change them.
const general = [
  { id: 'no-access-name', label: 'Workspace name', value: 'Acme' },
  { id: 'no-access-email', label: 'Billing email', value: 'billing@acme.example' },
  { id: 'no-access-time-zone', label: 'Time zone', value: 'Central Time (US and Canada)' },
];
const members = [
  { id: 'no-access-invite', label: 'Who can invite members', value: 'Admins only' },
  { id: 'no-access-domain', label: 'Email domain for new members', value: 'acme.example' },
];

// A read-only field changes nothing.
const unchanged = () => {};

export default function NoAccessReadOnly() {
  return (
    <Center>
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Workspace settings</Heading>
        {/* One line at the top says why nothing can be changed, and who can. No Save Button, no disabled Buttons. */}
        <Alert type="info" variant="inline" message="Only admins can change these settings. Your admin is Dana Lee." autoDismiss={false} />
        <SettingsSection title="General">
          {general.map((f) => (
            <TextField key={f.id} id={f.id} label={f.label} value={f.value} readOnly onChange={unchanged} />
          ))}
        </SettingsSection>
        <SettingsSection title="Members">
          {members.map((f) => (
            <TextField key={f.id} id={f.id} label={f.label} value={f.value} readOnly onChange={unchanged} />
          ))}
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use `ContentUnavailableView` with a lock image, the line on who can give access, and 'Go Home' in its `actions`. For a read-only settings screen, show `LabeledContent` rows in place of controls, with one footer line on who can change them.
