# Usage against limits

A plan limits some things, such as AI agent responses, members and storage. The admin checks how close the workspace is.

For: an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Show each limit as a `Progress` named for what it counts, with its unit: 'AI agent responses', '50 of 50 responses'. A limit is `kind="limit"`, the default. A share of a total is not a limit.
- Say when a limit resets, for the ones that reset: 'Resets on Dec 1.' Members and storage do not reset, so leave it off them.
- Say 'Limit reached' in words at a limit. Put the inline notice of the case 'Upgrade prompt' under that meter, and point the meter at it with `aria-describedby`.
- Say a limit that is passed as it is: '53 of 50 responses, over the limit'. A count can pass its limit by a few, so do not stop it at 100%.
- Give a plan with no limit `max={null}`: the meter becomes text only, '3 members, no limit', with no bar.
- Show who used it in a sorted table under the meters, most first, with exact numbers and the numbers right-aligned.
- Set a spend cap as the rule 'A setting saves in place, or with one Save Button' says: a money `TextField` with one 'Save' Button, 'Saved' for 2 seconds. Empty means no cap, and the help text says so.
- Show spend against a cap in the same `Progress`. Say what is paused and when it starts again in an inline warning `Alert` once the cap is reached.
- Show a member who cannot change the cap the amount as text with the line 'Only admins can change it.'

## Don't

- Do not write a meter as '12 / 1,000'. Write '12 of 1,000 responses'.
- Do not show a limit by color alone. Say 'Limit reached' or 'Almost at the limit'.
- Do not draw the bar by hand. Use `Progress`.
- Do not show a bar for a plan with no limit, or write 'Unlimited' beside a number.
- Do not round a cost to four decimals. Show money with two: '$18.40'.
- Do not show the upgrade notice for a limit that is not reached.
- Do not show a cap field to a person who cannot set it.

## Option: A meter for each limit

Use when: The plan has a few limits and the admin needs to see how close each one is.

Uses: `Button`, `Center`, `Cluster`, `Paragraph`, `Progress`, `SettingsSection`, `Stack`, `Surface`, `formatBytes`

```tsx
'use client';
import { useState } from 'react';
import Surface from 'oneslash-design-system/components/surface';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Progress from 'oneslash-design-system/components/progress';
import Button from 'oneslash-design-system/components/button';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { formatBytes } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
                    <Paragraph id="usage-meters-notice" measure="none">You&apos;ve used all 50 AI agent responses this month. They start again on Dec 1.</Paragraph>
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
```

## Option: Who used it, under the meters

Use when: People share one pool, and the admin asks who used it.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Paragraph`, `Progress`, `SettingsSection`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `formatCount`

```tsx
'use client';
import { useState } from 'react';
import Surface from 'oneslash-design-system/components/surface';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Heading from 'oneslash-design-system/components/heading';
import Progress from 'oneslash-design-system/components/progress';
import Button from 'oneslash-design-system/components/button';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatCount } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
                    <Paragraph id="usage-meters-person-notice" measure="none">You&apos;ve used all 50 AI agent responses this month. They start again on Dec 1.</Paragraph>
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
```

## Option: Billed by the amount, with a cap

Use when: Use is billed by the amount, and the admin sets a monthly spend cap that pauses use when it is reached.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Form`, `FormField`, `Paragraph`, `Progress`, `SettingsSection`, `Stack`, `TextField`, `formatMoney`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Alert from 'oneslash-design-system/components/alert';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Progress from 'oneslash-design-system/components/progress';
import Button from 'oneslash-design-system/components/button';
import Form from 'oneslash-design-system/components/form';
import FormField from 'oneslash-design-system/components/formField';
import TextField from 'oneslash-design-system/components/textField';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the server. Extra AI agent responses cost $0.05 each, and $18.40 is spent so far.
const spent = 18.4;

// A real app reads this from the person's role. Only an admin sets the cap.
const canChangeCap = true;

export default function UsageMetersWithCap() {
  const [cap, setCap] = useState<number | null>(20);
  const [draft, setDraft] = useState('20');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  // Cleared before a new 'Saved' starts, so an old timer cannot end it early.
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request and the 'Saved' if the example goes away before they end.
  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(savedTimer.current);
  }, []);

  const next = draft.trim() === '' ? null : Number(draft);
  const changed = next !== cap;

  // The cap is one field with one Save Button. Empty means no cap.
  function handleSave() {
    if (saving || !changed) return;
    if (next !== null && !(Number.isInteger(next) && next >= 1 && next <= 10000)) {
      setError(`Enter a whole amount from ${formatMoney(1)} to ${formatMoney(10000)}, or leave it empty for no cap.`);
      return;
    }
    setError('');
    setSaving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setCap(next);
      setSaving(false);
      setSaved(true);
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setSaved(false), 2000);
    }, 1200);
  }

  const reached = cap !== null && spent >= cap;

  return (
    <Center width="page">
      <SettingsSection title="Usage" description={`This month, on the Pro plan. Extra AI agent responses cost ${formatMoney(0.05)} each.`}>
        <Stack gap="large">
          <Stack gap="small">
            {/* A cap is a limit: the bar warns near it and says 'Limit reached' at it. With no cap there is no bar. */}
            <Progress
              label="Spend this month"
              value={spent}
              max={cap}
              valueText={cap === null ? `${formatMoney(spent)} so far, no cap` : `${formatMoney(spent)} of ${formatMoney(cap)}`}
            />
            <Paragraph tone="secondary" size="body2" measure="none">Resets on Dec 1.</Paragraph>
            {reached && <Alert type="warning" variant="inline" autoDismiss={false} message="AI agent responses are paused. Raise the cap, or they start again on Dec 1." />}
          </Stack>
          {canChangeCap ? (
            <Form aria-label="Monthly spend cap" gap="medium" onSubmit={handleSave}>
              <FormField id="usage-meters-cap" label="Monthly spend cap (USD)" help="AI agent responses pause when the cap is reached. Leave it empty for no cap." error={error}>
                {(f) => (
                  <TextField
                    id={f.id}
                    aria-describedby={f['aria-describedby']}
                    aria-invalid={f['aria-invalid']}
                    type="number"
                    value={draft}
                    disabled={saving}
                    onChange={(e) => { setDraft(e.target.value); setError(''); setSaved(false); }}
                  />
                )}
              </FormField>
              <Cluster>
                <Button size="medium" type="primary" state={changed || saving ? 'enabled' : 'disabled'} label={saved ? 'Saved' : 'Save'} htmlType="submit" loading={saving} />
              </Cluster>
            </Form>
          ) : (
            <Paragraph tone="secondary" size="body2" measure="none">{`The monthly spend cap is ${cap === null ? 'not set' : formatMoney(cap)}. Only admins can change it.`}</Paragraph>
          )}
        </Stack>
      </SettingsSection>
    </Center>
  );
}
```

## Native

On Apple use a `Gauge` or a `ProgressView` for each limit, with its label and value text, and a `LabeledContent` row for a limit with no bar. On Android use a `LinearProgressIndicator` with the value in words beside it.
