# Keyboard shortcuts help

A person wants to know which keys do what in the app, and opens a list of its keyboard shortcuts.

For: an app

## Do

- Put a 'Keyboard Shortcuts' item in the Help menu. A key alone is not found.
- Open the same list with Cmd+/, or Ctrl+/ on Windows, using `useHotkey('/', …)`. It does nothing while the person types in a field.
- Show the keys on the menu item, as a text-only `tag`: 'Cmd+/'. A person learns the shortcut from the menu. Pass `aria-keyshortcuts="Meta+/ Control+/"`, so a screen reader hears them too.
- Open a `Modal` titled 'Keyboard Shortcuts', with a tertiary 'Close' Button in `actions`. Focus lands on 'Close', or in the search field when there is one.
- Group the rows by where the keys work: 'Anywhere', 'In a message field', 'In a list or a menu'. Give each group a `Heading`.
- Say under a group's heading when its keys stop while typing: 'These do nothing while you type in a field.'
- Write each row as the action first, then its keys. Use a `List` with `marker="none"`, so a screen reader hears how many rows a group has.
- Draw the keys with `KeyCap`: `keys={['Cmd', 'Shift', 'Z']}`. It draws a cap per key, with no plus sign between them. Put the word 'or' between two combinations that do the same thing.
- Write a key as a word: 'Cmd', 'Shift', 'Enter', 'Esc', 'Up'. A screen reader reads a word, and not every symbol.
- Show the names on the person's own keyboard: 'Cmd' on a Mac, 'Ctrl' on Windows and Linux. Read the system in an effect, after the page is in the browser.
- List every shortcut the app has, and only those. Take a row out when its shortcut goes.
- Give focus back to where it was when the list closes. When the menu item opened it, pass `returnFocus` so focus goes to the Help button.
- Add a search field named 'Search shortcuts' when the list is long. Put it in the Modal's `top`, so it stays while the list scrolls. Search the action's words and the key names, and say the count under the field in a `Paragraph role="status"`.
- Follow the case 'Empty search' when nothing matches: the words searched for and a 'Clear Search' Button, which puts focus back in the field.
- Use the case 'Quick switcher' instead when the person wants to do the action, not to learn its keys.

## Don't

- Do not make a key the only way to open the list.
- Do not open the list with one key alone, such as '?'. One key fires by mistake when a person speaks to type, and `useHotkey` takes only Cmd or Ctrl with a key.
- Do not show both the Mac and the Windows keys in one row.
- Do not write a combination with symbols only, such as '⌘⇧Z'.
- Do not list a shortcut of the browser or the system, such as copy and paste.
- Do not take a shortcut while the person types in a field, unless the field is what it is for.
- Do not keep the last search. The list opens whole.
- Do not put the list on a page of its own. The person reads it and goes back to work.

## Option: Grouped list in a small Modal

Use when: The app has up to about 12 shortcuts, so a person reads the whole list at once.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `IconButton`, `KeyCap`, `List`, `Menu`, `MenuItem`, `Modal`, `Paragraph`, `Popover`, `Stack`, `Tooltip`, `useHotkey`

