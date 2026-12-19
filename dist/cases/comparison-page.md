# Comparison with another product

A visitor to the public site is choosing between this product and one other, and wants a fair side-by-side view.

For: a marketing site

## Do

- Follow the rule 'A site promises only what the app does, in the app's words': name each feature as the app names it.
- Open the page with `PageHeader` at level 1. Name both products in the title.
- Put a short 'When to pick which' section next, in a `Grid` of two `Surface`s, one for each product. In `highlight` it comes after the table, as three `Card`s with `checks`: one for each product, and between them one with `accent` for using both.
- Be fair to the other product. Say what it does well, and when a visitor should pick it.
- Put the table in `TableContainer` with an `aria-label` and a `minWidth`, as the case 'Plan comparison' does, so it scrolls in its region on a phone. In `highlight` use `minWidth="18rem"`, so both products are in view on a phone and a pick shows at once.
- Put each feature in `TableCell rowHeader`, so a screen reader says it with each cell.
- Write 'Yes' and 'No' here, since each column is a product, not a plan. Add a short note when it helps, such as 'Yes, up to 3 members'.
- Give every claim about the other product a source. Name it in the cell by number, such as 'Yes, on Team (Source 5)'.
- List the sources under the table, numbered, as `Link`s with `announceNewTab`. Keep them out of the table, so its region scrolls alone.
- Say when the sources were checked, above the list: 'Checked on Nov 16, 2026, on Plumvale's public pages.'
- Ask for one main action, as the rule 'A marketing page asks for one main action, in the same words everywhere' says: 'Sign Up'.
- Put a `SegmentedControl` named 'Highlight' right over the table in `highlight`, with 'Both' and the name of each product. Start on 'Both', with no column filled.
- Set `highlighted` to true on the picked column's header and on each of its cells, and to false on the other product's, so the fill fades in and out.

## Don't

- Do not add a row about the other product with no source.
- Do not show a check mark or a cross with no words.
- Do not leave out the rows where the other product does better.
- Do not compare against a plan or a price of your own that the app does not have.
- Do not hide or fade a column in `highlight`. The other side stays as easy to read.
- Do not compare more than two products on one page. Make one page for each.

## Option: Table with sources

Use when: A visitor is choosing between this product and one other.

Uses: `Button`, `Cluster`, `Grid`, `Heading`, `Link`, `List`, `PageHeader`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `formatMoney`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Button from 'oneslash-design-system/components/button';
import Link from 'oneslash-design-system/components/link';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Cluster, Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

// Fair to both: each says when a visitor should pick it.
const picks = [
  {
    name: 'Acme',
    items: ['Your team plans its work in threads.', 'You want an agent that reads the thread and asks before it changes shared work.', 'A small team wants a free plan.'],
  },
  {
    name: 'Plumvale',
    items: ['Your team works mostly in long documents.', 'You need single sign-on today.', 'You want a desktop app that works offline.'],
  },
];

// Every claim about Plumvale comes from one of its public pages, listed under the table by number.
const sources = [
  { label: 'Plumvale pricing', href: 'https://plumvale.example/pricing' },
  { label: 'Plumvale plan limits', href: 'https://plumvale.example/help/limits' },
  { label: 'Plumvale agent help', href: 'https://plumvale.example/help/agent' },
  { label: 'Plumvale export help', href: 'https://plumvale.example/help/export' },
  { label: 'Plumvale security', href: 'https://plumvale.example/security' },
  { label: 'Plumvale downloads', href: 'https://plumvale.example/download' },
];

// Acme's cells use the plan names, prices and limits of the cases 'Plan picker' and 'Pricing section'.
// Each Plumvale cell names its source by number, in words a screen reader reads with the cell.
const rows: { feature: string; acme: string; plumvale: string; source: number }[] = [
  { feature: 'Price', acme: `Pro, ${formatMoney(8)} per member per month`, plumvale: `Team, ${formatMoney(10)} per member per month`, source: 1 },
  { feature: 'Free plan', acme: 'Yes, up to 3 members', plumvale: 'No, a 30-day trial', source: 1 },
  { feature: 'AI agent responses', acme: '1,000 a month on Pro', plumvale: '500 a month on Team', source: 2 },
  { feature: 'Agent asks before it changes work', acme: 'Yes', plumvale: 'No', source: 3 },
  { feature: 'Export to PDF', acme: 'Yes, on Pro', plumvale: 'Yes, on Team', source: 4 },
  { feature: 'Single sign-on', acme: 'No', plumvale: 'Yes, on Team', source: 5 },
  { feature: 'Desktop app that works offline', acme: 'No', plumvale: 'Yes', source: 6 },
];

