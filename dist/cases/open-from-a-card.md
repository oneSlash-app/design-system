# Open from a card

A person opens one thing from a grid or a list of cards, reads it and goes back to where they were.

For: a marketing site, an app

## Do

- Use `OpenFrom` for `grow`, with the cards as the `list` and the open one as the `page`. Put each card in an `OpenItem`, so a press on its link opens it here and a press for a new tab still opens its address.
- Start the page with a Button back to the list, named for it: 'All Projects'.
- Start the page with a heading. Focus goes to it when the page opens, and back to the card when it closes.
- Count on the list to be as it was. `OpenFrom` keeps it, with its filter and its scroll place.
- Use a `Drawer` with `side="end"` for `drawer`, as the case 'Side pane' says.
- Use `Card` with an `href` for `page`. Going back is the browser's own Back.
- Make the whole card one link or one button, named by its title.

## Don't

- Do not open a long page in a Modal.
- Do not wait for the server inside `grow`. If the content is not there yet, use `page`.
- Do not add a motion of your own to a card that opens. It gives way under the press by itself.
- Do not start the list at its top again when a person comes back.

## Option: The page grows out of its card

Use when: The content is already there, and a person goes in and out of several, such as projects or templates.

Uses: `Button`, `Card`, `CardGrid`, `Cluster`, `Figure`, `Heading`, `Image`, `OpenFrom`, `OpenItem`, `PageShell`, `Paragraph`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import Button from 'oneslash-design-system/components/button';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Figure from 'oneslash-design-system/components/figure';
import Heading from 'oneslash-design-system/components/heading';
import Image from 'oneslash-design-system/components/image';
import OpenFrom, { OpenItem } from 'oneslash-design-system/components/openFrom';
import PageShell from 'oneslash-design-system/components/pageShell';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

const projects = [
  { id: 'atlas', name: 'Atlas', kind: 'Maps for a delivery team', body: 'Drivers see the next three stops and nothing else. The map turns as they do, so left on the screen is left on the road.', fill: '%23cfe3ea', ink: '%232d6b52' },
  { id: 'front-desk', name: 'Front Desk', kind: 'Check-in for a small hotel', body: 'Two people run forty rooms. Late arrivals come to the top by themselves, with the one thing each guest asked for.', fill: '%23f0dfc8', ink: '%232c3e63' },
  { id: 'field-notes', name: 'Field Notes', kind: 'A notebook that works offline', body: 'Notes save to the phone first. When the signal comes back they join the rest of the team, and nobody has to press anything.', fill: '%23e3e8d5', ink: '%23d9694a' },
  { id: 'night-shift', name: 'Night Shift', kind: 'Handover for nurses', body: 'One screen for each bed, in the order of the round. What changed since the last shift is the first line.', fill: '%2320304f', ink: '%23f3e3a8' },
];
type Project = (typeof projects)[number];

// Stands in for a picture of each project. A real page passes a screenshot.
const picture = ({ fill, ink }: Project) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='${fill}'/%3E%3Ccircle cx='200' cy='150' r='70' fill='${ink}'/%3E%3C/svg%3E`;

export default function OpenFromACardGrow() {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = projects.find((p) => p.id === openId);

  return (
    <PageShell>
      <OpenFrom
        openId={openId}
        list={
          <Stack gap="large">
            <Heading level={1}>Projects</Heading>
            <CardGrid columns={2}>
              {projects.map((p) => (
                // The page grows out of this box and closes back into it. A press opens the project here, and a press for a new tab
                // opens the card's own address.
                <OpenItem key={p.id} id={p.id} onOpen={setOpenId}>
                  <Card look="open" title={p.name} meta={p.kind} href={`#${p.id}`} picture={<Image src={picture(p)} alt="" />} pictureRatio={4 / 3} />
                </OpenItem>
              ))}
            </CardGrid>
          </Stack>
        }
        page={open && (
          <Stack gap="large">
            <Cluster>
              <Button size="medium" type="secondary" state="enabled" label="All Projects" onClickButton={() => setOpenId(null)} />
            </Cluster>
            <Heading level={1}>{open.name}</Heading>
            <Figure crop={16 / 9}><Image src={picture(open)} alt="" /></Figure>
            <Paragraph tone="secondary">{open.kind}</Paragraph>
            <Paragraph>{open.body}</Paragraph>
          </Stack>
        )}
      />
    </PageShell>
  );
}
```

## Option: A Drawer beside the cards

Use when: The content is a few lines, and the person wants the cards in view while they read it.

Uses: `Card`, `CardGrid`, `Drawer`, `Heading`, `Image`, `OpenItem`, `PageShell`, `Paragraph`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Drawer from 'oneslash-design-system/components/drawer';
import Heading from 'oneslash-design-system/components/heading';
import Image from 'oneslash-design-system/components/image';
import { OpenItem } from 'oneslash-design-system/components/openFrom';
import PageShell from 'oneslash-design-system/components/pageShell';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Stack } from 'oneslash-design-system/components/layout';

const projects = [
  { id: 'atlas', name: 'Atlas', kind: 'Maps for a delivery team', body: 'Drivers see the next three stops and nothing else. The map turns as they do, so left on the screen is left on the road.', fill: '%23cfe3ea', ink: '%232d6b52' },
  { id: 'front-desk', name: 'Front Desk', kind: 'Check-in for a small hotel', body: 'Two people run forty rooms. Late arrivals come to the top by themselves, with the one thing each guest asked for.', fill: '%23f0dfc8', ink: '%232c3e63' },
  { id: 'field-notes', name: 'Field Notes', kind: 'A notebook that works offline', body: 'Notes save to the phone first. When the signal comes back they join the rest of the team, and nobody has to press anything.', fill: '%23e3e8d5', ink: '%23d9694a' },
  { id: 'night-shift', name: 'Night Shift', kind: 'Handover for nurses', body: 'One screen for each bed, in the order of the round. What changed since the last shift is the first line.', fill: '%2320304f', ink: '%23f3e3a8' },
];
type Project = (typeof projects)[number];

// Stands in for a picture of each project. A real page passes a screenshot.
const picture = ({ fill, ink }: Project) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='${fill}'/%3E%3Ccircle cx='200' cy='150' r='70' fill='${ink}'/%3E%3C/svg%3E`;

