'use client';
import { useEffect, useRef, useState } from 'react';
import AppShell from '../../components/appShell';
import TitleBar from '../../components/titleBar';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import UserImage from '../../components/userImage';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import Line from '../../components/line';
import useHotkey from '../../components/useHotkey';
import Surface from '../../components/surface';
import { Center, Cluster, Stack } from '../../components/layout';
// The places. The top bar on a phone names the place; the page's own title is the level 1 heading, so a phone never shows the same words twice.
var places = [
    { id: 'inbox', label: 'Inbox', icon: 'Inbox', group: 'Mail', page: 'Unread messages', text: 'Ben Carter shared the launch plan. Omar Reyes asked for the new screens by Friday.' },
    { id: 'sent', label: 'Sent', icon: 'Send', group: 'Mail', page: 'Sent this week', text: 'You sent 4 messages this week.' },
    { id: 'website', label: 'Website', icon: 'Globe', group: 'Projects', page: 'Home page redesign', text: '12 tasks are open. The next review is on Thursday.' },
    { id: 'mobile', label: 'Mobile App', icon: 'Smartphone', group: 'Projects', page: 'Version 2 release', text: '5 tasks are open. Dana Lee owns the release.' },
];
var groups = ['Mail', 'Projects'];
// A real app reads this from the session.
var me = 'Dana Lee';
export default function AppShellSidebar() {
    var _a;
    var _b = useState('inbox'), placeId = _b[0], setPlaceId = _b[1];
    // Below md the sidebar is a Drawer; this says whether it is open.
    var _c = useState(false), navOpen = _c[0], setNavOpen = _c[1];
    // From md up the person can hide the column for room. The phone menu still has it.
    var _d = useState(false), hidden = _d[0], setHidden = _d[1];
    var _e = useState(null), accountAnchor = _e[0], setAccountAnchor = _e[1];
    var _f = useState(false), accountOpen = _f[0], setAccountOpen = _f[1];
    var _g = useState(false), confirming = _g[0], setConfirming = _g[1];
    var _h = useState(false), loggingOut = _h[0], setLoggingOut = _h[1];
    var _j = useState(false), loggedOut = _j[0], setLoggedOut = _j[1];
    var timer = useRef();
    var accountButton = useRef(null);
    var hideButton = useRef(null);
    var showButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Cmd+B, or Ctrl+B. It does nothing while the person types in a field.
    useHotkey('b', function () { return setHidden(function (h) { return !h; }); });
    var place = (_a = places.find(function (p) { return p.id === placeId; })) !== null && _a !== void 0 ? _a : places[0];
    // The button is the way in for a person who does not know the shortcut. Focus goes to its twin, which the next render shows.
    function toggleHidden(next) {
        setHidden(next);
        setNavOpen(false);
        focusNext.current = function () { var _a; return (_a = (next ? showButton : hideButton).current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // Cancel, Escape and a click outside. 'Cancel' puts focus back on the account Button, inside the Drawer on a phone.
    function cancelLogOut() {
        if (loggingOut)
            return;
        setConfirming(false);
        focusNext.current = function () { var _a; return (_a = accountButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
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
          <Button size="medium" type="primary" state="enabled" label="Log In" onClickButton={function () { setLoggedOut(false); setPlaceId('inbox'); }}/>
        </Cluster>
      </Center>);
    }
    // The sidebar is mounted once: in the column from md up, in the Drawer below it. Its Modal lives inside it.
    var sidebar = (<Navigation aria-label="Main">
      <Cluster justify="between">
        <Paragraph size="body1" measure="none">Acme</Paragraph>
        <Tooltip title="Hide Sidebar">
          <IconButton ref={hideButton} color="iconOnly" state="enabled" size="medium" iconName="PanelLeftClose" ariaLabel="Hide Sidebar" onClick={function () { return toggleHidden(true); }}/>
        </Tooltip>
      </Cluster>
      {groups.map(function (group) { return (<NavigationGroup key={group} label={group}>
          {places.filter(function (p) { return p.group === group; }).map(function (p) { return (<MenuItem key={p.id} size="small" label={p.label} iconName={p.icon} href={"/".concat(p.id)} isSelected={p.id === place.id} aria-current={p.id === place.id ? 'page' : undefined} onClick={function (event) {
                    // A real app lets the link go to its page. The example keeps the choice in state.
                    event.preventDefault();
                    setPlaceId(p.id);
                }}/>); })}
        </NavigationGroup>); })}
      <Line />
      {/* The account menu is last. */}
      <Cluster>
        <Button ref={accountButton} size="small" type="tertiary" state={accountOpen ? 'selected' : 'enabled'} label={me} decoIcon={<UserImage userHandle={me} size={20} decorative/>} aria-label={"".concat(me, ", account menu")} aria-haspopup="menu" aria-expanded={accountOpen} onClickButton={function (e) {
            setAccountAnchor(e.currentTarget);
            setAccountOpen(function (o) { return !o; });
        }}/>
      </Cluster>
      <Popover open={accountOpen} anchorEl={accountAnchor} onClose={function () { return setAccountOpen(false); }} returnFocus>
        <Menu navigable aria-label="Account" width={200}>
          {/* A choice in a Popover does not close the phone menu: close it here. */}
          <MenuItem size="small" iconName="Settings" label="Settings" onClick={function () { setAccountOpen(false); setNavOpen(false); }}/>
          <Line />
          <MenuItem size="small" iconName="LogOut" label="Log Out" onClick={function () { setAccountOpen(false); setConfirming(true); }}/>
        </Menu>
      </Popover>
      <Modal isOpen={confirming} size="small" title="Log Out" onClose={cancelLogOut} actions={<>
            <Button size="small" type="tertiary" state={loggingOut ? 'disabled' : 'enabled'} label="Cancel" onClickButton={cancelLogOut}/>
            <Button size="small" type="primary" state="enabled" label="Log Out" loading={loggingOut} onClickButton={logOut}/>
          </>}>
        <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
      </Modal>
    </Navigation>);
    var newMessage = <Button size="medium" type="primary" state="enabled" label="New Message" decoIcon="Plus"/>;
    return (<AppShell title={place.label} navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar} sidebarHidden={hidden}>
      <Surface padding="small">
        <Stack gap="large">
          <TitleBar title={place.page} actions={<>
                {hidden && (<Tooltip title="Show Sidebar">
                    <IconButton ref={showButton} color="iconOnly" state="enabled" size="medium" iconName="PanelLeftOpen" ariaLabel="Show Sidebar" onClick={function () { return toggleHidden(false); }}/>
                  </Tooltip>)}
                {newMessage}
              </>} phoneActions={newMessage}/>
          <Paragraph tone="secondary" measure="none">{place.text}</Paragraph>
        </Stack>
      </Surface>
    </AppShell>);
}
