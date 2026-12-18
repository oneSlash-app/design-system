'use client';
import PageShell from '../../components/pageShell';
import SiteSection from '../../components/siteSection';
import SectionIntro from '../../components/sectionIntro';
import Accordion from '../../components/accordion';
import Paragraph from '../../components/paragraph';

// A few made-up questions about Acme, with answers too long to show all at once. A real site writes the ones its visitors ask.
const questions = [
  { id: 'members', title: 'Who can join a workspace?', content: 'Anyone you invite by email. A workspace on Free holds 3 members, and Pro and Business have no limit. Each member has their own login and sees what the workspace shares.' },
  { id: 'yearly', title: 'Is there a yearly price?', content: 'Not yet. Every plan bills monthly, per member on Pro and Business. When a yearly price comes, you can move to it from the billing page at any time.' },
  { id: 'refunds', title: 'Can I get a refund?', content: 'Yes, within 30 days of a payment. Write to help@acme.example and say which workspace it was for. The money goes back to the card that paid.' },
  { id: 'cancel', title: 'What happens when I cancel?', content: 'The workspace stays on its plan until the end of the period you paid for. Then it moves to Free. Nothing is deleted, and you can move back to a paid plan at any time.' },
];

export default function FaqBoxed() {
  return (
    <PageShell sections>
      <SiteSection>
        {/* The name stays in view from md while the questions beside it scroll. On a phone it stacks over them. */}
        <SectionIntro id="faq-boxed" layout="beside" name="Common questions" statement="What people ask before they sign up.">
          {/* Each question in its own box. The plus turns to a cross and the answer grows open, at once for a reader who asks for less motion.
              One answer is open at a time, so the boxes stay short. A link such as #faq-boxed-list-refunds opens that answer. */}
          <Accordion
            id="faq-boxed-list"
            look="boxed"
            icon="plus"
            grow
            multiple={false}
            headingLevel={3}
            linkable
            items={questions.map((q) => ({ id: q.id, title: q.title, content: <Paragraph tone="secondary" measure="none">{q.content}</Paragraph> }))}
          />
        </SectionIntro>
      </SiteSection>
    </PageShell>
  );
}