export default function ComparisonPageTable() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="xxlarge">
          <PageHeader
            level={1}
            eyebrow="Compare"
            title="Acme and Plumvale"
            lede="Both help a team plan its work with an AI agent. Here is where they differ, so you can pick the one that fits."
          />
          {/* The one main action, with the same label as the rest of the site. */}
          <Cluster>
            <Button size="large" type="primary" state="enabled" label="Sign Up" href="/sign-up" />
          </Cluster>
        </Stack>
        <PageSection gap="xxlarge">
          <SectionIntro id="comparison-page-pick" name="When to pick which" />
          <Grid columns={2}>
            {picks.map((p) => (
              <Surface key={p.name} padding="medium">
                <Stack gap="medium">
                  <Heading level={3} size="h6">{`Pick ${p.name} when`}</Heading>
                  <List items={p.items} size="body2" marker="dot" />
                </Stack>
              </Surface>
            ))}
          </Grid>
        </PageSection>
        <PageSection gap="xxlarge">
          <SectionIntro id="comparison-page-features" name="Feature by feature" />
          <Stack gap="medium">
            {/* A named region that scrolls sideways on a phone, so the page never does. */}
            <TableContainer aria-label="Acme and Plumvale compared" minWidth="40rem">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Feature</TableHeaderCell>
                  <TableHeaderCell>Acme</TableHeaderCell>
                  <TableHeaderCell>Plumvale</TableHeaderCell>
                </TableRow>
              </TableHeader>
              {rows.map((row) => (
                <TableRow key={row.feature}>
                  <TableCell rowHeader>{row.feature}</TableCell>
                  <TableCell>{row.acme}</TableCell>
                  <TableCell>{`${row.plumvale} (Source ${row.source})`}</TableCell>
                </TableRow>
              ))}
            </TableContainer>
            {/* The sources sit under the table, out of its scroll region. Another site opens in a new tab and says so. */}
            <Stack gap="small">
              <Paragraph size="body2" tone="secondary" measure="none">Sources for Plumvale. Checked on Nov 16, 2026, on Plumvale's public pages.</Paragraph>
              <List
                size="body2"
                marker="number"
                items={sources.map((src) => (
                  <Link key={src.href} href={src.href} size="body2" openInNewTab announceNewTab>{src.label}</Link>
                ))}
              />
            </Stack>
          </Stack>
        </PageSection>
      </Stack>
    </PageShell>
  );
}
```

## Option: Table with a switch that fills one side

Use when: The table is long, and a visitor reads one side at a time.

Uses: `Button`, `Card`, `Cluster`, `Grid`, `Link`, `List`, `PageHeader`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `SegmentedControl`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `formatMoney`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import Card from 'oneslash-design-system/components/card';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Button from 'oneslash-design-system/components/button';
import Link from 'oneslash-design-system/components/link';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Cluster, Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

const sides = [
  { value: 'both', label: 'Both' },
  { value: 'acme', label: 'Acme' },
  { value: 'plumvale', label: 'Plumvale' },
];

// Every claim about Plumvale comes from one of its public pages, listed under the table by number.
const sources = [
  { label: 'Plumvale pricing', href: 'https://plumvale.example/pricing' },
  { label: 'Plumvale plan limits', href: 'https://plumvale.example/help/limits' },
  { label: 'Plumvale agent help', href: 'https://plumvale.example/help/agent' },
  { label: 'Plumvale export help', href: 'https://plumvale.example/help/export' },
  { label: 'Plumvale security', href: 'https://plumvale.example/security' },
  { label: 'Plumvale downloads', href: 'https://plumvale.example/download' },
];

// Acme's cells use the plan names, prices and limits of the cases 'Plan picker' and 'Pricing section'.
// Each Plumvale cell names its source by number, in words a screen reader reads with the cell.
const rows: { feature: string; acme: string; plumvale: string; source: number }[] = [
  { feature: 'Price', acme: `Pro, ${formatMoney(8)} per member per month`, plumvale: `Team, ${formatMoney(10)} per member per month`, source: 1 },
  { feature: 'Free plan', acme: 'Yes, up to 3 members', plumvale: 'No, a 30-day trial', source: 1 },
  { feature: 'AI agent responses', acme: '1,000 a month on Pro', plumvale: '500 a month on Team', source: 2 },
  { feature: 'Agent asks before it changes work', acme: 'Yes', plumvale: 'No', source: 3 },
  { feature: 'Export to PDF', acme: 'Yes, on Pro', plumvale: 'Yes, on Team', source: 4 },
  { feature: 'Single sign-on', acme: 'No', plumvale: 'Yes, on Team', source: 5 },
  { feature: 'Desktop app that works offline', acme: 'No', plumvale: 'Yes', source: 6 },
];

// Fair to both: each says when a visitor should pick it, and the middle card says when to use the two together.
const picks = [
  {
    title: 'Pick Acme when',
    checks: ['Your team plans its work in threads.', 'You want an agent that reads the thread and asks before it changes shared work.', 'A small team wants a free plan.'],
  },
  {
    title: 'Pick both when',
    checks: ['One team plans in threads and another writes long documents.', 'You want to try Acme on one project before you move the rest.'],
    accent: true,
  },
  {
    title: 'Pick Plumvale when',
    checks: ['Your team works mostly in long documents.', 'You need single sign-on today.', 'You want a desktop app that works offline.'],
  },
];

export default function ComparisonPageHighlight() {
  const [side, setSide] = useState('both');
  // True or false, never left out, so the fill fades in and out
  const acme = side === 'acme';
  const plumvale = side === 'plumvale';
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="xxlarge">
          <PageHeader
            level={1}
            eyebrow="Compare"
            title="Acme and Plumvale"
            lede="Both help a team plan its work with an AI agent. Here is where they differ, so you can pick the one that fits."
          />
          {/* The one main action, with the same label as the rest of the site. */}
          <Cluster>
            <Button size="large" type="primary" state="enabled" label="Sign Up" href="/sign-up" />
          </Cluster>
        </Stack>
        <PageSection gap="xxlarge">
          <SectionIntro id="comparison-page-highlight-features" name="Feature by feature" />
          <Stack gap="large">
            {/* Fills one column and leaves the other as it is, so both stay easy to read. */}
            <Cluster>
              <SegmentedControl aria-label="Highlight" width="fit" options={sides} value={side} onChange={setSide} />
            </Cluster>
            <Stack gap="medium">
              {/* Narrow enough that both products are in view on a phone, so a pick shows at once. */}
              <TableContainer aria-label="Acme and Plumvale compared" minWidth="18rem">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Feature</TableHeaderCell>
                    <TableHeaderCell highlighted={acme}>Acme</TableHeaderCell>
                    <TableHeaderCell highlighted={plumvale}>Plumvale</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                {rows.map((row) => (
                  <TableRow key={row.feature}>
                    <TableCell rowHeader>{row.feature}</TableCell>
                    <TableCell highlighted={acme}>{row.acme}</TableCell>
                    <TableCell highlighted={plumvale}>{`${row.plumvale} (Source ${row.source})`}</TableCell>
                  </TableRow>
                ))}
              </TableContainer>
              {/* The sources sit under the table, out of its scroll region. Another site opens in a new tab and says so. */}
              <Stack gap="small">
                <Paragraph size="body2" tone="secondary" measure="none">Sources for Plumvale. Checked on Nov 16, 2026, on Plumvale's public pages.</Paragraph>
                <List
                  size="body2"
                  marker="number"
                  items={sources.map((src) => (
                    <Link key={src.href} href={src.href} size="body2" openInNewTab announceNewTab>{src.label}</Link>
                  ))}
                />
              </Stack>
            </Stack>
          </Stack>
        </PageSection>
        <PageSection gap="xxlarge">
          <SectionIntro id="comparison-page-highlight-pick" name="When to pick which" />
          <Grid columns={3}>
            {picks.map((pick) => (
              <Card key={pick.title} title={pick.title} checks={pick.checks} accent={pick.accent} />
            ))}
          </Grid>
        </PageSection>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple and Android an app has no comparison page. It lives on the site.
