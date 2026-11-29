# Plan change confirm

An admin chose another plan. Before anything changes they need to know what it costs and when it starts.

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Follow the rule 'A confirm says exactly what will happen': a `Modal` with `size="small"`, 'Cancel' first, then the action named with the title's verb. The title and the Button are the same words: 'Upgrade to Pro'.
- Say the amount today and for how long for an upgrade: 'You pay $12.00 today for the 15 days left in November, then $24.00 each month.'
- Keep the label of the action Button while it runs ('Upgrade to Pro'), as `loading`. Show a toast when it works: 'Acme upgraded to Pro.'
- Say when a downgrade starts and what stops: 'Pro stays on until Dec 1.' Then list what Acme loses, each with its number.
- Show the date on the page after a downgrade, where the plan is: 'Acme is on Pro until Dec 1, then Free.' A toast would be gone before it starts.
- Check the smaller plan's limits before the Modal opens. Keep the Button's label while it checks.
- List each exceeded limit with both numbers: 'Free allows 3 members. Acme has 7.' Put a `Link` to fix it under each, and give the Modal 'Cancel' only.
- Show the card that pays, by its last four digits only: 'The card ending in 4821 pays for it.'
- Show these Buttons only to a person who can change the plan, as the case 'Upgrade prompt' says.

## Don't

- Do not title the Modal 'Switch to Pro' or 'Confirm'. Name the action: 'Upgrade to Pro'.
- Do not label the action 'Confirm', 'Proceed' or 'Yes, downgrade'.
- Do not write 'prorated charges' with no amount. Say the amount.
- Do not change the Button's label while it runs, such as to 'Upgrading...'.
- Do not open the Modal and then refuse. Check the limits first.
- Do not offer a disabled action Button in the blocked Modal. Offer only Cancel and the links that fix it.
- Do not show a card field or a full card number in the confirm.
- Do not say a downgrade is done today when it starts later.

## Option: An upgrade charges now

Use when: The new plan costs more and starts at once.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Modal`, `Paragraph`, `Stack`, `Toaster`, `dismissToast`, `formatMoney`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: A downgrade waits

Use when: The new plan costs less. It starts when the paid period ends, so nothing is lost today.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `List`, `Modal`, `Paragraph`, `Stack`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

export default function PlanChangeConfirmDowngrade() {
  // Opens on the confirm, as if the person just chose Downgrade to Free.
  const [open, setOpen] = useState(true);
  const [downgrading, setDowngrading] = useState(false);
  const [scheduled, setScheduled] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function handleClose() {
    if (downgrading) return;
    setOpen(false);
  }

  function handleDowngrade() {
    if (downgrading) return;
    setDowngrading(true);
    // Stands in for the request to the server. Nothing is charged or lost today.
    timer.current = setTimeout(() => {
      setDowngrading(false);
      setOpen(false);
      setScheduled(true);
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="medium">
        <Heading level={2} size="h5">Plan</Heading>
        {/* The change starts later, so the page says when. A toast would be gone before Dec 1. */}
        <Paragraph tone="secondary" size="body2" measure="none">{scheduled ? 'Acme is on Pro until Dec 1, then Free.' : 'Acme is on Pro.'}</Paragraph>
        {!scheduled && (
          <Cluster>
            <Button size="small" type="tertiary" state="enabled" label="Downgrade to Free" onClickButton={() => setOpen(true)} />
          </Cluster>
        )}
      </Stack>
      <Modal
        isOpen={open}
        size="small"
        title="Downgrade to Free"
        onClose={handleClose}
        actions={
          <>
            <Button size="small" type="tertiary" state={downgrading ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose} />
            <Button size="small" type="primary" state="enabled" label="Downgrade to Free" loading={downgrading} onClickButton={handleDowngrade} />
          </>
        }
      >
        <Paragraph measure="none">Pro stays on until Dec 1. Acme is not charged again.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">On Dec 1 Acme loses:</Paragraph>
        <List
          size="body2"
          marker="dot"
          items={['More than 3 members.', 'More than 50 AI agent responses a month. Pro gives 1,000.', 'More than 1 GB of storage. Pro gives 50 GB.', 'Export to PDF.']}
        />
      </Modal>
    </Center>
  );
}
```

## Option: The smaller plan does not fit

Use when: The workspace is over a limit of the smaller plan, so the downgrade cannot happen until the person fixes it.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Link`, `List`, `Modal`, `Paragraph`, `Stack`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Link from 'oneslash-design-system/components/link';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app counts these on the server. Free allows 3 members and 1 connected repository.
const exceeded = [
  { id: 'members', text: 'Free allows 3 members. Acme has 7.', fix: 'Manage Members', href: '/settings/members' },
  { id: 'repos', text: 'Free allows 1 connected repository. Acme has 2.', fix: 'Manage Repositories', href: '/settings/repositories' },
];

export default function PlanChangeConfirmBlocked() {
  const [open, setOpen] = useState(true);
  const [checking, setChecking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the check if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // The limits are checked before the Modal opens, so the person never reads 'Downgrade' and then a refusal.
  function handleCheck() {
    if (checking) return;
    setChecking(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setChecking(false);
      setOpen(true);
    }, 600);
  }

  return (
    <Center width="page">
      <Stack gap="medium">
        <Heading level={2} size="h5">Plan</Heading>
        <Paragraph tone="secondary" size="body2" measure="none">Acme is on Pro.</Paragraph>
        <Cluster>
          <Button size="small" type="tertiary" state="enabled" label="Downgrade to Free" loading={checking} onClickButton={handleCheck} />
        </Cluster>
      </Stack>
      <Modal
        isOpen={open}
        size="small"
        title="Downgrade to Free"
        onClose={() => setOpen(false)}
        actions={<Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={() => setOpen(false)} />}
      >
        <Paragraph measure="none">Acme cannot move to Free yet. It is over two limits.</Paragraph>
        <List
          size="body2"
          marker="dot"
          items={exceeded.map((e) => (
            <Stack key={e.id} gap="small" align="start">
              <Paragraph size="body2" measure="none">{e.text}</Paragraph>
              <Link href={e.href} size="body2">{e.fix}</Link>
            </Stack>
          ))}
        />
      </Modal>
    </Center>
  );
}
```

## Native

On Apple use the system purchase sheet for an upgrade and a `confirmationDialog` for a downgrade that waits. The sheet shows the price, so the dialog states the date.
