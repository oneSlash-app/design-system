# Scope picker

A person chooses where a search or a question looks, such as one workspace or all of them.

**Not built yet:** Scindo on the web builds this as a Button and a hand-made list: the menu is not navigable, does not return focus, and marks the current scope only with color. It calls the first choice 'All my workspaces (3)'.

## Do

- Use a small tertiary `Button` whose label is the current scope, with `actionIcon="ChevronDown"` so it looks like it opens a menu.
- Open a navigable menu from it: `<Popover returnFocus>` around `<Menu navigable aria-label="Where to search">` with `onClick` items.
- Put 'All Workspaces' first, then a `Line`, then one item for each workspace.
- Give each item `role="menuitemradio"` and mark the current scope with `isSelected`, which sets `aria-checked`.
- Give the Button an `aria-label` that starts with its label and says what it does: 'Acme Design, change where to search'.
- Set `aria-haspopup="menu"` and `aria-expanded` on the Button, and `state="selected"` while the menu is open.
- Say what the scope means under the control, such as which workspaces the answers use.

## Don't

- Do not use a `Select` for a scope that sits in a toolbar.
- Do not put the scope in the Button without a chevron.
- Do not open the menu when the page loads.
- Do not keep the menu open after a choice.

## Example: Button with a menu

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Line`, `Menu`, `MenuItem`, `Paragraph`, `Popover`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
            actionIcon="ChevronDown"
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
```

## Native

On Apple use a toolbar `Menu` with a `Picker` inside it, and on Android a dropdown menu.

Seen in: Scindo.
