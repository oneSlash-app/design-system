'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Accordion from '../../components/accordion';
import Paragraph from '../../components/paragraph';
import { PageSection } from '../../components/layout';

// Made-up questions about Acme. A real site writes the ones its visitors ask.
const questions = [
  { id: 'members', title: 'Who can join a workspace?', content: 'Anyone you invite by email. A workspace on Free holds up to 3 members. Pro and Business have no limit.' },
  { id: 'agent', title: 'Does the agent see private channels?', content: 'Only the ones the person who asked belongs to. It names the notes and messages it used.' },
  { id: 'responses', title: 'How are AI agent responses counted?', content: "Each answer the agent posts uses one of the plan's responses. They start again on the 1st of each month." },
  { id: 'refunds', title: 'Can I get a refund?', content: 'Yes, within 30 days of a payment. Write to help@acme.example and say which workspace it was for.' },
  { id: 'export', title: 'Can I take my notes with me?', content: 'Yes. Export a note or a whole workspace as PDF on Pro and Business. On Free, copy the text of any note.' },
  { id: 'cancel', title: 'What happens when I cancel?', content: 'The workspace stays on its plan until the end of the period you paid for, then moves to Free. Nothing is deleted.' },
  { id: 'storage', title: 'What happens when storage is full?', content: 'You can still read everything. New files wait until you remove some or move to a plan with more room.' },
];

export default function FaqAccordion() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="faq" name="Common questions" statement="What people ask before they sign up." />
        {/* The section's heading is an h2, so each question is an h3. `linkable` opens the item named by #faq-refunds and scrolls it under the header. */}
        <Accordion
          id="faq"
          headingLevel={3}
          linkable
          items={questions.map((q) => ({ id: q.id, title: q.title, content: <Paragraph tone="secondary" measure="none">{q.content}</Paragraph> }))}
        />
      </PageSection>
    </PageShell>
  );
}
