'use client';
import { useState } from 'react';
import { Globe, House, Settings, Smartphone, type LucideIcon } from 'lucide-react';
import AppShell from '../../components/appShell';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { Cluster, Stack } from '../../components/layout';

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
