'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Paragraph from '../../components/paragraph';
import LinkCard from '../../components/linkCard';
import { Grid, Stack } from '../../components/layout';

export default function PageEndNewerOlder() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="xxlarge">
          <PageHeader level={1} title="Take your notes with you" lede="Export a note or a whole workspace as PDF." />
          <Paragraph tone="secondary">Open a note and choose Export. To take everything, open the workspace settings and export it all at once. The files keep the names of the notes, so you can find one later.</Paragraph>
        </Stack>
        {/* The posts on each side of this one by date, the newer one first. The newest post has only an older card and the oldest only a newer one. */}
        <Grid columns={2}>
          <LinkCard href="#agent-sources" title="Why the agent names its sources" caption="Newer" />
          <LinkCard href="#members" title="Inviting people to a workspace" caption="Older" />
        </Grid>
      </Stack>
    </PageShell>
  );
}