```tsx
'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, CircleHelp, Keyboard } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import List from 'oneslash-design-system/components/list';
import KeyCap from 'oneslash-design-system/components/keyCap';
import useHotkey from 'oneslash-design-system/components/useHotkey';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// One row is one action. `keys` holds one combination, or two when either key does it.
// 'Mod' is Cmd on a Mac and Ctrl on Windows and Linux.
type Shortcut = { id: string; action: string; keys: string[][] };
type Group = { id: string; title: string; note?: string; shortcuts: Shortcut[] };

// Grouped by where the keys work. A real app lists every shortcut it has, and only those.
const groups: Group[] = [
  {
    id: 'anywhere',
    title: 'Anywhere',
    note: 'These do nothing while you type in a field.',
    shortcuts: [
      { id: 'go-to', action: 'Go to a place', keys: [['Mod', 'K']] },
      { id: 'sidebar', action: 'Show or hide the sidebar', keys: [['Mod', 'B']] },
      { id: 'shortcuts', action: 'Show keyboard shortcuts', keys: [['Mod', '/']] },
    ],
  },
  {
    id: 'message',
    title: 'In a message field',
    shortcuts: [
      { id: 'send', action: 'Send the message', keys: [['Enter']] },
      { id: 'line', action: 'Add a line', keys: [['Shift', 'Enter']] },
      { id: 'mention', action: 'Mention a person', keys: [['@']] },
      { id: 'commands', action: 'Show the commands', keys: [['/']] },
    ],
  },
  {
    id: 'lists',
    title: 'In a list or a menu',
    shortcuts: [
      { id: 'move', action: 'Move up or down', keys: [['Up'], ['Down']] },
      { id: 'open', action: 'Choose the highlighted row', keys: [['Enter']] },
      { id: 'close', action: 'Close a menu or a dialog', keys: [['Esc']] },
    ],
  },
];

// The names printed on the person's own keyboard.
const keyName = (key: string, mac: boolean) => (key === 'Mod' ? (mac ? 'Cmd' : 'Ctrl') : key);

// Each combination is one KeyCap: a cap per key, each the key's name as a word, which a screen reader reads.
function keyCaps(s: Shortcut, mac: boolean) {
  const caps: ReactNode[] = [];
  s.keys.forEach((combination, i) => {
    if (i > 0) caps.push(<Paragraph key={`or-${i}`} size="caption" tone="secondary" measure="none">or</Paragraph>);
    caps.push(<KeyCap key={i} keys={combination.map((key) => keyName(key, mac))} />);
  });
  return <Cluster gap="small">{caps}</Cluster>;
}

export default function KeyboardShortcutsModal() {
  // Opens with the list showing, as if the person just pressed Cmd+/.
  const [open, setOpen] = useState(true);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // The server cannot know the keyboard, so the names are set once the page is in the browser.
  // In a real app the list is closed until then, so the person never sees them change.
  const [mac, setMac] = useState(false);
  const helpButton = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);

  useEffect(() => {
    setMac(/Macintosh|Mac OS X|iPhone|iPad/.test(navigator.userAgent));
  }, []);

  // Cmd+/, or Ctrl+/. It does nothing while the person types in a field, and nothing while the list is open.
  useHotkey('/', () => {
    if (!open) setOpen(true);
  });

  // The menu item is gone when the list closes, so the Modal gives focus to the Help button instead.
  function openFromMenu() {
    setMenuOpen(false);
    setOpen(true);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Acme Design</Heading>
          {/* A key alone is not found by most people, so the Help menu opens the list too. */}
          <Tooltip title="Help">
            <IconButton
              ref={helpButton}
              color="iconOnly"
              state={menuOpen ? 'selected' : 'enabled'}
              size="small"
              icon={CircleHelp}
              ariaLabel="Help"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={(e: { currentTarget: HTMLElement }) => {
                setMenuAnchor(e.currentTarget);
                setMenuOpen((o) => !o);
              }}
            />
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          Press Cmd+/, or Ctrl+/ on Windows, to see the keyboard shortcuts. They are in the Help menu too.
        </Paragraph>
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label="Help" width={260}>
          {/* A real app opens its help pages here. */}
          <MenuItem size="small" icon={BookOpen} label="Help Center" onClick={() => setMenuOpen(false)} />
          {/* The item shows the keys, so a person learns them from the menu. */}
          <MenuItem
            size="small"
            icon={Keyboard}
            label="Keyboard Shortcuts"
            tag={{ label: mac ? 'Cmd+/' : 'Ctrl+/', variant: 'textOnly' }}
            // A screen reader hears the keys with the item. useHotkey takes either one on any system.
            aria-keyshortcuts="Meta+/ Control+/"
            onClick={openFromMenu}
          />
        </Menu>
      </Popover>
      <Modal
        isOpen={open}
        size="small"
        title="Keyboard Shortcuts"
        onClose={() => setOpen(false)}
        returnFocus={() => helpButton.current}
        actions={<Button size="small" type="tertiary" state="enabled" label="Close" onClickButton={() => setOpen(false)} />}
      >
        <Stack gap="large">
          {groups.map((g) => (
            <Stack key={g.id} gap="small">
              <Heading level={3} size="subtitle2" id={`keyboard-shortcuts-modal-${g.id}`}>{g.title}</Heading>
              {g.note && <Paragraph size="caption" tone="secondary" measure="none">{g.note}</Paragraph>}
              <List
                marker="none"
                size="body2"
                items={g.shortcuts.map((s) => (
                  <Cluster key={s.id} justify="between" gap="medium">
                    {s.action}
                    {keyCaps(s, mac)}
                  </Cluster>
                ))}
              />
            </Stack>
          ))}
        </Stack>
      </Modal>
    </Center>
  );
}
```

## Option: List with a search field

Use when: The app has more shortcuts than fit on one screen, so a person types an action or a key to find one.

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `IconButton`, `KeyCap`, `List`, `Menu`, `MenuItem`, `Modal`, `Paragraph`, `Popover`, `Stack`, `TextField`, `Tooltip`, `useHotkey`

