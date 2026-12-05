'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import UserImage from '../../components/userImage';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import { Cluster, PageSection, Stack } from '../../components/layout';

export default function CustomerQuotesFeatured() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        {/* The quote is the section's statement: text set large, in quotation marks. It is not a picture and it does not move. */}
        <SectionIntro
          id="customers"
          name="What customers say"
          statement="“We stopped holding a status meeting. Everyone reads the channel on Monday and knows where each task stands.”"
        >
          <Stack gap="large">
            {/* The name is beside the avatar in text, so the avatar is decorative. A real page passes the person's picture as `userImgUrl`. */}
            <Cluster gap="medium">
              <UserImage decorative userHandle="Mia Park" size={40} />
              <Stack gap="small">
                <Paragraph measure="none">Mia Park</Paragraph>
                <Paragraph tone="secondary" size="body2" measure="none">Head of Support, Harbor Studio</Paragraph>
              </Stack>
            </Cluster>
            {/* A link that teaches, not a Button: the page keeps its one main action. */}
            <Paragraph size="body2" measure="none">
              <Link href="#harbor-studio" size="body2">Read the Harbor Studio story</Link>
            </Paragraph>
          </Stack>
        </SectionIntro>
      </PageSection>
    </PageShell>
  );
}
