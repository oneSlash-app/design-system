'use client';
import { ChevronLeft } from 'lucide-react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Button from '../../components/button';
import Paragraph from '../../components/paragraph';
import { Cluster, Stack } from '../../components/layout';

export default function BreadcrumbBackLink() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="large">
          {/* One level up: a link named for the index it goes to */}
          <Cluster>
            <Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Blog" href="/blog" />
          </Cluster>
          <PageHeader
            level={1}
            title="How task threads work"
            lede="One piece of work and all of its talk, in one thread."
            facts={[{ label: 'Published', value: 'Nov 12, 2026' }]}
          />
        </Stack>
        <Stack gap="large">
          <Paragraph>A task thread holds the messages, the files and the decisions for one piece of work. Anyone who opens the task sees all of it.</Paragraph>
          <Paragraph>When the work is done, the thread stays, so the reasons stay with it.</Paragraph>
        </Stack>
      </Stack>
    </PageShell>
  );
}
