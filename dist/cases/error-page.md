# Error page

Something broke while showing a page, and the app cannot show it.

For: a marketing site, an app

## Do

- Name the page in a `Heading` with `level={1}`: 'Something went wrong'.
- Say in one plain sentence what happened and what the person can do.
- Offer 'Try Again' first and 'Go Home' second.
- Keep the navigation when only one route failed.

## Don't

- Do not show the error's own message, a stack trace or an error id.
- Do not show a line of text with no way out.
- Do not hide the navigation when only one route failed.

## Option: Full page

Use when: The app shell itself failed, so nothing else can show.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Paragraph`, `Stack`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app passes the reset() its framework gives the error page, such as Next's error.tsx.
const reset = () => console.info('Render the page again');

export default function ErrorPageFullPage() {
  return (
    <Center fill>
      <Stack gap="medium">
        <Heading level={1} size="h5">Something went wrong</Heading>
        <Paragraph tone="secondary" measure="none">Acme could not load. Try again, or go back to the home page.</Paragraph>
      </Stack>
      <Cluster>
        <Button size="medium" type="primary" state="enabled" label="Try Again" onClickButton={reset} />
        <Button size="medium" type="secondary" state="enabled" label="Go Home" href="/" />
      </Cluster>
    </Center>
  );
}
```

## Option: Inside the shell

Use when: One route failed and the navigation still works.

Uses: `AppShell`, `Button`, `Cluster`, `Heading`, `MenuItem`, `Navigation`, `NavigationGroup`, `Paragraph`, `Stack`, `Surface`

```tsx
'use client';
import { useState } from 'react';
import { Globe, House, Settings, Smartphone, type LucideIcon } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import Navigation, { NavigationGroup } from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app passes the reset() its framework gives the error page, such as Next's error.tsx.
const reset = () => console.info('Render the page again');

// The places, and the projects the person made. The page that failed or loads is the current one.
const places = [
  { label: 'Home', icon: House, href: '/' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];
const projects = [
  { label: 'Website', icon: Globe, href: '/projects/website' },
  { label: 'Mobile App', icon: Smartphone, href: '/projects/mobile-app' },
];
const current = '/projects/website';

const row = (p: { label: string; icon: LucideIcon; href: string }) => (
  <MenuItem
    key={p.href}
    size="small"
    label={p.label}
    icon={p.icon}
    href={p.href}
    isSelected={p.href === current}
    aria-current={p.href === current ? 'page' : undefined}
    // A real app lets the link go to its page.
    onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
  />
);

const sidebar = (
  <Navigation aria-label="Main">
    <Paragraph size="body1" measure="none">Acme</Paragraph>
    {places.map(row)}
    <NavigationGroup label="Projects">{projects.map(row)}</NavigationGroup>
  </Navigation>
);

export default function ErrorPageInShell() {
  // Below md the sidebar is a Drawer; this says whether it is open.
  const [navOpen, setNavOpen] = useState(false);
  return (
    <AppShell title="Website" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Surface minHeight="tall" align="center">
        <Stack gap="xlarge">
          <Stack gap="medium">
            <Heading level={1} size="h5">Something went wrong</Heading>
            <Paragraph tone="secondary" measure="none">This page could not load. Try again, or go back to the home page.</Paragraph>
          </Stack>
          <Cluster>
            <Button size="medium" type="primary" state="enabled" label="Try Again" onClickButton={reset} />
            <Button size="medium" type="secondary" state="enabled" label="Go Home" href="/" />
          </Cluster>
        </Stack>
      </Surface>
    </AppShell>
  );
}
```
