'use client';
import Button from '../../components/button';
import PageShell from '../../components/pageShell';
import Paragraph from '../../components/paragraph';
import TitleBar from '../../components/titleBar';
import { Cluster, Stack } from '../../components/layout';

// Each project is a page with its own address. This is the third of four.
export default function StepBetweenRecordsLinks() {
  return (
    <PageShell>
      <Stack gap="xlarge">
        <Stack gap="small">
          <TitleBar level={1} title="Field Notes" />
          <Paragraph tone="secondary">A notebook that works offline</Paragraph>
          <Paragraph>
            Notes save to the phone first. When the signal comes back they join the rest of the team, and nobody has to press anything.
          </Paragraph>
        </Stack>
        {/* Links, so they can be opened in a new tab. Each says where it goes. */}
        <Cluster justify="between">
          <Button size="medium" type="secondary" state="enabled" label="Previous: Front Desk" href="#front-desk" />
          <Button size="medium" type="secondary" state="enabled" label="Next: Night Shift" href="#night-shift" />
        </Cluster>
      </Stack>
    </PageShell>
  );
}
