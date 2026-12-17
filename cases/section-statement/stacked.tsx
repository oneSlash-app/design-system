'use client';
import PageShell from '../../components/pageShell';
import SiteSection from '../../components/siteSection';
import SectionIntro from '../../components/sectionIntro';
import Paragraph from '../../components/paragraph';

export default function SectionStatementStacked() {
  return (
    <PageShell>
      {/* The name is the section's h2. The statement sits right under it. */}
      <SiteSection>
        <SectionIntro
          name="How Acme works"
          statement="Your team and its agent share one place to plan, write and decide."
        >
          <Paragraph tone="secondary" measure="lede">
            Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer.
          </Paragraph>
        </SectionIntro>
      </SiteSection>
    </PageShell>
  );
}
