'use client';
import { useState } from 'react';
import { ListFilter, X } from 'lucide-react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads these from the server. `label` is the menu item, in Title Case. `current` names the
// choice in the button's name, its tooltip and the line, in sentence case.
const filters = [
  { value: 'mentions', label: 'Mentions', current: 'Mentions', count: 3 },
  { value: 'unread', label: 'Unread', current: 'Unread', count: 5 },
  { value: 'assigned', label: 'Assigned to Me', current: 'Assigned to me', count: 2 },
];
const total = 12;

export default function FilterMenuWithClear() {
  // null means the filter is off.
  const [value, setValue] = useState<string | null>('unread');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const current = filters.find((f) => f.value === value);

  function toggle(anchorEl: HTMLElement) {
    setAnchor(anchorEl);
    setOpen((o) => !o);
  }

  function choose(next: string | null) {
    setValue(next);
    setOpen(false);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Inbox</Heading>
          {/* A filter that is on shows in a filled button. When it is off the button is plain. */}
          <Tooltip title={current ? current.current : 'Filter messages'}>
            <IconButton
              color={current ? 'secondary' : 'iconOnly'}
              state={open ? 'selected' : 'enabled'}
              size="small"
              icon={ListFilter}
              ariaLabel={current ? `Filter messages: ${current.current}` : 'Filter messages'}
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
            />
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {current ? `${current.count} of ${total} messages, ${current.current.toLowerCase()}.` : `All ${total} messages.`}
        </Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Filter messages" width={200}>
          {filters.map((f) => (
            <MenuItem
              key={f.value}
              size="small"
              label={f.label}
              isSelected={f.value === value}
              role="menuitemradio"
              onClick={() => choose(f.value)}
            />
          ))}
          {/* Clear is last, and shows only while a filter is on. */}
          {current && <Line />}
          {current && <MenuItem size="small" icon={X} label="Clear Filter" onClick={() => choose(null)} />}
        </Menu>
      </Popover>
    </Center>
  );
}
