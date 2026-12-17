'use client';
import PageShell from '../../components/pageShell';
import SiteSection from '../../components/siteSection';
import SectionIntro from '../../components/sectionIntro';

export default function SectionStatementCentered() {
  return (
    <PageShell>
      {/* A short opener over a group of cards. The quiet line is the second half of the thought. */}
      <SiteSection>
        <SectionIntro
          layout="centered"
          nameStyle="pill"
          name="Features"
          statement="Everything your team needs to decide together."
          quiet="Nothing it does not."
        />
      </SiteSection>
    </PageShell>
  );
}
