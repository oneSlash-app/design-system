'use client';
import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import Modal from '../../components/modal';
import Alert from '../../components/alert';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Progress from '../../components/progress';
import Tag from '../../components/tag';
import Link from '../../components/link';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import TitleBar from '../../components/titleBar';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatMoney } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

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
