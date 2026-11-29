'use client';
import { useState } from 'react';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import PageShell from '../../components/pageShell';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import { Cluster, Stack } from '../../components/layout';
var modes = [
    { value: 'light', label: 'Light', icon: 'Sun' },
    { value: 'dark', label: 'Dark', icon: 'Moon' },
    { value: 'system', label: 'System', icon: 'Monitor' },
];
export default function ThemeSwitcherMenu() {
    var _a;
    // The example keeps the choice in state. A real app keeps it for the person and sets the `dark` class on <html>.
    var _b = useState('system'), mode = _b[0], setMode = _b[1];
    var _c = useState(null), anchor = _c[0], setAnchor = _c[1];
    var _d = useState(false), open = _d[0], setOpen = _d[1];
    var current = (_a = modes.find(function (m) { return m.value === mode; })) !== null && _a !== void 0 ? _a : modes[2];
    return (<PageShell>
      <Stack gap="large">
        <Cluster justify="between">
          <Link href="#top" size="subtitle1">Acme</Link>
          <Tooltip title={"Theme: ".concat(current.label)}>
            <IconButton color="iconOnly" state={open ? 'selected' : 'enabled'} size="medium" iconName={current.icon} ariaLabel={"Theme: ".concat(current.value)} aria-haspopup="menu" aria-expanded={open} onClick={function (e) {
            setAnchor(e.currentTarget);
            setOpen(function (o) { return !o; });
        }}/>
          </Tooltip>
        </Cluster>
        <Heading level={1} size="h5">Welcome back, Dana</Heading>
        <Paragraph tone="secondary" measure="none">
          {mode === 'system' ? 'Acme follows your device.' : "Acme is set to ".concat(mode, ".")} In a real app the page changes now.
        </Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Theme" width={180}>
          {modes.map(function (m) { return (<MenuItem key={m.value} size="small" iconName={m.icon} label={m.label} isSelected={m.value === mode} role="menuitemradio" onClick={function () { setMode(m.value); setOpen(false); }}/>); })}
        </Menu>
      </Popover>
    </PageShell>);
}
