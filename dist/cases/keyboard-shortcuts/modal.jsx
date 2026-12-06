'use client';
import { useEffect, useRef, useState } from 'react';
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
// Grouped by where the keys work. A real app lists every shortcut it has, and only those.
var groups = [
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
var keyName = function (key, mac) { return (key === 'Mod' ? (mac ? 'Cmd' : 'Ctrl') : key); };
// Each combination is one KeyCap: a cap per key, each the key's name as a word, which a screen reader reads.
function keyCaps(s, mac) {
    var caps = [];
    s.keys.forEach(function (combination, i) {
        if (i > 0)
            caps.push(<Paragraph key={"or-".concat(i)} size="caption" tone="secondary" measure="none">or</Paragraph>);
        caps.push(<KeyCap key={i} keys={combination.map(function (key) { return keyName(key, mac); })}/>);
    });
    return <Cluster gap="small">{caps}</Cluster>;
}
export default function KeyboardShortcutsModal() {
    // Opens with the list showing, as if the person just pressed Cmd+/.
    var _a = useState(true), open = _a[0], setOpen = _a[1];
    var _b = useState(null), menuAnchor = _b[0], setMenuAnchor = _b[1];
    var _c = useState(false), menuOpen = _c[0], setMenuOpen = _c[1];
    // The server cannot know the keyboard, so the names are set once the page is in the browser.
    // In a real app the list is closed until then, so the person never sees them change.
    var _d = useState(false), mac = _d[0], setMac = _d[1];
    var helpButton = useRef(null);
    useEffect(function () {
        setMac(/Macintosh|Mac OS X|iPhone|iPad/.test(navigator.userAgent));
    }, []);
    // Cmd+/, or Ctrl+/. It does nothing while the person types in a field, and nothing while the list is open.
    useHotkey('/', function () {
        if (!open)
            setOpen(true);
    });
    // The menu item is gone when the list closes, so the Modal gives focus to the Help button instead.
    function openFromMenu() {
        setMenuOpen(false);
        setOpen(true);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Acme Design</Heading>
          {/* A key alone is not found by most people, so the Help menu opens the list too. */}
          <Tooltip title="Help">
            <IconButton ref={helpButton} color="iconOnly" state={menuOpen ? 'selected' : 'enabled'} size="small" iconName="CircleHelp" ariaLabel="Help" aria-haspopup="menu" aria-expanded={menuOpen} onClick={function (e) {
            setMenuAnchor(e.currentTarget);
            setMenuOpen(function (o) { return !o; });
        }}/>
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          Press Cmd+/, or Ctrl+/ on Windows, to see the keyboard shortcuts. They are in the Help menu too.
        </Paragraph>
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label="Help" width={260}>
          {/* A real app opens its help pages here. */}
          <MenuItem size="small" iconName="BookOpen" label="Help Center" onClick={function () { return setMenuOpen(false); }}/>
          {/* The item shows the keys, so a person learns them from the menu. */}
          <MenuItem size="small" iconName="Keyboard" label="Keyboard Shortcuts" tag={{ label: mac ? 'Cmd+/' : 'Ctrl+/', variant: 'textOnly' }} 
    // A screen reader hears the keys with the item. useHotkey takes either one on any system.
    aria-keyshortcuts="Meta+/ Control+/" onClick={openFromMenu}/>
        </Menu>
      </Popover>
      <Modal isOpen={open} size="small" title="Keyboard Shortcuts" onClose={function () { return setOpen(false); }} returnFocus={function () { return helpButton.current; }} actions={<Button size="small" type="tertiary" state="enabled" label="Close" onClickButton={function () { return setOpen(false); }}/>}>
        <Stack gap="large">
          {groups.map(function (g) { return (<Stack key={g.id} gap="small">
              <Heading level={3} size="subtitle2" id={"keyboard-shortcuts-modal-".concat(g.id)}>{g.title}</Heading>
              {g.note && <Paragraph size="caption" tone="secondary" measure="none">{g.note}</Paragraph>}
              <List marker="none" size="body2" items={g.shortcuts.map(function (s) { return (<Cluster key={s.id} justify="between" gap="medium">
                    {s.action}
                    {keyCaps(s, mac)}
                  </Cluster>); })}/>
            </Stack>); })}
        </Stack>
      </Modal>
    </Center>);
}
