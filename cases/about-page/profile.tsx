'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import SectionIntro from '../../components/sectionIntro';
import NumberedRow from '../../components/numberedRow';
import Figure from '../../components/figure';
import Image from '../../components/image';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import List from '../../components/list';
import Link from '../../components/link';
import LinkCard from '../../components/linkCard';
import { Cluster, PageSection, Stack } from '../../components/layout';

// A stand-in for the portrait. A real page passes its own picture.
const portrait =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Crect width='1200' height='800' fill='%23eef2f6'/%3E%3Ccircle cx='600' cy='330' r='110' fill='%23c2cfdb'/%3E%3Cpath d='M380 700c0-130 100-220 220-220s220 90 220 220z' fill='%23aab8c6'/%3E%3C/svg%3E";

const skills = ['Figma', 'Prototyping', 'Design systems', 'Accessibility', 'Content design', 'Information architecture', 'React'];

export default function AboutPageProfile() {
  return (
    <PageShell>
      <Stack gap="giant">
        <PageSection>
          <PageHeader
            level={1}
            eyebrow="About"
            title="Dana Lee"
            lede="Designer at Acme, working on how people and AI agents share a workspace."
            facts={[
              { label: 'Role', value: 'Designer' },
              { label: 'Company', value: 'Acme' },
              { label: 'Based', value: 'Denver' },
              { label: 'Experience', value: '9 years' },
            ]}
          />
          {/* A placeholder, never a photo in the design system. A real page gives the picture a caption. */}
          <Figure crop={3 / 2} caption="Dana at the Acme studio.">
            <Image src={portrait} alt="A portrait of Dana Lee" width={1200} height={800} />
          </Figure>
        </PageSection>
        <PageSection>
          <SectionIntro id="about-page-work" name="Work" statement="I design the parts of a product that people have to trust." />
          <Stack gap="xlarge">
            <NumberedRow index={0} title="Designer, Acme, 2023 to now">
              <Paragraph tone="secondary" measure="none">I lead the design of threads and tasks, and of how an agent asks before it acts.</Paragraph>
            </NumberedRow>
            <NumberedRow index={1} title="Product designer, Lantern Studio, 2019 to 2023">
              <Paragraph tone="secondary" measure="none">I built a design system for six teams and wrote the rules for forms and errors.</Paragraph>
            </NumberedRow>
            <NumberedRow index={2} title="Interface designer, Pine Street Labs, 2017 to 2019">
              <Paragraph tone="secondary" measure="none">I designed tools for field crews that worked with a poor connection.</Paragraph>
            </NumberedRow>
          </Stack>
        </PageSection>
        <PageSection>
          <SectionIntro id="about-page-skills" name="Tools and skills" />
          <Cluster>
            {skills.map((skill) => (
              <Tag key={skill} variant="contained" size="medium" state="enabled" label={skill} />
            ))}
          </Cluster>
        </PageSection>
        <PageSection>
          <SectionIntro id="about-page-reading" name="Further reading" />
          <List
            size="body1"
            items={[
              <Link key="a" href="#how-we-write-errors">How we write error messages</Link>,
              <Link key="b" href="#a-design-system-for-six-teams">A design system for six teams</Link>,
              <Link key="c" href="#designing-for-a-poor-connection">Designing for a poor connection</Link>,
            ]}
          />
        </PageSection>
        {/* The page ends by pointing to one next step. */}
        <LinkCard href="#contact" title="Get in touch" caption="Next: Contact" />
      </Stack>
    </PageShell>
  );
}
