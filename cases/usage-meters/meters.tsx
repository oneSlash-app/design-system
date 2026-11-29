'use client';
import { useState } from 'react';
import Surface from '../../components/surface';
import Paragraph from '../../components/paragraph';
import Progress from '../../components/progress';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import { formatBytes } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app passes the router from its framework, such as Next's useRouter().
const router = { push: (url: string) => console.info(`Go to ${url}`) };

// A real app reads this from the person's role. Only an admin can change the plan.
const canChangePlan = true;

// A real app reads the numbers from the server. This is Free: 50 responses, 3 members and 1 GB.
const GB = 1024 ** 3;
const storage = { used: Math.round(0.85 * GB), limit: GB };

export default function UsageMetersMeters() {
  const [showNotice, setShowNotice] = useState(true);

  return (
    <Center width="page">
      <SettingsSection title="Usage" description="This month, on the Free plan.">
        <Stack gap="large">
          <Stack gap="small">
            {/* At the limit the meter says 'Limit reached' in words. The notice sits under it and names the limit. */}
            <Progress id="usage-meters-responses" label="AI agent responses" value={50} max={50} unit="responses" aria-describedby={showNotice ? 'usage-meters-notice' : undefined} />
            <Paragraph tone="secondary" size="body2" measure="none">Resets on Dec 1.</Paragraph>
            {showNotice && (
              <Surface padding="small">
                <Stack gap="medium">
                  <Stack gap="small">
                    <Paragraph id="usage-meters-notice" measure="none">You&apos;ve used all 50 AI agent responses this month. They start again on December 1.</Paragraph>
                    <Paragraph tone="secondary" size="body2" measure="none">
                      {canChangePlan
                        ? 'The Pro plan gives Acme 1,000 AI agent responses a month.'
                        : 'Ask a workspace admin to upgrade Acme to Pro for more replies.'}
                    </Paragraph>
                  </Stack>
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state="enabled" label="Not Now" onClickButton={() => setShowNotice(false)} />
                    {canChangePlan && (
                      <Button size="small" type="primary" state="enabled" label="Upgrade to Pro" onClickButton={() => router.push('/settings/billing?plan=pro')} />
                    )}
                  </Cluster>
                </Stack>
              </Surface>
            )}
          </Stack>
          <Progress label="Members" value={2} max={3} unit="members" />
          {/* Near the limit the bar turns to a warning, and says so in words. */}
          <Progress label="Storage" value={storage.used} max={storage.limit} valueText={`${formatBytes(storage.used)} of ${formatBytes(storage.limit)}`} />
        </Stack>
      </SettingsSection>
    </Center>
  );
}
