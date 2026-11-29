'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Link from '../../components/link';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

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
