'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { formatMoney } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

export default function PlanChangeConfirmUpgrade() {
  // Opens on the confirm, as if the person just chose Upgrade to Pro.
  const [open, setOpen] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [plan, setPlan] = useState('Free');
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleClose() {
    if (upgrading) return;
    setOpen(false);
  }

  function handleUpgrade() {
    if (upgrading) return;
    setUpgrading(true);
    // Stands in for the request to the server. A real app charges the card on file here, never in this page.
    timer.current = setTimeout(() => {
      setUpgrading(false);
      setOpen(false);
      // The plan line on the page says it: 'Acme is on Pro.' No toast.
      setPlan('Pro');
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="medium">
        <Heading level={2} size="h5">Plan</Heading>
        <Paragraph tone="secondary" size="body2" measure="none">{`Acme is on ${plan}.`}</Paragraph>
        {plan === 'Free' && (
          <Cluster>
            <Button size="small" type="primary" state="enabled" label="Upgrade to Pro" onClickButton={() => setOpen(true)} />
          </Cluster>
        )}
      </Stack>
      <Modal
        isOpen={open}
        size="small"
        title="Upgrade to Pro"
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={upgrading ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state="enabled" label="Upgrade to Pro" loading={upgrading} onClickButton={handleUpgrade} />
          </>
        }
      >
        <Paragraph measure="none">{`You pay ${formatMoney(12)} today for the 15 days left in November, then ${formatMoney(24)} each month.`}</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">{`Pro is ${formatMoney(8)} per member per month. The card ending in 4821 pays for it.`}</Paragraph>
      </Modal>
    </Center>
  );
}
