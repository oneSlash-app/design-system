'use client';
import { useState } from 'react';
import AppShell from '../../components/appShell';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import Surface from '../../components/surface';
import LoadingScreen from '../../components/loadingScreen';

// The places. The page that failed or loads is the current one.
const places = [
  { label: 'Home', icon: 'House', href: '/' },
  { label: 'Projects', icon: 'FolderOpen', href: '/projects' },
  { label: 'Settings', icon: 'Settings', href: '/settings' },
];

const sidebar = (
  <Navigation aria-label="Main">
    <Paragraph size="body1" measure="none">Acme</Paragraph>
    {places.map((p) => (
      <MenuItem
        key={p.href}
        size="small"
        label={p.label}
        iconName={p.icon}
        href={p.href}
        isSelected={p.href === '/projects'}
        aria-current={p.href === '/projects' ? 'page' : undefined}
        // A real app lets the link go to its page.
        onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
      />
    ))}
  </Navigation>
);

export default function RouteLoadingRegion() {
  // Below md the sidebar is a Drawer; this says whether it is open.
  const [navOpen, setNavOpen] = useState(false);
  return (
    <AppShell title="Projects" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Surface minHeight="tall" align="center">
        <LoadingScreen />
      </Surface>
    </AppShell>
  );
}
