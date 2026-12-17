# Section statement

A section on a site opens by naming itself and making its point in one large line.

For: a marketing site

## Do

- Use `SectionIntro` with a `name` and a `statement`. The name is the section's h2, so a contents list shows it.
- Write one statement for each section. It makes one point.
- Put the words that carry on from the statement in `children`: paragraphs, then links.
- Use `LinkRows` for two to five links to other parts of the page or the site. Give it an `aria-label`.
- Use `quiet` for a second line in the quiet text color, when the statement has two halves.
- Use `titleMotion="rise"` on one statement, with the statement written as an array of lines.

## Don't

- Do not give a section two statements.
- Do not use a statement for a section with nothing to say. Use a plain `Heading`.
- Do not let the statement rise in every section. Use it once on a page.
- Do not use `LinkRows` for more than five links.

## Option: Name over the statement

Use when: Most sections: the statement reads best right under its name.

Uses: `PageShell`, `Paragraph`, `SectionIntro`, `SiteSection`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Paragraph from 'oneslash-design-system/components/paragraph';

export default function SectionStatementStacked() {
  return (
    <PageShell>
      {/* The name is the section's h2. The statement sits right under it. */}
      <SiteSection>
        <SectionIntro
          name="How Acme works"
          statement="Your team and its agent share one place to plan, write and decide."
        >
          <Paragraph tone="secondary" measure="lede">
            Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer.
          </Paragraph>
        </SectionIntro>
      </SiteSection>
    </PageShell>
  );
}
```

## Option: Name beside the statement

Use when: A long section, where the name should stay in view while the words beside it scroll.

Uses: `Grid`, `LinkRows`, `PageShell`, `Paragraph`, `SectionIntro`, `SiteSection`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import LinkRows from 'oneslash-design-system/components/linkRows';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Grid, Stack } from 'oneslash-design-system/components/layout';

export default function SectionStatementBeside() {
  return (
    <PageShell wide>
      {/* The name stays in view from md while the words beside it scroll. On a phone it stacks. */}
      <SiteSection>
        <SectionIntro
          layout="beside"
          name="About Acme"
          statement="Dana Lee started Acme to keep a team's work and choices together."
        >
          <Stack gap="xxlarge">
            <Grid columns={2} gap="xlarge">
              <Paragraph tone="secondary" measure="none">
                Acme began in 2020 as a shared notebook for a team of four. People kept asking for the same thing: one place where the plan, the notes and the choices lived together.
              </Paragraph>
              <Paragraph tone="secondary" measure="none">
                Today teams of every size use Acme. The agent reads what the team has written and answers from it, and it says where each answer came from.
              </Paragraph>
            </Grid>
            <LinkRows
              aria-label="More about Acme"
              items={[
                { label: 'How the agent works', href: '#agent' },
                { label: 'Pricing', href: '#pricing' },
                { label: 'Read the changelog', href: '#changelog' },
              ]}
            />
          </Stack>
        </SectionIntro>
      </SiteSection>
    </PageShell>
  );
}
```

## Option: Centered, with a quiet second line

Use when: A short section that opens a group of cards, and the statement fits in two lines.

Uses: `PageShell`, `SectionIntro`, `SiteSection`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';

export default function SectionStatementCentered() {
  return (
    <PageShell>
      {/* A short opener over a group of cards. The quiet line is the second half of the thought. */}
      <SiteSection>
        <SectionIntro
          layout="centered"
          nameStyle="pill"
          name="Features"
          statement="Everything your team needs to decide together."
          quiet="Nothing it does not."
        />
      </SiteSection>
    </PageShell>
  );
}
```

## Native

On Apple a screen names itself with its navigation title, and a group with a section header in a `List`. On Android use a top app bar title and a list section header.
