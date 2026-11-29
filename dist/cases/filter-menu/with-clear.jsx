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
// A real app reads these from the server. `label` is the menu item, in Title Case. `current` names the
// choice in the button's name, its tooltip and the line, in sentence case.
var filters = [
    { value: 'mentions', label: 'Mentions', current: 'Mentions', count: 3 },
    { value: 'unread', label: 'Unread', current: 'Unread', count: 5 },
    { value: 'assigned', label: 'Assigned to Me', current: 'Assigned to me', count: 2 },
];
var total = 12;
export default function FilterMenuWithClear() {
    // null means the filter is off.
    var _a = useState('unread'), value = _a[0], setValue = _a[1];
    var _b = useState(null), anchor = _b[0], setAnchor = _b[1];
    var _c = useState(false), open = _c[0], setOpen = _c[1];
    var current = filters.find(function (f) { return f.value === value; });
    function toggle(anchorEl) {
        setAnchor(anchorEl);
        setOpen(function (o) { return !o; });
    }
    function choose(next) {
        setValue(next);
        setOpen(false);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Inbox</Heading>
          {/* A filter that is on shows in a filled button. When it is off the button is plain. */}
          <Tooltip title={current ? current.current : 'Filter messages'}>
            <IconButton color={current ? 'secondary' : 'iconOnly'} state={open ? 'selected' : 'enabled'} size="small" iconName="ListFilter" ariaLabel={current ? "Filter messages: ".concat(current.current) : 'Filter messages'} aria-haspopup="menu" aria-expanded={open} onClick={function (e) { return toggle(e.currentTarget); }}/>
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {current ? "".concat(current.count, " of ").concat(total, " messages, ").concat(current.current.toLowerCase(), ".") : "All ".concat(total, " messages.")}
        </Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Filter messages" width={200}>
          {filters.map(function (f) { return (<MenuItem key={f.value} size="small" label={f.label} isSelected={f.value === value} role="menuitemradio" onClick={function () { return choose(f.value); }}/>); })}
          {/* Clear is last, and shows only while a filter is on. */}
          {current && <Line />}
          {current && <MenuItem size="small" iconName="X" label="Clear Filter" onClick={function () { return choose(null); }}/>}
        </Menu>
      </Popover>
    </Center>);
}
