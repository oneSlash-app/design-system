'use client';
import { useState } from 'react';
import AppShell from '../../components/appShell';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import Surface from '../../components/surface';
import LoadingScreen from '../../components/loadingScreen';
// The places. The page that failed or loads is the current one.
var places = [
    { label: 'Home', icon: 'House', href: '/' },
    { label: 'Projects', icon: 'FolderOpen', href: '/projects' },
    { label: 'Settings', icon: 'Settings', href: '/settings' },
];
var sidebar = (<Navigation aria-label="Main">
    <Paragraph size="body1" measure="none">Acme</Paragraph>
    {places.map(function (p) { return (<MenuItem key={p.href} size="small" label={p.label} iconName={p.icon} href={p.href} isSelected={p.href === '/projects'} aria-current={p.href === '/projects' ? 'page' : undefined} 
    // A real app lets the link go to its page.
    onClick={function (event) { return event.preventDefault(); }}/>); })}
  </Navigation>);
export default function RouteLoadingRegion() {
    // Below md the sidebar is a Drawer; this says whether it is open.
    var _a = useState(false), navOpen = _a[0], setNavOpen = _a[1];
    return (<AppShell title="Projects" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Surface minHeight="tall" align="center">
        <LoadingScreen />
      </Surface>
    </AppShell>);
}
