# Plan picker

An admin compares the plans a workspace can be on and chooses one.

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Make each plan a `Surface` with its name as a heading, its price and a `List` of what it includes. Write each limit as a number with its unit: '3 members', '50 AI agent responses a month'.
- Put the cards in `Grid columns={3}`, which stacks them on a phone. Put the rows in one column.
- Mark the current plan with a 'Current Plan' `Tag` and give it no Button.
- Give every other plan one Button named for the move: 'Upgrade to Pro' as primary, 'Downgrade to Free' as tertiary. It opens the case 'Plan change confirm'.
- Say a change that starts later with a Tag 'Starts Dec 1' on the new plan, and a line under the heading: 'Acme is on Pro until Dec 1, then Free.'
- Open the picker from 'Change Plan' on the case 'Billing page'. Show it only to a person who can change the plan.
- Add a `SegmentedControl` as the case 'Range switch' says once the plans bill by the year too. Leave it out while every plan bills monthly.

## Don't

- Do not make a card clickable as a whole. Its Button is the one control, so a keyboard and a screen reader find it.
- Do not label the Buttons 'Select' or 'Choose'. Say the move: 'Upgrade to Pro'.
- Do not run the limits together in one line with dots between them. Use a `List`, one limit per item.
- Do not add a monthly and yearly switch when no plan bills yearly.
- Do not change a Button label to show it is busy, such as to 'Checking...'.
- Do not charge or change the plan from this page. The confirm does that.

## Option: Cards side by side

Use when: Two or three plans are compared at once, on a page with room for columns.

