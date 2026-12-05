# Customer quotes

A marketing page shows what customers say about the product, so a visitor hears it from someone like them.

For: a marketing site

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. A quote section adds no action of its own.
- Name the person, their role and their company with every quote: 'Mia Park, Head of Support, Harbor Studio'.
- Use the customer's own words, and ask them before the page shows them. Cut a quote to one or two sentences without changing what it says.
- Set the words as text, in quotation marks. A screen reader, a search and a translation can all read text.
- Open the section with `SectionIntro`, such as 'What customers say'. Its name is the h2.
- Set one featured quote large, as the `statement` of the `SectionIntro`, with the person under it.
- Set three quotes in `Grid columns={3}` with `align="start"`, each under a `Line`. Put the person above the words, so the three names line up when the quotes differ in length.
- Show the person's picture or initial in a `UserImage` with `decorative`. The name is beside it in text, so a screen reader does not say it twice.
- Pick a quote about something the app does, as the rule 'A site promises only what the app does, in the app's words' says.
- Show a rating only with its source and its date, as text: '4.8 of 5 from 212 reviews on Harbor Reviews, Nov 2026'.
- Link to the longer story when there is one, with a `Link` that names it: 'Read the Harbor Studio story'.
- Show every quote at once. Three sit side by side from `md`, and one under the other on a phone.
- Follow the case 'Product demo on a site' if the quotes must change by themselves: a 'Pause' Button comes first, each quote shows for at least 6 seconds, and nothing moves under reduced motion.

## Don't

- Do not show a quote with no name, or signed only with a kind of person, such as 'A small team'.
- Do not write a quote yourself, and do not make up the person who says it.
- Do not show stars or a score with no source.
- Do not put a quote in a picture.
- Do not put the quotes in a carousel that moves by itself.
- Do not put a Button in a quote or under the quotes.
- Do not use a company's logo in place of the person's name.
- Do not show more than three quotes in the grid. A longer list is a page of its own.

## Option: One large quote

Use when: One customer says, in a sentence or two, the thing the page is about.

Uses: `Cluster`, `Link`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `UserImage`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import UserImage from 'oneslash-design-system/components/userImage';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import { Cluster, PageSection, Stack } from 'oneslash-design-system/components/layout';

export default function CustomerQuotesFeatured() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        {/* The quote is the section's statement: text set large, in quotation marks. It is not a picture and it does not move. */}
        <SectionIntro
          id="customers"
          name="What customers say"
          statement="“We stopped holding a status meeting. Everyone reads the channel on Monday and knows where each task stands.”"
        >
          <Stack gap="large">
            {/* The name is beside the avatar in text, so the avatar is decorative. A real page passes the person's picture as `userImgUrl`. */}
            <Cluster gap="medium">
              <UserImage decorative userHandle="Mia Park" size={40} />
              <Stack gap="small">
                <Paragraph measure="none">Mia Park</Paragraph>
                <Paragraph tone="secondary" size="body2" measure="none">Head of Support, Harbor Studio</Paragraph>
              </Stack>
            </Cluster>
            {/* A link that teaches, not a Button: the page keeps its one main action. */}
            <Paragraph size="body2" measure="none">
              <Link href="#harbor-studio" size="body2">Read the Harbor Studio story</Link>
            </Paragraph>
          </Stack>
        </SectionIntro>
      </PageSection>
    </PageShell>
  );
}
```

## Option: Three quotes side by side

Use when: Three customers of different kinds each say a different thing, and none of them leads.

Uses: `Grid`, `Line`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `UserImage`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import UserImage from 'oneslash-design-system/components/userImage';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Line from 'oneslash-design-system/components/line';
import { Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

// Made-up customers. A real page shows the customer's own words, with their yes.
const quotes = [
  {
    name: 'Mia Park',
    role: 'Head of Support',
    company: 'Harbor Studio',
    words: 'We stopped holding a status meeting. Everyone reads the channel on Monday and knows where each task stands.',
  },
  {
    name: 'Leo Grant',
    role: 'Engineering Manager',
    company: 'Lumen Labs',
    words: 'A new engineer searched our notes on day one and found why we chose the queue we use. Nobody had to explain it again.',
  },
  {
    name: 'Ana Silva',
    role: 'Founder',
    company: 'Cedar Works',
    words: 'I ask the agent a question and it links the message it used. I can check the answer in one click.',
  },
];

export default function CustomerQuotesGrid() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="customers" name="What customers say" statement="Three teams that moved their work into Acme." />
        {/* Three across from md, one under the other on a phone. All three show at once: nothing slides or rotates. */}
        <Grid columns={3} gap="xlarge" align="start">
          {quotes.map((q) => (
            <Stack key={q.name} gap="large">
              <Line />
              {/* The person comes first, so the three names line up when the quotes differ in length. */}
              {/* The avatar sits above the name, not beside it: a long role cannot push the name to a new line in one column only. */}
              <Stack gap="medium">
                <UserImage decorative userHandle={q.name} size={40} />
                <Stack gap="small">
                  <Paragraph measure="none">{q.name}</Paragraph>
                  {/* The role and the company each take a line, so a long one wraps in no column. */}
                  <Paragraph tone="secondary" size="body2" measure="none">{q.role}</Paragraph>
                  <Paragraph tone="secondary" size="body2" measure="none">{q.company}</Paragraph>
                </Stack>
              </Stack>
              <Paragraph measure="none">“{q.words}”</Paragraph>
            </Stack>
          ))}
        </Grid>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple and Android an app has no quote section. The store page shows ratings and reviews, and the store is their source.
