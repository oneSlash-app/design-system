'use client';
import SiteHeader from '../../components/siteHeader';
import PageShell from '../../components/pageShell';
import Button from '../../components/button';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';

const links = [
  { label: 'Features', href: '#features', current: true },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '#docs' },
];

export default function MobileMenuLinks() {
  return (
    <>
      {/* Below md the Menu IconButton opens a Drawer: the links first, then 'Log In'. Choosing one closes it. 'Sign Up' stays in the bar. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        actions={<Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="mobile-menu-links-main"
      />
      <PageShell id="mobile-menu-links-main" tabIndex={-1}>
        <Stack gap="large">
          <Heading level={1} size="h5">Features</Heading>
          <Paragraph tone="secondary" measure="none">On a phone, open Menu to reach every page. It closes when you choose one.</Paragraph>
        </Stack>
      </PageShell>
    </>
  );
}
