'use client';
import { useState } from 'react';
import Surface from '../../components/surface';
import Paragraph from '../../components/paragraph';
import Heading from '../../components/heading';
import Progress from '../../components/progress';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatCount } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app passes the router from its framework, such as Next's useRouter().
const router = { push: (url: string) => console.info(`Go to ${url}`) };

// A real app reads this from the person's role. Only an admin can change the plan.
const canChangePlan = true;

// A real app counts these on the server, most first. A count can pass its limit by a few: replies that were
// already running when the limit was reached still finish.
const people = [
  { id: 'dana', name: 'Dana Lee', responses: 21 },
  { id: 'ben', name: 'Ben Carter', responses: 19 },
  { id: 'omar', name: 'Omar Reyes', responses: 13 },
];
const total = people.reduce((sum, p) => sum + p.responses, 0);

export default function UsageMetersByPerson() {
  const [showNotice, setShowNotice] = useState(true);

  return (
    <Center width="page">
      <SettingsSection title="Usage" description="This month, on the Free plan.">
        <Stack gap="large">
          <Stack gap="small">
            <Progress label="AI agent responses" value={total} max={50} unit="responses" aria-describedby={showNotice ? 'usage-meters-person-notice' : undefined} />
            <Paragraph tone="secondary" size="body2" measure="none">Resets on Dec 1.</Paragraph>
            {showNotice && (
              <Surface padding="small">
                <Stack gap="medium">
                  <Stack gap="small">
                    <Paragraph id="usage-meters-person-notice" measure="none">You&apos;ve used all 50 AI agent responses this month. They start again on December 1.</Paragraph>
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
          {/* Under the meters: who used it, most first, with exact numbers. */}
          <Stack gap="small">
            <Heading level={3} size="h6">Responses by person</Heading>
            <TableContainer aria-label="Responses by person" minWidth="320px">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Person</TableHeaderCell>
                  <TableHeaderCell width="130px" align="right">Responses</TableHeaderCell>
                </TableRow>
              </TableHeader>
              {people.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{p.name}</TableCell>
                  <TableCell width="130px" align="right">{formatCount(p.responses)}</TableCell>
                </TableRow>
              ))}
            </TableContainer>
          </Stack>
        </Stack>
      </SettingsSection>
    </Center>
  );
}
