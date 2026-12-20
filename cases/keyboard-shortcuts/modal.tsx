'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, CircleHelp, Keyboard } from 'lucide-react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import List from '../../components/list';
import KeyCap from '../../components/keyCap';
import useHotkey from '../../components/useHotkey';
import { Center, Cluster, Stack } from '../../components/layout';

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
