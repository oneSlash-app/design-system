'use client';
import { useState } from 'react';
import AppShell from '../../components/appShell';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import Surface from '../../components/surface';
import LoadingScreen from '../../components/loadingScreen';
// The places, and the projects the person made. The page that failed or loads is the current one.
var places = [
    { label: 'Home', icon: 'House', href: '/' },
    { label: 'Settings', icon: 'Settings', href: '/settings' },
];
var projects = [
    { label: 'Website', icon: 'Globe', href: '/projects/website' },
    { label: 'Mobile App', icon: 'Smartphone', href: '/projects/mobile-app' },
];
var current = '/projects/website';
var row = function (p) { return (<MenuItem key={p.href} size="small" label={p.label} iconName={p.icon} href={p.href} isSelected={p.href === current} aria-current={p.href === current ? 'page' : undefined} 
// A real app lets the link go to its page.
onClick={function (event) { return event.preventDefault(); }}/>); };
var sidebar = (<Navigation aria-label="Main">
    <Paragraph size="body1" measure="none">Acme</Paragraph>
    {places.map(row)}
    <NavigationGroup label="Projects">{projects.map(row)}</NavigationGroup>
  </Navigation>);
export default function RouteLoadingRegion() {
    // Below md the sidebar is a Drawer; this says whether it is open.
    var _a = useState(false), navOpen = _a[0], setNavOpen = _a[1];
    return (<AppShell title="Website" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Surface minHeight="tall" align="center">
        <LoadingScreen />
      </Surface>
    </AppShell>);
}
