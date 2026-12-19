'use client';
import SiteFooter from '../../components/siteFooter';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import { Center, Stack } from '../../components/layout';
const columns = [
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
            { label: 'Newsletter', href: '#newsletter' },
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
export default function SiteFooterBrandBeside() {
    return (<>
      {/* A real page puts its content in PageShell, then SiteFooter. Center keeps the footer in view here. */}
      <Center width="page">
        <Stack gap="large">
          <Heading level={1} size="h5">About Acme</Heading>
          <Paragraph tone="secondary" measure="none">Acme helps small teams share files and decide together.</Paragraph>
        </Stack>
      </Center>
      {/* From md the brand, the badge and the legal line stand in a column beside the link columns. */}
      <SiteFooter brand={{ href: '#top', name: 'Acme' }} badge={<Tag variant="dot" size="small" color="success" label="All systems normal"/>} columns={columns} legal="© 2026 Acme. All rights reserved." brandBeside/>
    </>);
}
