'use client';
import SiteFooter from '../../components/siteFooter';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';

const links = [
  { label: 'Pricing', href: '#pricing' },
  { label: 'Changelog', href: '#changelog' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'GitHub', href: 'https://github.com/acme/acme', external: true },
];

export default function SiteFooterSimple() {
  return (
    <>
      {/* A real page puts its content in PageShell, then SiteFooter. Center keeps the footer in view here. */}
      <Center width="page">
        <Stack gap="large">
          <Heading level={1} size="h5">Changelog</Heading>
          <Paragraph tone="secondary" measure="none">Version 2.4 adds shared folders. Ben Carter wrote the notes.</Paragraph>
        </Stack>
      </Center>
      {/* A few links in one row that wraps, then the legal line last. */}
      <SiteFooter
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        legal="© 2026 Acme. Released under the MIT License."
      />
    </>
  );
}
