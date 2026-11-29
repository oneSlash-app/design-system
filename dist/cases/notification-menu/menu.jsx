'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Cluster, Stack } from '../../components/layout';
var choices = [
    { value: 'all', label: 'All Messages', line: 'Every message in this channel.', current: 'All messages' },
    { value: 'mentions', label: 'Mentions Only', line: 'Only when someone mentions you.', current: 'Mentions only' },
    { value: 'none', label: 'Muted', line: 'No notifications from this channel.', current: 'Muted' },
];
export default function NotificationMenuExample() {
    var _a;
    var _b = useState('all'), pref = _b[0], setPref = _b[1];
    var _c = useState(false), saving = _c[0], setSaving = _c[1];
    var _d = useState(null), anchor = _d[0], setAnchor = _d[1];
    var _e = useState(false), open = _e[0], setOpen = _e[1];
    var timer = useRef();
    var toastIds = useRef([]);
    var current = (_a = choices.find(function (c) { return c.value === pref; })) !== null && _a !== void 0 ? _a : choices[0];
    // On unmount it stops the request and closes the toast it opened.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    function toggle(anchorEl) {
        if (saving)
            return;
        setAnchor(anchorEl);
        setOpen(function (o) { return !o; });
    }
    // Saves at once and shows nothing when it works: the bell already shows the new value.
    // The menu is gone by now, so a failure says so in a toast, and the bell goes back.
    function choose(next) {
        var previous = pref;
        setOpen(false);
        if (next === previous)
            return;
        setPref(next);
        setSaving(true);
        // Stands in for the request to the server. 'Muted' never saves, as if the connection were down.
        timer.current = setTimeout(function () {
            setSaving(false);
            if (next === 'none') {
                setPref(previous);
                toastIds.current.push(toast({ type: 'error', message: 'Could not save your notification setting. Try again.' }));
            }
        }, 900);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Design team</Heading>
          <Tooltip title={current.current}>
            <IconButton color={pref === 'none' ? 'secondary' : 'iconOnly'} state={open ? 'selected' : 'enabled'} size="small" iconName={pref === 'none' ? 'BellOff' : 'Bell'} ariaLabel={"Notifications: ".concat(current.current)} aria-haspopup="menu" aria-expanded={open} aria-busy={saving} onClick={function (e) { return toggle(e.currentTarget); }}/>
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">Ben Carter: The press kit is in the shared folder.</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Notifications" width={260}>
          {choices.map(function (c) { return (<MenuItem key={c.value} size="small" label={c.label} secondLabel={c.line} isSelected={c.value === pref} role="menuitemradio" onClick={function () { return choose(c.value); }}/>); })}
        </Menu>
      </Popover>
    </Center>);
}
