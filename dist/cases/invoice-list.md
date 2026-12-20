# Invoices

A billing page lists what the workspace has paid, so an admin can find an invoice, check an amount and keep a copy.

For: an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Show a `TableContainer` named 'Invoices', with `minWidth`, and the columns Date, Description, Amount, Status and Download.
- Write the amount exactly, with `formatMoney`, in a right-aligned column with a right-aligned header: '$24.00'.
- Show the status as the case 'Status in a row' says: 'Paid', 'Refunded' and a refund's 'Issued' as `Tag variant="textOnly"`, and 'Past due' as a dot.
- Show a refund as its own row: what it refunds, the amount with a minus, and the day it was made. Mark a charge 'Refunded' only when all of it came back.
- Write a refund row as 'Refund for Pro plan, Aug 2026' with '-$24.00', or 'Refund for 15 days of Pro, Oct 2026' with '-$12.00' while its charge stays 'Paid'. Put it above the charge it refunds.
- Show the newest first. Add `Pagination` named 'Invoice pages' past 12 invoices, and show none under that.
- Give each 'Download' link a name with the date: 'Download invoice for Nov 1, 2026, opens in a new tab'. Use `Button` with `type="tertiary"`, `href` and `openInNewTab`, with an external-link `actionIcon`.
- Put an upcoming charge in the first row with an 'Upcoming' `Tag variant="dot" color="info"`. Give it no Download link, because no invoice exists yet.
- Add a tertiary 'Why Is This Higher?' Button to that row when the charge is above the plan price. It shows the sum in words in the row, and sets `aria-expanded`. Its label never changes.
- Say in that explanation the regular charge, what is added and why, whether it happens once, and the charge after: 'Your regular charge is $32.00: 4 members at $8.00.'
- Show 'No invoices yet' in an `EmptyBox`, with one line on when the first arrives: 'Your first invoice appears here after your first payment.'
- Show only an amount and a status. Keep a card number, an account number and the name of the payment provider off the page.

## Don't

- Do not show the amount as '$24' or '24.00'. A table shows the exact amount, with its symbol and its currency's decimals.
- Do not show a card number, even a part of it, in an invoice row.
- Do not make the upcoming charge look like a paid invoice, or leave it out of the table when it differs from the plan price.
- Do not name every Download link 'Download'. A screen reader lists the links apart from their rows.
- Do not use an icon-only link named by its icon. Every row would read the same.
- Do not hide the explanation behind a tooltip.
- Do not change the Button's label when the explanation opens. Do not write it in sentence case, 'Why is this higher?'.

## Option: A table of past invoices

Use when: A history of payments, the same amount each month or close to it.

Uses: `Button`, `Center`, `EmptyBox`, `Heading`, `Pagination`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `formatMoney`

```tsx
'use client';
import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import Button from 'oneslash-design-system/components/button';
import Tag from 'oneslash-design-system/components/tag';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Pagination from 'oneslash-design-system/components/pagination';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A refund is a row of its own, with a minus. A charge reads 'Refunded' only when all of it came back.
type Invoice = { id: string; kind: 'charge' | 'refund'; date: string; description: string; amount: number; status: 'Paid' | 'Refunded' | 'Issued' };

// A real app reads these from the server, newest first.
const months = ['Nov 1, 2026', 'Oct 1, 2026', 'Sep 1, 2026', 'Aug 1, 2026', 'Jul 1, 2026', 'Jun 1, 2026', 'May 1, 2026', 'Apr 1, 2026', 'Mar 1, 2026', 'Feb 1, 2026', 'Jan 1, 2026', 'Dec 1, 2025', 'Nov 1, 2025', 'Oct 1, 2025'];
// Each refund by the charge it refunds: all of August, and 15 days of October.
const refunds: Record<string, Invoice> = {
  'Aug 1, 2026': { id: 'ref-0', kind: 'refund', date: 'Aug 6, 2026', description: 'Refund for Pro plan, Aug 2026', amount: -24, status: 'Issued' },
  'Oct 1, 2026': { id: 'ref-1', kind: 'refund', date: 'Oct 16, 2026', description: 'Refund for 15 days of Pro, Oct 2026', amount: -12, status: 'Issued' },
};
const invoices: Invoice[] = months.flatMap((date, i): Invoice[] => {
  const amount = 24;
  const charge: Invoice = {
    id: `inv-${i}`,
    kind: 'charge',
    date,
    description: `Pro plan, ${date.split(' ')[0]} ${date.split(', ')[1]}`,
    amount,
    // Refunded in full, or still Paid when only part came back
    status: refunds[date] && -refunds[date].amount === amount ? 'Refunded' : 'Paid',
  };
  // The refund came later, so it sits above its charge
  return refunds[date] ? [refunds[date], charge] : [charge];
});

const PAGE_SIZE = 12;

export default function InvoiceListTable() {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(invoices.length / PAGE_SIZE);
  const rows = invoices.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={2} size="h5">Invoices</Heading>
        {invoices.length === 0 ? (
          // A new workspace has none. The line says when the first one arrives.
          <EmptyBox size="small" text="No invoices yet" secondText="Your first invoice appears here after your first payment." />
        ) : (
          <>
            <TableContainer aria-label="Invoices" minWidth="640px">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell width="130px">Date</TableHeaderCell>
                  <TableHeaderCell>Description</TableHeaderCell>
                  <TableHeaderCell width="100px" align="right">Amount</TableHeaderCell>
                  <TableHeaderCell width="110px">Status</TableHeaderCell>
                  <TableHeaderCell width="130px">Download</TableHeaderCell>
                </TableRow>
              </TableHeader>
              {rows.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell width="130px">{inv.date}</TableCell>
                  <TableCell>{inv.description}</TableCell>
                  {/* A table shows the exact amount, right-aligned. A refund has a minus: '-$24.00'. */}
                  <TableCell width="100px" align="right">{formatMoney(inv.amount)}</TableCell>
                  <TableCell width="110px">
                    <Tag variant="textOnly" size="small" label={inv.status} />
                  </TableCell>
                  <TableCell width="130px">
                    {/* A real app links to the file on its own server. The name says which invoice and that it opens a tab. */}
                    <Button
                      size="small"
                      type="tertiary"
                      state="enabled"
                      label="Download"
                      aria-label={`Download ${inv.kind === 'refund' ? 'refund' : 'invoice'} for ${inv.date}, opens in a new tab`}
                      actionIcon={ExternalLink}
                      href={`https://acme.example/invoices/${inv.id}.pdf`}
                      openInNewTab
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableContainer>
            {/* Shows nothing under 13 invoices. */}
            <Pagination aria-label="Invoice pages" page={page} pageCount={pageCount} onPageChange={setPage} />
          </>
        )}
      </Stack>
    </Center>
  );
}
```

## Option: The next charge first

Use when: The next charge is not the plan price, for example after a member joined mid-month, so it comes first and says why.

Uses: `Button`, `Center`, `Heading`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `formatMoney`

```tsx
'use client';
import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import Tag from 'oneslash-design-system/components/tag';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the server. The plan is $8.00 a member each month; a fourth member
// joined on Nov 16, so the next charge also covers the 15 days left in November ($8.00 x 15/30).
const perMember = 8;
const members = 4;
const regular = perMember * members;
const added = 4;
const upcoming = { date: 'Dec 1, 2026', description: 'Pro plan, Dec 2026', amount: regular + added };

