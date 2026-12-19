'use client';
import { useState } from 'react';
import Button from '../../components/button';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Figure from '../../components/figure';
import Heading from '../../components/heading';
import Image from '../../components/image';
import OpenFrom, { OpenItem } from '../../components/openFrom';
import PageShell from '../../components/pageShell';
import Paragraph from '../../components/paragraph';
import { Cluster, Stack } from '../../components/layout';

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
