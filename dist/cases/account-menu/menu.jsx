'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import UserImage from '../../components/userImage';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads this from the session.
var me = 'Dana Lee';
export default function AccountMenuExample() {
    var _a = useState('Home'), view = _a[0], setView = _a[1];
    var _b = useState(null), anchor = _b[0], setAnchor = _b[1];
    var _c = useState(false), open = _c[0], setOpen = _c[1];
    var _d = useState(false), confirming = _d[0], setConfirming = _d[1];
    var _e = useState(false), loggingOut = _e[0], setLoggingOut = _e[1];
    var _f = useState(false), loggedOut = _f[0], setLoggedOut = _f[1];
    var timer = useRef();
    var trigger = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    function toggle(anchorEl) {
        setAnchor(anchorEl);
        setOpen(function (o) { return !o; });
    }
    // The menu closes on any choice. Its Popover gives focus back to the trigger.
    function go(next) {
        setOpen(false);
        setView(next);
    }
    // The confirm is the one in the case 'Log-out confirm'. Its Modal opens while the menu fades, so the Modal cannot
    // take focus back from the menu item: 'Cancel' sends it to the trigger.
    function askToLogOut() {
        setOpen(false);
        setConfirming(true);
    }
    function cancel() {
        if (loggingOut)
            return;
        setConfirming(false);
        focusNext.current = function () { var _a; return (_a = trigger.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function logOut() {
        if (loggingOut)
            return;
        setLoggingOut(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setLoggingOut(false);
            setConfirming(false);
            setLoggedOut(true);
        }, 1200);
    }
    // A real app goes to its login page here. The example shows a short logged-out page instead.
    if (loggedOut) {
        return (<Center fill>
        <Heading level={1} size="h5">You are logged out</Heading>
        <Cluster>
          <Button size="medium" type="primary" state="enabled" label="Log In" onClickButton={function () { setLoggedOut(false); setView('Home'); }}/>
        </Cluster>
      </Center>);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Acme</Heading>
          {/* The avatar and the name are the trigger. The avatar sits beside the same name, so it is not read aloud. */}
          <Button ref={trigger} size="small" type="tertiary" state={open ? 'selected' : 'enabled'} label={me} decoIcon={<UserImage userHandle={me} size={20} decorative/>} aria-label={"".concat(me, ", account menu")} aria-haspopup="menu" aria-expanded={open} onClickButton={function (e) { return toggle(e.currentTarget); }}/>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">{view === 'Home' ? 'Logged in as dana@example.com.' : "You opened ".concat(view, ".")}</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Account" width={200}>
          <MenuItem size="small" iconName="Settings" label="Settings" onClick={function () { return go('Settings'); }}/>
          <MenuItem size="small" iconName="CircleHelp" label="Help" onClick={function () { return go('Help'); }}/>
          <Line />
          {/* Log Out is last. It destroys nothing, so it is a plain item, not a danger one. */}
          <MenuItem size="small" iconName="LogOut" label="Log Out" onClick={askToLogOut}/>
        </Menu>
      </Popover>
      <Modal isOpen={confirming} size="small" title="Log Out" onClose={cancel} actions={<>
            <Button size="small" type="tertiary" state={loggingOut ? 'disabled' : 'enabled'} label="Cancel" onClickButton={cancel}/>
            <Button size="small" type="primary" state="enabled" label="Log Out" loading={loggingOut} onClickButton={logOut}/>
          </>}>
        <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
      </Modal>
    </Center>);
}