const paid = [
  { id: 'inv-0', date: 'Nov 1, 2026', description: 'Pro plan, Nov 2026', amount: 24, status: 'Paid' },
  { id: 'inv-1', date: 'Oct 1, 2026', description: 'Pro plan, Oct 2026', amount: 24, status: 'Paid' },
  { id: 'inv-2', date: 'Sep 1, 2026', description: 'Pro plan, Sep 2026', amount: 24, status: 'Paid' },
];

export default function InvoiceListWithUpcoming() {
  const [explaining, setExplaining] = useState(false);

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={2} size="h5">Invoices</Heading>
        <TableContainer aria-label="Invoices" minWidth="640px">
          <TableHeader>
            <TableRow>
              <TableHeaderCell width="130px">Date</TableHeaderCell>
              <TableHeaderCell>Description</TableHeaderCell>
              <TableHeaderCell width="100px" align="right">Amount</TableHeaderCell>
              <TableHeaderCell width="110px">Status</TableHeaderCell>
              <TableHeaderCell width="130px">Download</TableHeaderCell>
            </TableRow>
          </TableHeader>
          {/* The next charge is the first row. It has no invoice yet, so it has no Download link. */}
          <TableRow>
            <TableCell width="130px">{upcoming.date}</TableCell>
            <TableCell>
              <Stack gap="small" align="start">
                {upcoming.description}
                {/* The label never changes. The state is in aria-expanded. */}
                <Button
                  size="small"
                  type="tertiary"
                  state="enabled"
                  label="Why Is This Higher?"
                  aria-expanded={explaining}
                  aria-controls="invoice-list-upcoming-why"
                  onClickButton={() => setExplaining((open) => !open)}
                />
                {explaining && (
                  <Paragraph id="invoice-list-upcoming-why" tone="secondary" size="body2" measure="none">
                      {`Your regular charge is ${formatMoney(regular)}: ${members} members at ${formatMoney(perMember)}. This one is ${formatMoney(upcoming.amount)} because it also adds ${formatMoney(added)} for Omar Reyes, who joined on Nov 16, for the 15 days left in November. It happens once. The charge after this is ${formatMoney(regular)}.`}
                  </Paragraph>
                )}
              </Stack>
            </TableCell>
            <TableCell width="100px" align="right">{formatMoney(upcoming.amount)}</TableCell>
            <TableCell width="110px">
              <Tag variant="dot" size="small" color="info" label="Upcoming" />
            </TableCell>
            <TableCell width="130px">{''}</TableCell>
          </TableRow>
          {paid.map((inv) => (
            <TableRow key={inv.id}>
              <TableCell width="130px">{inv.date}</TableCell>
              <TableCell>{inv.description}</TableCell>
              <TableCell width="100px" align="right">{formatMoney(inv.amount)}</TableCell>
              <TableCell width="110px">
                <Tag variant="textOnly" size="small" label={inv.status} />
              </TableCell>
              <TableCell width="130px">
                {/* A real app links to the file on its own server. */}
                <Button
                  size="small"
                  type="tertiary"
                  state="enabled"
                  label="Download"
                  aria-label={`Download invoice for ${inv.date}, opens in a new tab`}
                  actionIcon={ExternalLink}
                  href={`https://acme.example/invoices/${inv.id}.pdf`}
                  openInNewTab
                />
              </TableCell>
            </TableRow>
          ))}
        </TableContainer>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `Table` of rows with a `Link` to the invoice, and a `DisclosureGroup` for the explanation. On Android use a list with a text button for the invoice.
