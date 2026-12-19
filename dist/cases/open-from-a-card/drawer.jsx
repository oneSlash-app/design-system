'use client';
import { useState } from 'react';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Drawer from '../../components/drawer';
import Heading from '../../components/heading';
import Image from '../../components/image';
import { OpenItem } from '../../components/openFrom';
import PageShell from '../../components/pageShell';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';
var projects = [
    { id: 'atlas', name: 'Atlas', kind: 'Maps for a delivery team', body: 'Drivers see the next three stops and nothing else. The map turns as they do, so left on the screen is left on the road.', fill: '%23cfe3ea', ink: '%232d6b52' },
    { id: 'front-desk', name: 'Front Desk', kind: 'Check-in for a small hotel', body: 'Two people run forty rooms. Late arrivals come to the top by themselves, with the one thing each guest asked for.', fill: '%23f0dfc8', ink: '%232c3e63' },
    { id: 'field-notes', name: 'Field Notes', kind: 'A notebook that works offline', body: 'Notes save to the phone first. When the signal comes back they join the rest of the team, and nobody has to press anything.', fill: '%23e3e8d5', ink: '%23d9694a' },
    { id: 'night-shift', name: 'Night Shift', kind: 'Handover for nurses', body: 'One screen for each bed, in the order of the round. What changed since the last shift is the first line.', fill: '%2320304f', ink: '%23f3e3a8' },
];
// Stands in for a picture of each project. A real page passes a screenshot.
var picture = function (_a) {
    var fill = _a.fill, ink = _a.ink;
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='".concat(fill, "'/%3E%3Ccircle cx='200' cy='150' r='70' fill='").concat(ink, "'/%3E%3C/svg%3E");
};
export default function OpenFromACardDrawer() {
    var _a = useState(null), openId = _a[0], setOpenId = _a[1];
    // The last project stays in the Drawer while it closes.
    var _b = useState(projects[0]), shown = _b[0], setShown = _b[1];
    function open(p) {
        setShown(p);
        setOpenId(p.id);
    }
    return (<PageShell>
      <Stack gap="large">
        <Heading level={1}>Projects</Heading>
        <CardGrid columns={2}>
          {projects.map(function (p) { return (<OpenItem key={p.id} id={p.id} onOpen={function () { return open(p); }}>
              <Card look="open" title={p.name} meta={p.kind} href={"#".concat(p.id)} picture={<Image src={picture(p)} alt=""/>} pictureRatio={4 / 3}/>
            </OpenItem>); })}
        </CardGrid>
      </Stack>
      {/* A panel beside the cards, and a sheet from the bottom on a phone. Drag its header to close it. */}
      <Drawer isOpen={openId !== null} onClose={function () { return setOpenId(null); }} side="end" title={shown.name}>
        <Stack gap="small">
          <Paragraph tone="secondary">{shown.kind}</Paragraph>
          <Paragraph>{shown.body}</Paragraph>
        </Stack>
      </Drawer>
    </PageShell>);
}
