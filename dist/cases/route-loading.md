# Page loading

A page or a pane is loading, and there is nothing to show yet.

For: a marketing site, an app

## Do

- Show the shell as soon as it can, and the spinner only where content is loading.
- Center the spinner in the space that is loading.
- Replace the spinner with the content as soon as it loads.
- Name the step in `LoadingScreen`'s `label` when a named step can take longer than about a second, as in 'Login check loading'.
- Use the same screen as the spinner in 'Login check loading' when nothing can show yet: `LoadingScreen` alone in `Center` with `fill`.

## Don't

- Do not write a line that names no step, such as 'Loading…'.
- Do not cover the navigation with a spinner when only one pane is loading.
- Do not show the empty text while the list is still loading.

## Option: Full screen

Use when: Nothing can show yet, not even the navigation.

Uses: `Center`, `LoadingScreen`

```tsx
'use client';
import LoadingScreen from 'oneslash-design-system/components/loadingScreen';
import { Center } from 'oneslash-design-system/components/layout';

export default function RouteLoadingFullScreen() {
  return (
    <Center fill>
      <LoadingScreen />
    </Center>
  );
}
```

## Option: In one pane

Use when: The shell shows and one pane loads.

Uses: `AppShell`, `LoadingScreen`, `MenuItem`, `Navigation`, `NavigationGroup`, `Paragraph`, `Surface`

```tsx
'use client';
import { useState } from 'react';
import { Globe, House, Settings, Smartphone, type LucideIcon } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import Navigation, { NavigationGroup } from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Surface from 'oneslash-design-system/components/surface';
import LoadingScreen from 'oneslash-design-system/components/loadingScreen';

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

export default function RouteLoadingRegion() {
  // Below md the sidebar is a Drawer; this says whether it is open.
  const [navOpen, setNavOpen] = useState(false);
  return (
    <AppShell title="Website" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Surface minHeight="tall" align="center">
        <LoadingScreen />
      </Surface>
    </AppShell>
  );
}
```

## Native

On Apple use `ProgressView()` with no label, centered in the pane.
