'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import SectionIntro from '../../components/sectionIntro';
import SegmentedControl from '../../components/segmentedControl';
import Card from '../../components/card';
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
