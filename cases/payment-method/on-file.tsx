'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Alert from '../../components/alert';
import Surface from '../../components/surface';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads these from the server. Only the brand, the last four digits and the expiry ever reach the page.
const card = { brand: 'Visa', last4: '4821', month: 8, year: 2028 };
const today = { month: 11, year: 2026 };
const plan: 'Free' | 'Pro' = 'Free';

// A paid plan needs a card, so Remove is not offered. The Free plan needs none.
const planNeedsCard = plan !== 'Free';
const monthsLeft = (card.year - today.year) * 12 + (card.month - today.month);
const expiry = `${String(card.month).padStart(2, '0')}/${String(card.year % 100).padStart(2, '0')}`;
const name = `${card.brand} ending in ${card.last4}`;

export default function PaymentMethodOnFile() {
  const [removed, setRemoved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [removing, setRemoving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const cancelRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const removeRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const backToRemove = useRef(false);

  // On unmount it stops the request and closes every toast it opened.
  useEffect(() => () => {
    clearTimeout(timer.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  // The row's Buttons swap in place, so focus follows: to Cancel when the question opens, back to Remove when it is cancelled.
  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
    else if (backToRemove.current) {
      backToRemove.current = false;
      removeRef.current?.focus();
    }
  }, [confirming]);

  function handleCancel() {
    backToRemove.current = true;
    setConfirming(false);
  }

  function handleRemove() {
    if (removing) return;
    setRemoving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setRemoving(false);
      setConfirming(false);
      setRemoved(true);
      toastIds.current.push(toast({ type: 'success', message: `${name} removed.` }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <SettingsSection title="Payment method" description="Pays for Acme's plan.">
        {removed ? (
          <Stack gap="medium" align="start">
            <Paragraph measure="none">No payment method.</Paragraph>
            {/* A real app hands off to its payment provider's own page here. The page never takes card details. */}
            <Button size="small" type="secondary" state="enabled" label="Add Payment Method" aria-label="Add payment method, opens in a new tab" actionIcon="ExternalLink" href="https://acme.example/billing/payment-method" openInNewTab />
          </Stack>
        ) : (
          <Stack gap="medium">
            {/* A month ahead of the expiry, the page says so. */}
            {monthsLeft <= 1 && monthsLeft >= 0 && (
              <Alert type="warning" variant="inline" autoDismiss={false} message={`This card expires on ${expiry}. Update it before then.`} />
            )}
            <Surface padding="small">
              <Cluster justify="between" gap="medium">
                <Stack gap="small">
                  <Paragraph measure="none">{name}</Paragraph>
                  <Paragraph tone="secondary" size="body2" measure="none">{`Expires ${expiry}`}</Paragraph>
                </Stack>
                {confirming ? (
                  <Cluster gap="small">
                    <Paragraph size="body2" measure="none">Remove this card?</Paragraph>
                    <Button ref={cancelRef} size="small" type="tertiary" state={removing ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel removing ${name}`} onClickButton={handleCancel} />
                    <Button size="small" type="primary" color="danger" state="enabled" label="Remove" aria-label={`Remove ${name}`} loading={removing} onClickButton={handleRemove} />
                  </Cluster>
                ) : (
                  <Cluster gap="small">
                    {/* Updating the card happens on the provider's page, so Update is a link out. */}
                    <Button size="small" type="tertiary" state="enabled" label="Update" aria-label={`Update ${name}, opens in a new tab`} actionIcon="ExternalLink" href="https://acme.example/billing/payment-method" openInNewTab />
                    {!planNeedsCard && (
                      <Button ref={removeRef} size="small" type="tertiary" state="enabled" label="Remove" aria-label={`Remove ${name}`} onClickButton={() => setConfirming(true)} />
                    )}
                  </Cluster>
                )}
              </Cluster>
            </Surface>
            {planNeedsCard && <Paragraph tone="secondary" size="body2" measure="none">Pro needs a card on file. Downgrade to Free to remove it.</Paragraph>}
          </Stack>
        )}
      </SettingsSection>
    </Center>
  );
}
