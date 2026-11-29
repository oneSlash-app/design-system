'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from '../../components/titleBar';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import TabPanel from '../../components/tabPanel';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import UserImage from '../../components/userImage';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import PageShell from '../../components/pageShell';
import { Center, Cluster, Stack } from '../../components/layout';
// Four fixed places, one short word each, so the tabs fit on a phone.
var places = [
    { id: 'inbox', label: 'Inbox', page: 'Unread messages', text: 'Ben Carter shared the launch plan. Omar Reyes asked for the new screens by Friday.' },
    { id: 'tasks', label: 'Tasks', page: 'My tasks', text: '7 tasks are open. 2 are due this week.' },
    { id: 'files', label: 'Files', page: 'Recent files', text: 'Omar Reyes added the new screens an hour ago.' },
    { id: 'team', label: 'Team', page: 'People and roles', text: 'Dana Lee, Ben Carter and Omar Reyes are in Acme.' },
];
// A real app reads this from the session.
var me = 'Dana Lee';
export default function AppShellTopTabs() {
    var _a;
    var _b = useState('inbox'), placeId = _b[0], setPlaceId = _b[1];
    var _c = useState(null), accountAnchor = _c[0], setAccountAnchor = _c[1];
    var _d = useState(false), accountOpen = _d[0], setAccountOpen = _d[1];
    var _e = useState(false), confirming = _e[0], setConfirming = _e[1];
    var _f = useState(false), loggingOut = _f[0], setLoggingOut = _f[1];
    var _g = useState(false), loggedOut = _g[0], setLoggedOut = _g[1];
    var timer = useRef();
    var accountButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var place = (_a = places.find(function (p) { return p.id === placeId; })) !== null && _a !== void 0 ? _a : places[0];
    // A real app passes the router from its framework, such as Next's useRouter(). Here it sets the open place.
    var router = { push: function (url) { var _a; return setPlaceId((_a = url.split('/').pop()) !== null && _a !== void 0 ? _a : 'inbox'); } };
    // 'Cancel' puts focus back on the account Button.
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
    return (<PageShell>
      <Stack gap="large">
        {/* The app's name at the start, the account menu at the end. */}
        <Cluster justify="between">
          <Paragraph size="body1" measure="none">Acme</Paragraph>
          <Button ref={accountButton} size="small" type="tertiary" state={accountOpen ? 'selected' : 'enabled'} label={me} decoIcon={<UserImage userHandle={me} size={20} decorative/>} aria-label={"".concat(me, ", account menu")} aria-haspopup="menu" aria-expanded={accountOpen} onClickButton={function (e) {
            setAccountAnchor(e.currentTarget);
            setAccountOpen(function (o) { return !o; });
        }}/>
        </Cluster>
        <TabsContainer fill aria-label="Main">
          {places.map(function (p) { return (<Tab key={p.id} id={"app-shell-tab-".concat(p.id)} controls={"app-shell-panel-".concat(p.id)} label={p.label} href={"/".concat(p.id)} router={router} isSelected={p.id === place.id} onClickTab={function () { return setPlaceId(p.id); }}/>); })}
        </TabsContainer>
        {/* Every place is in the page. Only the open one shows. */}
        {places.map(function (p) { return (<TabPanel key={p.id} id={"app-shell-panel-".concat(p.id)} labelledBy={"app-shell-tab-".concat(p.id)} selected={p.id === place.id}>
            <Stack gap="large">
              <TitleBar title={p.page} actions={<Button size="medium" type="primary" state="enabled" label="New Message" decoIcon="Plus"/>}/>
              <Paragraph tone="secondary" measure="none">{p.text}</Paragraph>
            </Stack>
          </TabPanel>); })}
      </Stack>
      <Popover open={accountOpen} anchorEl={accountAnchor} onClose={function () { return setAccountOpen(false); }} returnFocus>
        <Menu navigable aria-label="Account" width={200}>
          <MenuItem size="small" iconName="Settings" label="Settings" onClick={function () { return setAccountOpen(false); }}/>
          <MenuItem size="small" iconName="CircleHelp" label="Help" onClick={function () { return setAccountOpen(false); }}/>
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
    </PageShell>);
}
