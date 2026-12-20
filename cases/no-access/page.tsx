'use client';
import { useState } from 'react';
import { FileText, House, Lock, Settings } from 'lucide-react';
import AppShell from '../../components/appShell';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TitleBar from '../../components/titleBar';
import Surface from '../../components/surface';
import EmptyBox from '../../components/emptyBox';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { Stack } from '../../components/layout';

// The places a member can open. Billing is for admins, so it is not in the list:
// the person reached it by a link, and the page says why they cannot see it.
const places = [
  { label: 'Home', icon: House, href: '/' },
  { label: 'Invoices', icon: FileText, href: '/invoices' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];

const sidebar = (
  <Navigation aria-label="Main">
    <Paragraph size="body1" measure="none">Acme</Paragraph>
    {places.map((p) => (
      <MenuItem
        key={p.href}
        size="small"
        label={p.label}
        icon={p.icon}
        href={p.href}
        isSelected={false}
        // A real app lets the link go to its page.
        onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
      />
    ))}
  </Navigation>
);

export default function NoAccessPage() {
  // Below md the sidebar is a Drawer; this says whether it is open.
  const [navOpen, setNavOpen] = useState(false);
  return (
    <AppShell title="Billing" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Stack gap="large">
        {/* The page exists, so it keeps its name. It is not a 404. */}
        <TitleBar title="Billing" />
        <Surface minHeight="tall" align="center">
          <EmptyBox
            size="large"
            icon={Lock}
            text="You do not have access to Billing"
            secondText="Ask an admin: Dana Lee"
            action={<Button size="medium" type="secondary" state="enabled" label="Go Home" href="/" />}
          />
        </Surface>
      </Stack>
    </AppShell>
  );
}
