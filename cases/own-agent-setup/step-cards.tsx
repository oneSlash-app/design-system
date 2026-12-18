'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import CopyField from '../../components/copyField';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import { PageSection } from '../../components/layout';

export default function OwnAgentSetupStepCards() {
  return (
    <PageShell>
      {/* A second action of the page: no primary Button here. The page's main action stays 'Sign Up'. */}
      <PageSection gap="xlarge">
        <SectionIntro id="own-agent-setup-step-cards-intro" name="For your agent" statement="Your own agent can search and read your Acme workspace." />
        {/* The address to copy sits over the steps, so the first step can point to it. It is not a secret, so it is never shortened by hand. */}
        <CopyField id="own-agent-setup-step-cards-field" label="Server address" value="https://acme.example/mcp" mono />
        {/* Three numbered steps, side by side from lg and stacked on a phone. A card holds words only, and none is a link. */}
        <CardGrid columns={3}>
          <Card number={1} title="Copy the address" body="Copy the server address above. Anyone may see it." />
          <Card number={2} title="Add it to your agent" body="Open the settings of your agent, choose Add server and paste the address." />
          <Card number={3} title="Log in to Acme" body="Your agent asks you to log in when it connects. Choose Allow." />
        </CardGrid>
        {/* A link to a page of this site, in the same tab. */}
        <Paragraph measure="none">
          <Link href="/docs/agents">Setup Guide</Link>
        </Paragraph>
      </PageSection>
    </PageShell>
  );
}
