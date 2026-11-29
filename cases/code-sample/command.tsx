'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Paragraph from '../../components/paragraph';
import CopyField from '../../components/copyField';
import { PageSection } from '../../components/layout';

export default function CodeSampleCommand() {
  return (
    <PageShell>
      <PageSection gap="xlarge">
        <SectionIntro id="code-sample-command-intro" name="Install" statement="Add the client to your project.">
          <Paragraph tone="secondary">Run this in the folder of your project.</Paragraph>
        </SectionIntro>
        {/* One line to paste. The field shows it whole, the Button copies it, and 'Copied' shows only once the clipboard took it. */}
        <CopyField id="code-sample-command" label="Install command" value="npm install @acme/sdk" mono />
      </PageSection>
    </PageShell>
  );
}