Uses: `Button`, `Center`, `Cluster`, `Grid`, `Heading`, `List`, `Modal`, `Paragraph`, `SettingsSection`, `Stack`, `Surface`, `Tag`, `Toaster`, `dismissToast`, `formatMoney`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Modal from 'oneslash-design-system/components/modal';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Tag from 'oneslash-design-system/components/tag';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import Button from 'oneslash-design-system/components/button';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { Center, Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

type PlanId = 'free' | 'pro' | 'business';

// Made-up plans. A real app reads them from the server, with the limits as numbers.
const plans: { id: PlanId; name: string; price: string; includes: string[] }[] = [
  { id: 'free', name: 'Free', price: `${formatMoney(0)} per month`, includes: ['3 members', '50 AI agent responses a month', '1 GB of storage'] },
  { id: 'pro', name: 'Pro', price: `${formatMoney(8)} per member per month`, includes: ['Unlimited members', '1,000 AI agent responses a month', '50 GB of storage', 'Export to PDF'] },
  { id: 'business', name: 'Business', price: `${formatMoney(16)} per member per month`, includes: ['Unlimited members', '10,000 AI agent responses a month', '500 GB of storage', 'Export to PDF', 'Priority support'] },
];

const rank: Record<PlanId, number> = { free: 0, pro: 1, business: 2 };

// What the change costs. An upgrade charges now; a downgrade waits for the end of the period. A real app reads the amounts from the server.
function describe(from: PlanId, to: PlanId) {
  const name = plans.find((p) => p.id === to)!.name;
  if (rank[to] > rank[from]) {
    // Three members, 15 of 30 days left in November: half of the first month today.
    const today = to === 'pro' ? 12 : from === 'free' ? 24 : 12;
    const monthly = to === 'pro' ? 24 : 48;
    const body = `You pay ${formatMoney(today)} today for the 15 days left in November, then ${formatMoney(monthly)} each month.`;
    return { title: `Upgrade to ${name}`, body, detail: false };
  }
  // A downgrade changes nothing today. It says when it starts and what stops.
  return { title: `Downgrade to ${name}`, body: `${plans.find((p) => p.id === from)!.name} stays on until Dec 1. Acme is not charged again.`, detail: true };
}

export default function PlanPickerCards() {
  const [current, setCurrent] = useState<PlanId>('free');
  const [scheduled, setScheduled] = useState<PlanId | null>(null);
  const [target, setTarget] = useState<PlanId | null>(null);
  const [busy, setBusy] = useState(false);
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
    if (busy) return;
    setTarget(null);
  }

  function handleConfirm() {
    if (busy || !target) return;
    const to = target;
    setBusy(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setBusy(false);
      setTarget(null);
      if (rank[to] > rank[current]) {
        setCurrent(to);
        setScheduled(null);
        toastIds.current.push(toast({ type: 'success', message: `Acme upgraded to ${plans.find((p) => p.id === to)!.name}.` }));
      } else {
        // A downgrade changes nothing today, so the page says when it starts.
        setScheduled(to);
      }
    }, 1200);
  }

  const copy = target ? describe(current, target) : null;
  const currentName = plans.find((p) => p.id === current)!.name;

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <SettingsSection title="Plan" description={scheduled ? `Acme is on ${currentName} until Dec 1, then ${plans.find((p) => p.id === scheduled)!.name}.` : `Acme is on ${currentName}.`}>
        {/* Two or three plans side by side from md up, stacked on a phone. A card is not itself clickable. */}
        <Grid columns={3}>
          {plans.map((p) => (
            <Surface key={p.id} padding="small">
              <Stack gap="medium">
                <Stack gap="small">
                  <Heading level={3} size="h6">{p.name}</Heading>
                  <Paragraph tone="secondary" size="body2" measure="none">{p.price}</Paragraph>
                </Stack>
                <List items={p.includes} size="body2" marker="dot" />
                {p.id === current ? (
                  <Cluster><Tag variant="contained" size="small" label="Current Plan" /></Cluster>
                ) : p.id === scheduled ? (
                  <Cluster><Tag variant="contained" size="small" label="Starts Dec 1" /></Cluster>
                ) : rank[p.id] > rank[current] ? (
                  <Cluster><Button size="small" type="primary" state="enabled" label={`Upgrade to ${p.name}`} onClickButton={() => setTarget(p.id)} /></Cluster>
                ) : (
                  <Cluster><Button size="small" type="tertiary" state="enabled" label={`Downgrade to ${p.name}`} onClickButton={() => setTarget(p.id)} /></Cluster>
                )}
              </Stack>
            </Surface>
          ))}
        </Grid>
      </SettingsSection>
      <Modal
        isOpen={target !== null}
        size="small"
        title={copy?.title ?? ''}
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state="enabled" label={copy?.title ?? ''} loading={busy} onClickButton={handleConfirm} />
          </>
        }
      >
        <Paragraph measure="none">{copy?.body}</Paragraph>
        {copy?.detail && (
          <>
            <Paragraph tone="secondary" size="body2" measure="none">On Dec 1 Acme loses:</Paragraph>
            <List size="body2" marker="dot" items={['More than 3 members.', 'More than 50 AI agent responses a month. Pro gives 1,000.', 'More than 1 GB of storage. Pro gives 50 GB.', 'Export to PDF.']} />
          </>
        )}
      </Modal>
    </Center>
  );
}
```

## Option: Rows in a settings column

Use when: The picker sits in a narrow settings column, or the plans have long lists of what they include.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `List`, `Modal`, `Paragraph`, `SettingsSection`, `Stack`, `Surface`, `Tag`, `Toaster`, `dismissToast`, `formatMoney`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Modal from 'oneslash-design-system/components/modal';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Tag from 'oneslash-design-system/components/tag';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import Button from 'oneslash-design-system/components/button';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type PlanId = 'free' | 'pro' | 'business';

// Made-up plans. A real app reads them from the server, with the limits as numbers.
const plans: { id: PlanId; name: string; price: string; includes: string[] }[] = [
  { id: 'free', name: 'Free', price: `${formatMoney(0)} per month`, includes: ['3 members', '50 AI agent responses a month', '1 GB of storage'] },
  { id: 'pro', name: 'Pro', price: `${formatMoney(8)} per member per month`, includes: ['Unlimited members', '1,000 AI agent responses a month', '50 GB of storage', 'Export to PDF'] },
  { id: 'business', name: 'Business', price: `${formatMoney(16)} per member per month`, includes: ['Unlimited members', '10,000 AI agent responses a month', '500 GB of storage', 'Export to PDF', 'Priority support'] },
];

const rank: Record<PlanId, number> = { free: 0, pro: 1, business: 2 };

// What the change costs. An upgrade charges now; a downgrade waits for the end of the period. A real app reads the amounts from the server.
function describe(from: PlanId, to: PlanId) {
  const name = plans.find((p) => p.id === to)!.name;
  if (rank[to] > rank[from]) {
    // Three members, 15 of 30 days left in November: half of the first month today.
    const today = to === 'pro' ? 12 : from === 'free' ? 24 : 12;
    const monthly = to === 'pro' ? 24 : 48;
    const body = `You pay ${formatMoney(today)} today for the 15 days left in November, then ${formatMoney(monthly)} each month.`;
    return { title: `Upgrade to ${name}`, body, detail: false };
  }
  // A downgrade changes nothing today. It says when it starts and what stops.
  return { title: `Downgrade to ${name}`, body: `${plans.find((p) => p.id === from)!.name} stays on until Dec 1. Acme is not charged again.`, detail: true };
}

export default function PlanPickerList() {
  const [current, setCurrent] = useState<PlanId>('pro');
  const [scheduled, setScheduled] = useState<PlanId | null>(null);
  const [target, setTarget] = useState<PlanId | null>(null);
  const [busy, setBusy] = useState(false);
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
    if (busy) return;
    setTarget(null);
  }

  function handleConfirm() {
    if (busy || !target) return;
    const to = target;
    setBusy(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setBusy(false);
      setTarget(null);
      if (rank[to] > rank[current]) {
        setCurrent(to);
        setScheduled(null);
        toastIds.current.push(toast({ type: 'success', message: `Acme upgraded to ${plans.find((p) => p.id === to)!.name}.` }));
      } else {
        // A downgrade changes nothing today, so the page says when it starts.
        setScheduled(to);
      }
    }, 1200);
  }

  const copy = target ? describe(current, target) : null;
  const currentName = plans.find((p) => p.id === current)!.name;

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <SettingsSection title="Plan" description={scheduled ? `Acme is on ${currentName} until Dec 1, then ${plans.find((p) => p.id === scheduled)!.name}.` : `Acme is on ${currentName}.`}>
        {/* Rows in the settings column. The plan and what it includes on the left, the one action on the right. */}
        <Stack gap="medium">
          {plans.map((p) => (
            <Surface key={p.id} padding="small">
              <Cluster justify="between" align="start" gap="medium">
                <Stack gap="small">
                  <Cluster gap="small">
                    <Heading level={3} size="h6">{p.name}</Heading>
                    {p.id === current && <Tag variant="contained" size="small" label="Current Plan" />}
                    {p.id === scheduled && <Tag variant="contained" size="small" label="Starts Dec 1" />}
                  </Cluster>
                  <Paragraph tone="secondary" size="body2" measure="none">{p.price}</Paragraph>
                  <List items={p.includes} size="body2" marker="dot" />
                </Stack>
                {p.id !== current && p.id !== scheduled && (
                  rank[p.id] > rank[current]
                    ? <Button size="small" type="primary" state="enabled" label={`Upgrade to ${p.name}`} onClickButton={() => setTarget(p.id)} />
                    : <Button size="small" type="tertiary" state="enabled" label={`Downgrade to ${p.name}`} onClickButton={() => setTarget(p.id)} />
                )}
              </Cluster>
            </Surface>
          ))}
        </Stack>
      </SettingsSection>
      <Modal
        isOpen={target !== null}
        size="small"
        title={copy?.title ?? ''}
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state="enabled" label={copy?.title ?? ''} loading={busy} onClickButton={handleConfirm} />
          </>
        }
      >
        <Paragraph measure="none">{copy?.body}</Paragraph>
        {copy?.detail && (
          <>
            <Paragraph tone="secondary" size="body2" measure="none">On Dec 1 Acme loses:</Paragraph>
            <List size="body2" marker="dot" items={['More than 3 members.', 'More than 50 AI agent responses a month. Pro gives 1,000.', 'More than 1 GB of storage. Pro gives 50 GB.', 'Export to PDF.']} />
          </>
        )}
      </Modal>
    </Center>
  );
}
```

## Native

On Apple use a `List` of plans with the system purchase sheet, and mark the current plan with a checkmark and the words Current Plan. Never build a card by hand.
