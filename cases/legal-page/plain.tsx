'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Alert from '../../components/alert';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import { Stack } from '../../components/layout';

// Generic sample text for a made-up service. A real page uses text written for the company.
export default function LegalPagePlain() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Alert type="info" variant="inline" message="Sample text. This is not a real agreement." autoDismiss={false} />
        <PageHeader level={1} title="Privacy policy" facts={[{ label: 'Last updated', value: 'Nov 16, 2026' }]} />
        {/* Five short sections in one column, with no list beside them. The headings still have ids, so a section has an address.
            With no aside, PageShell gives them no scroll margin, so under a sticky header a link can land behind it. */}
        <Stack gap="xxlarge">
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-keep">1. What we keep</Heading>
            <Paragraph>This policy is between Acme and you. We keep what you give us and a little about how you use the service.</Paragraph>
            <List marker="dot" size="body1" items={['Your name and email address.', 'The notes and messages you write.', 'The pages you open, so we can fix what breaks.']} />
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-why">2. Why we keep it</Heading>
            <Paragraph>We use it to run Acme, to keep it safe and to tell you about changes that matter to you. We do not sell it.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-sharing">3. Who sees it</Heading>
            <Paragraph>The people you choose see your notes and messages. A few companies help us run the service, such as the one that stores files. They may use your data only for that work.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-time">4. How long we keep it</Heading>
            <Paragraph>We keep it while your account is open. When you delete your account, your content leaves our systems within 30 days.</Paragraph>
          </Stack>
          <Stack gap="large">
            <Heading level={2} size="h5" id="legal-page-contact">5. Contact</Heading>
            <Paragraph>Write to help@acme.example to see, fix or delete what we keep about you.</Paragraph>
          </Stack>
        </Stack>
      </Stack>
    </PageShell>
  );
}
