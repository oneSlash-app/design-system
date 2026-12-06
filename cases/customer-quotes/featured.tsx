'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Quote from '../../components/quote';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import { PageSection } from '../../components/layout';

export default function CustomerQuotesFeatured() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="customers" name="What customers say">
          {/* One large quote, with the person under it. It is not a picture and it does not move. A real page passes the person's picture as `picture`. */}
          <Quote
            size="large"
            words="We stopped holding a status meeting. Everyone reads the channel on Monday and knows where each task stands."
            name="Mia Park"
            detail="Head of Support, Harbor Studio"
          />
          {/* A link that teaches, not a Button: the page keeps its one main action. */}
          <Paragraph size="body2" measure="none">
            <Link href="#harbor-studio" size="body2">Read the Harbor Studio story</Link>
          </Paragraph>
        </SectionIntro>
      </PageSection>
    </PageShell>
  );
}
