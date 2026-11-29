'use client';
import PageShell from '../../components/pageShell';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { Cluster, Stack } from '../../components/layout';

export default function PageEndCtaBand() {
  return (
    <PageShell>
      {/* The last block of the page: one statement, one line, and the same actions as the header and the hero. */}
      <Surface padding="xlarge">
        <Stack gap="xlarge">
          <Stack gap="medium">
            <Heading level={2} size="h4">Bring your team and its agent together</Heading>
            <Paragraph tone="secondary" measure="lede">Start with a workspace for up to 3 members, free. Add more people when you need them.</Paragraph>
          </Stack>
          <Cluster>
            <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
            <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
          </Cluster>
        </Stack>
      </Surface>
    </PageShell>
  );
}
