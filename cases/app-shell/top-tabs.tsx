'use client';
import { useEffect, useRef, useState } from 'react';
import { CircleHelp, LogOut, Plus, Settings } from 'lucide-react';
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

type Place = { id: string; label: string; page: string; text: string };

// Four fixed places, one short word each, so the tabs fit on a phone.
const places: Place[] = [
  { id: 'inbox', label: 'Inbox', page: 'Unread messages', text: 'Ben Carter shared the launch plan. Omar Reyes asked for the new screens by Friday.' },
  { id: 'tasks', label: 'Tasks', page: 'My tasks', text: '7 tasks are open. 2 are due this week.' },
  { id: 'files', label: 'Files', page: 'Recent files', text: 'Omar Reyes added the new screens an hour ago.' },
  { id: 'team', label: 'Team', page: 'People and roles', text: 'Dana Lee, Ben Carter and Omar Reyes are in Acme.' },
];

// A real app reads this from the session.
const me = 'Dana Lee';

export default function AppShellTopTabs() {
  const [placeId, setPlaceId] = useState('inbox');
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const accountButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const place = places.find((p) => p.id === placeId) ?? places[0];
  // A real app passes the router from its framework, such as Next's useRouter(). Here it sets the open place.
  const router = { push: (url: string) => setPlaceId(url.split('/').pop() ?? 'inbox') };

  // 'Cancel' puts focus back on the account Button.
  function cancelLogOut() {
    if (loggingOut) return;
    setConfirming(false);
    focusNext.current = () => accountButton.current?.focus();
  }

  function logOut() {
    if (loggingOut) return;
    setLoggingOut(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setLoggingOut(false);
      setConfirming(false);
      setLoggedOut(true);
    }, 1200);
  }

  // A real app goes to its login page here. The example shows a short logged-out page instead.
  if (loggedOut) {
    return (
      <Center fill>
        <Heading level={1} size="h5">You are logged out</Heading>
        <Cluster>
          <Button size="medium" type="primary" state="enabled" label="Log In" onClickButton={() => { setLoggedOut(false); setPlaceId('inbox'); }} />
        </Cluster>
      </Center>
    );
  }

  return (
    <PageShell>
      <Stack gap="large">
        {/* The app's name at the start, the account menu at the end. */}
        <Cluster justify="between">
          <Paragraph size="body1" measure="none">Acme</Paragraph>
          <Button
            ref={accountButton}
            size="small"
            type="tertiary"
            state={accountOpen ? 'selected' : 'enabled'}
            label={me}
            decoIcon={<UserImage userHandle={me} size={20} decorative />}
            aria-label={`${me}, account menu`}
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            onClickButton={(e: { currentTarget: HTMLElement }) => {
              setAccountAnchor(e.currentTarget);
              setAccountOpen((o) => !o);
            }}
          />
        </Cluster>
        <TabsContainer fill aria-label="Main">
          {places.map((p) => (
            <Tab key={p.id} id={`app-shell-tab-${p.id}`} controls={`app-shell-panel-${p.id}`} label={p.label} href={`/${p.id}`} router={router} isSelected={p.id === place.id} onClickTab={() => setPlaceId(p.id)} />
          ))}
        </TabsContainer>
        {/* Every place is in the page. Only the open one shows. */}
        {places.map((p) => (
          <TabPanel key={p.id} id={`app-shell-panel-${p.id}`} labelledBy={`app-shell-tab-${p.id}`} selected={p.id === place.id}>
            <Stack gap="large">
              <TitleBar title={p.page} actions={<Button size="medium" type="primary" state="enabled" label="New Message" decoIcon={Plus} />} />
              <Paragraph tone="secondary" measure="none">{p.text}</Paragraph>
            </Stack>
          </TabPanel>
        ))}
      </Stack>
      <Popover open={accountOpen} anchorEl={accountAnchor} onClose={() => setAccountOpen(false)} returnFocus>
        <Menu navigable aria-label="Account" width={200}>
          <MenuItem size="small" icon={Settings} label="Settings" onClick={() => setAccountOpen(false)} />
          <MenuItem size="small" icon={CircleHelp} label="Help" onClick={() => setAccountOpen(false)} />
          <Line />
          <MenuItem size="small" icon={LogOut} label="Log Out" onClick={() => { setAccountOpen(false); setConfirming(true); }} />
        </Menu>
      </Popover>
      <Modal
        isOpen={confirming}
        size="small"
        title="Log Out"
        onClose={cancelLogOut}
        actions={
          <>
            <Button size="small" type="tertiary" state={loggingOut ? 'disabled' : 'enabled'} label="Cancel" onClickButton={cancelLogOut} />
            <Button size="small" type="primary" state="enabled" label="Log Out" loading={loggingOut} onClickButton={logOut} />
          </>
        }
      >
        <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
      </Modal>
    </PageShell>
  );
}
