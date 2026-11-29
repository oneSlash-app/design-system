# Theme switcher

A person chooses between a light page, a dark page, or the one their device uses.

## Do

- Offer three choices, in this order: 'Light', 'Dark' and 'System'. 'System' follows the device and is the default.
- Name the menu's `IconButton` for the current choice, in sentence case: 'Theme: dark'. Show the icon of the current choice, a sun, a moon or a monitor.
- Open a navigable menu: `<Popover returnFocus>` around `<Menu navigable aria-label="Theme">`, with `state="selected"` on the button while it is open.
- Give each item `role="menuitemradio"` and `isSelected` on the current one, and close the menu on a choice.
- Use a `SegmentedControl` named 'Theme' with `width="fit"` on a settings page. It saves in place, as the rule 'A setting saves in place, or with one Save Button' says.
- Change the page as soon as a choice is made. Show no message and no toast.
- Keep the choice for the person, such as on the device or in their profile, and read it before the page paints.
- Set the choice's class on `<html>`. The example keeps the choice in state, because it must not touch the document.

## Don't

- Do not add a fourth choice to the segmented control. It holds two to four, and a brand theme is another setting.
- Do not name the button for the action, such as 'Dark mode'. Name it for what is on.
- Do not use a toggle that only flips between light and dark. It hides System.
- Do not mark the current choice with color only.
- Do not show both the menu and the segmented control on the same page.

## Option: Menu in the header

Use when: The choice is one `IconButton` in the header of a site or an app, reachable from every page.

Uses: `Cluster`, `Heading`, `IconButton`, `Link`, `Menu`, `MenuItem`, `PageShell`, `Paragraph`, `Popover`, `Stack`, `Tooltip`

```tsx
'use client';
import { useState } from 'react';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import PageShell from 'oneslash-design-system/components/pageShell';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

type Mode = 'light' | 'dark' | 'system';

const modes: { value: Mode; label: string; icon: string }[] = [
  { value: 'light', label: 'Light', icon: 'Sun' },
  { value: 'dark', label: 'Dark', icon: 'Moon' },
  { value: 'system', label: 'System', icon: 'Monitor' },
];

export default function ThemeSwitcherMenu() {
  // The example keeps the choice in state. A real app keeps it for the person and sets the `dark` class on <html>.
  const [mode, setMode] = useState<Mode>('system');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const current = modes.find((m) => m.value === mode) ?? modes[2];

  return (
    <PageShell>
      <Stack gap="large">
        <Cluster justify="between">
          <Link href="#top" size="subtitle1">Acme</Link>
          <Tooltip title={`Theme: ${current.label}`}>
            <IconButton
              color="iconOnly"
              state={open ? 'selected' : 'enabled'}
              size="medium"
              iconName={current.icon as 'Sun'}
              ariaLabel={`Theme: ${current.value}`}
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={(e: { currentTarget: HTMLElement }) => {
                setAnchor(e.currentTarget);
                setOpen((o) => !o);
              }}
            />
          </Tooltip>
        </Cluster>
        <Heading level={1} size="h5">Welcome back, Dana</Heading>
        <Paragraph tone="secondary" measure="none">
          {mode === 'system' ? 'Acme follows your device.' : `Acme is set to ${mode}.`} In a real app the page changes now.
        </Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Theme" width={180}>
          {modes.map((m) => (
            <MenuItem
              key={m.value}
              size="small"
              iconName={m.icon}
              label={m.label}
              isSelected={m.value === mode}
              role="menuitemradio"
              onClick={() => { setMode(m.value); setOpen(false); }}
            />
          ))}
        </Menu>
      </Popover>
    </PageShell>
  );
}
```

## Option: Segmented control on a settings page

Use when: The choice is a setting among others, on a settings page.

Uses: `Center`, `Heading`, `Paragraph`, `SegmentedControl`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import { Center, Stack } from 'oneslash-design-system/components/layout';

const options = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export default function ThemeSwitcherSegmented() {
  // The example keeps the choice in state. A real app keeps it for the person and sets the `dark` class on <html>.
  const [mode, setMode] = useState('system');

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Settings</Heading>
        <Stack gap="medium" align="start">
          <Heading level={2} size="h6">Appearance</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">System follows your device.</Paragraph>
          {/* Saves in place and shows nothing: the page changes at once. */}
          <SegmentedControl size="small" width="fit" aria-label="Theme" options={options} value={mode} onChange={setMode} />
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple and Android follow the system appearance and offer no switcher. If the app has one, use a `Picker` of Light, Dark and System in settings.
