# Status in a row

A row in a table or a list says what state its thing is in, such as an invoice, a plan or a connection. ODS has no separate Badge part, because `Tag` does a Badge's job.

For: an app

## Do

- Use `Tag` for a state in a row, with `size="small"`. ODS has no Badge part: a second part for the same job would mark the same states two ways.
- Show the word every time. The dot alone means nothing to a screen reader or to a person who cannot tell the colors apart.
- Use `variant="dot"` for a state that changes and may need the person: 'Past due', 'Canceling', 'Connected'.
- Give the dot a color only when the state needs action: `color="error"` for 'Past due', `color="warning"` for 'Canceling'. One exception: `color="info"` for a charge that has not happened yet, 'Upcoming', so it does not read as paid. A usual state, such as 'Connected', keeps the grey dot.
- Use `variant="textOnly"` with no color for a settled record: 'Paid', 'Refunded'.
- Write one word or two, in sentence case: 'Past due', 'Needs reconnecting'.
- Put the Tag in a 'Status' column, or at the end of the row's text. It is not clickable.

## Don't

- Do not show a dot with no word, or a color with no word.
- Do not color a settled state. A green 'Paid' on every row hides the one red 'Past due'.
- Do not write the word in Title Case ('Past Due') or as a sentence ('Your payment is late').
- Do not fill the Tag with `variant="contained"` for a status in a row. A filled Tag is a label the person picks.
- Do not make the Tag a button. A status that opens something is a row action, in the More menu.
- Do not draw the dot by hand.

## Option: A dot and a word

Use when: The state changes and may need the person: Past due, Canceling, Connected.

Uses: `Center`, `Heading`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Tag from 'oneslash-design-system/components/tag';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Stack } from 'oneslash-design-system/components/layout';

type Color = 'error' | 'warning' | undefined;

// A real app reads these from the server.
const workspaces: { id: string; name: string; plan: string; status: string; color: Color }[] = [
  { id: 'acme', name: 'Acme', plan: 'Pro', status: 'Past due', color: 'error' },
  { id: 'acme-labs', name: 'Acme Labs', plan: 'Pro', status: 'Canceling', color: 'warning' },
  { id: 'acme-studio', name: 'Acme Studio', plan: 'Pro', status: 'Active', color: undefined },
];

export default function StatusLabelDot() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={2} size="h5">Workspaces</Heading>
        <TableContainer aria-label="Workspaces" minWidth="480px">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Workspace</TableHeaderCell>
              <TableHeaderCell width="100px">Plan</TableHeaderCell>
              <TableHeaderCell width="160px">Status</TableHeaderCell>
            </TableRow>
          </TableHeader>
          {workspaces.map((w) => (
            <TableRow key={w.id}>
              <TableCell>{w.name}</TableCell>
              <TableCell width="100px">{w.plan}</TableCell>
              <TableCell width="160px">
                {/* The word is always there. Only a state that needs action gets a color: 'Active' keeps the grey dot. */}
                <Tag variant="dot" size="small" color={w.color} label={w.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableContainer>
      </Stack>
    </Center>
  );
}
```

## Option: A word alone

Use when: The record is settled and nothing is left to do: Paid, Refunded.

Uses: `Center`, `Heading`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `formatMoney`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Tag from 'oneslash-design-system/components/tag';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a `Label` with a small filled circle as its image and the word, colored with a semantic style only when the state needs action. On Android use a leading dot and the word in a `Text`.
