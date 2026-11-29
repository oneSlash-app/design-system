'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import SectionIntro from '../../components/sectionIntro';
import NumberedRow from '../../components/numberedRow';
import Figure from '../../components/figure';
import Image from '../../components/image';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Link from '../../components/link';
import LinkCard from '../../components/linkCard';
import { PageSection, Stack } from '../../components/layout';

// A stand-in for the hero picture. A real page passes its own.
const hero =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1280 720'%3E%3Crect width='1280' height='720' fill='%23eef2f6'/%3E%3Crect x='120' y='120' width='460' height='480' rx='24' fill='%23ffffff'/%3E%3Crect x='680' y='120' width='480' height='220' rx='24' fill='%23dfe7ef'/%3E%3Crect x='680' y='380' width='480' height='220' rx='24' fill='%232f6b4f'/%3E%3Crect x='160' y='170' width='240' height='20' rx='10' fill='%23aab8c6'/%3E%3Crect x='160' y='220' width='360' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='160' y='260' width='320' height='16' rx='8' fill='%23c2cfdb'/%3E%3C/svg%3E";

export default function LongFormPageArticle() {
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader
          level={1}
          title="Why we keep decisions in threads"
          lede="A decision made in a meeting is gone by Friday. We moved ours into the thread where the work happens, and this is what changed."
          facts={[
            { label: 'Published', value: 'Nov 12, 2026' },
            { label: 'Reading time', value: '6 minutes' },
            { label: 'Author', value: 'Dana Lee' },
          ]}
        />
        <Figure crop={16 / 9} caption="The thread for one decision, with the notes that led to it.">
          <Image src={hero} alt="A thread on the left and a note on the right, with the decision marked in green" width={1280} height={720} />
        </Figure>
        <PageSection>
          <SectionIntro id="long-form-page-problem" name="The problem" statement="People remembered the decision. They did not remember why.">
            <Paragraph>Every month someone asked why a screen worked the way it did. The answer was in a call that nobody wrote down.</Paragraph>
            <Paragraph>So the team spent the first ten minutes of each review arguing about a choice that was already made.</Paragraph>
          </SectionIntro>
        </PageSection>
        <PageSection>
          <SectionIntro id="long-form-page-decisions" name="What we decided" />
          <Stack gap="xlarge">
            <NumberedRow index={0} title="A decision lives in the thread it came from.">
              <Paragraph>Anyone who opens the work sees the choice and the messages around it, so nobody has to ask.</Paragraph>
            </NumberedRow>
            <NumberedRow index={1} title="Each decision has one owner.">
              <Paragraph>The owner writes it in a sentence and says what would change it. Ben Carter reviews it the same day.</Paragraph>
            </NumberedRow>
            <NumberedRow index={2} title="A decision can be reopened, with a reason." proof="The thread keeps both versions and the reason for the change.">
              <Paragraph>Nothing is final for good. A new fact is a reason to look again, and the thread keeps both versions.</Paragraph>
            </NumberedRow>
          </Stack>
        </PageSection>
        <PageSection>
          <SectionIntro id="long-form-page-reading" name="Further reading" />
          <List
            size="body1"
            items={[
              <Link key="a" href="#how-channels-work">How channels work</Link>,
              <Link key="b" href="#writing-a-decision">Writing a decision in one sentence</Link>,
              <Link key="c" href="#reopening-a-decision">Reopening a decision</Link>,
            ]}
          />
        </PageSection>
        {/* A reading page ends by pointing to the next page to read. */}
        <LinkCard href="#task-threads" title="How task threads work" caption="Next: Task threads" />
      </Stack>
    </PageShell>
  );
}
