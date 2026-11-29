# App shell

A person opens the product and moves between its places, such as Inbox, Tasks and Settings, from every page.

## Do

- Follow the rule 'On a phone, a sidebar opens as a drawer and a list opens its detail'.
- Build the sidebar frame with `AppShell`. Its places are a `Navigation` of `NavigationGroup`s.
- Make each place a `MenuItem` with an `href`, and mark the open one with `isSelected` and `aria-current="page"`.
- Put the account menu last in the sidebar, as the case 'Account menu' says.
- Give the page's `TitleBar` the page's own name as the level 1 heading, and give `AppShell` the short place name as `title`. A phone then never shows the same words twice.
- Name the hide Button 'Hide Sidebar', an `IconButton` at the top of the sidebar. When the sidebar is hidden, show 'Show Sidebar' in the page's title bar. Pass `sidebarHidden` to `AppShell`.
- Add Cmd+B, or Ctrl+B, with `useHotkey('b', …)`. It does nothing while the person types in a field, where the keys can mean bold.
- Close the phone menu in the `onClick` of an item in a Popover, such as Settings in the account menu. A choice in a Popover does not close the Drawer by itself.
- Keep the state of a Modal that the sidebar opens, such as the 'Log Out' confirm, inside the sidebar. It is mounted once, in the column or in the Drawer.
- Use `TabsContainer fill` with a `Tab` for each place, each with an `href` and the app's `router`, when there are four places or fewer. Name each with one short word.
- Put the name of the app at the start of the top bar and the account menu at the end.

## Don't

- Do not use tabs for more than four places, or for places the person makes.
- Do not show the sidebar beside the page on a phone.
- Do not hide the sidebar with the shortcut alone. Give a person a visible 'Hide Sidebar' Button as well.
- Do not give the page the same title as the place on a phone, where the top bar already names the place.
- Do not mount the sidebar twice, once for the column and once for the menu.

## Option: Sidebar in groups

Use when: There are more than four places, or the person makes some of them, such as projects or channels.

Uses: `AppShell`, `Button`, `Center`, `Cluster`, `Heading`, `IconButton`, `Line`, `Menu`, `MenuItem`, `Modal`, `Navigation`, `NavigationGroup`, `Paragraph`, `Popover`, `Stack`, `Surface`, `TitleBar`, `Tooltip`, `UserImage`, `useHotkey`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import AppShell from 'oneslash-design-system/components/appShell';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Navigation, { NavigationGroup } from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import UserImage from 'oneslash-design-system/components/userImage';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import Line from 'oneslash-design-system/components/line';
import useHotkey from 'oneslash-design-system/components/useHotkey';
import Surface from 'oneslash-design-system/components/surface';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Place = { id: string; label: string; icon: string; group: string; page: string; text: string };

// The places. The top bar on a phone names the place; the page's own title is the level 1 heading, so a phone never shows the same words twice.
const places: Place[] = [
  { id: 'inbox', label: 'Inbox', icon: 'Inbox', group: 'Mail', page: 'Unread messages', text: 'Ben Carter shared the launch plan. Omar Reyes asked for the new screens by Friday.' },
  { id: 'sent', label: 'Sent', icon: 'Send', group: 'Mail', page: 'Sent this week', text: 'You sent 4 messages this week.' },
  { id: 'website', label: 'Website', icon: 'Globe', group: 'Projects', page: 'Home page redesign', text: '12 tasks are open. The next review is on Thursday.' },
  { id: 'mobile', label: 'Mobile App', icon: 'Smartphone', group: 'Projects', page: 'Version 2 release', text: '5 tasks are open. Dana Lee owns the release.' },
];

const groups = ['Mail', 'Projects'];

// A real app reads this from the session.
const me = 'Dana Lee';

