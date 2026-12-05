# People on an item

A thread or a task shows who is on it, and the person can find out who they all are.

For: an app

## Do

- Use `AvatarStack` for four or more people. Past `max` its last circle counts the rest, such as '+3'.
- Make the stack one button with `onClick`, and name it for what it opens: 'Show the 6 people in this thread'.
- Open a `<Popover returnFocus aria-label="People in this thread">` from the stack with a `List` of every name and role, such as 'Ben Carter, Admin'. Escape or a click outside closes it, and Escape puts focus back on the stack.
- Show one to three people as faces and their names: 'Dana Lee, Ben Carter and Omar Reyes'. Make each face `UserImage decorative`, because the names say who is there.
- Keep the same order everywhere, the person who started the item first.
- Use the person's name as `userHandle`, so a person with no picture shows their initial.

## Don't

- Do not put a `Tooltip` on each face. A face is not focusable, so a keyboard or touch cannot reach it.
- Do not make a face the only way to know who is there. Name everyone in the list or in text.
- Do not list everyone as faces when the row would wrap. Use the stack and its count.
- Do not make each face its own button that does something else, such as removing the person.

## Option: Overlapping faces that open a list

Use when: Four or more people are on a thread or a task, shown in its header.

Uses: `AvatarStack`, `Cluster`, `Heading`, `List`, `Paragraph`, `Popover`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import AvatarStack from 'oneslash-design-system/components/avatarStack';
import Popover from 'oneslash-design-system/components/popover';
import List from 'oneslash-design-system/components/list';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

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
      <Popover id="people-row-people" open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} returnFocus aria-label="People in this thread">
        <List items={people.map((p) => `${p.name}, ${p.role}`)} />
      </Popover>
    </Stack>
  );
}
```

## Option: Faces beside the names

Use when: One to three people are on it, and their names fit.

Uses: `Cluster`, `Heading`, `Paragraph`, `Stack`, `UserImage`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import UserImage from 'oneslash-design-system/components/userImage';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

// The person who started the task comes first, here and everywhere these people are listed.
const people = ['Dana Lee', 'Ben Carter', 'Omar Reyes'];

export default function PeopleRowNames() {
  return (
    <Stack gap="small">
      <Heading level={1} size="h5">Fix the sign-up email</Heading>
      <Cluster gap="small">
        {/* The names say who is there, so the faces are decorative */}
        <Cluster gap="small">
          {people.map((name) => (
            <UserImage key={name} userHandle={name} size={24} decorative />
          ))}
        </Cluster>
        {/* The same words as the people in the array, in the wording AvatarStack names a group with: 'A, B and C' */}
        <Paragraph tone="secondary" size="body2" measure="none">Dana Lee, Ben Carter and Omar Reyes</Paragraph>
      </Cluster>
    </Stack>
  );
}
```

## Native

On Apple show overlapping images in an `HStack` with negative spacing, as one accessibility element with the names, and a `Menu` or popover that lists everyone. On Android use the same in a `Row`, with a dropdown menu.
