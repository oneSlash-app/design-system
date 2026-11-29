'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { PageSection, Stack } from '../../components/layout';

// Four short answers that everyone should read, so none is hidden.
const questions = [
  { id: 'free', question: 'Is there a free plan?', answer: 'Yes. Free holds 3 members and needs no card.' },
  { id: 'members', question: 'Who can join a workspace?', answer: 'Anyone you invite by email.' },
  { id: 'refunds', question: 'Can I get a refund?', answer: 'Yes, within 30 days of a payment. Write to help@acme.example.' },
  { id: 'cancel', question: 'What happens when I cancel?', answer: 'The workspace moves to Free at the end of the period you paid for. Nothing is deleted.' },
];

export default function FaqOpenList() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="faq-open-list" name="Common questions" statement="What people ask before they sign up." />
        <Stack gap="xlarge">
          {questions.map((q) => (
            <Stack key={q.id} gap="small">
              {/* The section's heading is an h2, so each question is an h3 and its answer is read in order. */}
              <Heading level={3} size="h6">{q.question}</Heading>
              <Paragraph tone="secondary" measure="none">{q.answer}</Paragraph>
            </Stack>
          ))}
        </Stack>
      </PageSection>
    </PageShell>
  );
}
