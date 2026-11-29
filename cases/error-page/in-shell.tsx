'use client';
import { useState } from 'react';
import AppShell from '../../components/appShell';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { Cluster, Stack } from '../../components/layout';

// A real app passes the reset() its framework gives the error page, such as Next's error.tsx.
const reset = () => console.info('Render the page again');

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

export default function ErrorPageInShell() {
  // Below md the sidebar is a Drawer; this says whether it is open.
  const [navOpen, setNavOpen] = useState(false);
  return (
    <AppShell title="Projects" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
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
