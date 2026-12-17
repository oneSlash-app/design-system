'use client';
import PageShell from '../../components/pageShell';
import SiteSection from '../../components/siteSection';
import SectionIntro from '../../components/sectionIntro';
import LinkRows from '../../components/linkRows';
import Paragraph from '../../components/paragraph';
import { Grid, Stack } from '../../components/layout';

export default function SectionStatementBeside() {
  return (
    <PageShell wide>
      {/* The name stays in view from md while the words beside it scroll. On a phone it stacks. */}
      <SiteSection>
        <SectionIntro
          layout="beside"
          name="About Acme"
          statement="Dana Lee started Acme to keep a team's work and choices together."
        >
          <Stack gap="xxlarge">
            <Grid columns={2} gap="xlarge">
              <Paragraph tone="secondary" measure="none">
                Acme began in 2020 as a shared notebook for a team of four. People kept asking for the same thing: one place where the plan, the notes and the choices lived together.
              </Paragraph>
              <Paragraph tone="secondary" measure="none">
                Today teams of every size use Acme. The agent reads what the team has written and answers from it, and it says where each answer came from.
              </Paragraph>
            </Grid>
            <LinkRows
              aria-label="More about Acme"
              items={[
                { label: 'How the agent works', href: '#agent' },
                { label: 'Pricing', href: '#pricing' },
                { label: 'Read the changelog', href: '#changelog' },
              ]}
            />
          </Stack>
        </SectionIntro>
      </SiteSection>
    </PageShell>
  );
}
