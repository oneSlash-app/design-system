'use client';
import { ExternalLink } from 'lucide-react';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import { Center, Stack } from '../../components/layout';

export default function PaymentMethodNone() {
  return (
    <Center width="page">
      <SettingsSection title="Payment method" description="Pays for Acme's plan.">
        <Stack gap="medium" align="start">
          <Paragraph measure="none">No payment method.</Paragraph>
          <Paragraph tone="secondary" size="body2" measure="none">Acme is on Free, so it needs none. Add one to upgrade.</Paragraph>
          {/* A real app hands off to its payment provider's own page here. The page never takes card details. */}
          <Button size="small" type="secondary" state="enabled" label="Add Payment Method" aria-label="Add payment method, opens in a new tab" actionIcon={ExternalLink} href="https://acme.example/billing/payment-method" openInNewTab />
        </Stack>
      </SettingsSection>
    </Center>
  );
}
