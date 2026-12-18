# Customer quotes

A marketing page shows what customers say about the product, so a visitor hears it from someone like them.

For: a marketing site

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. A quote section adds no action of its own.
- Name the person, their role and their company with every quote: 'Mia Park, Head of Support, Harbor Studio'.
- Use the customer's own words, and ask them before the page shows them. Cut a quote to one or two sentences without changing what it says.
- Set the words as text, in quotation marks. A screen reader, a search and a translation can all read text.
- Open the section with `SectionIntro`, such as 'What customers say'. Its name is the h2.
- Show each quote in a `Quote`: the words, the `name` and the `detail`. It is a `<blockquote>` with the person in its caption, so a screen reader knows it is a quote and whose. It adds the quotation marks.
- Set one featured quote with `size="large"`, in the `SectionIntro` under its name. The person goes under the words.
- Set three quotes in `Grid columns={3}` with `align="start"`, each under a `Line`. A medium `Quote` puts the person above the words, so the three names line up when the quotes differ in length. Pass the role and the company as two lines of `detail`.
- Pass the person's picture as `picture`. Without it `Quote` shows their initial. The avatar is hidden from a screen reader, since the name is beside it in text.
- Pick a quote about something the app does, as the rule 'A site promises only what the app does, in the app's words' says.
- Show a rating only with its source and its date, as text: '4.8 of 5 from 212 reviews on Harbor Reviews, Nov 2026'.
- Link to the longer story when there is one, with a `Link` that names it: 'Read the Harbor Studio story'.
- Show every quote at once. Three sit side by side from `md`, and one under the other on a phone.
- Follow the case 'Product demo on a site' if the quotes must change by themselves: a 'Pause' Button comes first, each quote shows for at least 6 seconds, and nothing moves under reduced motion.
- Follow the rule 'Motion stops for a reader who asks, and anything that starts by itself can be paused' for anything that moves.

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

Uses: `Link`, `PageSection`, `PageShell`, `Paragraph`, `Quote`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Quote from 'oneslash-design-system/components/quote';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import { PageSection } from 'oneslash-design-system/components/layout';

export default function CustomerQuotesFeatured() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="customers" name="What customers say">
          {/* One large quote, with the person under it. It is not a picture and it does not move. A real page passes the person's picture as `picture`. */}
          <Quote
            size="large"
            words="We stopped holding a status meeting. Everyone reads the channel on Monday and knows where each task stands."
            name="Mia Park"
            detail="Head of Support, Harbor Studio"
          />
          {/* A link that teaches, not a Button: the page keeps its one main action. */}
          <Paragraph size="body2" measure="none">
            <Link href="#harbor-studio" size="body2">Read the Harbor Studio story</Link>
          </Paragraph>
        </SectionIntro>
      </PageSection>
    </PageShell>
  );
}
```

## Option: Three quotes side by side

Use when: Three customers of different kinds each say a different thing, and none of them leads.

Uses: `Grid`, `Line`, `PageSection`, `PageShell`, `Quote`, `SectionIntro`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Quote from 'oneslash-design-system/components/quote';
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
    company: 'Tindrel Labs',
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
              {/* A medium Quote puts the person first, so the three names line up when the quotes differ in length. */}
              {/* The role and the company each take a line, so a long one wraps in no column. */}
              <Quote words={q.words} name={q.name} detail={[q.role, q.company]} />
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
