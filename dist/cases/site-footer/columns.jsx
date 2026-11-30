'use client';
import SiteFooter from '../../components/siteFooter';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';
var columns = [
    {
        title: 'Product',
        links: [
            { label: 'Features', href: '#features' },
            { label: 'Pricing', href: '#pricing' },
            { label: 'Changelog', href: '#changelog' },
            { label: 'Docs', href: '#docs' },
        ],
    },
    {
        title: 'Company',
        links: [
            { label: 'About', href: '#about' },
            { label: 'Blog', href: '#blog' },
            { label: 'Contact', href: '#contact' },
        ],
    },
    {
        title: 'Follow',
        links: [
            { label: 'GitHub', href: 'https://github.com/acme/acme', external: true },
            // The page with the sign-up form of the case 'Newsletter sign-up'. The footer holds the link, not the form.
            { label: 'Newsletter', href: 'https://acme.example/newsletter', external: true },
        ],
    },
    {
        title: 'Legal',
        links: [
            { label: 'Terms', href: '#terms' },
            { label: 'Privacy', href: '#privacy' },
        ],
    },
];
export default function SiteFooterColumns() {
    return (<>
      {/* A real page puts its content in PageShell, then SiteFooter. Center keeps the footer in view here. */}
      <Center width="page">
        <Stack gap="large">
          <Heading level={1} size="h5">About Acme</Heading>
          <Paragraph tone="secondary" measure="none">Acme helps small teams share files and decide together.</Paragraph>
        </Stack>
      </Center>
      {/* Groups of links, two across on a phone and four across from md. The legal line is last. */}
      <SiteFooter brand={{ href: '#top', name: 'Acme' }} columns={columns} legal="© 2026 Acme. All rights reserved."/>
    </>);
}
