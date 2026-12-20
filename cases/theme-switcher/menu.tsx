'use client';
import { useState } from 'react';
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import PageShell from '../../components/pageShell';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import { Cluster, Stack } from '../../components/layout';

type Mode = 'light' | 'dark' | 'system';

const modes: { value: Mode; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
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
              icon={current.icon}
              ariaLabel={`Theme: ${current.label}`}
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
              icon={m.icon}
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
