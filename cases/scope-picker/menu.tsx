'use client';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import { Center, Cluster, Stack } from '../../components/layout';

const workspaces = ['Acme Design', 'Acme Engineering', 'Acme Marketing'];
const all = 'All Workspaces';

export default function ScopePickerMenu() {
  // null means every workspace.
  const [scope, setScope] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const label = scope ?? all;

  function toggle(anchorEl: HTMLElement) {
    setAnchor(anchorEl);
    setOpen((o) => !o);
  }

  function choose(next: string | null) {
    setScope(next);
    setOpen(false);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Ask Acme</Heading>
        <Cluster gap="small">
          <Paragraph tone="secondary" size="body2" measure="none">Searching in</Paragraph>
          {/* The label is the scope. The chevron says it opens a menu. */}
          <Button
            size="small"
            type="tertiary"
            state={open ? 'selected' : 'enabled'}
            label={label}
            actionIcon={ChevronDown}
            aria-label={`${label}, change where to search`}
            aria-haspopup="menu"
            aria-expanded={open}
            onClickButton={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
          />
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {scope ? `Answers use only ${scope}.` : `Answers use all ${workspaces.length} of your workspaces.`}
        </Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Where to search" width={220}>
          <MenuItem size="small" label={all} isSelected={scope === null} role="menuitemradio" onClick={() => choose(null)} />
          <Line />
          {workspaces.map((w) => (
            <MenuItem key={w} size="small" label={w} isSelected={scope === w} role="menuitemradio" onClick={() => choose(w)} />
          ))}
        </Menu>
      </Popover>
    </Center>
  );
}
