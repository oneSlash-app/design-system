# Notification setting

A person chooses how much a channel or a thread notifies them.

**Not built yet:** Scindo on the web has this menu, but it ignores a failed save: the bell shows the new value even when the server returns an error. The bell's name does not say the current value, and its menu is not navigable.

## Do

- Use an `IconButton` with `iconName="Bell"`, and `BellOff` when the channel is muted.
- Say the current value in the button's `ariaLabel`: 'Notifications: All messages'. Show it in a `Tooltip` too.
- Open a navigable menu of three choices: `<Popover returnFocus>` around `<Menu navigable aria-label="Notifications">`.
- Give each choice a `secondLabel` of one line: 'All Messages', then 'Every message in this channel.'
- Give each item `role="menuitemradio"` and mark the current choice with `isSelected`, which sets `aria-checked`.
- Save as soon as a choice is made, as the rule 'A setting saves in place, or with one Save Button' says. Close the menu and show nothing when it works.
- Set `aria-busy` on the bell while the request runs.
- Put the bell back to its old value when the save fails, and show an error toast: 'Could not save your notification setting. Try again.' This is the exception in the rule 'A setting saves in place, or with one Save Button': a setting chosen from a menu shows a failed save in a toast, because the menu closes.
- Dismiss the toast when the example goes away.

## Don't

- Do not add a Save Button to the menu.
- Do not show a toast when the save works.
- Do not leave the bell on the new value when the save failed.
- Do not show a failure inside the menu. It has already closed.
- Do not use only the icon to say muted. The button's name says it too.

## Example: Bell with a menu

Uses: `Center`, `Cluster`, `Heading`, `IconButton`, `Menu`, `MenuItem`, `Paragraph`, `Popover`, `Stack`, `Toaster`, `Tooltip`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Pref = 'all' | 'mentions' | 'none';

const choices: { value: Pref; label: string; line: string; current: string }[] = [
  { value: 'all', label: 'All Messages', line: 'Every message in this channel.', current: 'All messages' },
  { value: 'mentions', label: 'Mentions Only', line: 'Only when someone mentions you.', current: 'Mentions only' },
  { value: 'none', label: 'Nothing', line: 'Mute this channel.', current: 'Muted' },
];

export default function NotificationMenuExample() {
  const [pref, setPref] = useState<Pref>('all');
  const [saving, setSaving] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const current = choices.find((c) => c.value === pref) ?? choices[0];

  // On unmount it stops the request and closes the toast it opened.
  useEffect(() => () => {
    clearTimeout(timer.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  function toggle(anchorEl: HTMLElement) {
    if (saving) return;
    setAnchor(anchorEl);
    setOpen((o) => !o);
  }

  // Saves at once and shows nothing when it works: the bell already shows the new value.
  // The menu is gone by now, so a failure says so in a toast, and the bell goes back.
  function choose(next: Pref) {
    const previous = pref;
    setOpen(false);
    if (next === previous) return;
    setPref(next);
    setSaving(true);
    // Stands in for the request to the server. 'Nothing' never saves, as if the connection were down.
    timer.current = setTimeout(() => {
      setSaving(false);
      if (next === 'none') {
        setPref(previous);
        toastIds.current.push(toast({ type: 'error', message: 'Could not save your notification setting. Try again.' }));
      }
    }, 900);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Design team</Heading>
          <Tooltip title={current.current}>
            <IconButton
              color={pref === 'none' ? 'secondary' : 'iconOnly'}
              state={open ? 'selected' : 'enabled'}
              size="small"
              iconName={pref === 'none' ? 'BellOff' : 'Bell'}
              ariaLabel={`Notifications: ${current.current}`}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-busy={saving}
              onClick={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
            />
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">Ben Carter: The press kit is in the shared folder.</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Notifications" width={260}>
          {choices.map((c) => (
            <MenuItem
              key={c.value}
              size="small"
              label={c.label}
              secondLabel={c.line}
              isSelected={c.value === pref}
              role="menuitemradio"
              onClick={() => choose(c.value)}
            />
          ))}
        </Menu>
      </Popover>
    </Center>
  );
}
```

## Native

On Apple use a toolbar `Menu` with a `Picker` inside it, with the bell symbol changing to `bell.slash`. On Android use a dropdown menu with radio items.

Seen in: Scindo.
