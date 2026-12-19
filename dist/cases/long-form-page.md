# Long-form page

A person reads one long piece, such as a post, a case study or a method, from the top down, and may come back to part of it.

For: a marketing site

## Do

- Use `PageHeader` with `level={1}`, a `title`, a `lede` of one or two sentences and `facts`. For a post the facts are the date, the reading time and the author. The title is the one level 1 heading.
- Write a post's facts as 'Published' 'Nov 12, 2026', 'Reading time' '6 minutes' and 'Author' 'Dana Lee'. A number shows its unit, as the rule 'A number shows its unit and never shows 0 for unknown' says.
- Put one hero `Figure` after the header, with an `Image` that has alt text and a caption when it needs one.
- Make each section a `SectionIntro`, whose name is the level 2 heading and gets an id for a link. Put the body under it as `Paragraph`s at reading width.
- Show the decisions or steps of a case study as `NumberedRow`s, each with a short title and the reason beneath it.
- Put further reading in a `List` of `Link`s, each named for the page it goes to.
- End the page as the case 'Page end' says: one `LinkCard` that names the next page to read, with the caption 'Next: Task threads', or the two cards of `newer-older` in `with-posts`.
- Put `OnThisPage` in the `aside` of `PageShell` for `with-contents`, as the case 'On this page' says. Give every `SectionIntro` an `id` and pass the same ids and names as the items.
- Make the page read in order without the list. Below the `xl` breakpoint the list is not shown, and a phone scrolls.

## Don't

- Do not pick `with-contents` for a post of two to four sections that people read through. Pick `article` or `with-posts`, and they find the sections by scrolling.
- Do not put the list of sections in the page as well as beside it.
- Do not set the text wider than reading width. Let the figure and the numbered rows use the column.
- Do not end the page on a sign-up banner. A reader who finished the page wants the next thing to read.
- Do not hide a section behind an accordion. A reader who is in the middle of the page needs to find a word with find in page.
- Do not use a second level 1 heading in a section.

## Option: An article read top to bottom

Use when: A post, or a case study told mostly in words, that most people read from the first line to the last.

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
          <Image src={hero} alt="A thread beside a note, with the decision marked in green" width={1280} height={720} />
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
            <NumberedRow index={0} title="A decision stays with the work it decides.">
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
        <LinkCard href="#task-threads" title="Task threads" caption="Next: Task threads" />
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
        <LinkCard href="#task-threads" title="Task threads" caption="Next: Task threads" />
      </Stack>
    </PageShell>
  );
}
```

## Option: A project page

Use when: A page on one project in a portfolio, with facts about the work, pictures of it and the decisions behind it. Pick it over `article` when the pictures carry the page, and over `with-contents` when people read it through.

Do:
- Use `PageHeader` with `level={1}`, an `eyebrow` that names the project's category, a `title` that is the project's name, a `lede` and five `facts`: 'Company', 'Product', 'Role', 'Period' and 'Key metric'. Pick it over `Hero`, which has no label over the title.
- Put one wide `Figure` with a caption after the header.
- Open each section of pictures with `SectionIntro` and a `statement`. Under it put one wide `Figure`, two `Figure`s in `Grid columns={2} align="start"`, or two demo cards in `CardGrid columns={2}`.
- Make a demo card a `Card look="open"` whose `picture` is a `Surface` of real UI, with a `label`, a `title` and a `body`. It is not a link.
- Show the decisions as `NumberedRow`s under a `SectionIntro` named 'Decisions'.
- Put outside links in a `List` of `Link`s with `openInNewTab`, then end on one `LinkCard` to the next project, with the caption 'Next: ' and its name.
- Add no `OnThisPage` to a case study people read through. If it has five sections or more and people jump between them, add one as `with-contents` says.

Uses: `Card`, `CardGrid`, `Figure`, `Grid`, `Image`, `Link`, `LinkCard`, `List`, `NumberedRow`, `PageHeader`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `Surface`, `Tag`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import NumberedRow from 'oneslash-design-system/components/numberedRow';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Surface from 'oneslash-design-system/components/surface';
import Tag from 'oneslash-design-system/components/tag';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Link from 'oneslash-design-system/components/link';
import LinkCard from 'oneslash-design-system/components/linkCard';
import { Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

// Stand-ins for the project's screens, 3:2. A real page passes its own.
const screen = (fill: string, ink: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Crect width='1200' height='800' fill='%23${fill}'/%3E%3Crect x='100' y='100' width='420' height='600' rx='24' fill='%23ffffff'/%3E%3Crect x='580' y='100' width='520' height='280' rx='24' fill='%23dfe7ef'/%3E%3Crect x='580' y='420' width='520' height='280' rx='24' fill='%23${ink}'/%3E%3Crect x='140' y='150' width='220' height='20' rx='10' fill='%23aab8c6'/%3E%3Crect x='140' y='200' width='340' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='140' y='240' width='300' height='16' rx='8' fill='%23c2cfdb'/%3E%3C/svg%3E`;

