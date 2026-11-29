'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import { Center, Cluster, Stack } from '../../components/layout';
var workspaces = ['Acme Design', 'Acme Engineering', 'Acme Marketing'];
var all = 'All Workspaces';
export default function ScopePickerMenu() {
    // null means every workspace.
    var _a = useState(null), scope = _a[0], setScope = _a[1];
    var _b = useState(null), anchor = _b[0], setAnchor = _b[1];
    var _c = useState(false), open = _c[0], setOpen = _c[1];
    var label = scope !== null && scope !== void 0 ? scope : all;
    function toggle(anchorEl) {
        setAnchor(anchorEl);
        setOpen(function (o) { return !o; });
    }
    function choose(next) {
        setScope(next);
        setOpen(false);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Ask Acme</Heading>
        <Cluster gap="small">
          <Paragraph tone="secondary" size="body2" measure="none">Searching in</Paragraph>
          {/* The label is the scope. The chevron says it opens a menu. */}
          <Button size="small" type="tertiary" state={open ? 'selected' : 'enabled'} label={label} actionIcon="ChevronDown" aria-label={"".concat(label, ", change where to search")} aria-haspopup="menu" aria-expanded={open} onClickButton={function (e) { return toggle(e.currentTarget); }}/>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {scope ? "Answers use only ".concat(scope, ".") : "Answers use all ".concat(workspaces.length, " of your workspaces.")}
        </Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Where to search" width={220}>
          <MenuItem size="small" label={all} isSelected={scope === null} aria-current={scope === null} onClick={function () { return choose(null); }}/>
          <Line />
          {workspaces.map(function (w) { return (<MenuItem key={w} size="small" label={w} isSelected={scope === w} aria-current={scope === w} onClick={function () { return choose(w); }}/>); })}
        </Menu>
      </Popover>
    </Center>);
}