export default function OpenFromACardDrawer() {
  const [openId, setOpenId] = useState<string | null>(null);
  // The last project stays in the Drawer while it closes.
  const [shown, setShown] = useState(projects[0]);

  function open(p: Project) {
    setShown(p);
    setOpenId(p.id);
  }

  return (
    <PageShell>
      <Stack gap="large">
        <Heading level={1}>Projects</Heading>
        <CardGrid columns={2}>
          {projects.map((p) => (
            <OpenItem key={p.id} id={p.id} onOpen={() => open(p)}>
              <Card look="open" title={p.name} meta={p.kind} href={`#${p.id}`} picture={<Image src={picture(p)} alt="" />} pictureRatio={4 / 3} />
            </OpenItem>
          ))}
        </CardGrid>
      </Stack>
      {/* A panel beside the cards, and a sheet from the bottom on a phone. Drag its header to close it. */}
      <Drawer isOpen={openId !== null} onClose={() => setOpenId(null)} side="end" title={shown.name}>
        <Stack gap="small">
          <Paragraph tone="secondary">{shown.kind}</Paragraph>
          <Paragraph>{shown.body}</Paragraph>
        </Stack>
      </Drawer>
    </PageShell>
  );
}
```

## Option: A page of its own

Use when: The thing needs an address to share, or its content comes from the server.

Uses: `Card`, `CardGrid`, `Heading`, `Image`, `PageShell`, `Stack`

```tsx
'use client';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Heading from 'oneslash-design-system/components/heading';
import Image from 'oneslash-design-system/components/image';
import PageShell from 'oneslash-design-system/components/pageShell';
import { Stack } from 'oneslash-design-system/components/layout';

const projects = [
  { id: 'atlas', name: 'Atlas', kind: 'Maps for a delivery team', body: 'Drivers see the next three stops and nothing else. The map turns as they do, so left on the screen is left on the road.', fill: '%23cfe3ea', ink: '%232d6b52' },
  { id: 'front-desk', name: 'Front Desk', kind: 'Check-in for a small hotel', body: 'Two people run forty rooms. Late arrivals come to the top by themselves, with the one thing each guest asked for.', fill: '%23f0dfc8', ink: '%232c3e63' },
  { id: 'field-notes', name: 'Field Notes', kind: 'A notebook that works offline', body: 'Notes save to the phone first. When the signal comes back they join the rest of the team, and nobody has to press anything.', fill: '%23e3e8d5', ink: '%23d9694a' },
  { id: 'night-shift', name: 'Night Shift', kind: 'Handover for nurses', body: 'One screen for each bed, in the order of the round. What changed since the last shift is the first line.', fill: '%2320304f', ink: '%23f3e3a8' },
];
type Project = (typeof projects)[number];

// Stands in for a picture of each project. A real page passes a screenshot.
const picture = ({ fill, ink }: Project) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='${fill}'/%3E%3Ccircle cx='200' cy='150' r='70' fill='${ink}'/%3E%3C/svg%3E`;

// Each card is a link to the project's own address. The browser's Back goes to this list, where it was.
export default function OpenFromACardPage() {
  return (
    <PageShell>
      <Stack gap="large">
        <Heading level={1}>Projects</Heading>
        <CardGrid columns={2}>
          {projects.map((p) => (
            <Card key={p.id} look="open" title={p.name} meta={p.kind} body={p.body} href={`#${p.id}`} picture={<Image src={picture(p)} alt="" />} pictureRatio={4 / 3} />
          ))}
        </CardGrid>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple push the page with a `NavigationLink`, with `.matchedTransitionSource(id:in:)` on the card and `.navigationTransition(.zoom(sourceID:in:))` on the page. On Android navigate to the page with the system transition.
