# Billing page

A workspace pays for a plan. One page says what it pays for, what it has used, how it pays and what it has paid.

For: an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Put these `SettingsSection`s in this order under a `TitleBar` named 'Billing': Plan, Usage, Payment method, Invoices. The danger section, if any, comes last.
- Show in Plan the plan's name, its price, 'Renews on Dec 1, 2026.' and one 'Change Plan' Button. The price names its unit: '$8.00 per member per month'.
- Show the usage as the case 'Usage against limits' says, and the payment method as the case 'Payment method' says.
- Show the last three invoices in a short table with a Download link on each row, and a 'See All Invoices' link to the case 'Invoices'.
- Show a plan that ends as a `warning` dot `Tag` 'Canceling'. Add the line 'Pro ends on Dec 1, 2026.' and a primary 'Resume Plan' Button in place of 'Change Plan'.
- Show a payment that failed as an `error` inline `Alert` at the top, with the date to fix it by: 'Your last payment did not go through. Update the payment method by Nov 30, 2026 to keep Pro.'
- Add an error dot `Tag` 'Past due' by the plan name.
- Put 'End plan' in a `SettingsSection tone="danger"` as the case 'Danger zone' says. Confirm 'End Plan' in a small `Modal` that says what stays on until when and what is kept. It is confirmed because paid features stop on a date the person must see.
- Show a person who cannot change billing every section as text, with no Buttons, and one line: 'Only admins can change billing.'
- Say who pays and where for a plan billed elsewhere: 'Ben Carter pays for this plan through an app store.' Say who can change it.
- Leave out every control, price, card and invoice on a plan billed elsewhere.
- Show a status as the case 'Status in a row' says: 'Past due' and 'Canceling' as dots, 'Paid' as text.
- Say the day a trial ends and the amount charged then, with how it is counted.
- Show a trial as a grey dot `Tag` 'Trial' by the plan name, as the case 'Status in a row' says. Then say 'Acme is on a free trial of Pro until Dec 1, 2026.' and 'Then Acme pays $24.00 each month: 3 members at $8.00 per member per month.'
- Offer a primary 'Add Payment Method' when a trial has no card. With a card, say 'Your card is charged $24.00 on Dec 1, 2026.' and offer a tertiary 'End Trial'.
- Confirm 'End Trial' in a small `Modal` titled 'End Trial': 'Acme moves to Free now. Nothing is charged.' 'Cancel' comes first, as the rule 'A confirm says exactly what will happen' says.

## Don't

- Do not collect or show a card number. A card is only 'Visa ending in 4821', and it changes on the payment provider's own page.
- Do not show Change Plan, Update or End Plan to someone who cannot use them. Show the text and the line that says who can.
- Do not leave a failed payment without the date it must be fixed by.
- Do not end the plan on the first click. Ask in a Modal first.
- Do not name the action 'Cancel Plan' or 'Cancel Trial'. It would sit beside 'Cancel' in the confirm.
- Do not show a plan billed elsewhere with a 'Change Plan' Button that does nothing. Say where to change it.
- Do not write 'Canceled' for a plan that is still on. Say 'Canceling' and when it ends.
- Do not say 'Your trial ends soon' with no date or no amount.

## Option: An admin pays here

Use when: The person who manages billing changes the plan, the card and the cancel on this page.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `Link`, `Modal`, `Paragraph`, `Progress`, `SettingsSection`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `TitleBar`, `formatMoney`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
import Alert from 'oneslash-design-system/components/alert';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Progress from 'oneslash-design-system/components/progress';
import Tag from 'oneslash-design-system/components/tag';
import Link from 'oneslash-design-system/components/link';
import Button from 'oneslash-design-system/components/button';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import TitleBar from 'oneslash-design-system/components/titleBar';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app passes the router from its framework, such as Next's useRouter().
const router = { push: (url: string) => console.info(`Go to ${url}`) };

// A real app reads this from the person's role. Only an admin can change billing.
const isAdmin = true;

// A real app reads this from the server: set when the last payment failed.
const failedPayment: { fixBy: string } | null = { fixBy: 'Nov 30, 2026' };

