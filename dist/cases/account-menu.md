# Account menu

A person opens a menu for their own account to change settings, get help or log out.

**Not built yet:** Commentify opens a menu from the avatar and name, but it is not navigable and does not give focus back, and its last item says 'Sign Out'. Commentify admin shows two text Buttons in a Popover instead of a menu, with the same 'Sign Out'.

## Do

- Use a small tertiary `Button` whose label is the person's name, with their `UserImage` as `decoIcon`: `decoIcon={<UserImage userHandle={name} size={20} decorative />}`.
- Make the avatar `decorative`. It sits beside the same name, so a screen reader reads the name once.
- Give the Button an `aria-label` that starts with the visible name: 'Dana Lee, account menu'.
- Set `aria-haspopup="menu"` and `aria-expanded` on the Button, and `state="selected"` while the menu is open.
- Open `<Popover returnFocus>` around `<Menu navigable aria-label="Account">` with 'Settings' and 'Help', then a `Line`, then 'Log Out' last.
- Use `onClick` items. A navigable menu's arrow keys skip an item with `href`.
- Leave 'Log Out' a plain item. It destroys nothing.
- Confirm 'Log Out' as the case 'Log-out confirm' says, in a small Modal. 'Cancel' puts focus back on the Button.

## Don't

- Do not show only the avatar as the trigger when the name fits. The name says whose account it is.
- Do not give the avatar its own name beside the same name.
- Do not use 'Sign Out'. The words are 'Log In' and 'Log Out'.
- Do not give 'Log Out' `color="danger"`.
- Do not open the menu when the page loads.

## Example: Avatar and name with a menu

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Line`, `Menu`, `MenuItem`, `Modal`, `Paragraph`, `Popover`, `Stack`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import UserImage from 'oneslash-design-system/components/userImage';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
          <MenuItem size="small" iconName="Settings" label="Settings" onClick={() => go('Settings')} />
          <MenuItem size="small" iconName="CircleHelp" label="Help" onClick={() => go('Help')} />
          <Line />
          {/* Log Out is last. It destroys nothing, so it is a plain item, not a danger one. */}
          <MenuItem size="small" iconName="LogOut" label="Log Out" onClick={askToLogOut} />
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
```

## Native

On Apple use a toolbar `Menu` with a `Label` of the person's name, or the sidebar's account row. Put 'Log Out' last, and leave out the `.destructive` role. On Android use an avatar `IconButton` with a `DropdownMenu`.

Seen in: Commentify, Commentify admin.
