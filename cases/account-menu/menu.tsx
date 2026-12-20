'use client';
import { useEffect, useRef, useState } from 'react';
import { CircleHelp, LogOut, Settings } from 'lucide-react';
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
const me = 'Dana Lee';

export default function AccountMenuExample() {
  const [view, setView] = useState('Home');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const trigger = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  function toggle(anchorEl: HTMLElement) {
    setAnchor(anchorEl);
    setOpen((o) => !o);
  }

  // The menu closes on any choice. Its Popover gives focus back to the trigger.
  function go(next: string) {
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
    if (loggingOut) return;
    setConfirming(false);
    focusNext.current = () => trigger.current?.focus();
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
          <Button size="medium" type="primary" state="enabled" label="Log In" onClickButton={() => { setLoggedOut(false); setView('Home'); }} />
        </Cluster>
      </Center>
    );
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Acme</Heading>
          {/* The avatar and the name are the trigger. The avatar sits beside the same name, so it is not read aloud. */}
          <Button
            ref={trigger}
            size="small"
            type="tertiary"
            state={open ? 'selected' : 'enabled'}
            label={me}
            decoIcon={<UserImage userHandle={me} size={20} decorative />}
            aria-label={`${me}, account menu`}
            aria-haspopup="menu"
            aria-expanded={open}
            onClickButton={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
          />
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">{view === 'Home' ? 'Logged in as dana@example.com.' : `You opened ${view}.`}</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Account" width={200}>
          <MenuItem size="small" icon={Settings} label="Settings" onClick={() => go('Settings')} />
          <MenuItem size="small" icon={CircleHelp} label="Help" onClick={() => go('Help')} />
          <Line />
          {/* Log Out is last. It destroys nothing, so it is a plain item, not a danger one. */}
          <MenuItem size="small" icon={LogOut} label="Log Out" onClick={askToLogOut} />
        </Menu>
      </Popover>
      <Modal
        isOpen={confirming}
        size="small"
        title="Log Out"
        onClose={cancel}
        actions={
          <>
            <Button size="small" type="tertiary" state={loggingOut ? 'disabled' : 'enabled'} label="Cancel" onClickButton={cancel} />
            <Button size="small" type="primary" state="enabled" label="Log Out" loading={loggingOut} onClickButton={logOut} />
          </>
        }
      >
        <Paragraph measure="none">You will need to log in again to use Acme on this device.</Paragraph>
      </Modal>
    </Center>
  );
}
