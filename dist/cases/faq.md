# FAQ

A marketing page answers the questions a visitor asks before signing up.

For: a marketing site

## Do

- Put the section's name in `SectionIntro`, so the section has a level 2 heading. Write each question as the visitor would ask it, in sentence case, ending in a question mark.
- Use `Accordion` for `accordion`, with the questions as the titles and `headingLevel={3}`, one level below the section's heading.
- Add `linkable` to the Accordion, so a link such as `#faq-refunds` opens that item and scrolls it under the `SiteHeader`, also on a page that only renders in the browser.
- Keep `multiple` on, its default, so a visitor can keep two answers open to compare. Use `multiple={false}` only when two open answers push the next question off the screen.
- Make each question a level 3 `Heading` for `open-list`, with its answer in a `Paragraph` under it.
- Write each answer as a `Paragraph`: one or two sentences in `open-list`, and four at most when it sits behind a click. Name the one next step when there is one, such as the address to write to.
- Put a question that most visitors have first, and one that few have last.
- For `boxed`, put the Accordion inside `SectionIntro layout="beside"`, so the name stays in view beside the questions from md and stacks over them on a phone. Give it `look="boxed"`, `icon="plus"`, `grow` and `multiple={false}`, so one box is open at a time.

## Don't

- Do not build the open and close by hand. `Accordion` does the heading, the Button, `aria-expanded` and the keys.
- Do not use `<details>`, which has no heading and no deep link. This holds for `boxed` too: the boxes and the plus come from `Accordion`.
- Do not use `boxed` for more than about six questions. The last box ends far down the page. Use `accordion`.
- Do not hide up to five short answers, of one or two sentences each, behind a click. Show them with `open-list`.
- Do not put a Button or a form inside an answer. An answer is for reading.
- Do not write answers that sound like a sales page.

## Option: Questions that open

Use when: There are more than about five questions, or the answers are long, and a visitor reads only some of them.

Uses: `Accordion`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Accordion from 'oneslash-design-system/components/accordion';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { PageSection } from 'oneslash-design-system/components/layout';

// Made-up questions about Acme. A real site writes the ones its visitors ask.
const questions = [
  { id: 'members', title: 'Who can join a workspace?', content: 'Anyone you invite by email. A workspace on Free holds 3 members. Pro and Business have no limit.' },
  { id: 'yearly', title: 'Is there a yearly price?', content: 'Not yet. Every plan bills monthly, per member on Pro and Business.' },
  { id: 'responses', title: 'When do agent responses start again?', content: "Each answer the agent posts uses one of the plan's responses. They start again on the 1st of each month." },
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
```

## Option: Questions with their answers showing

Use when: There are up to five short answers that everyone should read.

Uses: `Heading`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: Questions in boxes, beside their name

Use when: There are up to about six questions, and the answers are too long to show all at once. The page has room for the section name beside them.

Uses: `Accordion`, `PageShell`, `Paragraph`, `SectionIntro`, `SiteSection`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Accordion from 'oneslash-design-system/components/accordion';
import Paragraph from 'oneslash-design-system/components/paragraph';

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
```

## Native

On Apple use a `List` of `DisclosureGroup` rows. On Android use a list with an expandable row. A short list is plain text under a heading.
