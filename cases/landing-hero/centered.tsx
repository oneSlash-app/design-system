'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Button from '../../components/button';
import Paragraph from '../../components/paragraph';
import { Cluster, Stack } from '../../components/layout';

export default function LandingHeroCentered() {
  return (
    <PageShell>
      <Stack gap="xxlarge">
        {/* The only h1 on the page: level 1 is the default. */}
        <PageHeader
          level={1}
          eyebrow="Team workspace with an AI agent"
          title="A shared workspace for your team and its agent"
          lede="Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer."
        />
        {/* The rule's one main action first, then one secondary. They wrap on a phone. */}
        <Stack gap="medium">
          <Cluster>
            <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
            <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">Start on Free with 3 members. No card needed.</Paragraph>
        </Stack>
      </Stack>
    </PageShell>
  );
}
