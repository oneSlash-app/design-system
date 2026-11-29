'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app counts these on the server. `label` is the menu item, in Title Case. `current` names the
// choice in the button's name, its tooltip and the line, in sentence case.
var filters = [
    { value: 'day', label: 'Last 24 Hours', current: 'Last 24 hours', count: 4 },
    { value: 'week', label: 'Last 7 Days', current: 'Last 7 days', count: 18 },
    { value: 'month', label: 'Last 30 Days', current: 'Last 30 days', count: 64 },
    { value: 'quarter', label: 'Last 90 Days', current: 'Last 90 days', count: 171 },
    { value: 'all', label: 'All Time', current: 'All time', count: 240 },
];
export default function FilterMenuPresets() {
    var _a;
    var _b = useState('week'), value = _b[0], setValue = _b[1];
    var _c = useState(null), anchor = _c[0], setAnchor = _c[1];
    var _d = useState(false), open = _d[0], setOpen = _d[1];
    var current = (_a = filters.find(function (f) { return f.value === value; })) !== null && _a !== void 0 ? _a : filters[1];
    // The trigger toggles the menu. Popover's returnFocus gives focus back to it on close.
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
          <Heading level={1} size="h5">Comments</Heading>
          {/* The tooltip names the current filter, and so does the button's name. A filter that is on
            shows in a filled button; 'All Time' filters nothing, so the button is plain. */}
          <Tooltip title={current.current}>
            <IconButton color={value === 'all' ? 'iconOnly' : 'secondary'} state={open ? 'selected' : 'enabled'} size="small" iconName="ListFilter" ariaLabel={"Filter by date: ".concat(current.current)} aria-haspopup="menu" aria-expanded={open} onClick={function (e) { return toggle(e.currentTarget); }}/>
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">{current.count} comments, {current.current.toLowerCase()}.</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Filter by date" width={200}>
          {filters.map(function (f) { return (<MenuItem key={f.value} size="small" label={f.label} isSelected={f.value === value} role="menuitemradio" onClick={function () { return choose(f.value); }}/>); })}
        </Menu>
      </Popover>
    </Center>);
}
