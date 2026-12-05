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

// Every claim about Northwind comes from one of its public pages, listed under the table by number.
const sources = [
  { label: 'Northwind pricing', href: 'https://northwind.example/pricing' },
  { label: 'Northwind plan limits', href: 'https://northwind.example/help/limits' },
  { label: 'Northwind agent help', href: 'https://northwind.example/help/agent' },
  { label: 'Northwind export help', href: 'https://northwind.example/help/export' },
  { label: 'Northwind security', href: 'https://northwind.example/security' },
  { label: 'Northwind downloads', href: 'https://northwind.example/download' },
];

// Acme's cells use the plan names, prices and limits of the cases 'Plan picker' and 'Pricing section'.
// Each Northwind cell names its source by number, in words a screen reader reads with the cell.
const rows: { feature: string; acme: string; northwind: string; source: number }[] = [
  { feature: 'Price', acme: `Pro, ${formatMoney(8)} per member per month`, northwind: `Team, ${formatMoney(10)} per member per month`, source: 1 },
  { feature: 'Free plan', acme: 'Yes, up to 3 members', northwind: 'No, a 30-day trial', source: 1 },
  { feature: 'AI agent responses', acme: '1,000 a month on Pro', northwind: '500 a month on Team', source: 2 },
  { feature: 'Agent asks before it changes work', acme: 'Yes', northwind: 'No', source: 3 },
  { feature: 'Export to PDF', acme: 'Yes, on Pro', northwind: 'Yes, on Team', source: 4 },
  { feature: 'Single sign-on', acme: 'No', northwind: 'Yes, on Team', source: 5 },
  { feature: 'Desktop app that works offline', acme: 'No', northwind: 'Yes', source: 6 },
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
            <TableContainer aria-label="Acme and Northwind compared" minWidth="40rem">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Feature</TableHeaderCell>
                  <TableHeaderCell>Acme</TableHeaderCell>
                  <TableHeaderCell>Northwind</TableHeaderCell>
                </TableRow>
              </TableHeader>
              {rows.map((row) => (
                <TableRow key={row.feature}>
                  <TableCell rowHeader>{row.feature}</TableCell>
                  <TableCell>{row.acme}</TableCell>
                  <TableCell>{`${row.northwind} (Source ${row.source})`}</TableCell>
                </TableRow>
              ))}
            </TableContainer>
            {/* The sources sit under the table, out of its scroll region. Another site opens in a new tab and says so. */}
            <Stack gap="small">
              <Paragraph size="body2" tone="secondary" measure="none">Sources for Northwind. Checked on Nov 16, 2026, on Northwind's public pages.</Paragraph>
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
