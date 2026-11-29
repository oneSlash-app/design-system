'use client';
import Heading from '../../components/heading';
import Tag from '../../components/tag';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatMoney } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';

// A real app reads these from the server.
const payments = [
  { id: 'p0', date: 'Dec 1, 2026', amount: 24, status: 'Upcoming' },
  { id: 'p1', date: 'Nov 1, 2026', amount: 24, status: 'Paid' },
  { id: 'p2', date: 'Oct 1, 2026', amount: 24, status: 'Paid' },
  { id: 'p3', date: 'Sep 1, 2026', amount: 24, status: 'Refunded' },
];

export default function StatusLabelText() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={2} size="h5">Payments</Heading>
        <TableContainer aria-label="Payments" minWidth="480px">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Date</TableHeaderCell>
              <TableHeaderCell width="120px" align="right">Amount</TableHeaderCell>
              <TableHeaderCell width="160px">Status</TableHeaderCell>
            </TableRow>
          </TableHeader>
          {payments.map((p) => (
            <TableRow key={p.id}>
              <TableCell>{p.date}</TableCell>
              <TableCell width="120px" align="right">{formatMoney(p.amount)}</TableCell>
              <TableCell width="160px">
                {p.status === 'Upcoming' ? (
                  // The one exception: a charge that has not happened yet is an info dot, so it does not read as paid.
                  <Tag variant="dot" size="small" color="info" label={p.status} />
                ) : (
                  // A settled record is a word with no dot and no color.
                  <Tag variant="textOnly" size="small" label={p.status} />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableContainer>
      </Stack>
    </Center>
  );
}
