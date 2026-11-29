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
          title="Your team and its agent, in one place"
          lede="Talk in channels, follow each task in its own thread, and let the agent answer from what your team already decided."
        />
        {/* The rule's one main action first, then one secondary. They wrap on a phone. */}
        <Stack gap="medium">
          <Cluster>
            <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
            <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">Free for up to 3 members.</Paragraph>
        </Stack>
      </Stack>
    </PageShell>
  );
}
