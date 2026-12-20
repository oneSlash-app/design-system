'use client';
import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Tag from '../../components/tag';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatMoney } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';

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
