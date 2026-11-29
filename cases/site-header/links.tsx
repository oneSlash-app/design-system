'use client';
import SiteHeader from '../../components/siteHeader';
import PageShell from '../../components/pageShell';
import Button from '../../components/button';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';

const links = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing', current: true },
  { label: 'Changelog', href: '#changelog' },
  { label: 'Docs', href: '#docs' },
];

export default function SiteHeaderLinks() {
  return (
    <>
      {/* From md the links are a row in the bar. Below md they and 'Log In' are in the Menu; Sign Up stays beside it. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        actions={<Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="site-header-main"
      />
      {/* The skip link goes here: the id matches mainId, and tabIndex -1 lets focus move in. */}
      <PageShell id="site-header-main" tabIndex={-1}>
        <Stack gap="large">
          <Heading level={1} size="h5">Pricing</Heading>
          <Paragraph tone="secondary" measure="none">Acme is free for up to three people. Add more people when your team grows.</Paragraph>
        </Stack>
      </PageShell>
    </>
  );
}
