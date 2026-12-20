# Filter menu

A person narrows a list by one choice, such as a date range, or turns the filter off.

For: an app

## Do

- Open a navigable menu from an `IconButton`: `<Popover returnFocus>` around `<Menu navigable aria-label="Filter by date">` with `onClick` items.
- Pass `event.currentTarget` to the Popover as `anchorEl`, and set `state="selected"` on the button while the menu is open.
- Give the button `color="secondary"` while a filter is on.
- Say the current filter in the button's `ariaLabel`: 'Filter by date: Last 7 days'.
- Show the current filter in a `Tooltip` on the button, such as 'Last 7 days'.
- Give each item `role="menuitemradio"` and mark the current one with `isSelected`. It sets `aria-checked`, so a screen reader says which one is on.
- Write each choice in Title Case, such as 'Last 24 Hours', and close the menu when one is chosen.
- Add 'Clear Filter' last, after a `Line`, when the filter can be off. Show it only while a filter is on.
- Show what the list holds under the heading, such as how many comments the filter leaves.
- Use the case 'Range switch' instead when two to four ranges are the page's main view and the header has room.

## Don't

- Do not use a Tooltip as the only place that names the current filter.
- Do not mark the current choice with color only.
- Do not keep the menu open after a choice.
- Do not add a custom date range in a menu. ODS has no date range picker.
- Do not put a destructive item in a filter menu.

## Option: Presets

Use when: The choices are dates or a few fixed choices, and one is always on.

Uses: `Center`, `Cluster`, `Heading`, `IconButton`, `Menu`, `MenuItem`, `Paragraph`, `Popover`, `Stack`, `Tooltip`

```tsx
'use client';
import { useState } from 'react';
import { ListFilter } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app counts these on the server. `label` is the menu item, in Title Case. `current` names the
// choice in the button's name, its tooltip and the line, in sentence case.
const filters = [
  { value: 'day', label: 'Last 24 Hours', current: 'Last 24 hours', count: 4 },
  { value: 'week', label: 'Last 7 Days', current: 'Last 7 days', count: 18 },
  { value: 'month', label: 'Last 30 Days', current: 'Last 30 days', count: 64 },
  { value: 'quarter', label: 'Last 90 Days', current: 'Last 90 days', count: 171 },
  { value: 'all', label: 'All Time', current: 'All time', count: 240 },
];

export default function FilterMenuPresets() {
  const [value, setValue] = useState('week');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const current = filters.find((f) => f.value === value) ?? filters[1];

  // The trigger toggles the menu. Popover's returnFocus gives focus back to it on close.
  function toggle(anchorEl: HTMLElement) {
    setAnchor(anchorEl);
    setOpen((o) => !o);
  }

  function choose(next: string) {
    setValue(next);
    setOpen(false);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Comments</Heading>
          {/* The tooltip names the current filter, and so does the button's name. A filter that is on
              shows in a filled button; 'All Time' filters nothing, so the button is plain. */}
          <Tooltip title={current.current}>
            <IconButton
              color={value === 'all' ? 'iconOnly' : 'secondary'}
              state={open ? 'selected' : 'enabled'}
              size="small"
              icon={ListFilter}
              ariaLabel={`Filter by date: ${current.current}`}
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
            />
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">{current.count} comments, {current.current.toLowerCase()}.</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Filter by date" width={200}>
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
        </Menu>
      </Popover>
    </Center>
  );
}
```

## Option: Presets with Clear Filter

Use when: The filter can be off, so the list shows everything until the person picks a choice.

Uses: `Center`, `Cluster`, `Heading`, `IconButton`, `Line`, `Menu`, `MenuItem`, `Paragraph`, `Popover`, `Stack`, `Tooltip`

```tsx
'use client';
import { useState } from 'react';
import { ListFilter, X } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a `Menu` with a `Picker` inside it, so the current choice gets a check mark. On Android use a dropdown menu with radio items.
