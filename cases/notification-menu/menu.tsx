'use client';
import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Cluster, Stack } from '../../components/layout';

type Pref = 'all' | 'mentions' | 'none';

const choices: { value: Pref; label: string; line: string; current: string }[] = [
  { value: 'all', label: 'All Messages', line: 'Every message in this channel.', current: 'All messages' },
  { value: 'mentions', label: 'Mentions Only', line: 'Only when someone mentions you.', current: 'Mentions only' },
  { value: 'none', label: 'Muted', line: 'No notifications from this channel.', current: 'Muted' },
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
    // Stands in for the request to the server. 'Muted' never saves, as if the connection were down.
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
              icon={pref === 'none' ? BellOff : Bell}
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
