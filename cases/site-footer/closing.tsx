'use client';
import SiteFooter from '../../components/siteFooter';
import Closing from '../../components/closing';
import Button from '../../components/button';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';

const columns = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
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
    title: 'Legal',
    links: [
      { label: 'Terms', href: '#terms' },
      { label: 'Privacy', href: '#privacy' },
    ],
  },
];

export default function SiteFooterClosing() {
  return (
    <>
      {/* A real page puts its content in PageShell, then SiteFooter. Center keeps the footer in view here. */}
      <Center width="page">
        <Stack gap="large">
          <Heading level={1} size="h5">About Acme</Heading>
          <Paragraph tone="secondary" measure="none">Acme helps small teams share files and decide together.</Paragraph>
        </Stack>
      </Center>
      {/* The closing words come first, then the brand and links. The large logo ends the page. */}
      <SiteFooter
        closing={
          <Closing
            layout="centered"
            title="Bring your team and its agent together"
            lead="Start on Free with 3 members, and add people when you need them."
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
          />
        }
        brand={{ href: '#top', name: 'Acme' }}
        columns={columns}
        legal="© 2026 Acme. All rights reserved."
        linkMotion="roll"
        largeLogo
      />
    </>
  );
}
