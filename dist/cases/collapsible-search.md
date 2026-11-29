# Collapsible search

A person filters a list by a word, and the list should keep its room when they are not typing.

**Not built yet:** Commentify has this Popover, but its button is always named 'Search' and looks the same whether a search is on or not, so a filtered list gives no sign of why it is short. Its Popover does not give focus back to the button, and the field has only a placeholder for a name.

## Do

- Use an `IconButton` with `iconName="Search"` beside the list's heading, and open a `<Popover returnFocus>` with a search `TextField` from it.
- Keep the words in the page, not in the Popover. The list stays filtered while the Popover is closed.
- Show that a search is on: `color="secondary"` on the button, and a line such as '2 of 5 invoices match "north".'.
- Say the current search in the button's `ariaLabel`: 'Search: north'. It is plain 'Search' when no search is on.
- Set `aria-haspopup="dialog"` and `aria-expanded` on the button, and `state="selected"` while the Popover is open.
- Focus the field with `autoFocus` when the Popover opens, and name it with `aria-label`, such as `aria-label="Search invoices"`.
- Clear the search and close the Popover on Escape. Focus goes back to the button.
- Keep the search when the Popover closes any other way: Enter, a click outside, or Tab.
- Follow the case 'Empty search' when nothing matches. Its 'Clear Search' Button clears the filter, and focus goes to the search button.

## Don't

- Do not clear the search when the Popover closes, except with Escape.
- Do not name the button 'Search' while a search is on. Its name says what is searched for.
- Do not show the filter only in color. The line under the heading says it too.
- Do not open the Popover when the page loads.

## Example: Search button with a Popover

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `IconButton`, `List`, `Menu`, `Paragraph`, `Popover`, `Stack`, `Surface`, `TextField`, `Tooltip`

```tsx
'use client';
import { useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TextField from 'oneslash-design-system/components/textField';
import IconButton from 'oneslash-design-system/components/iconButton';
import Button from 'oneslash-design-system/components/button';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import List from 'oneslash-design-system/components/list';
import Surface from 'oneslash-design-system/components/surface';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the server.
const invoices = ['Northwind, March', 'Harbor Studio, March', 'Lumen Labs, February', 'Northstar Dental, February', 'Pine and Co, January'];

export default function CollapsibleSearchPopover() {
  // The filter belongs to the page, not to the Popover: it stays when the Popover closes.
  const [query, setQuery] = useState('north');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const words = query.trim();
  const on = words !== '';
  const found = invoices.filter((name) => name.toLowerCase().includes(words.toLowerCase()));

  function toggle(anchorEl: HTMLElement) {
    setAnchor(anchorEl);
    setOpen((o) => !o);
  }

  // Escape clears the search and closes. The field handles it before the Popover's own Escape, which only closes.
  // Enter closes and keeps the filter. A click outside and Tab close and keep it too.
  function keyDown(e: { key: string; preventDefault(): void }) {
    if (e.key === 'Escape') {
      e.preventDefault();
      setQuery('');
      setOpen(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      setOpen(false);
    }
  }

  // The field is closed, so 'Clear Search' clears the filter and focus goes to the search button.
  function clearSearch() {
    setQuery('');
    trigger.current?.focus();
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster gap="small">
          <Heading level={1} size="h5">Invoices</Heading>
          {/* A search that is on shows in a filled button and says what it is looking for. */}
          <Tooltip title={on ? `Search: ${words}` : 'Search'}>
            <IconButton
              ref={trigger}
              color={on ? 'secondary' : 'iconOnly'}
              state={open ? 'selected' : 'enabled'}
              size="small"
              iconName="Search"
              ariaLabel={on ? `Search: ${words}` : 'Search'}
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
            />
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {on ? `${found.length} of ${invoices.length} invoices match "${words}".` : `All ${invoices.length} invoices.`}
        </Paragraph>
        {found.length > 0 ? (
          <Surface>
            <List items={found} size="body1" />
          </Surface>
        ) : (
          <Surface align="center" minHeight="short">
            <EmptyBox
              size="large"
              icon="Search"
              text={`No invoices match "${words}"`}
              secondText="Check the spelling, or search for fewer words."
              action={<Button size="medium" type="secondary" state="enabled" label="Clear Search" onClickButton={clearSearch} />}
            />
          </Surface>
        )}
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        {/* Menu gives the Popover its surface and a width. It holds a field here, not items. */}
        <Menu width={288}>
          <TextField
            id="collapsible-search-query"
            type="search"
            size="small"
            autoFocus
            aria-label="Search invoices"
            placeholder="Search invoices"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={keyDown}
          />
        </Menu>
      </Popover>
    </Center>
  );
}
```

## Native

On Apple use `.searchable` on the list, which collapses into the toolbar and keeps its text. On Android use a `SearchBar` that expands from the app bar.

Seen in: Commentify.
