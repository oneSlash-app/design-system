'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Breadcrumb from '../../components/breadcrumb';
import SectionIntro from '../../components/sectionIntro';
import Paragraph from '../../components/paragraph';
import { PageSection, Stack } from '../../components/layout';

// Each level is named by its page's title. The last is this page, so it is not a link.
const trail = [
  { label: 'Docs', href: '/docs' },
  { label: 'Components', href: '/docs/components' },
  { label: 'Code Block' },
];

export default function BreadcrumbTrail() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="large">
          <Breadcrumb items={trail} />
          <PageHeader level={1} title="Code Block" lede="Shows code in a mono face, with a Copy Button and an optional file name." />
        </Stack>
        <PageSection>
          <SectionIntro id="breadcrumb-use" name="When to use it">
            <Paragraph>Use it for a command or a file a person will copy. For a word of code inside a sentence, use inline code.</Paragraph>
          </SectionIntro>
        </PageSection>
      </Stack>
    </PageShell>
  );
}
