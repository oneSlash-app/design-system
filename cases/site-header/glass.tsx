'use client';
import SiteHeader from '../../components/siteHeader';
import SiteSection from '../../components/siteSection';
import PageShell from '../../components/pageShell';
import Button from '../../components/button';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Cluster, Stack } from '../../components/layout';

const links = [
  { label: 'Features', href: '#features', current: true },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Changelog', href: '#changelog' },
  { label: 'Docs', href: '#docs' },
];

export default function SiteHeaderGlass() {
  return (
    <>
      {/* The bar is the page color at 80%, with the page blurred behind it. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        surface="glass"
        actions={<Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="glass-main"
      />
      <PageShell id="glass-main" tabIndex={-1}>
        {/* The hero sits under the bar, so the bar has something to show over. */}
        <SiteSection glow="soft" aria-labelledby="glass-hero">
          <Stack gap="xlarge">
            <Heading level={1} size="h4" id="glass-hero">Share files and decide together</Heading>
            <Paragraph tone="secondary" measure="lede">Acme keeps your files, your notes and your team's choices in one place.</Paragraph>
            <Cluster>
              <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
              <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
            </Cluster>
          </Stack>
        </SiteSection>
        {/* More content, so the page scrolls under the bar. */}
        <SiteSection aria-labelledby="glass-more">
          <Stack gap="large">
            <Heading level={2} size="h5" id="glass-more">Everything in one place</Heading>
            <Paragraph tone="secondary" measure="none">Add a file and your team sees it at once. Leave a note on it. Mark the choice when you have made it.</Paragraph>
            <Paragraph tone="secondary" measure="none">Acme works on a phone, a tablet and a laptop. Your files are the same on all of them.</Paragraph>
            <Paragraph tone="secondary" measure="none">Start on Free with 3 members, and add people when you need them.</Paragraph>
          </Stack>
        </SiteSection>
      </PageShell>
    </>
  );
}
