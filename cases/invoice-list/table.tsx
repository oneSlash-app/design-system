'use client';
import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import Heading from '../../components/heading';
import Button from '../../components/button';
import Tag from '../../components/tag';
import EmptyBox from '../../components/emptyBox';
import Pagination from '../../components/pagination';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatMoney } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';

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
