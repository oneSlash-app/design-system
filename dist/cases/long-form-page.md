# Long-form page

A person reads one long piece, such as a post, a case study or a method, from the top down, and may come back to part of it.

## Do

- Follow the case 'Page header': the title is the one level 1 heading. Use `PageHeader` with `title`, a `lede` of one or two sentences and `facts` for the date, the reading time and the author.
- Write the facts as 'Published' 'Nov 12, 2026', 'Reading time' '6 minutes' and 'Author' 'Dana Lee'. A number shows its unit, as the rule 'A number shows its unit and never shows 0 for unknown' says.
- Put one hero `Figure` after the header, with an `Image` that has alt text and a caption when it needs one.
- Make each section a `SectionIntro`, whose name is the level 2 heading and gets an id for a link. Put the body under it as `Paragraph`s at reading width.
- Show the decisions or steps of a case study as `NumberedRow`s, each with a short title and the reason beneath it.
- Put further reading in a `List` of `Link`s, each named for the page it goes to.
- End the page as the case 'Page end' says: one `LinkCard` that names the next page to read, with the caption 'Next: Task threads'.
- For `with-contents`, put `OnThisPage` in the `aside` of `PageShell`, as the case 'On this page' says. Give every `SectionIntro` an `id` and pass the same ids and names as the items.
- Make the page read in order without the list. Below the `xl` breakpoint the list is not shown, and a phone scrolls.

## Don't

- Do not pick `with-contents` for a post of two to four sections that people read through. Pick `article`, and they find the sections by scrolling.
- Do not put the list of sections in the page as well as beside it.
- Do not set the text wider than reading width. Let the figure and the numbered rows use the column.
- Do not end the page on a sign-up banner. A reader who finished the page wants the next thing to read.
- Do not hide a section behind an accordion. A reader who is in the middle of the page needs to find a word with find in page.
- Do not use a second level 1 heading in a section.

## Option: An article read top to bottom

Use when: A post or a case study that most people read from the first line to the last.

Uses: `Figure`, `Image`, `Link`, `LinkCard`, `List`, `NumberedRow`, `PageHeader`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import NumberedRow from 'oneslash-design-system/components/numberedRow';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Link from 'oneslash-design-system/components/link';
import LinkCard from 'oneslash-design-system/components/linkCard';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: With a list of sections beside it

Use when: The page has five sections or more, and people jump between them or come back to one.

Uses: `LinkCard`, `List`, `OnThisPage`, `PageHeader`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import OnThisPage from 'oneslash-design-system/components/onThisPage';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import LinkCard from 'oneslash-design-system/components/linkCard';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

// The same ids and names go to the sections and to the list. A real site builds both from one list.
const sections = [
  { id: 'long-form-page-start', name: 'Before you start', text: 'Pick one workspace for the trial. Invite two people who will use it every day, and keep the rest for later.' },
  { id: 'long-form-page-channels', name: 'Set up channels', text: 'Make a channel for each team or project. Name it for the subject, so a new member can tell where to write.' },
  { id: 'long-form-page-notes', name: 'Move your notes', text: 'Paste the notes you still use into a note. Leave old ones where they are until someone asks for them.' },
  { id: 'long-form-page-agent', name: 'Ask the agent', text: 'Ask a question in a channel. The agent answers from that workspace and names the notes it used.' },
  { id: 'long-form-page-review', name: 'Review after a week', text: 'Look at what the team used and what it left alone. Remove a channel that has had no message.' },
];

const items = sections.map(({ id, name }) => ({ id, label: name }));

const filler = 'Write what you decide in the thread, in one sentence. Someone who opens the page next month should not need to ask you what happened.';

export default function LongFormPageWithContents() {
  return (
    <PageShell aside={<OnThisPage items={items} />}>
      <Stack gap="giant">
        <PageHeader
          level={1}
          title="A first week with Acme"
          lede="What to set up on day one, and what to leave until you need it."
          facts={[
            { label: 'Published', value: 'Nov 12, 2026' },
            { label: 'Reading time', value: '8 minutes' },
            { label: 'Author', value: 'Dana Lee' },
          ]}
        />
        {sections.map((s) => (
          <PageSection key={s.id}>
            <SectionIntro id={s.id} name={s.name}>
              <Paragraph>{s.text}</Paragraph>
              <Paragraph tone="secondary">{filler}</Paragraph>
              {s.id === 'long-form-page-agent' && (
                <List marker="dot" size="body1" items={['Ask one question at a time.', 'Say which channel or note it is about.', 'Check the sources it names.']} />
              )}
            </SectionIntro>
          </PageSection>
        ))}
        <LinkCard href="#task-threads" title="How task threads work" caption="Next: Task threads" />
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple use a `ScrollView` with a large title, and a `Menu` of sections that scrolls to one. On Android use a `LazyColumn` under a collapsing top app bar.
