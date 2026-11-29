'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads these from the server.
const filters = [
  { value: 'mentions', label: 'Mentions', count: 3 },
  { value: 'unread', label: 'Unread', count: 5 },
  { value: 'assigned', label: 'Assigned to Me', count: 2 },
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
          <Tooltip title={current ? current.label : 'No filter'}>
            <IconButton
              color={current ? 'secondary' : 'iconOnly'}
              state={open ? 'selected' : 'enabled'}
              size="small"
              iconName="ListFilter"
              ariaLabel={`Filter messages: ${current ? current.label : 'None'}`}
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
            />
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {current ? `${current.count} of ${total} messages, ${current.label}.` : `All ${total} messages.`}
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
              aria-current={f.value === value}
              onClick={() => choose(f.value)}
            />
          ))}
          {/* Clear is last, and shows only while a filter is on. */}
          {current && <Line />}
          {current && <MenuItem size="small" iconName="X" label="Clear Filter" onClick={() => choose(null)} />}
        </Menu>
      </Popover>
    </Center>
  );
}