const invoices = [
  { id: 'inv-0', kind: 'charge', date: 'Nov 1, 2026', amount: 24, status: 'Paid' },
  { id: 'ref-1', kind: 'refund', date: 'Oct 16, 2026', amount: -12, status: 'Issued' },
  { id: 'inv-1', kind: 'charge', date: 'Oct 1, 2026', amount: 24, status: 'Paid' },
];

export default function BillingPageSelfServe() {
  const [canceling, setCanceling] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Stands in for the request to the server.
  function request(done: () => void) {
    if (busy) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      setBusy(false);
      done();
    }, 1200);
  }

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleClose() {
    if (busy) return;
    setConfirmOpen(false);
  }

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <TitleBar title="Billing" />
        {failedPayment && (
          <Alert type="error" variant="inline" autoDismiss={false} message={`Your last payment did not go through. Update the payment method by ${failedPayment.fixBy} to keep Pro.`} />
        )}
        <SettingsSection id="billing-page-plan" title="Plan" description="What Acme pays for.">
          <Stack gap="small">
            <Cluster gap="small">
              <Heading level={3} size="h6">Pro</Heading>
              {failedPayment && <Tag variant="dot" size="small" color="error" label="Past due" />}
              {canceling && <Tag variant="dot" size="small" color="warning" label="Canceling" />}
            </Cluster>
            <Paragraph size="body2" measure="none">{`${formatMoney(8)} per member per month`}</Paragraph>
            <Paragraph tone="secondary" size="body2" measure="none">{canceling ? 'Pro ends on Dec 1, 2026.' : 'Renews on Dec 1, 2026.'}</Paragraph>
          </Stack>
          {isAdmin ? (
            <Cluster gap="small">
              {canceling ? (
                <Button size="small" type="primary" state="enabled" label="Resume Plan" loading={busy} onClickButton={() => request(() => setCanceling(false))} />
              ) : (
                <Button size="small" type="secondary" state="enabled" label="Change Plan" onClickButton={() => router.push('/settings/billing/plans')} />
              )}
            </Cluster>
          ) : (
            <Paragraph tone="secondary" size="body2" measure="none">Only admins can change billing.</Paragraph>
          )}
        </SettingsSection>
        <SettingsSection id="billing-page-usage" title="Usage" description="This month.">
          <Stack gap="medium">
            <Progress label="AI agent responses" value={312} max={1000} unit="responses" />
            <Paragraph tone="secondary" size="body2" measure="none">Resets on Dec 1.</Paragraph>
            <Progress label="Members" value={3} max={null} unit="members" />
          </Stack>
        </SettingsSection>
        <SettingsSection id="billing-page-payment" title="Payment method" description="Pays for Acme's plan.">
          <Surface padding="small">
            <Cluster justify="between" gap="medium">
              <Stack gap="small">
                <Paragraph measure="none">Visa ending in 4821</Paragraph>
                <Paragraph tone="secondary" size="body2" measure="none">Expires 08/28</Paragraph>
              </Stack>
              {isAdmin && (
                // A real app hands off to its payment provider's own page here. The page never takes card details.
                <Button size="small" type="tertiary" state="enabled" label="Update" aria-label="Update Visa ending in 4821, opens in a new tab" actionIcon={ExternalLink} href="https://acme.example/billing/payment-method" openInNewTab />
              )}
            </Cluster>
          </Surface>
          {/* Pro needs a card, so there is no Remove here. */}
          <Paragraph tone="secondary" size="body2" measure="none">Pro needs a card on file. Downgrade to Free to remove it.</Paragraph>
        </SettingsSection>
        <SettingsSection id="billing-page-invoices" title="Invoices" description="The last three.">
          <TableContainer aria-label="Recent invoices" minWidth="520px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="140px">Date</TableHeaderCell>
                <TableHeaderCell width="110px" align="right">Amount</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell width="130px">Download</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {invoices.map((inv) => (
              <TableRow key={inv.id}>
                <TableCell width="140px">{inv.date}</TableCell>
                <TableCell width="110px" align="right">{formatMoney(inv.amount)}</TableCell>
                <TableCell><Tag variant="textOnly" size="small" label={inv.status} /></TableCell>
                <TableCell width="130px">
                  {/* A real app links to the file on its own server. */}
                  <Button size="small" type="tertiary" state="enabled" label="Download" aria-label={`Download ${inv.kind === 'refund' ? 'refund' : 'invoice'} for ${inv.date}, opens in a new tab`} actionIcon={ExternalLink} href={`https://acme.example/invoices/${inv.id}.pdf`} openInNewTab />
                </TableCell>
              </TableRow>
            ))}
          </TableContainer>
          <Link href="/settings/billing/invoices" size="body2">See All Invoices</Link>
        </SettingsSection>
        {isAdmin && !canceling && (
          // The last section on the page, in the danger color, as the case 'Danger zone' says.
          <SettingsSection id="billing-page-cancel" tone="danger" title="End plan" description="Pro stays on until Dec 1, 2026.">
            <Paragraph size="body2" measure="none">Acme goes back to Free on Dec 1, 2026. Its members and messages stay.</Paragraph>
            <Cluster>
              <Button size="small" type="secondary" state="enabled" label="End Plan" onClickButton={() => setConfirmOpen(true)} />
            </Cluster>
          </SettingsSection>
        )}
      </Stack>
      <Modal
        isOpen={confirmOpen}
        size="small"
        title="End Plan"
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state="enabled" label="End Plan" loading={busy} onClickButton={() => request(() => { setConfirmOpen(false); setCanceling(true); })} />
          </>
        }
      >
        <Paragraph measure="none">Pro stays on until Dec 1, 2026. After that Acme is on Free, which allows 3 members and 50 AI agent responses a month.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Nothing is deleted. You can resume the plan until then.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Option: Billed elsewhere