```tsx
'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, CircleHelp, Keyboard, Search } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TextField from 'oneslash-design-system/components/textField';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import List from 'oneslash-design-system/components/list';
import KeyCap from 'oneslash-design-system/components/keyCap';
import useHotkey from 'oneslash-design-system/components/useHotkey';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// One row is one action. `keys` holds one combination, or two when either key does it.
// 'Mod' is Cmd on a Mac and Ctrl on Windows and Linux.
type Shortcut = { id: string; action: string; keys: string[][] };
type Group = { id: string; title: string; note?: string; shortcuts: Shortcut[] };

// Grouped by where the keys work. A real app lists every shortcut it has, and only those.
const groups: Group[] = [
  {
    id: 'anywhere',
    title: 'Anywhere',
    note: 'These do nothing while you type in a field.',
    shortcuts: [
      { id: 'go-to', action: 'Go to a place', keys: [['Mod', 'K']] },
      { id: 'sidebar', action: 'Show or hide the sidebar', keys: [['Mod', 'B']] },
      { id: 'shortcuts', action: 'Show keyboard shortcuts', keys: [['Mod', '/']] },
      { id: 'inbox', action: 'Open the inbox', keys: [['Mod', 'E']] },
      { id: 'agent', action: 'Ask Acme Agent', keys: [['Mod', 'J']] },
      { id: 'settings', action: 'Open settings', keys: [['Mod', ',']] },
    ],
  },
  {
    id: 'message',
    title: 'In a message field',
    shortcuts: [
      { id: 'send', action: 'Send the message', keys: [['Enter']] },
      { id: 'line', action: 'Add a line', keys: [['Shift', 'Enter']] },
      { id: 'mention', action: 'Mention a person', keys: [['@']] },
      { id: 'commands', action: 'Show the commands', keys: [['/']] },
      { id: 'edit-last', action: 'Edit your last message', keys: [['Up']] },
    ],
  },
  {
    id: 'document',
    title: 'In a document',
    shortcuts: [
      { id: 'bold', action: 'Make text bold', keys: [['Mod', 'B']] },
      { id: 'italic', action: 'Make text italic', keys: [['Mod', 'I']] },
      { id: 'link', action: 'Add a link', keys: [['Mod', 'K']] },
      { id: 'undo', action: 'Undo', keys: [['Mod', 'Z']] },
      { id: 'redo', action: 'Redo', keys: [['Mod', 'Shift', 'Z']] },
    ],
  },
  {
    id: 'lists',
    title: 'In a list or a menu',
    shortcuts: [
      { id: 'move', action: 'Move up or down', keys: [['Up'], ['Down']] },
      { id: 'first-last', action: 'Go to the first or the last row', keys: [['Home'], ['End']] },
      { id: 'open', action: 'Choose the highlighted row', keys: [['Enter']] },
      { id: 'close', action: 'Close a menu or a dialog', keys: [['Esc']] },
    ],
  },
];

// The names printed on the person's own keyboard.
const keyName = (key: string, mac: boolean) => (key === 'Mod' ? (mac ? 'Cmd' : 'Ctrl') : key);

// Each combination is one KeyCap: a cap per key, each the key's name as a word, which a screen reader reads.
function keyCaps(s: Shortcut, mac: boolean) {
  const caps: ReactNode[] = [];
  s.keys.forEach((combination, i) => {
    if (i > 0) caps.push(<Paragraph key={`or-${i}`} size="caption" tone="secondary" measure="none">or</Paragraph>);
    caps.push(<KeyCap key={i} keys={combination.map((key) => keyName(key, mac))} />);
  });
  return <Cluster gap="small">{caps}</Cluster>;
}

export default function KeyboardShortcutsSearchable() {
  // Opens with the list showing, as if the person just pressed Cmd+/.
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // The server cannot know the keyboard, so the names are set once the page is in the browser.
  // In a real app the list is closed until then, so the person never sees them change.
  const [mac, setMac] = useState(false);
  const helpButton = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const field = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setMac(/Macintosh|Mac OS X|iPhone|iPad/.test(navigator.userAgent));
  }, []);

  // It opens empty every time.
  function openList() {
    setQuery('');
    setOpen(true);
  }

  // Cmd+/, or Ctrl+/. It does nothing while the person types in a field, so not in the list's own search field.
  useHotkey('/', () => {
    if (!open) openList();
  });

  // The menu item is gone when the list closes, so the Modal gives focus to the Help button instead.
  function openFromMenu() {
    setMenuOpen(false);
    openList();
  }

  // A search finds an action by its words, or by a key's name as this keyboard prints it.
  const words = query.trim().toLowerCase();
  const found = groups
    .map((g) => ({
      ...g,
      shortcuts: g.shortcuts.filter(
        (s) => words === '' || s.action.toLowerCase().includes(words) || s.keys.some((c) => c.some((k) => keyName(k, mac).toLowerCase() === words)),
      ),
    }))
    .filter((g) => g.shortcuts.length > 0);
  const count = found.reduce((sum, g) => sum + g.shortcuts.length, 0);

  // 'Clear Search' goes away with the empty text, so focus goes back to the field.
  function clearSearch() {
    setQuery('');
    field.current?.focus();
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Acme Design</Heading>
          {/* A key alone is not found by most people, so the Help menu opens the list too. */}
          <Tooltip title="Help">
            <IconButton
              ref={helpButton}
              color="iconOnly"
              state={menuOpen ? 'selected' : 'enabled'}
              size="small"
              icon={CircleHelp}
              ariaLabel="Help"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={(e: { currentTarget: HTMLElement }) => {
                setMenuAnchor(e.currentTarget);
                setMenuOpen((o) => !o);
              }}
            />
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          Press Cmd+/, or Ctrl+/ on Windows, to see the keyboard shortcuts. They are in the Help menu too.
        </Paragraph>
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label="Help" width={260}>
          {/* A real app opens its help pages here. */}
          <MenuItem size="small" icon={BookOpen} label="Help Center" onClick={() => setMenuOpen(false)} />
          {/* The item shows the keys, so a person learns them from the menu. */}
          <MenuItem
            size="small"
            icon={Keyboard}
            label="Keyboard Shortcuts"
            tag={{ label: mac ? 'Cmd+/' : 'Ctrl+/', variant: 'textOnly' }}
            // A screen reader hears the keys with the item. useHotkey takes either one on any system.
            aria-keyshortcuts="Meta+/ Control+/"
            onClick={openFromMenu}
          />
        </Menu>
      </Popover>
      <Modal
        isOpen={open}
        size="medium"
        title="Keyboard Shortcuts"
        // Focus lands in the search field, not on Close.
        initialFocus="body"
        onClose={() => setOpen(false)}
        returnFocus={() => helpButton.current}
        actions={<Button size="small" type="tertiary" state="enabled" label="Close" onClickButton={() => setOpen(false)} />}
        // The field and the count stay at the top while the list scrolls under them.
        top={
          <Stack gap="small">
            <TextField
              ref={field}
              id="keyboard-shortcuts-searchable-query"
              type="search"
              size="small"
              aria-label="Search shortcuts"
              placeholder="Search by action or key"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {/* One polite status, so a screen reader hears how many rows a search leaves. */}
            <Paragraph role="status" size="caption" tone="secondary" measure="none">
              {words === '' ? `${count} shortcuts` : `${count} ${count === 1 ? 'shortcut matches' : 'shortcuts match'} "${query.trim()}"`}
            </Paragraph>
          </Stack>
        }
      >
        <Stack gap="large">
          {count === 0 ? (
            // The case 'Empty search' says what to show: the words searched for, and a way to clear them.
            <EmptyBox
              size="small"
              icon={Search}
              text={`No shortcuts match "${query.trim()}"`}
              secondText="Search for an action, such as send, or a key, such as Enter."
              action={<Button size="medium" type="secondary" state="enabled" label="Clear Search" onClickButton={clearSearch} />}
            />
          ) : (
            found.map((g) => (
              <Stack key={g.id} gap="small">
                <Heading level={3} size="subtitle2" id={`keyboard-shortcuts-searchable-${g.id}`}>{g.title}</Heading>
                {g.note && <Paragraph size="caption" tone="secondary" measure="none">{g.note}</Paragraph>}
                <List
                  marker="none"
                  size="body2"
                  items={g.shortcuts.map((s) => (
                    <Cluster key={s.id} justify="between" gap="medium">
                      {s.action}
                      {keyCaps(s, mac)}
                    </Cluster>
                  ))}
                />
              </Stack>
            ))
          )}
        </Stack>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple give each command `.keyboardShortcut` and put it in the menu bar with `.commands`. The Mac shows the keys in its menus, and an iPad shows the list while Command is held. Do not build a list of your own. On Android a tablet with a keyboard shows the system's list from `onProvideKeyboardShortcuts`. A phone has no list.
