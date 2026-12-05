# Comparison with another product

A visitor to the public site is choosing between this product and one other, and wants a fair side-by-side view.

For: a marketing site

## Do

- Follow the rule 'A site promises only what the app does, in the app's words': name each feature as the app names it.
- Open the page with `PageHeader` at level 1. Name both products in the title.
- Put a short 'When to pick which' section next, in a `Grid` of two `Surface`s, one for each product.
- Be fair to the other product. Say what it does well, and when a visitor should pick it.
- Put the table in `TableContainer` with an `aria-label` and a `minWidth`, as the case 'Plan comparison' does, so it scrolls in its region on a phone.
- Put each feature in `TableCell rowHeader`, so a screen reader says it with each cell.
- Write 'Yes' and 'No' in words, with a short note when it helps, such as 'Yes, up to 3 members'.
- Give every claim about the other product a source: a link to its public page in the row's last column.
- Say when the table was checked, under it: 'Checked on Nov 16, 2026, on Northwind's public pages.'
- Ask for one main action, as the rule 'A marketing page asks for one main action, in the same words everywhere' says: 'Sign Up'.

## Don't

- Do not add a row about the other product with no source.
- Do not show a check mark or a cross with no words.
- Do not leave out the rows where the other product does better.
- Do not compare against a plan or a price of your own that the app does not have.
- Do not compare more than two products on one page. Make one page for each.

## Example: Table with sources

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
    name: 'Northwind',
    items: ['Your team works mostly in long documents.', 'You need single sign-on today.', 'You want a desktop app that works offline.'],
  },
];

// Acme's cells use the plan names, prices and limits of the cases 'Plan picker' and 'Pricing section'.
// Every claim about Northwind links the public page it came from.
const rows: { feature: string; acme: string; northwind: string; source: { label: string; href: string } }[] = [
  { feature: 'Price', acme: `Pro, ${formatMoney(8)} per member per month`, northwind: `Team, ${formatMoney(10)} per member per month`, source: { label: 'Northwind pricing', href: 'https://northwind.example/pricing' } },
  { feature: 'Free plan', acme: 'Yes, up to 3 members', northwind: 'No, a 30-day trial', source: { label: 'Northwind pricing', href: 'https://northwind.example/pricing' } },
  { feature: 'AI agent responses', acme: '1,000 a month on Pro', northwind: '500 a month on Team', source: { label: 'Northwind plan limits', href: 'https://northwind.example/help/limits' } },
  { feature: 'Agent asks before it changes work', acme: 'Yes', northwind: 'No', source: { label: 'Northwind agent help', href: 'https://northwind.example/help/agent' } },
  { feature: 'Export to PDF', acme: 'Yes, on Pro', northwind: 'Yes, on Team', source: { label: 'Northwind export help', href: 'https://northwind.example/help/export' } },
  { feature: 'Single sign-on', acme: 'No', northwind: 'Yes, on Team', source: { label: 'Northwind security', href: 'https://northwind.example/security' } },
  { feature: 'Desktop app that works offline', acme: 'No', northwind: 'Yes', source: { label: 'Northwind downloads', href: 'https://northwind.example/download' } },
];

export default function ComparisonPageTable() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="xxlarge">
          <PageHeader
            level={1}
            eyebrow="Compare"
            title="Acme and Northwind"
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
            <TableContainer aria-label="Acme and Northwind compared" minWidth="44rem">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Feature</TableHeaderCell>
                  <TableHeaderCell>Acme</TableHeaderCell>
                  <TableHeaderCell>Northwind</TableHeaderCell>
                  <TableHeaderCell>Source</TableHeaderCell>
                </TableRow>
              </TableHeader>
              {rows.map((row) => (
                <TableRow key={row.feature}>
                  <TableCell rowHeader>{row.feature}</TableCell>
                  <TableCell>{row.acme}</TableCell>
                  <TableCell>{row.northwind}</TableCell>
                  {/* The page the claim came from, so a visitor can check it. */}
                  <TableCell>
                    <Link href={row.source.href} size="body2">{row.source.label}</Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableContainer>
            <Paragraph size="body2" tone="secondary" measure="none">Checked on Nov 16, 2026, on Northwind's public pages.</Paragraph>
          </Stack>
        </PageSection>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple and Android an app has no comparison page. It lives on the site.
