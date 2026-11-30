'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import AvatarStack from '../../components/avatarStack';
import Popover from '../../components/popover';
import List from '../../components/list';
import { Cluster, Stack } from '../../components/layout';

// The person who started the thread comes first, here and everywhere these people are listed.
const people = [
  { name: 'Ben Carter', role: 'Admin' },
  { name: 'Dana Lee', role: 'Member' },
  { name: 'Omar Reyes', role: 'Member' },
  { name: 'Mia Park', role: 'Member' },
  { name: 'Leo Grant', role: 'Guest' },
  { name: 'Ana Silva', role: 'Guest' },
];

export default function PeopleRowStack() {
  // The open list is anchored on the stack's button, and focus goes back to it on close.
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <Stack gap="large">
      <Cluster justify="between">
        <Stack gap="small">
          <Heading level={1} size="h5">Launch checklist</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Started by Ben Carter on Nov 12, 2026</Paragraph>
        </Stack>
        <AvatarStack
          people={people}
          aria-label={`Show the ${people.length} people in this thread`}
          aria-haspopup="dialog"
          aria-expanded={anchor !== null}
          onClick={(event) => setAnchor(anchor ? null : event.currentTarget)}
        />
      </Cluster>
      <Popover id="people-row-people" open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} returnFocus aria-label="People on Launch checklist">
        <List items={people.map((p) => `${p.name}, ${p.role}`)} />
      </Popover>
    </Stack>
  );
}
