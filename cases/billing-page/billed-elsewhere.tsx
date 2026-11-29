'use client';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Progress from '../../components/progress';
import SettingsSection from '../../components/settingsSection';
import TitleBar from '../../components/titleBar';
import { Center, Stack } from '../../components/layout';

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