Use when: An app store bills the plan, or another person pays for it, so this page only says who pays and where to change it.

Uses: `Center`, `Heading`, `Paragraph`, `Progress`, `SettingsSection`, `Stack`, `TitleBar`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Progress from 'oneslash-design-system/components/progress';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import TitleBar from 'oneslash-design-system/components/titleBar';
import { Center, Stack } from 'oneslash-design-system/components/layout';

export default function BillingPageBilledElsewhere() {
  return (
    <Center width="page">
      <Stack gap="xlarge">
        <TitleBar title="Billing" />
        <SettingsSection id="billing-elsewhere-plan" title="Plan" description="What Acme pays for.">
          <Stack gap="small">
            <Heading level={3} size="h6">Pro</Heading>
            <Paragraph tone="secondary" size="body2" measure="none">Renews on Dec 1, 2026.</Paragraph>
          </Stack>
          {/* No price, card or invoice: the app store that bills this plan keeps them. The page says who pays, where, and who can change it. */}
          <Paragraph size="body2" measure="none">Ben Carter pays for this plan through an app store. Only Ben Carter can change or cancel it, in the app store settings on the device that bought it.</Paragraph>
        </SettingsSection>
        <SettingsSection id="billing-elsewhere-usage" title="Usage" description="This month.">
          <Stack gap="medium">
            <Progress label="AI agent responses" value={312} max={1000} unit="responses" />
            <Paragraph tone="secondary" size="body2" measure="none">Resets on Dec 1.</Paragraph>
          </Stack>
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Option: A free trial

Use when: The workspace is in a free trial of a paid plan.

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `Modal`, `Paragraph`, `Progress`, `SettingsSection`, `Stack`, `Surface`, `Tag`, `TitleBar`, `formatMoney`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import Modal from 'oneslash-design-system/components/modal';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Progress from 'oneslash-design-system/components/progress';
import Tag from 'oneslash-design-system/components/tag';
import Button from 'oneslash-design-system/components/button';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import TitleBar from 'oneslash-design-system/components/titleBar';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app passes the router from its framework, such as Next's useRouter().
const router = { push: (url: string) => console.info(`Go to ${url}`) };

// A real app reads these from the server. The price and the members match the case 'Plan picker'.
const members = 3;
const pricePerMember = 8;
const trialEnds = 'Dec 1, 2026';

// A real app reads this from the server: null when no card is on file.
const card: string | null = 'Visa ending in 4821';

export default function BillingPageTrial() {
  const [trial, setTrial] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const planHeading = useRef<HTMLHeadingElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleClose() {
    if (busy) return;
    setConfirmOpen(false);
  }

  // Stands in for the request to the server. End Trial is gone after it, so focus goes to the plan, which now reads Free.
  function endTrial() {
    if (busy) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      setBusy(false);
      setConfirmOpen(false);
      setTrial(false);
      focusNext.current = () => planHeading.current?.focus({ preventScroll: true });
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <TitleBar title="Billing" />
        <SettingsSection id="billing-page-trial-plan" title="Plan" description="What Acme pays for.">
          {trial ? (
            <Stack gap="small">
              <Cluster gap="small">
                <Heading ref={planHeading} tabIndex={-1} level={3} size="h6">Pro</Heading>
                <Tag variant="dot" size="small" label="Trial" />
              </Cluster>
              <Paragraph size="body2" measure="none">{`Acme is on a free trial of Pro until ${trialEnds}.`}</Paragraph>
              {/* The day it ends, the amount then, and how it is counted. */}
              <Paragraph size="body2" measure="none">
                {`Then Acme pays ${formatMoney(members * pricePerMember)} each month: ${members} members at ${formatMoney(pricePerMember)} per member per month.`}
              </Paragraph>
              {card && (
                <Paragraph tone="secondary" size="body2" measure="none">{`Your card is charged ${formatMoney(members * pricePerMember)} on ${trialEnds}.`}</Paragraph>
              )}
            </Stack>
          ) : (
            <Stack gap="small">
              <Heading ref={planHeading} tabIndex={-1} level={3} size="h6">Free</Heading>
              <Paragraph size="body2" measure="none">{`${formatMoney(0)} per month`}</Paragraph>
              <Paragraph tone="secondary" size="body2" measure="none">The trial ended. Nothing was charged.</Paragraph>
            </Stack>
          )}
          <Cluster gap="small">
            {!trial ? (
              <Button size="small" type="secondary" state="enabled" label="Change Plan" onClickButton={() => router.push('/settings/billing/plans')} />
            ) : card ? (
              <Button size="small" type="tertiary" state="enabled" label="End Trial" onClickButton={() => setConfirmOpen(true)} />
            ) : (
              // A real app hands off to its payment provider's own page here. The page never takes card details.
              <Button size="small" type="primary" state="enabled" label="Add Payment Method" aria-label="Add payment method, opens in a new tab" actionIcon={ExternalLink} href="https://acme.example/billing/payment-method" openInNewTab />
            )}
          </Cluster>
        </SettingsSection>
        <SettingsSection id="billing-page-trial-usage" title="Usage" description="This month.">
          <Stack gap="medium">
            <Progress label="AI agent responses" value={312} max={1000} unit="responses" />
            <Paragraph tone="secondary" size="body2" measure="none">Resets on Dec 1.</Paragraph>
            <Progress label="Members" value={members} max={null} unit="members" />
          </Stack>
        </SettingsSection>
        <SettingsSection id="billing-page-trial-payment" title="Payment method" description="Pays for Acme's plan.">
          {card ? (
            <Surface padding="small">
              <Cluster justify="between" gap="medium">
                <Stack gap="small">
                  <Paragraph measure="none">{card}</Paragraph>
                  <Paragraph tone="secondary" size="body2" measure="none">Expires 08/28</Paragraph>
                </Stack>
                {/* A real app hands off to its payment provider's own page here. */}
                <Button size="small" type="tertiary" state="enabled" label="Update" aria-label={`Update ${card}, opens in a new tab`} actionIcon={ExternalLink} href="https://acme.example/billing/payment-method" openInNewTab />
              </Cluster>
            </Surface>
          ) : (
            <Paragraph measure="none">No payment method.</Paragraph>
          )}
        </SettingsSection>
        <SettingsSection id="billing-page-trial-invoices" title="Invoices" description="The last three.">
          {/* A trial has paid nothing yet. The line says when the first invoice arrives. */}
          <EmptyBox size="small" text="No invoices yet" secondText="Your first invoice appears here after your first payment." />
        </SettingsSection>
      </Stack>
      <Modal
        isOpen={confirmOpen}
        size="small"
        title="End Trial"
        onClose={handleClose}
        actions={
          <>
            {/* 'Cancel' comes first, as in every confirm. */}
            <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state="enabled" label="End Trial" loading={busy} onClickButton={endTrial} />
          </>
        }
      >
        <Paragraph measure="none">Acme moves to Free now. Nothing is charged.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Its members and messages stay.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple a plan bought in the app is managed in the system subscription sheet. Show who pays and open that sheet from one Button, never a card form.
