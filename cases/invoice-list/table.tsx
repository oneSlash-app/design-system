'use client';
import { useState } from 'react';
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

type Invoice = { id: string; date: string; description: string; amount: number; status: 'Paid' | 'Refunded' };

// A real app reads these from the server, newest first.
const months = ['Nov 1, 2026', 'Oct 1, 2026', 'Sep 1, 2026', 'Aug 1, 2026', 'Jul 1, 2026', 'Jun 1, 2026', 'May 1, 2026', 'Apr 1, 2026', 'Mar 1, 2026', 'Feb 1, 2026', 'Jan 1, 2026', 'Dec 1, 2025', 'Nov 1, 2025', 'Oct 1, 2025'];
const invoices: Invoice[] = months.map((date, i) => ({
  id: `inv-${i}`,
  date,
  description: `Pro plan, ${date.split(' ')[0]} ${date.split(', ')[1]}`,
  amount: 24,
  status: i === 3 ? 'Refunded' : 'Paid',
}));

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
                  {/* A table shows the exact amount, right-aligned. */}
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
                      aria-label={`Download invoice for ${inv.date}, opens in a new tab`}
                      actionIcon="ExternalLink"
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
