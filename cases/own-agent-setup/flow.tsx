'use client';
import PageShell from '../../components/pageShell';
import SiteSection from '../../components/siteSection';
import SectionIntro from '../../components/sectionIntro';
import CopyField from '../../components/copyField';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import { Stack } from '../../components/layout';

export default function OwnAgentSetupFlow() {
  return (
    <PageShell sections>
      {/* A second action of the page: no primary Button here. The page's main action stays 'Sign Up'.
          A SiteSection is as wide as the page, so a row of four boxes has room. */}
      <SiteSection>
        <Stack gap="xlarge">
          <SectionIntro id="own-agent-setup-flow-intro" name="For your agent" statement="Your agent reaches Acme through one address." />
          {/* Four boxes in the order a request takes. One row with arrows from lg, a column with arrows down on a phone.
              The arrows are hidden from a screen reader, which reads the boxes as a list in this order. */}
          <CardGrid arrangement="flow">
            <Card title="Your agent" body="The agent you already use, on your computer or in your editor." />
            <Card title="The address" body="Your agent sends each request to the server address below." />
            <Card title="Your Acme login" body="You log in to Acme once, when the agent connects, and choose Allow." />
            <Card title="Your workspace" body="The agent searches and reads it as you. It sees only what you can see." />
          </CardGrid>
          {/* The address is not a secret, so it is never shortened by hand. 'Copied' shows only once the clipboard took it. */}
          <CopyField id="own-agent-setup-flow-field" label="Server address" value="https://acme.example/mcp" mono />
          {/* A link to a page of this site, in the same tab. */}
          <Paragraph measure="none">
            <Link href="/docs/agents">Setup Guide</Link>
          </Paragraph>
        </Stack>
      </SiteSection>
    </PageShell>
  );
}