export default function AppShellSidebar() {
  const [placeId, setPlaceId] = useState('inbox');
  // Below md the sidebar is a Drawer; this says whether it is open.
  const [navOpen, setNavOpen] = useState(false);
  // From md up the person can hide the column for room. The phone menu still has it.
  const [hidden, setHidden] = useState(false);
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const accountButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const hideButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const showButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Cmd+B, or Ctrl+B. It does nothing while the person types in a field.
  useHotkey('b', () => setHidden((h) => !h));

  const place = places.find((p) => p.id === placeId) ?? places[0];

  // The button is the way in for a person who does not know the shortcut. Focus goes to its twin, which the next render shows.
  function toggleHidden(next: boolean) {
    setHidden(next);
    setNavOpen(false);
    focusNext.current = () => (next ? showButton : hideButton).current?.focus();
  }

  // Cancel, Escape and a click outside. 'Cancel' puts focus back on the account Button, inside the Drawer on a phone.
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

  // The sidebar is mounted once: in the column from md up, in the Drawer below it. Its Modal lives inside it.
  const sidebar = (
    <Navigation aria-label="Main">
      <Cluster justify="between">
        <Paragraph size="body1" measure="none">Acme</Paragraph>
        <Tooltip title="Hide Sidebar">
          <IconButton ref={hideButton} color="iconOnly" state="enabled" size="medium" iconName="PanelLeftClose" ariaLabel="Hide Sidebar" onClick={() => toggleHidden(true)} />
        </Tooltip>
      </Cluster>
      {groups.map((group) => (
        <NavigationGroup key={group} label={group}>
          {places.filter((p) => p.group === group).map((p) => (
            <MenuItem
              key={p.id}
              size="small"
              label={p.label}
              iconName={p.icon}
              href={`/${p.id}`}
              isSelected={p.id === place.id}
              aria-current={p.id === place.id ? 'page' : undefined}
              onClick={(event: { preventDefault: () => void }) => {
                // A real app lets the link go to its page. The example keeps the choice in state.
                event.preventDefault();
                setPlaceId(p.id);
              }}
            />
          ))}
        </NavigationGroup>
      ))}
      <Line />
      {/* The account menu is last. */}
      <Cluster>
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
      <Popover open={accountOpen} anchorEl={accountAnchor} onClose={() => setAccountOpen(false)} returnFocus>
        <Menu navigable aria-label="Account" width={200}>
          {/* A choice in a Popover does not close the phone menu: close it here. */}
          <MenuItem size="small" iconName="Settings" label="Settings" onClick={() => { setAccountOpen(false); setNavOpen(false); }} />
          <Line />
          <MenuItem size="small" iconName="LogOut" label="Log Out" onClick={() => { setAccountOpen(false); setConfirming(true); }} />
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
    </Navigation>
  );

  const newMessage = <Button size="medium" type="primary" state="enabled" label="New Message" decoIcon="Plus" />;

  return (
    <AppShell title={place.label} navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar} sidebarHidden={hidden}>
      <Surface padding="small">
        <Stack gap="large">
          <TitleBar
            title={place.page}
            actions={
              <>
                {hidden && (
                  <Tooltip title="Show Sidebar">
                    <IconButton ref={showButton} color="iconOnly" state="enabled" size="medium" iconName="PanelLeftOpen" ariaLabel="Show Sidebar" onClick={() => toggleHidden(false)} />
                  </Tooltip>
                )}
                {newMessage}
              </>
            }
            phoneActions={newMessage}
          />
          <Paragraph tone="secondary" measure="none">{place.text}</Paragraph>
        </Stack>
      </Surface>
    </AppShell>
  );
}
```

## Option: Tabs across the top

Use when: There are four places or fewer, all fixed, each with a short name that fits on a phone.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Line`, `Menu`, `MenuItem`, `Modal`, `PageShell`, `Paragraph`, `Popover`, `Stack`, `Tab`, `TabsContainer`, `TitleBar`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from 'oneslash-design-system/components/titleBar';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import UserImage from 'oneslash-design-system/components/userImage';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import PageShell from 'oneslash-design-system/components/pageShell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
        <TabsContainer fill>
          {places.map((p) => (
            <Tab key={p.id} label={p.label} href={`/${p.id}`} router={router} isSelected={p.id === place.id} onClickTab={() => setPlaceId(p.id)} />
          ))}
        </TabsContainer>
        <TitleBar title={place.page} actions={<Button size="medium" type="primary" state="enabled" label="New Message" decoIcon="Plus" />} />
        <Paragraph tone="secondary" measure="none">{place.text}</Paragraph>
      </Stack>
      <Popover open={accountOpen} anchorEl={accountAnchor} onClose={() => setAccountOpen(false)} returnFocus>
        <Menu navigable aria-label="Account" width={200}>
          <MenuItem size="small" iconName="Settings" label="Settings" onClick={() => setAccountOpen(false)} />
          <Line />
          <MenuItem size="small" iconName="LogOut" label="Log Out" onClick={() => { setAccountOpen(false); setConfirming(true); }} />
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
```

## Native

On macOS and iPad use a `NavigationSplitView` with a sidebar `List` in `Section`s. The system adds the hide button and its shortcut. On iPhone use a `TabView` for five places or fewer. On Android use a navigation drawer.
