'use client';
import { useState } from 'react';
import { Globe, House, Settings, Smartphone, type LucideIcon } from 'lucide-react';
import AppShell from '../../components/appShell';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import Surface from '../../components/surface';
import LoadingScreen from '../../components/loadingScreen';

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
