# Plan comparison

A visitor to the public site wants to see every limit of every plan side by side before signing up.

For: a marketing site

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Show the same plans as the case 'Plan picker', word for word: the names, the prices and what each includes.
- Open the section with `SectionIntro` 'Compare plans', under the plan cards of the case 'Pricing section'.
- Put the table in `TableContainer aria-label="Compare plans" minWidth="40rem"`. It is a named region that scrolls sideways on a phone, as in the case 'Data table page', so the page never does.
- Put the plan names in the header row, after 'Feature', with one `TableHeaderCell` for each plan.
- Put the features in the first column, each in `TableCell rowHeader`, so a screen reader says the feature with each cell: Price, Members, AI agent responses, Storage, Export to PDF and Priority support.
- Write each cell in the plan's own words, such as 'Unlimited members'. Say what a plan has as 'Included' and what is missing as 'Not included'.
- Leave Buttons out of the table. The plan cards above it hold the one action for each plan, as the rule 'A marketing page asks for one main action, in the same words everywhere' says.

## Don't

- Do not show a check mark or a cross with no words.
- Do not build the table from a grid of boxes. A screen reader cannot read it as a table.
- Do not hide the header row on a phone. Let the table scroll sideways in its region.
- Do not put a Button in every column.
- Do not change a price or a limit here without changing it in the cases 'Plan picker', 'Pricing section', 'Comparison with another product' and 'Sign-up from the site' too.
- Do not dim the other columns with tabs. Every plan stays in view.

## Example: Table under the plan cards

Uses: `PageSection`, `PageShell`, `SectionIntro`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `formatMoney`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { PageSection } from 'oneslash-design-system/components/layout';

type PlanId = 'free' | 'pro' | 'business';

// The same plans as the cases 'Plan picker' and 'Pricing section': names, prices and what each includes. A real site reads them from one place.
const plans: { id: PlanId; name: string; price: string; includes: string[] }[] = [
  { id: 'free', name: 'Free', price: `${formatMoney(0)} per month`, includes: ['3 members', '50 AI agent responses a month', '1 GB of storage'] },
  { id: 'pro', name: 'Pro', price: `${formatMoney(8)} per member per month`, includes: ['Unlimited members', '1,000 AI agent responses a month', '50 GB of storage', 'Export to PDF'] },
  { id: 'business', name: 'Business', price: `${formatMoney(16)} per member per month`, includes: ['Unlimited members', '10,000 AI agent responses a month', '500 GB of storage', 'Export to PDF', 'Priority support'] },
];

// One row per limit. A cell is the plan's own words for it, 'Included' when the plan has the feature, or 'Not included'.
const rows: { feature: string; cells: Record<PlanId, string> }[] = [
  { feature: 'Price', cells: { free: `${formatMoney(0)} per month`, pro: `${formatMoney(8)} per member per month`, business: `${formatMoney(16)} per member per month` } },
  { feature: 'Members', cells: { free: '3 members', pro: 'Unlimited members', business: 'Unlimited members' } },
  { feature: 'AI agent responses', cells: { free: '50 AI agent responses a month', pro: '1,000 AI agent responses a month', business: '10,000 AI agent responses a month' } },
  { feature: 'Storage', cells: { free: '1 GB of storage', pro: '50 GB of storage', business: '500 GB of storage' } },
  { feature: 'Export to PDF', cells: { free: 'Not included', pro: 'Included', business: 'Included' } },
  { feature: 'Priority support', cells: { free: 'Not included', pro: 'Not included', business: 'Included' } },
];

export default function PlanComparisonTable() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro name="Compare plans" />
        {/* A named region that scrolls sideways on a phone, so the page never does. The header row stays at every width. */}
        {/* No Buttons here: the plan cards above the table hold the one action for each plan. */}
        <TableContainer aria-label="Compare plans" minWidth="40rem">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Feature</TableHeaderCell>
              {plans.map((p) => (
                <TableHeaderCell key={p.id}>{p.name}</TableHeaderCell>
              ))}
            </TableRow>
          </TableHeader>
          {rows.map((row) => (
            <TableRow key={row.feature}>
              {/* The feature names its row, so a screen reader says it with each cell. */}
              <TableCell rowHeader>{row.feature}</TableCell>
              {plans.map((p) => (
                <TableCell key={p.id}>{row.cells[p.id]}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableContainer>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple an app has no pricing page. The plans are in the app as a `List` with the system purchase sheet, as the case 'Plan picker' says. On iPad or Mac, a `Table` with the plans as columns works too.
