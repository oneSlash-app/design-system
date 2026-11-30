'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatMoney } from '../../components/formatNumber';
import { PageSection } from '../../components/layout';
// The same plans as the cases 'Plan picker' and 'Pricing section': names, prices and what each includes. A real site reads them from one place.
var plans = [
    { id: 'free', name: 'Free', price: "".concat(formatMoney(0), " per month"), includes: ['3 members', '50 AI agent responses a month', '1 GB of storage'] },
    { id: 'pro', name: 'Pro', price: "".concat(formatMoney(8), " per member per month"), includes: ['Unlimited members', '1,000 AI agent responses a month', '50 GB of storage', 'Export to PDF'] },
    { id: 'business', name: 'Business', price: "".concat(formatMoney(16), " per member per month"), includes: ['Unlimited members', '10,000 AI agent responses a month', '500 GB of storage', 'Export to PDF', 'Priority support'] },
];
// One row per limit. A cell is the plan's own words for it, 'Included' when the plan has the feature, or 'Not included'.
var rows = [
    { feature: 'Price', cells: { free: "".concat(formatMoney(0), " per month"), pro: "".concat(formatMoney(8), " per member per month"), business: "".concat(formatMoney(16), " per member per month") } },
    { feature: 'Members', cells: { free: '3 members', pro: 'Unlimited members', business: 'Unlimited members' } },
    { feature: 'AI agent responses', cells: { free: '50 AI agent responses a month', pro: '1,000 AI agent responses a month', business: '10,000 AI agent responses a month' } },
    { feature: 'Storage', cells: { free: '1 GB of storage', pro: '50 GB of storage', business: '500 GB of storage' } },
    { feature: 'Export to PDF', cells: { free: 'Not included', pro: 'Included', business: 'Included' } },
    { feature: 'Priority support', cells: { free: 'Not included', pro: 'Not included', business: 'Included' } },
];
export default function PlanComparisonTable() {
    return (<PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro name="Compare plans"/>
        {/* A named region that scrolls sideways on a phone, so the page never does. The header row stays at every width. */}
        {/* No Buttons here: the plan cards above the table hold the one action for each plan. */}
        <TableContainer aria-label="Compare plans" minWidth="40rem">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Feature</TableHeaderCell>
              {plans.map(function (p) { return (<TableHeaderCell key={p.id}>{p.name}</TableHeaderCell>); })}
            </TableRow>
          </TableHeader>
          {rows.map(function (row) { return (<TableRow key={row.feature}>
              {/* The feature names its row, so a screen reader says it with each cell. */}
              <TableCell rowHeader>{row.feature}</TableCell>
              {plans.map(function (p) { return (<TableCell key={p.id}>{row.cells[p.id]}</TableCell>); })}
            </TableRow>); })}
        </TableContainer>
      </PageSection>
    </PageShell>);
}
