# Quick switcher

A person jumps to a channel, task or document by typing part of its name, from anywhere in the product.

**Not built yet:** Scindo on the web opens its search Modal with Cmd or Ctrl+F, and takes that shortcut while a person types in a field. It builds its results from buttons, so a screen reader in the field does not hear the highlighted one. The field has no name but its placeholder, and an empty search says 'No results found' without the words.

## Do

- Open it with Cmd+K, or Ctrl+K on Windows, and with a visible 'Go To' Button. A shortcut alone is not found.
- Add the shortcut with `useHotkey('k', …)`. It is removed when the page goes away, and it does nothing while the person types in a field.
- Open a small `Modal` with `initialFocus="body"`, so focus lands in the search field. Closing gives focus back to where it was.
- Build it as a combobox, as the case 'Mention list' says. The field gets `role="combobox"`, `aria-expanded`, `aria-controls` and `aria-activedescendant`.
- Make the list a `Menu role="listbox"` of `MenuItem role="option"` rows, with `isActive` and `aria-selected` on the highlighted one.
- Name the field with `aria-label="Go to"`, since it has no visible label.
- Show the most recent places, at most 6, before the person types.
- Show each place with its icon and name, and where it lives in `secondLabel`.
- Move the highlight with the arrow keys. Enter opens the highlighted place and closes the Modal. Escape closes it.
- Leave Enter and the arrow keys to an input method while it is still composing.
- Follow the case 'Empty search' when nothing matches: the words searched for and a 'Clear Search' Button, which puts focus back in the field.

## Don't

- Do not use the shortcut as the only way in.
- Do not take Cmd+K while the person types in a field. Some fields use it for their own commands.
- Do not move focus into the list. The person keeps typing in the field.
- Do not keep the last search. It opens empty.
- Do not show a toast after going to a place. The page changing says it.

## Example: Small Modal with a search field and a list

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `Menu`, `MenuItem`, `Modal`, `Paragraph`, `Stack`, `TextField`, `useHotkey`

```tsx
'use client';
import { useState, type KeyboardEvent } from 'react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TextField from 'oneslash-design-system/components/textField';
import Button from 'oneslash-design-system/components/button';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import useHotkey from 'oneslash-design-system/components/useHotkey';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the server. The most recent place comes first.
type Place = { id: string; title: string; kind: 'channel' | 'task' | 'doc'; workspace: string };
const places: Place[] = [
  { id: 'launch-plan', title: 'launch-plan', kind: 'channel', workspace: 'Acme Design' },
  { id: 'press-kit', title: 'Update the press kit', kind: 'task', workspace: 'Acme Design' },
  { id: 'pricing-notes', title: 'Pricing notes', kind: 'doc', workspace: 'Acme Marketing' },
  { id: 'launch-checklist', title: 'Launch checklist', kind: 'doc', workspace: 'Acme Design' },
  { id: 'design-review', title: 'design-review', kind: 'channel', workspace: 'Acme Design' },
  { id: 'hiring-plan', title: 'Hiring plan', kind: 'doc', workspace: 'Acme Engineering' },
];
const icons = { channel: 'Hash', task: 'SquareCheck', doc: 'FileText' } as const;

// At most this many rows show, so the list never needs to scroll; typing more letters narrows it.
const MAX_RESULTS = 6;
const listId = 'quick-switcher-results';
const optionId = (p: Place) => `quick-switcher-option-${p.id}`;

// Places with a word that starts with what was typed. With nothing typed it shows the most recent.
function matches(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return places.slice(0, MAX_RESULTS);
  return places.filter((p) => p.title.toLowerCase().split(/[\s-]+/).some((w) => w.startsWith(q))).slice(0, MAX_RESULTS);
}

export default function QuickSwitcherModal() {
  // Opens with the switcher showing, as if the person just pressed Cmd+K.
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState('la');
  const [active, setActive] = useState(0);
  const [here, setHere] = useState<Place>(places[0]);
  // Bumped by 'Clear Search'. It remounts the search field with `autoFocus`, so focus goes back to the field
  // instead of being lost with the Button that the list replaces.
  const [fieldKey, setFieldKey] = useState(0);

  const results = matches(query);
  const listOpen = results.length > 0;

  function openSwitcher() {
    setQuery('');
    setActive(0);
    setOpen(true);
  }

  // The shortcut works from anywhere on the page except a text field. Cmd+K inside the switcher's own field does nothing.
  useHotkey('k', () => {
    if (!open) openSwitcher();
  });

  function change(value: string) {
    setQuery(value);
    setActive(0);
  }

  // A real app goes to the place here. Closing hands focus back to what had it before the switcher opened.
  function go(place: Place) {
    setHere(place);
    setOpen(false);
  }

  function clearSearch() {
    setQuery('');
    setActive(0);
    setFieldKey((k) => k + 1);
  }

  // Focus stays in the field; the arrows move the highlight and Enter opens it. Escape is the Modal's.
  function keyDown(e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    // An input method (Korean, Japanese, Chinese) uses Enter and the arrows while it composes: leave them to it.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (!listOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    }
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">{here.title}</Heading>
          {/* A shortcut alone is not found by most people, so a Button opens it too. */}
          <Button
            size="small"
            type="secondary"
            state="enabled"
            label="Go To"
            decoIcon="Search"
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K Control+K"
            onClickButton={openSwitcher}
          />
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {here.workspace}. Press Cmd+K, or Ctrl+K on Windows, to go to a channel, task or document.
        </Paragraph>
      </Stack>
      <Modal isOpen={open} size="small" title="Go To" initialFocus="body" onClose={() => setOpen(false)}>
        <Stack gap="medium">
          <TextField
            key={fieldKey}
            id="quick-switcher-query"
            type="search"
            // The Modal focuses the field when it opens. `autoFocus` only after 'Clear Search', which remounts the field.
            autoFocus={fieldKey > 0}
            aria-label="Go to"
            placeholder="Search channels, tasks and documents"
            value={query}
            onChange={(e) => change(e.target.value)}
            onKeyDown={keyDown}
            // Focus stays in the field; the field points at the list and at the highlighted row.
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={listOpen}
            aria-controls={listOpen ? listId : undefined}
            aria-activedescendant={listOpen ? optionId(results[active]) : undefined}
          />
          {listOpen ? (
            <Menu role="listbox" id={listId} aria-label="Places" width="100%">
              {results.map((p, i) => (
                <MenuItem
                  key={p.id}
                  id={optionId(p)}
                  role="option"
                  tabIndex={-1}
                  isActive={i === active}
                  aria-selected={i === active}
                  size="small"
                  iconName={icons[p.kind]}
                  label={p.title}
                  secondLabel={p.workspace}
                  onClick={() => go(p)}
                />
              ))}
            </Menu>
          ) : (
            // The case 'Empty search' says what to show: the words searched for, and a way to clear them.
            <EmptyBox
              size="small"
              icon="Search"
              text={`No places match "${query.trim()}"`}
              secondText="Check the spelling, or search for fewer words."
              action={<Button size="medium" type="secondary" state="enabled" label="Clear Search" onClickButton={clearSearch} />}
            />
          )}
        </Stack>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple use a sheet with a `TextField` over a `List`, opened with `.keyboardShortcut("k")`, and `ContentUnavailableView.search(text:)` when nothing matches. A phone needs no switcher: use the search tab.

Seen in: Scindo.
