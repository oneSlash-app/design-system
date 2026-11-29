'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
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
  const toastIds = useRef<string[]>([]);

  // On unmount it stops the request and closes every toast it opened.
  useEffect(() => () => {
    clearTimeout(timer.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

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
      setPlan('Pro');
      toastIds.current.push(toast({ type: 'success', message: 'Acme upgraded to Pro.' }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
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
