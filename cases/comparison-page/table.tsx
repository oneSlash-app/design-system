'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import SectionIntro from '../../components/sectionIntro';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Button from '../../components/button';
import Link from '../../components/link';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatMoney } from '../../components/formatNumber';
import { Cluster, Grid, PageSection, Stack } from '../../components/layout';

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
