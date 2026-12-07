'use client';
import SiteHeader from '../../components/siteHeader';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Paragraph from '../../components/paragraph';
import CopyField from '../../components/copyField';
import Link from '../../components/link';
import Button from '../../components/button';
import { PageSection } from '../../components/layout';

const links = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '#docs' },
];

export default function OwnAgentSetupOnASite() {
  return (
    <>
      {/* The page's one main action is 'Sign Up', the only primary Button, as the rule for a marketing page says. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="own-agent-setup-on-a-site-main"
      />
      <PageShell id="own-agent-setup-on-a-site-main" tabIndex={-1}>
        {/* The section for a visitor's own agent. It is a second action of the page: a field to copy and a link that teaches. */}
        <PageSection gap="xlarge">
          <SectionIntro id="own-agent-setup-on-a-site-intro" name="For your agent" statement="Your own agent can search and read your Acme workspace.">
            <Paragraph tone="secondary">Add this address to an agent you already use. It asks you to log in to Acme when it connects.</Paragraph>
          </SectionIntro>
          {/* The address is not a secret, so it is never shortened by hand. On a narrow phone the field may cut its end; 'Copy' takes all of it. 'Copied' shows only once the clipboard took it. */}
          <CopyField id="own-agent-setup-on-a-site-field" label="Server address" value="https://acme.example/mcp" mono />
          {/* A link to a page of this site, in the same tab. */}
          <Paragraph measure="none">
            <Link href="/docs/agents">Setup Guide</Link>
          </Paragraph>
        </PageSection>
      </PageShell>
    </>
  );
}