export default function LongFormPageCaseStudy() {
  return (
    <PageShell wide>
      <Stack gap="giant">
        {/* PageHeader, not Hero: its eyebrow is the label over the title, and its facts are a FactsRow, five across from md */}
        <PageHeader
          level={1}
          eyebrow="Agents"
          title="Invoice agent"
          lede="An agent that reads each invoice, matches it to an order and asks a person only when something does not add up."
          facts={[
            { label: 'Company', value: 'Acme' },
            { label: 'Product', value: 'Acme Invoices' },
            { label: 'Role', value: 'Lead designer' },
            { label: 'Period', value: '2025 to 2026' },
            { label: 'Key metric', value: '1,200 invoices a week' },
          ]}
        />
        <Figure caption="The queue of invoices, with the two the agent is not sure of at the top.">
          <Image src={screen('eef2f6', '2f6b4f')} alt="A list of invoices, with two marked for a person to check" width={1200} height={800} />
        </Figure>
        <PageSection>
          <SectionIntro id="case-study-problem" name="The problem" statement="Every invoice was checked by hand, even the ones that matched.">
            <Paragraph>The team spent most of the week on invoices that were right. The few that were wrong waited at the bottom of the pile.</Paragraph>
          </SectionIntro>
          <Figure caption="Before: one long list, in the order the invoices came in.">
            <Image src={screen('f1ece4', 'aab8c6')} alt="A long list of invoices with no order and no marks" width={1200} height={800} />
          </Figure>
        </PageSection>
        <PageSection>
          <SectionIntro id="case-study-review" name="Review" statement="A person sees why the agent stopped, and the order beside the invoice." />
          <Grid columns={2} align="start">
            <Figure caption="The invoice, with the line that does not match marked.">
              <Image src={screen('e6efe9', '2f6b4f')} alt="An invoice with one line marked in yellow" width={1200} height={800} />
            </Figure>
            <Figure caption="The order it was matched to.">
              <Image src={screen('eef2f6', 'aab8c6')} alt="The order, with the same line and a lower price" width={1200} height={800} />
            </Figure>
          </Grid>
        </PageSection>
        <PageSection>
          <SectionIntro id="case-study-what-it-does" name="What it does" statement="Two things the old list could not do." />
          {/* Demo cards: each picture is a small panel of real UI, not a screenshot. The cards are not links. */}
          <CardGrid columns={2}>
            <Card
              look="open"
              picture={
                <Surface>
                  <Stack gap="small">
                    <Tag variant="dot" size="small" color="success" label="Matched" />
                    <Paragraph size="body2" measure="none">Invoice 4471 matches order 1180.</Paragraph>
                    <Paragraph mono tone="secondary" size="caption" measure="none">Nov 12, 2026 · Invoice agent</Paragraph>
                  </Stack>
                </Surface>
              }
              label="Matching"
              title="It matches an invoice to its order"
              body="The agent checks each line, the count and the price. An invoice that matches is ready to pay."
            />
            <Card
              look="open"
              picture={
                <Surface>
                  <Stack gap="small">
                    <Tag variant="dot" size="small" color="warning" label="Needs a person" />
                    <Paragraph size="body2" measure="none">Line 3 has 12 boxes. The order has 10.</Paragraph>
                    <Paragraph mono tone="secondary" size="caption" measure="none">Nov 12, 2026 · Dana Lee</Paragraph>
                  </Stack>
                </Surface>
              }
              label="Asking"
              title="It says why it stopped"
              body="When a line does not match, the agent names the line and the difference, and a person decides."
            />
          </CardGrid>
        </PageSection>
        <PageSection>
          <SectionIntro id="case-study-decisions" name="Decisions" />
          <Stack gap="xlarge">
            <NumberedRow index={0} title="The agent never pays an invoice.">
              <Paragraph>It gets an invoice ready. A person pays, so the money always has a name on it.</Paragraph>
            </NumberedRow>
            <NumberedRow index={1} title="The invoices it is not sure of come first.">
              <Paragraph>The queue is sorted by what needs a person, not by date. The right ones can wait.</Paragraph>
            </NumberedRow>
            <NumberedRow index={2} title="Every stop has one reason.">
              <Paragraph>The agent names one line and one difference. A list of doubts would send people back to checking everything.</Paragraph>
            </NumberedRow>
          </Stack>
        </PageSection>
        <PageSection>
          <SectionIntro id="case-study-links" name="Links" />
          {/* Outside links open in a new tab and say so */}
          <List
            size="body1"
            items={[
              <Link key="site" href="https://invoices.acme.example" openInNewTab>Acme Invoices</Link>,
              <Link key="talk" href="https://acme.example/talks/invoice-agent" openInNewTab>A talk on the invoice agent</Link>,
            ]}
          />
        </PageSection>
        {/* A project page ends on the next project */}
        <LinkCard href="#schedule-agent" title="Schedule agent" caption="Next: Schedule agent" />
      </Stack>
    </PageShell>
  );
}
```

## Option: With a list of posts beside it

Use when: Readers go from post to post, and the post is short enough to need no list of its own sections.

Do:
- Put the list in the `aside` of `PageShell` with `asideSide="start"`, so it is on the left. It shows from the `xl` breakpoint. Below that, the cards at the end take a reader from post to post.
- Make the list a `Navigation` named 'Posts' of `MenuItem`s with `href`, newest first. Mark the open post with `isSelected` and `aria-current="page"`. A title stays on one line and a long one is cut at the end, so start a title with the words that tell it apart.
- Put a `TextField` with `type="search"` and `aria-label="Filter posts"` at the top of the `Navigation`, over the posts. It narrows the list by title as a person types.
- When nothing matches, show the words too, as 'No posts match "invoice"', in a `Paragraph` with `role="status"` that is on the page before its words change. The list is narrow, so this line takes the place of the `EmptyBox` in the case 'Empty search', and clearing the field brings the posts back. The post stays as it is.
- End on the two cards of `newer-older` from the case 'Page end', for the posts on each side of the open one in the list. Then put a `Link` 'Back to top'.
- Link 'Back to top' to an id on what holds the whole page, so the scroll and the next Tab both start at the top. On a site with a sticky header, that is the `<body>` or a wrapper around the header and the page, not the header.

Don't:
- Do not give the filter Cmd+K. That key is for the site search.
- Do not put 'Back to top' in a Button that floats over the text.

Uses: `Cluster`, `Figure`, `Grid`, `Image`, `Link`, `LinkCard`, `MenuItem`, `Navigation`, `PageHeader`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `TextField`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TextField from 'oneslash-design-system/components/textField';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import LinkCard from 'oneslash-design-system/components/linkCard';
import { Cluster, Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

// A stand-in for the hero picture. A real page passes its own.
const hero =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1280 720'%3E%3Crect width='1280' height='720' fill='%23f1ece4'/%3E%3Crect x='200' y='110' width='880' height='300' rx='24' fill='%23ffffff'/%3E%3Crect x='250' y='170' width='620' height='20' rx='10' fill='%23aab8c6'/%3E%3Crect x='250' y='225' width='720' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='250' y='265' width='560' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='200' y='450' width='420' height='160' rx='24' fill='%232f6b4f'/%3E%3Crect x='660' y='450' width='420' height='160' rx='24' fill='%23dfe7ef'/%3E%3C/svg%3E";

// Made-up posts, newest first. A real site loads them from its own data.
const posts = [
  { id: 'task-threads', date: 'Nov 12, 2026', title: 'How task threads work' },
  { id: 'pinning', date: 'Nov 5, 2026', title: 'Pin what people need to find again' },
  { id: 'agent-sources', date: 'Oct 29, 2026', title: 'Why the agent names its sources' },
  { id: 'notes-export', date: 'Oct 22, 2026', title: 'Take your notes with you' },
  { id: 'members', date: 'Oct 15, 2026', title: 'Inviting people to a workspace' },
  { id: 'plans', date: 'Oct 8, 2026', title: 'Choosing a plan' },
  { id: 'search', date: 'Oct 1, 2026', title: 'Finding an old message' },
  { id: 'channels', date: 'Sep 24, 2026', title: 'How channels work' },
  { id: 'billing', date: 'Sep 17, 2026', title: 'Where your invoices are' },
  { id: 'dark-mode', date: 'Sep 10, 2026', title: 'Light, dark or follow the system' },
  { id: 'shortcuts', date: 'Sep 3, 2026', title: 'Keyboard shortcuts worth learning' },
  { id: 'welcome', date: 'Aug 27, 2026', title: 'Welcome to the Acme blog' },
  { id: 'roadmap', date: 'Aug 20, 2026', title: 'What we are building next' },
  { id: 'hello', date: 'Aug 13, 2026', title: 'Hello from the team' },
];

// The open post. Its neighbors by date are the ones beside it in the list.
const index = posts.findIndex((post) => post.id === 'agent-sources');
const open = posts[index];
const newer = posts[index - 1];
const older = posts[index + 1];

export default function LongFormPageWithPosts() {
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const shown = posts.filter((post) => post.title.toLowerCase().includes(words));
  return (
    <PageShell
      id="long-form-page-top"
      asideSide="start"
      aside={
        <Navigation aria-label="Posts">
          <Stack gap="medium">
            {/* Inside the Navigation, whose padding leaves room for the focus outline. The aside scrolls, so it cuts off what reaches past its edge. */}
            <TextField
              id="long-form-page-filter"
              type="search"
              size="small"
              aria-label="Filter posts"
              placeholder="Filter posts"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {shown.length > 0 && (
              <Stack gap="small">
                {shown.map((post) => (
                  <MenuItem
                    key={post.id}
                    size="small"
                    href={`#${post.id}`}
                    label={post.title}
                    isSelected={post === open}
                    aria-current={post === open ? 'page' : undefined}
                  />
                ))}
              </Stack>
            )}
            {/* Always on the page, so a screen reader hears its words when they change */}
            <Paragraph role="status" tone="secondary" size="body2" measure="none">{shown.length === 0 ? `No posts match "${query.trim()}"` : ''}</Paragraph>
          </Stack>
        </Navigation>
      }
    >
      <Stack gap="giant">
        <PageHeader
          level={1}
          title={open.title}
          lede="An answer you can check is an answer you can use."
          facts={[
            { label: 'Published', value: open.date },
            { label: 'Reading time', value: '3 minutes' },
            { label: 'Author', value: 'Ben Carter' },
          ]}
        />
        <Figure crop={16 / 9} caption="An answer, with the note and the message it came from.">
          <Image src={hero} alt="An answer in a channel, with two sources under it" width={1280} height={720} />
        </Figure>
        <PageSection>
          <SectionIntro id="long-form-page-trust" name="Trust comes from checking" statement="People do not trust an answer because it sounds right.">
            <Paragraph>They trust it when they can open the note it came from and read the line for themselves. So every answer names the notes and the messages it used.</Paragraph>
          </SectionIntro>
        </PageSection>
        <PageSection>
          <SectionIntro id="long-form-page-no-source" name="When there is no source">
            <Paragraph>Sometimes the workspace has no answer. Then the agent says so and names where it looked.</Paragraph>
            <Paragraph>That is more useful than a guess. You know the answer is not written down yet, and you can ask the person who knows.</Paragraph>
          </SectionIntro>
        </PageSection>
        {/* The end of the post. The newest post has only an older card and the oldest only a newer one, so a missing card is left out. */}
        <Stack gap="xlarge">
          <Grid columns={2}>
            {newer && <LinkCard href={`#${newer.id}`} title={newer.title} caption="Newer" />}
            {older && <LinkCard href={`#${older.id}`} title={older.title} caption="Older" />}
          </Grid>
          {/* The id is on the whole page, so the next Tab starts from the top too. With a SiteHeader, put it on what holds the header and the page. */}
          <Cluster>
            <Link href="#long-form-page-top">Back to top</Link>
          </Cluster>
        </Stack>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple use a `ScrollView` with a large title, and a `Menu` of sections that scrolls to one. On Android use a `LazyColumn` under a collapsing top app bar.
