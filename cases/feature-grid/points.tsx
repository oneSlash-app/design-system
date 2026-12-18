'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import { PageSection } from '../../components/layout';

export default function FeatureGridPoints() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="why-acme" name="Why Acme" statement="Work gets lost between the talk and the task." />
        {/* Four across from lg, two on a tablet, one on a phone. The words sit at the foot of each card, so they line up across a row.
            The last card is the one accent card, and the only link: the whole card goes to the page that shows how it works. */}
        <CardGrid columns={4}>
          <Card number={1} wordsAt="foot" title="Talk is spread out" body="Decisions sit in chat, mail and docs, and no one finds them later." />
          <Card number={2} wordsAt="foot" title="Tasks lose their reason" body="A task says what to do, but not why it was asked." />
          <Card number={3} wordsAt="foot" title="New people start from zero" body="They read old threads for a week to catch up." />
          <Card number={4} wordsAt="foot" accent title="See how Acme keeps them together" body="A short tour of one plan, from the first note to the last task." href="/how-it-works" />
        </CardGrid>
      </PageSection>
    </PageShell>
  );
}
