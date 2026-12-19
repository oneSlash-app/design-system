'use client';
import { useRef, useState } from 'react';
import Button from '../../components/button';
import PageShell from '../../components/pageShell';
import Pager from '../../components/pager';
import Paragraph from '../../components/paragraph';
import Heading from '../../components/heading';
import Surface from '../../components/surface';
import { Cluster, Stack } from '../../components/layout';

const projects = [
  { name: 'Atlas', kind: 'Maps for a delivery team', body: 'Drivers see the next three stops and nothing else. The map turns as they do, so left on the screen is left on the road.' },
  { name: 'Front Desk', kind: 'Check-in for a small hotel', body: 'Two people run forty rooms. Late arrivals come to the top by themselves, with the one thing each guest asked for.' },
  { name: 'Field Notes', kind: 'A notebook that works offline', body: 'Notes save to the phone first. When the signal comes back they join the rest of the team, and nobody has to press anything.' },
  { name: 'Night Shift', kind: 'Handover for nurses', body: 'One screen for each bed, in the order of the round. What changed since the last shift is the first line.' },
];

export default function StepBetweenRecordsPager() {
  const [index, setIndex] = useState(0);
  const prev = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const next = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const last = projects.length - 1;

  // A Button at an end turns disabled, so focus goes to the other one first.
  function step(to: number) {
    if (to === 0) next.current?.focus();
    if (to === last) prev.current?.focus();
    setIndex(to);
  }

  return (
    <PageShell>
      <Stack gap="large">
        {/* These stay still and keep focus. Only the project slides. */}
        <Cluster justify="between">
          <Paragraph size="body2" tone="secondary" measure="none">{index + 1} of {projects.length}</Paragraph>
          <Cluster>
            <Button ref={prev} size="medium" type="secondary" state={index === 0 ? 'disabled' : 'enabled'} label="Previous" onClickButton={() => step(index - 1)} />
            <Button ref={next} size="medium" type="secondary" state={index === last ? 'disabled' : 'enabled'} label="Next" onClickButton={() => step(index + 1)} />
          </Cluster>
        </Cluster>
        <Pager
          index={index}
          onIndexChange={setIndex}
          count={projects.length}
          getLabel={(i) => projects[i].name}
          renderPage={(i) => (
            <Surface>
              <Stack gap="small">
                <Heading level={2}>{projects[i].name}</Heading>
                <Paragraph tone="secondary">{projects[i].kind}</Paragraph>
                <Paragraph>{projects[i].body}</Paragraph>
              </Stack>
            </Surface>
          )}
        />
      </Stack>
    </PageShell>
  );
}
