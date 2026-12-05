# Feature grid

A marketing page lists what the product does, so a visitor can see if it fits.

For: a marketing site

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. A feature section does not add its own action. The page's one Button stays in the header, the hero and the end.
- Open the section with `SectionIntro`: a name and one statement. Its name is the h2.
- Use `Grid columns={3}` of `Surface` for `cards`, each with an `Icon`, a level 3 `Heading` and one line in a `Paragraph`.
- Use `NumberedRow` with `visual` for `rows`. The picture is beside the words from the 2xl breakpoint, swaps sides each row, and sits under the words below it. Give the picture alt text that says what is in it.
- Keep to six cards or fewer, and four rows or fewer. A longer list is a page of its own.
- Make a card a link only when it goes somewhere. Then use `LinkCard`, and the card itself is one link.

## Don't

- Do not put a Button in every card.
- Do not make a card look like a link when it is not one.
- Do not fill the grid with logos of other products.
- Do not mix cards and rows in one section.

## Option: Cards of equal weight

Use when: Three to six features count the same, and each one fits an icon, a name and one line.

Uses: `Grid`, `Heading`, `Icon`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `Surface`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Surface from 'oneslash-design-system/components/surface';
import Icon from 'oneslash-design-system/components/icon';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

const features = [
  { icon: 'MessagesSquare', title: 'Channels', line: 'A channel for each subject, open to the whole team.' },
  { icon: 'ListChecks', title: 'Task threads', line: 'Every task keeps its own replies.' },
  { icon: 'BookOpen', title: 'Notes', line: 'Notes and decisions the whole team can search.' },
  { icon: 'Bot', title: 'Agent answers', line: 'Ask a question and see where the answer came from.' },
  { icon: 'Paperclip', title: 'Files', line: 'Keep a file next to the talk about it.' },
  { icon: 'Search', title: 'Search', line: 'Find any message, task or file from one box.' },
] as const;

export default function FeatureGridCards() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="features" name="Features" statement="Everything your team needs to stay on the same page." />
        {/* Three across from md, one on a phone. Nothing here is a link, so nothing looks like one. */}
        <Grid columns={3}>
          {features.map((f) => (
            <Surface key={f.title} padding="medium">
              <Stack gap="medium">
                <Icon name={f.icon} size="medium" color="secondary" />
                <Heading level={3} size="h6">{f.title}</Heading>
                <Paragraph tone="secondary" size="body2" measure="none">{f.line}</Paragraph>
              </Stack>
            </Surface>
          ))}
        </Grid>
      </PageSection>
    </PageShell>
  );
}
```

## Option: Rows with a picture

Use when: Two to four features each need a picture to be understood.

Uses: `Image`, `NumberedRow`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import NumberedRow from 'oneslash-design-system/components/numberedRow';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Image from 'oneslash-design-system/components/image';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

// Stand-ins for pictures of the product. A real page passes screenshots.
const channels =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23eef2f6'/%3E%3Crect x='30' y='30' width='120' height='260' rx='10' fill='%23dfe7ef'/%3E%3Crect x='170' y='40' width='200' height='36' rx='10' fill='%23ffffff'/%3E%3Crect x='230' y='96' width='220' height='36' rx='10' fill='%232f6b4f'/%3E%3Crect x='170' y='152' width='180' height='36' rx='10' fill='%23ffffff'/%3E%3Crect x='170' y='250' width='280' height='36' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";
const knowledge =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23efe9df'/%3E%3Crect x='40' y='40' width='400' height='40' rx='10' fill='%23ffffff'/%3E%3Crect x='40' y='100' width='190' height='170' rx='10' fill='%23ffffff'/%3E%3Crect x='250' y='100' width='190' height='80' rx='10' fill='%23dfe7ef'/%3E%3Crect x='250' y='190' width='190' height='80' rx='10' fill='%23dfe7ef'/%3E%3C/svg%3E";
const agent =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23e6efe9'/%3E%3Crect x='40' y='40' width='260' height='40' rx='10' fill='%23ffffff'/%3E%3Crect x='180' y='100' width='260' height='60' rx='10' fill='%232f6b4f'/%3E%3Crect x='40' y='180' width='300' height='60' rx='10' fill='%23ffffff'/%3E%3Crect x='40' y='256' width='200' height='30' rx='10' fill='%23dfe7ef'/%3E%3C/svg%3E";

export default function FeatureGridRows() {
  return (
    <PageShell wide>
      <PageSection gap="xxlarge">
        <SectionIntro id="features" name="Features" statement="Three things Acme does for your team." />
        {/* Each row is a number, a title, a few words and a picture. The picture is beside the words from 2xl and swaps sides each row, and under them below that. */}
        <Stack gap="giant">
          <NumberedRow
            index={0}
            title="Channels and threads"
            proof="One place for talk and for tasks."
            visual={<Image src={channels} alt="A channel with three messages and a list of channels beside it" width={480} height={320} />}
          >
            <Paragraph tone="secondary" measure="none">Talk in channels. Turn any message into a task with its own thread.</Paragraph>
          </NumberedRow>
          <NumberedRow
            index={1}
            title="Notes the whole team can search"
            proof="Search finds a decision, not only a message."
            visual={<Image src={knowledge} alt="A search box over a page of notes and two smaller notes" width={480} height={320} />}
          >
            <Paragraph tone="secondary" measure="none">Write a note once. Everyone on the team finds it in the same place.</Paragraph>
          </NumberedRow>
          <NumberedRow
            index={2}
            title="Answers that show their source"
            proof="Its answers say where they came from."
            visual={<Image src={agent} alt="The agent's reply to a question, with the message it used linked under it" width={480} height={320} />}
          >
            <Paragraph tone="secondary" measure="none">Ask a question. The agent answers and links to the message it used.</Paragraph>
          </NumberedRow>
        </Stack>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple use a `List` of `Label`s, or a `TabView` of pages for a first-run tour. On Android use a list with leading icons.
