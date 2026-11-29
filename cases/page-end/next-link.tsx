'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Paragraph from '../../components/paragraph';
import LinkCard from '../../components/linkCard';
import { Stack } from '../../components/layout';

export default function PageEndNextLink() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="xxlarge">
          <PageHeader level={1} title="How channels work" lede="A channel is a place for one subject. Everyone in it sees every message." />
          <Paragraph tone="secondary">Make a channel for each team or project. Pin the messages people need to find again. Turn a message into a task when it needs an owner.</Paragraph>
        </Stack>
        {/* A reading page ends by pointing to the next page to read, and not to a sign-up. */}
        <LinkCard href="#task-threads" title="How task threads work" caption="Next: Task threads" />
      </Stack>
    </PageShell>
  );
}
