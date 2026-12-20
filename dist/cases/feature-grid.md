# Feature grid

A marketing page lists what the product does, so a visitor can see if it fits.

For: a marketing site

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. A feature section does not add its own action. The page's one Button stays in the header, the hero and the end.
- Open the section with `SectionIntro`: a name and one statement. Its name is the h2.
- Use `Grid columns={3}` of `Surface` for `cards`, each with an `Icon`, a level 3 `Heading` and one line in a `Paragraph`.
- Use `NumberedRow` with `visual` for `rows`. The picture is beside the words from the 2xl breakpoint, swaps sides each row, and sits under the words below it. Give the picture alt text that says what is in it.
- Use `CardGrid` of `Card`s for `points`, with `columns` set to the number of points (3 or 4). Give each card a `number` and `wordsAt="foot"`, so the words line up across a row.
- Use `CardGrid columns={3} ruled` of `Card look="open"` for `pictures`, each with a `picture` and a `pictureRatio`, so the pictures in a row are one shape. Give the picture alt text that says what is in it.
- Pass a `Tag` that says 'Pro' in `tag` for a feature that comes with a paid plan.
- Make one card `accent` at most, and only the card that leads on. Give it an `href`.
- Keep to six cards or fewer, and four rows or fewer. A longer list is a page of its own.
- Make a card a link only when it goes somewhere. Then use `LinkCard`, or `Card` with `href`, and the card itself is one link.

## Don't

- Do not put a Button in every card.
- Do not make a card look like a link when it is not one.
- Do not fill the grid with logos of other products. Use the case 'Works with'.
- Do not mix cards and rows in one section.

## Option: Cards of equal weight

Use when: Three to six features count the same, and each one fits an icon, a name and one line.

Uses: `Grid`, `Heading`, `Icon`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `Surface`

```tsx
'use client';
import { BookOpen, Bot, ListChecks, MessagesSquare, Paperclip, Search } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Surface from 'oneslash-design-system/components/surface';
import Icon from 'oneslash-design-system/components/icon';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

const features = [
  { icon: MessagesSquare, title: 'Channels', line: 'A channel for each subject, open to the whole team.' },
  { icon: ListChecks, title: 'Task threads', line: 'Every task keeps its own replies.' },
  { icon: BookOpen, title: 'Notes', line: 'Notes and decisions the whole team can search.' },
  { icon: Bot, title: 'Agent answers', line: 'Ask a question and see where the answer came from.' },
  { icon: Paperclip, title: 'Files', line: 'Keep a file next to the talk about it.' },
  { icon: Search, title: 'Search', line: 'Find any message, task or file from one box.' },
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
                <Icon icon={f.icon} size="medium" color="secondary" />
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

## Option: Cards that make a point

Use when: Three or four short points that read in order and lead to one next step, one card per column. Pick it over `cards` when the points are a case to make, not a list of features, and over `rows` when no point needs a picture.

Uses: `Card`, `CardGrid`, `PageSection`, `PageShell`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import { PageSection } from 'oneslash-design-system/components/layout';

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
```

## Option: Cards with a picture

Use when: Three to six features that each show best in a small picture. Pick it over `cards` when a picture says more than an icon, and over `rows` when the features count the same and the pictures can be small.

Uses: `Card`, `CardGrid`, `Image`, `PageSection`, `PageShell`, `SectionIntro`, `Tag`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Image from 'oneslash-design-system/components/image';
import Tag from 'oneslash-design-system/components/tag';
import { PageSection } from 'oneslash-design-system/components/layout';

// Stand-ins for pictures of the product. A real page passes screenshots.
const picture = (shapes: string, fill: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270'%3E%3Crect width='480' height='270' fill='%23${fill}'/%3E${shapes}%3C/svg%3E`;
const box = (x: number, y: number, w: number, h: number, fill: string) =>
  `%3Crect x='${x}' y='${y}' width='${w}' height='${h}' rx='10' fill='%23${fill}'/%3E`;

const features = [
  {
    title: 'Channels',
    body: 'A channel for each subject, open to the whole team.',
    src: picture(box(30, 30, 110, 210, 'dfe7ef') + box(160, 40, 200, 34, 'ffffff') + box(220, 92, 220, 34, '2f6b4f') + box(160, 144, 180, 34, 'ffffff'), 'eef2f6'),
    alt: 'A channel with three messages and a list of channels beside it',
  },
  {
    title: 'Task threads',
    body: 'Every task keeps its own replies.',
    src: picture(box(110, 40, 260, 44, 'ffffff') + box(110, 104, 260, 44, 'ffffff') + box(110, 168, 260, 44, 'ffffff') + box(126, 54, 16, 16, '2f6b4f'), 'e6efe9'),
    alt: 'A list of three tasks, the first one done',
  },
  {
    title: 'Notes',
    body: 'Notes and decisions the whole team can search.',
    src: picture(box(140, 30, 200, 210, 'ffffff') + box(164, 60, 110, 12, 'aab8c6') + box(164, 92, 150, 10, 'dfe7ef') + box(164, 116, 130, 10, 'dfe7ef'), 'efe9df'),
    alt: 'A note with a title and three lines',
  },
  {
    title: 'Agent answers',
    body: 'Ask a question and see where the answer came from.',
    pro: true,
    src: picture(box(40, 36, 240, 40, 'ffffff') + box(180, 96, 260, 56, '2f6b4f') + box(40, 172, 300, 56, 'ffffff'), 'e6efe9'),
    alt: 'A question, an answer and the note it came from',
  },
  {
    title: 'Files',
    body: 'Keep a file next to the talk about it.',
    src: picture(box(60, 50, 100, 130, 'ffffff') + box(190, 50, 100, 130, 'ffffff') + box(320, 50, 100, 130, 'dfe7ef'), 'eef2f6'),
    alt: 'Three files side by side',
  },
  {
    title: 'Reports',
    body: 'See each week what got done and what is late.',
    pro: true,
    src: picture(box(80, 150, 50, 80, '2f6b4f') + box(160, 110, 50, 120, '2f6b4f') + box(240, 70, 50, 160, '2f6b4f') + box(320, 130, 50, 100, 'aab8c6'), 'efe9df'),
    alt: 'A bar chart of four weeks',
  },
];

export default function FeatureGridPictures() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="features" name="Features" statement="Everything your team needs to stay on the same page." />
        {/* Three across from lg, two on a tablet, one on a phone, with hairlines between the cards. No card is a link, so no picture grows.
            Two features come with the paid plan and say so with a 'Pro' tag beside the title. */}
        <CardGrid columns={3} ruled>
          {features.map((f) => (
            <Card
              key={f.title}
              look="open"
              picture={<Image src={f.src} alt={f.alt} width={480} height={270} />}
              pictureRatio={16 / 9}
              title={f.title}
              tag={f.pro ? <Tag variant="contained" size="small" label="Pro" /> : undefined}
              body={f.body}
            />
          ))}
        </CardGrid>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple use a `List` of `Label`s, or a `TabView` of pages for a first-run tour. On Android use a list with leading icons.
